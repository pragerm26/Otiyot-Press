#!/usr/bin/env node
/**
 * fix-shas.js — repair known shas_json problems found by validate-shas.js.
 * Usage:  node --max-old-space-size=12288 tools/fix-shas.js [--dry] [Masechta ...]
 *
 * Rewrites shas_json/<Masechta>.json in place (minified). The originals are in
 * git as shas_json/*.json.gz (commit 58f7b3f) if anything needs to be undone.
 *
 *  A. `t` from `chars`: chars are the PDF glyphs in x order and are right; `t`
 *     has reversed short words (רב↔בר) and some fully backwards lines.
 *  B. Lost nun: "ליש א" → "לישנא" in `t`, plus a נ glyph filling the gap in
 *     `chars`, only when Sefaria (±1 amud) confirms the joined word.
 *  C. Section labels: every line is matched against Sefaria Gemara / Rashi /
 *     Tosafot; confident lines move to the right section, smoothed by their
 *     neighbours in the same column. rashi_side is then set from content.
 *  D. Exact duplicate lines (same text at the same position) are dropped.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SHAS = path.join(ROOT, 'shas_json');
const GEM = path.join(ROOT, 'texts', '03_Gemara');
const COM = path.join(ROOT, 'texts', '05_Commentaries');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const wanted = args.filter(a => !a.startsWith('--'));
const OUT = (args.find(a => a.startsWith('--out=')) || '').slice(6) || null;   // write elsewhere (for review)

const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const TO_FINAL = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
const normWord = w => w.replace(/[֑-ׇ]/g, '').replace(/[^א-ת]/g, '').replace(/[ךםןףץ]/g, c => FINALS[c]);
const words = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/[֑-ׇ]/g, '')
  .replace(/[^א-ת\s]/g, ' ').replace(/[ךםןףץ]/g, c => FINALS[c]).split(/\s+/).filter(Boolean);
const letters = s => words(s).join('');
const flat = x => Array.isArray(x) ? x.flat(Infinity).filter(v => typeof v === 'string') : (typeof x === 'string' ? [x] : []);
const loadSef = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')).text || null; } catch { return null; } };
const dafToIdx = k => { const m = /^(\d+)([ab])$/.exec(k); return m ? (+m[1]) * 2 - 2 + (m[2] === 'b' ? 1 : 0) : -1; };
function triSet(str) { const s = new Set(); for (let i = 0; i + 3 <= str.length; i++) s.add(str.substr(i, 3)); return s; }

/* ── A. t from chars ── */
const visOf = ln => ln.chars.slice().sort((a, b) => b.x0 - a.x0);
function fixT(ln, vocab, st) {
  if (!Array.isArray(ln.chars) || !ln.chars.length) return;
  const t = String(ln.t || '');
  const vis = visOf(ln).map(c => c.c).join('').replace(/\s/g, '');
  const log = t.replace(/\s/g, '');
  if (vis === log) return;
  if (vis.length !== log.length) { st.tSkipped++; return; }
  const toks = t.split(/(\s+)/);          // keep original spacing
  // candidate 1: re-slice chars by t's word lengths (fixes reversed words)
  let p = 0;
  const c1 = toks.map(tok => { if (/^\s*$/.test(tok)) return tok; const v = vis.substr(p, tok.length); p += tok.length; return v; }).join('');
  // candidate 2: whole line backwards (still in visual order)
  const rev = [...t].reverse().join('');
  const c2 = rev.replace(/\s/g, '') === vis ? rev : null;
  const score = s => { const w = words(s); return w.length ? w.filter(x => vocab.has(x)).length / w.length : 0; };
  const reversedOnly = toks.every(tok => { if (/^\s*$/.test(tok)) return true; return true; }) &&
    c1.split(/\s+/).every((w, i) => { const o = t.split(/\s+/)[i] || ''; return w === o || [...o].reverse().join('') === w; });
  const s0 = score(t), s1 = score(c1), s2 = c2 ? score(c2) : -1;
  if (c2 && s2 > s0 + 0.15 && s2 >= s1) { ln.t = c2; st.tLineReversed++; return; }
  // chars are authoritative: take them when they only reverse words, or when Sefaria agrees at least as well
  if ((reversedOnly && s1 >= s0 - 0.05) || s1 > s0) { ln.t = c1; st.tWordsFixed++; return; }
  st.tSkipped++;
}

