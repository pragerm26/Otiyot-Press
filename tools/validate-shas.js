#!/usr/bin/env node
/**
 * validate-shas.js — audit shas_json/<Masechta>.json against Sefaria.
 * Usage:  node --max-old-space-size=8192 tools/validate-shas.js [Masechta ...]
 *
 * Gersa differences between the Vilna page (shas.org) and Sefaria are expected,
 * so text checks are fuzzy: letter-trigram similarity + word recall, with the
 * neighbouring amudim included so a slightly different amud boundary is fine.
 * Writes tools/shas-report.json (every finding) and prints a per-masechta table.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SHAS = process.env.SHAS_DIR || path.join(ROOT, 'shas_json');
const GEM = path.join(ROOT, 'texts', '03_Gemara');
const COM = path.join(ROOT, 'texts', '05_Commentaries');

/* ───────── normalisation ───────── */
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const PH = /[\u0001-\u0008\u000B\u000C\u000E-\u001F]/g; // nun placeholders
function fixNun(s) {
  return String(s || '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F](?=[\s.,;:!?)"'״׳]|$)/g, 'ן')
    .replace(PH, 'נ');
}
function words(s) {
  return fixNun(s)
    .replace(/<[^>]*>/g, ' ')
    .replace(/[֑-ׇ]/g, '')          // niqqud + te'amim
    .replace(/[^א-ת\s]/g, ' ')        // keep Hebrew letters only
    .replace(/[ךםןףץ]/g, c => FINALS[c])
    .split(/\s+/).filter(Boolean);
}
const letters = s => words(s).join('');
function trigrams(str) {
  const m = new Map();
  for (let i = 0; i + 3 <= str.length; i++) { const g = str.substr(i, 3); m.set(g, (m.get(g) || 0) + 1); }
  return m;
}
function dice(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0, na = 0, nb = 0;
  for (const v of a.values()) na += v;
  for (const v of b.values()) nb += v;
  for (const [g, v] of a) { const w = b.get(g); if (w) inter += Math.min(v, w); }
  return (2 * inter) / (na + nb);
}
/** share of a's trigrams present in b (containment, robust to b being bigger) */
function contain(a, b) {
  if (!a.size) return 1;
  let inter = 0, na = 0;
  for (const [g, v] of a) { na += v; const w = b.get(g); if (w) inter += Math.min(v, w); }
  return inter / na;
}
const flat = x => Array.isArray(x) ? x.flat(Infinity).filter(v => typeof v === 'string') : (typeof x === 'string' ? [x] : []);

/* ───────── Sefaria ───────── */
function loadSef(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')).text || []; } catch { return null; }
}
const dafToIdx = k => { const m = /^(\d+)([ab])$/.exec(k); return m ? (+m[1]) * 2 - 2 + (m[2] === 'b' ? 1 : 0) : -1; };
const idxToDaf = i => Math.floor((i + 2) / 2) + ((i + 2) % 2 === 0 ? 'a' : 'b');