/* ── B. lost nun ── */
function fixNun(ln, vocab, st) {
  const raw = String(ln.t || '').split(' ');
  let changed = false;
  for (let q = 0; q + 1 < raw.length; q++) {
    const a = normWord(raw[q]), b = normWord(raw[q + 1]);
    if (!a || !b || (a + b).length < 3) continue;
    if (vocab.has(a) && vocab.has(b)) continue;
    if (!vocab.has(a + 'נ' + b)) continue;
    // a and b must be pure letters at the join (no punctuation between them)
    if (!/[א-ת]$/.test(raw[q]) || !/^[א-ת]/.test(raw[q + 1])) continue;
    let left = raw[q]; const last = left.slice(-1);
    if (FINALS[last]) left = left.slice(0, -1) + FINALS[last];
    // chars: insert a glyph into the gap (only when t and chars line up)
    if (Array.isArray(ln.chars) && ln.chars.length) {
      const vis = visOf(ln);
      const flatT = raw.join('').replace(/\s/g, '');
      if (vis.map(c => c.c).join('').replace(/\s/g, '') !== flatT) { st.nunSkipped++; continue; }
      const before = raw.slice(0, q + 1).join('').length;   // letters up to end of raw[q]
      const g1 = vis[before - 1], g2 = vis[before];           // last of raw[q], first of raw[q+1]
      if (!g1 || !g2 || g1.x0 - g2.x1 < 1.5) { st.nunSkipped++; continue; }
      if (FINALS[last]) g1.c = FINALS[last];
      ln.chars.push({ c: 'נ', x0: +g2.x1.toFixed(1), x1: +g1.x0.toFixed(1) });
    }
    raw.splice(q, 2, left + 'נ' + raw[q + 1]);
    changed = true; st.nunFixed++;
  }
  if (changed) ln.t = raw.join(' ');
}

/* ── C. section labels ──
 * Size separates Gemara from commentary (Gemara body ≈13.7, Rashi/Tosafot ≈11, headings ≥16);
 * text against Sefaria separates Rashi from Tosafot; headings follow the line below them. */
function relabel(a, pools, st, gmDefault) {
  const SECT = ['gemara', 'rashi', 'tosafot'];
  const own = { gemara: 'G', rashi: 'R', tosafot: 'T' };
  const back = { G: 'gemara', R: 'rashi', T: 'tosafot' };
  const all = [];
  for (const s of SECT) for (const ln of a[s] || []) all.push({ ln, from: s });
  if (!all.length) return;
  const gs = (a.gemara || []).map(l => l.sz).filter(z => Math.abs(z - gmDefault) <= 1).sort((x, y) => x - y);
  const gm = gs.length >= 5 ? gs[Math.floor(gs.length / 2)] : gmDefault;
  // horizontal extent of the Gemara block, from lines already filed as Gemara
  const gl = (a.gemara || []).filter(l => Math.abs(l.sz - gm) <= 0.6 && l.x1 - l.x0 > 60);
  const gx0 = gl.length ? Math.min(...gl.map(l => l.x0)) - 3 : -Infinity;
  const gx1 = gl.length ? Math.max(...gl.map(l => l.x1)) + 3 : Infinity;
  for (const e of all) {
    const z = e.ln.sz;
    e.size = Math.abs(z - gm) <= 0.6 ? 'G' : z <= gm - 1.2 ? 'C' : 'H';
    // a Gemara-sized line outside the Gemara block is a dibbur hamatchil: leave it where it was
    if (e.size === 'G' && e.from !== 'gemara' && (e.ln.x0 < gx0 || e.ln.x1 > gx1)) {
      // outside the block: Gemara only if the text clearly says so
      let ok = !pools;
      if (pools) {
        const g = triSet(letters(e.ln.t));
        if (g.size >= 6) {
          let c = { G: 0, R: 0, T: 0 }; for (const x of g) for (const L of ['G', 'R', 'T']) if (pools[L].has(x)) c[L]++;
          for (const L in c) c[L] /= g.size;
          ok = c.G >= 0.6 && c.G - Math.max(c.R, c.T) >= 0.25;
        }
      }
      if (!ok) e.size = 'K';
    }
  }
  // text label among Rashi / Tosafot (commentary-sized lines only)
  for (const e of all) {
    e.rt = null;
    if (e.size !== 'C' || !pools) continue;
    const g = triSet(letters(e.ln.t)); if (g.size < 10) continue;
    let r = 0, t = 0; for (const x of g) { if (pools.R.has(x)) r++; if (pools.T.has(x)) t++; }
    r /= g.size; t /= g.size;
    if (Math.max(r, t) >= 0.4 && Math.abs(r - t) >= 0.15) e.rt = r > t ? 'R' : 'T';
  }
  // column neighbours: nearest line above/below with ≥50% horizontal overlap
  const ov = (p, q) => { const o = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0); return o / Math.max(1, Math.min(p.x1 - p.x0, q.x1 - q.x0)); };
  for (const e of all) {
    e.up = null; e.down = null;
    for (const f of all) {
      if (f === e || ov(e.ln, f.ln) < 0.5) continue;
      if (f.ln.y < e.ln.y && (!e.up || f.ln.y > e.up.ln.y)) e.up = f;
      if (f.ln.y > e.ln.y && (!e.down || f.ln.y < e.down.ln.y)) e.down = f;
    }
  }
  const nearRT = (e, dir) => { let f = e[dir], n = 0; while (f && n++ < 6) { if (f.size === 'C' && f.rt) return f.rt; f = f[dir]; } return null; };
  // commentary side by column position (fallback when text can't decide)
  const cx = l => (l.x0 + l.x1) / 2;
  const mean = arr => arr.length ? arr.reduce((s, l) => s + cx(l), 0) / arr.length : null;
  const mR = mean((a.rashi || []).filter(l => Math.abs(l.sz - gm) > 1)), mT = mean((a.tosafot || []).filter(l => Math.abs(l.sz - gm) > 1));
  for (const e of all) {
    if (e.size === 'G') { e.to = 'G'; continue; }
    if (e.size === 'K') { e.to = own[e.from]; continue; }
    if (e.size === 'H') continue;
    let lab = e.rt;
    const up = nearRT(e, 'up'), dn = nearRT(e, 'down');
    if (lab && up && up === dn && up !== lab && lab !== own[e.from]) lab = up;   // lone quote, not a move
    if (!lab) {
      if (up && up === dn) lab = up;
      else if (own[e.from] !== 'G') lab = own[e.from];
      else if (up || dn) lab = up || dn;
      else if (mR != null && mT != null) lab = Math.abs(cx(e.ln) - mR) < Math.abs(cx(e.ln) - mT) ? 'R' : 'T';
      else lab = 'R';
    }
    e.to = lab;
  }
  // headings take the section of the next line below in their column (else keep)
  for (const e of all) if (e.size === 'H') {
    let f = e.down, n = 0; while (f && !f.to && n++ < 4) f = f.down;
    e.to = f && f.to ? f.to : own[e.from];
    if (own[e.from] === 'G' && e.to !== 'G' && e.ln.sz >= gm + 3) e.to = 'G';   // perek titles stay
  }
  const moved = all.filter(e => back[e.to] !== e.from);
  if (!moved.length) return;
  for (const s of SECT) a[s] = [];
  for (const e of all) a[back[e.to]].push(e.ln);
  for (const s of SECT) a[s] = readingOrder(a[s]);
  st.linesMoved += moved.length;
  for (const e of moved) { const k = e.from + '→' + back[e.to]; st.moves[k] = (st.moves[k] || 0) + 1; }
}
// top-to-bottom; lines within 2pt vertically form one row, read right-to-left
function readingOrder(lines) {
  const byY = lines.slice().sort((p, q) => p.y - q.y);
  const out = []; let row = [];
  const flush = () => { row.sort((p, q) => q.x1 - p.x1); out.push(...row); row = []; };
  for (const l of byY) { if (row.length && l.y - row[0].y > 2) flush(); row.push(l); }
  flush();
  return out;
}
function setRashiSide(a, st) {
  const cx = arr => arr.length ? arr.reduce((s, l) => s + (l.x0 + l.x1) / 2, 0) / arr.length : null;
  const r = cx(a.rashi || []), t = cx(a.tosafot || []);
  if (r == null || t == null || Math.abs(r - t) < 40) return;
  const side = r > t ? 'right' : 'left';
  if (a.rashi_side !== side) { st.sideFixed++; a.rashi_side = side; if (a.meta) a.meta.rashi_side = side; }
}