/* ───────── per-section checks ───────── */
function checkLines(lines, page, sect, amud, out) {
  let ctrl = 0, nonHeb = 0, heb = 0, charsBad = 0, revBad = 0, geomBad = 0, dup = 0;
  let prev = null;
  lines.forEach((ln, i) => {
    const t = String(ln.t || '');
    ctrl += (t.match(PH) || []).length;
    for (const c of t) {
      if (/[א-ת]/.test(c)) heb++;
      else if (/[A-Za-z0-9@#$%^&*=_~|\\{}[\]<>]/.test(c)) nonHeb++;
    }
    const bad = !(isFinite(ln.x0) && isFinite(ln.x1) && isFinite(ln.y)) || ln.x1 <= ln.x0 ||
      ln.x0 < -2 || ln.x1 > page.w + 2 || ln.y < -2 || ln.y > page.h + 2 || !(ln.sz > 3 && ln.sz < 40);
    if (bad) { geomBad++; if (geomBad <= 3) out.push({ amud, sect, kind: 'geometry', line: i, t: t.slice(0, 40), x0: ln.x0, x1: ln.x1, y: ln.y, sz: ln.sz }); }
    if (Array.isArray(ln.chars) && ln.chars.length) {
      // chars are in visual (x) order; read right-to-left they must spell t
      const vis = ln.chars.slice().sort((a, b) => b.x0 - a.x0).map(c => fixNun(c.c)).join('').replace(/\s/g, '');
      const log = fixNun(t).replace(/\s/g, '');
      if (vis !== log) {
        // Split vis at t's word lengths: if every differing word is just t's word reversed,
        // the logical text has a word-reversal bug (chars = PDF glyph order is right).
        const tw = fixNun(t).split(/\s+/).filter(Boolean);
        let p = 0, revOnly = vis.length === log.length; const revWords = [];
        if (revOnly) for (const w of tw) {
          const v = vis.substr(p, w.length); p += w.length;
          if (v !== w) { if ([...w].reverse().join('') === v) revWords.push(w + '→' + v); else { revOnly = false; break; } }
        }
        if (revOnly) { revBad++; if (revBad <= 2) out.push({ amud, sect, kind: 'reversed-word-in-t', line: i, words: revWords.slice(0, 4), t: t.slice(0, 50) }); }
        else { charsBad++; if (charsBad <= 3) out.push({ amud, sect, kind: 'chars≠text', line: i, t: t.slice(0, 50), chars: vis.slice(0, 50) }); }
      }
    }
    if (prev !== null && t.length > 8 && t === prev) { dup++; out.push({ amud, sect, kind: 'duplicate-line', line: i, t: t.slice(0, 50) }); }
    prev = t;
  });
  if (heb && nonHeb / (heb + nonHeb) > 0.03) out.push({ amud, sect, kind: 'non-hebrew', ratio: +(nonHeb / (heb + nonHeb)).toFixed(3) });
  return { ctrl, charsBad, revBad, geomBad, dup };
}

/** Line order: each line's 3-word shingle should appear later in Sefaria than the previous one */
function orderCheck(lines, sefWords) {
  const pos = new Map();
  for (let i = 0; i + 3 <= sefWords.length; i++) { const k = sefWords.slice(i, i + 3).join(' '); if (!pos.has(k)) pos.set(k, []); pos.get(k).push(i); }
  let last = -1, inv = 0, found = 0; const bad = [];
  lines.forEach((ln, i) => {
    const w = words(ln.t);
    for (let s = 0; s + 3 <= w.length; s++) {
      const ps = pos.get(w.slice(s, s + 3).join(' '));
      if (!ps) continue;
      found++;
      const nxt = ps.find(p => p >= last - 3);
      if (nxt === undefined) { inv++; bad.push(i); last = ps[0]; } else last = nxt;
      break;
    }
  });
  return { inv, found, bad };
}

/* ───────── main ───────── */
const wanted = process.argv.slice(2);
const files = fs.readdirSync(SHAS).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  .filter(m => !wanted.length || wanted.includes(m)).sort();
const report = {};
const rows = [];
const TH = { gem: 0.55, com: 0.45 };   // similarity floor before an amud is flagged

for (const m of files) {
  const t0 = Date.now();
  const j = JSON.parse(fs.readFileSync(path.join(SHAS, m + '.json'), 'utf8'));
  const sGem = loadSef(path.join(GEM, m + ' Gemara Hebrew.json'));
  const sRashi = loadSef(path.join(COM, m + ' Rashi Hebrew.json'));
  const sTos = loadSef(path.join(COM, m + ' Tosafot Hebrew.json'));
  const out = [];
  const keys = Object.keys(j.amudim || {});
  const idxs = keys.map(dafToIdx);
  const tri = { gemara: [], rashi: [], tosafot: [] };
  const sefText = (arr, i) => arr && arr[i] ? flat(arr[i]).join(' ') : '';
  const sefTri = (arr, i) => trigrams(letters(sefText(arr, i)));

  // Coverage vs Sefaria
  const sefAmudim = [];
  if (sGem) sGem.forEach((v, i) => { if (flat(v).join('').trim()) sefAmudim.push(i); });
  const have = new Set(idxs);
  const missing = sefAmudim.filter(i => !have.has(i)).map(idxToDaf);
  if (missing.length) out.push({ kind: 'missing-amudim', list: missing });
  const extra = idxs.filter(i => sGem && !sefAmudim.includes(i)).map(idxToDaf);
  if (extra.length) out.push({ kind: 'amudim-not-in-sefaria', list: extra });

  const agg = { amudim: keys.length, rev: 0, lostNun: 0, wrongCol: 0, sideBad: 0, notOk: 0, flagged: 0, lowGem: 0, shifted: 0, lowRashi: 0, lowTos: 0, order: 0, chars: 0, geom: 0, ctrl: 0, dup: 0, emptyGem: 0, missRashi: 0, missTos: 0, gemSims: [] };

  for (const k of keys) {
    const a = j.amudim[k];
    const i = dafToIdx(k);
    if (a.status !== 'ok') { agg.notOk++; out.push({ amud: k, kind: 'status', status: a.status }); }
    if (Array.isArray(a.flags) && a.flags.length) { agg.flagged++; out.push({ amud: k, kind: 'flags', flags: a.flags.slice(0, 5) }); }
    const page = a.page && a.page.w ? a.page : { w: 643.6, h: 992.6 };
    const sect = { gemara: a.gemara || [], rashi: a.rashi || [], tosafot: a.tosafot || a.tosafos || [] };

    for (const [name, lines] of Object.entries(sect)) {
      const r = checkLines(lines, page, name, k, out);
      agg.chars += r.charsBad; agg.rev += r.revBad; agg.geom += r.geomBad; agg.ctrl += r.ctrl; agg.dup += r.dup;
    }

    // Gemara text vs Sefaria (same amud, plus neighbours for boundary slack)
    const gTxt = sect.gemara.map(l => l.t).join(' ');
    if (!letters(gTxt)) {
      if (sGem && sefText(sGem, i).trim()) { agg.emptyGem++; out.push({ amud: k, kind: 'empty-gemara' }); }
    } else if (sGem) {
      const g = trigrams(letters(gTxt));
      const here = contain(g, sefTri(sGem, i));
      const win = new Map(sefTri(sGem, i));
      for (const n of [i - 1, i + 1]) for (const [x, v] of sefTri(sGem, n)) win.set(x, (win.get(x) || 0) + v);
      const winC = contain(g, win);
      const prevC = contain(g, sefTri(sGem, i - 1)), nextC = contain(g, sefTri(sGem, i + 1));
      agg.gemSims.push(winC);
      if (Math.max(prevC, nextC) > here + 0.25 && Math.max(prevC, nextC) > 0.6) {
        agg.shifted++; out.push({ amud: k, kind: 'gemara-matches-other-amud', here: +here.toFixed(2), prev: +prevC.toFixed(2), next: +nextC.toFixed(2) });
      } else if (winC < TH.gem) {
        agg.lowGem++; out.push({ amud: k, kind: 'gemara-low-similarity', sim: +winC.toFixed(2), sample: gTxt.slice(0, 60) });
      }
      // line order
      const sw = [i - 1, i, i + 1].flatMap(n => words(sefText(sGem, n)));
      const o = orderCheck(sect.gemara, sw);
      if (o.found >= 6 && o.inv >= 2) { agg.order++; out.push({ amud: k, kind: 'gemara-line-order', inversions: o.inv, lines: o.bad.slice(0, 6) }); }
    }

    // Lost nun: two adjacent tokens that form a Sefaria word only with נ/ן between them
    if (sGem) {
      const vocab = new Set([i - 1, i, i + 1].flatMap(n => words(sefText(sGem, n)))
        .concat(sRashi ? [i - 1, i, i + 1].flatMap(n => words(sefText(sRashi, n))) : [])
        .concat(sTos ? [i - 1, i, i + 1].flatMap(n => words(sefText(sTos, n))) : []));
      for (const [name, lines] of Object.entries(sect)) lines.forEach((ln, li) => {
        const w = words(ln.t);
        for (let q = 0; q + 1 < w.length; q++) {
          if (vocab.has(w[q]) && vocab.has(w[q + 1])) continue;
          if (vocab.has(w[q] + 'נ' + w[q + 1]) && (w[q] + w[q + 1]).length >= 3) {
            agg.lostNun++; if (agg.lostNun <= 40) out.push({ amud: k, sect: name, kind: 'lost-nun', line: li, near: w[q] + ' ' + w[q + 1], should: w[q] + 'נ' + w[q + 1] });
          }
        }
      });
    }

    // Lines filed under the wrong section. Each line is scored against Sefaria's
    // Gemara, Rashi and Tosafot for this amud (±1) and labelled only when one wins clearly.
    if (sGem && sRashi && sTos) {
      const hereR = letters(sefText(sRashi, i)).length, hereT = letters(sefText(sTos, i)).length;
      if (hereR >= 300 && hereT >= 300) {   // skip e.g. Bava Batra 29a+ (Rashbam), Nedarim (Ran)
        const pool = {};
        for (const [lab, src] of [['G', sGem], ['R', sRashi], ['T', sTos]]) {
          const set = new Set(); for (const n of [i - 1, i, i + 1]) for (const g of sefTri(src, n).keys()) set.add(g);
          pool[lab] = set;
        }
        const own = { gemara: 'G', rashi: 'R', tosafot: 'T' };
        const tally = {};
        for (const [name, lines] of Object.entries(sect)) {
          tally[name] = { G: 0, R: 0, T: 0 };
          for (const ln of lines) {
            const g = trigrams(letters(ln.t)); if (g.size < 12) continue;
            const sc = {}; for (const L of ['G', 'R', 'T']) { let c = 0; for (const x of g.keys()) if (pool[L].has(x)) c++; sc[L] = c / g.size; }
            const best = Object.entries(sc).sort((x, y) => y[1] - x[1]);
            if (best[0][1] >= 0.5 && best[0][1] - best[1][1] >= 0.2) tally[name][best[0][0]]++;
          }
        }
        let wrong = 0; for (const name of Object.keys(tally)) for (const L of ['G', 'R', 'T']) if (L !== own[name]) wrong += tally[name][L];
        if (wrong >= 4) {
          agg.wrongCol += wrong;
          const swapped = tally.rashi.T > tally.rashi.R && tally.tosafot.R > tally.tosafot.T;
          if (swapped) agg.sideBad++;
          if (tally.rashi.G + tally.tosafot.G >= 4) agg.gemInCom = (agg.gemInCom || 0) + tally.rashi.G + tally.tosafot.G;
          out.push({ amud: k, kind: swapped ? 'rashi-tosafot-swapped' : 'lines-in-wrong-section', rashi_side: a.rashi_side, tally });
        }
      }
    }

    // Rashi / Tosafot vs Sefaria
    for (const [name, sef, key] of [['rashi', sRashi, 'lowRashi'], ['tosafot', sTos, 'lowTos']]) {
      if (!sef) continue;
      const txt = sect[name].map(l => l.t).join(' ');
      const sefHere = sefText(sef, i);
      if (!letters(txt)) {
        if (letters(sefHere).length > 60) { agg[name === 'rashi' ? 'missRashi' : 'missTos']++; out.push({ amud: k, kind: 'missing-' + name, sefChars: letters(sefHere).length }); }
        continue;
      }
      const c = trigrams(letters(txt));
      const win = new Map();
      for (const n of [i - 1, i, i + 1]) for (const [x, v] of sefTri(sef, n)) win.set(x, (win.get(x) || 0) + v);
      const sim = contain(c, win);
      if (sim < TH.com && letters(txt).length > 80) { agg[key]++; out.push({ amud: k, kind: name + '-low-similarity', sim: +sim.toFixed(2), sample: txt.slice(0, 60) }); }
    }
  }

  const gs = agg.gemSims.sort((x, y) => x - y);
  const med = gs.length ? gs[Math.floor(gs.length / 2)] : 0;
  delete agg.gemSims;
  report[m] = { summary: { ...agg, medianGemaraSim: +med.toFixed(3), missingAmudim: missing.length }, findings: out };
  rows.push([m, agg.amudim, missing.length, agg.notOk, med.toFixed(2), agg.lowGem, agg.shifted, agg.order, agg.sideBad, agg.gemInCom || 0, agg.wrongCol, agg.missRashi, agg.missTos, agg.rev, agg.lostNun, agg.chars, agg.geom, agg.dup, agg.ctrl]);
  process.stderr.write(`${m} done in ${((Date.now() - t0) / 1000).toFixed(1)}s\n`);
}

fs.writeFileSync(process.env.REPORT || path.join(__dirname, 'shas-report.json'), JSON.stringify(report, null, 1));
const head = ['masechta', 'amud', 'miss', 'notOk', 'gemSim', 'lowGem', 'shift', 'order', 'swap', 'gemInCom', 'wrongCol', 'noRsh', 'noTos', 'revWord', 'lostNun', 'charsOther', 'geom', 'dup', 'nunPH'];
const w = head.map((h, c) => Math.max(h.length, ...rows.map(r => String(r[c]).length)));
console.log(head.map((h, c) => h.padEnd(w[c])).join(' '));
rows.forEach(r => console.log(r.map((v, c) => String(v).padEnd(w[c])).join(' ')));