/* ── main ── */
const files = fs.readdirSync(SHAS).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  .filter(m => !wanted.length || wanted.includes(m)).sort();
const total = {};
for (const m of files) {
  const t0 = Date.now();
  const file = path.join(SHAS, m + '.json');
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  const sG = loadSef(path.join(GEM, m + ' Gemara Hebrew.json'));
  const sR = loadSef(path.join(COM, m + ' Rashi Hebrew.json'));
  const sT = loadSef(path.join(COM, m + ' Tosafot Hebrew.json'));
  const st = { tWordsFixed: 0, tLineReversed: 0, tSkipped: 0, nunFixed: 0, nunSkipped: 0, linesMoved: 0, sideFixed: 0, dupDropped: 0, moves: {} };
  // this masechta's Gemara body size = most common gemara line size (13.7 in most, 11.5 Menachot, 12 Keritot)
  const szCount = {};
  for (const a of Object.values(j.amudim || {})) for (const l of a.gemara || []) { const z = Math.round(l.sz * 10) / 10; szCount[z] = (szCount[z] || 0) + 1; }
  const gmDefault = +(Object.entries(szCount).sort((x, y) => y[1] - x[1])[0] || [13.7])[0];
  const txt = (arr, i) => arr && arr[i] ? flat(arr[i]).join(' ') : '';
  for (const [k, a] of Object.entries(j.amudim || {})) {
    const i = dafToIdx(k);
    if (a.tosafos && !a.tosafot) { a.tosafot = a.tosafos; }
    delete a.tosafos;
    const win = src => [i - 1, i, i + 1].map(n => txt(src, n)).join(' ');
    const vocab = new Set([...words(win(sG)), ...words(win(sR)), ...words(win(sT))]);
    for (const s of ['gemara', 'rashi', 'tosafot']) {
      const lines = a[s] || [];
      for (const ln of lines) { fixT(ln, vocab, st); fixNun(ln, vocab, st); }
      // D. exact duplicates (same text, same spot)
      a[s] = lines.filter((ln, q) => {
        const p = lines[q - 1];
        const dup = p && p.t === ln.t && Math.abs(p.y - ln.y) < 1 && Math.abs(p.x0 - ln.x0) < 1;
        if (dup) st.dupDropped++;
        return !dup;
      });
    }
    // C. size-based Gemara/commentary split everywhere; Rashi/Tosafot by text where Sefaria has both
    const hasRT = sR && sT && letters(txt(sR, i)).length >= 300 && letters(txt(sT, i)).length >= 300;
    const pools = hasRT ? { G: triSet(letters(win(sG))), R: triSet(letters(win(sR))), T: triSet(letters(win(sT))) } : null;
    relabel(a, pools, st, gmDefault);
    setRashiSide(a, st);
    if (a.stats) for (const s of ['gemara', 'rashi', 'tosafot']) if (a.stats[s]) a.stats[s].lines = (a[s] || []).length;
  }
  if (!DRY) fs.writeFileSync(OUT ? path.join(OUT, m + '.json') : file, JSON.stringify(j));
  for (const [x, v] of Object.entries(st)) if (typeof v === 'number') total[x] = (total[x] || 0) + v;
  console.log(m.padEnd(14), 'gem sz ' + gmDefault, JSON.stringify(st), ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
console.log('TOTAL', JSON.stringify(total), DRY ? '(dry run, nothing written)' : '');
