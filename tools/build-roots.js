#!/usr/bin/env node
/**
 * build-roots.js — word-by-word shoresh data for the Tanach.
 *
 * Usage:  node tools/build-roots.js <folder with the OSHB wlc/*.xml files>
 *
 * Source: Open Scriptures Hebrew Bible (https://github.com/openscriptures/morphhb, CC BY 4.0),
 * the Westminster Leningrad Codex with every word tagged by its Strong's / BDB lemma.
 * Lemma → shoresh comes from rootcvs/Lemma-Root Map CSV.csv (the map the root CSVs came from).
 *
 * Writes
 *   rootcvs/tanakh/<Book>.json  one token per word span the app renders, pasuk by pasuk
 *   rootcvs/form-roots.json     consonant form → shorashim seen for it, for every other text
 *
 * Rules (Dec 2026, chosen by Mayer):
 *   - follow the dictionary's shoresh exactly, small words included (עַל → עלה, אֶת → אות)
 *   - names never count (OSHB morph Np = proper name, Ng = gentilic)
 *   - prefix letters (ו ה ב ל מ כ ש) are not words and never count
 *
 * Token format (space separated, one per .w span of the pasuk):
 *   -        no shoresh
 *   ?        could not be lined up with OSHB (the app falls back to its own matcher)
 *   R.IJK    shoresh number R (base 36, into the file's "roots" table) and the
 *            positions of its letters in the word (one base-36 digit each, may be empty)
 *   a+b      two shorashim in one span (rare: two OSHB words written as one)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const OSHB = process.argv[2];
if (!OSHB || !fs.existsSync(OSHB)) { console.error('usage: node tools/build-roots.js <morphhb/wlc folder>'); process.exit(1); }

// ── The app's own text pipeline, so the tokens line up with what the browser renders ──
const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const cut = appSrc.indexOf('/* ───────── UI state');
const ctx = { console, Map, Set, Array, Object, String, Number, Boolean, Math, JSON, RegExp, parseInt, parseFloat, isNaN, Infinity };
vm.createContext(ctx);
vm.runInContext(appSrc.slice(0, cut) + '\nthis.cleanVerse = cleanVerse; this.WORD_RE = WORD_RE; this.FINAL = FINAL; this.toChapters = toChapters; this.vowelKey = vowelKey;', ctx);
const { cleanVerse, WORD_RE, FINAL, toChapters, vowelKey } = ctx;
const consOf = s => [...String(s)].filter(c => c >= 'א' && c <= 'ת').map(c => FINAL[c] || c).join('');
const rootKey = s => consOf(String(s).replace(/[֑-ׇ]/g, ''));

// ── Lemma → shoresh ──
function csvRows(file) {
  return fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/).slice(1).filter(l => l.trim()).map(line => {
    const row = []; let q = false, cur = '';
    for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { row.push(cur); cur = ''; } else cur += ch; }
    row.push(cur); return row;
  });
}
const lemmaRoot = new Map();   // strong number → normalized shoresh
for (const r of csvRows(path.join(ROOT, 'rootcvs/Lemma-Root Map CSV.csv'))) {
  const k = rootKey(r[1] || '');
  if (/^\d+$/.test(r[0]) && k.length >= 2) lemmaRoot.set(+r[0], k);
}
// Display spelling (with final letters) from the Master CSV, so the app shows ארץ, not ארצ
const display = new Map();
for (const r of csvRows(path.join(ROOT, 'rootcvs/Tanakh Root Master CSV.csv'))) {
  const d = (r[0] || '').trim(); if (d) display.set(rootKey(d), d);
}

// ── OSHB books ──
const BOOKS = {
  Gen: 'Genesis', Exod: 'Exodus', Lev: 'Leviticus', Num: 'Numbers', Deut: 'Deuteronomy',
  Josh: 'Joshua', Judg: 'Judges', '1Sam': 'I Samuel', '2Sam': 'II Samuel', '1Kgs': 'I Kings',
  '2Kgs': 'II Kings', Isa: 'Isaiah', Jer: 'Jeremiah', Ezek: 'Ezekiel', Hos: 'Hosea', Joel: 'Joel',
  Amos: 'Amos', Obad: 'Obadiah', Jonah: 'Jonah', Mic: 'Micah', Nah: 'Nahum', Hab: 'Habakkuk',
  Zeph: 'Zephaniah', Hag: 'Haggai', Zech: 'Zechariah', Mal: 'Malachi', Ps: 'Psalms', Prov: 'Proverbs',
  Job: 'Job', Song: 'Song of Songs', Ruth: 'Ruth', Lam: 'Lamentations', Eccl: 'Ecclesiastes',
  Esth: 'Esther', Dan: 'Daniel', Ezra: 'Ezra', Neh: 'Nehemiah', '1Chr': 'I Chronicles', '2Chr': 'II Chronicles'
};

function attr(attrs, k) { const m = attrs.match(new RegExp('\\b' + k + '="([^"]*)"')); return m ? m[1] : ''; }
function mkWord(attrs, text) {
  const lemma = attr(attrs, 'lemma'), morph = attr(attrs, 'morph');
  const segs = text.replace(/<[^>]*>/g, '').split('/').map(consOf);
  const parts = lemma.split('/');
  let main = parts.findIndex(p => /^\d/.test(p));
  const strong = main >= 0 ? parseInt(parts[main], 10) : NaN;
  if (main < 0) main = parts.length - 1;
  if (main >= segs.length) main = segs.length - 1;
  // POS of the main morpheme: morph "HC/Vqw3ms" → segments "C", "Vqw3ms"
  const msegs = morph.slice(1).split('/');
  const pos = msegs[Math.min(main, msegs.length - 1)] || '';
  const name = /^N[pg]/.test(pos);
  let root = (!name && Number.isFinite(strong)) ? (lemmaRoot.get(strong) || '') : '';
  return { segs, cons: segs.join(''), main, root, strong, pos, name };
}

function parseBook(xml) {
  const verses = new Map();
  for (const v of xml.matchAll(/<verse osisID="[^."]+\.(\d+)\.(\d+)">([\s\S]*?)<\/verse>/g)) {
    const words = []; let ketiv = [];
    for (const t of v[3].matchAll(/<w\b([^>]*)>([\s\S]*?)<\/w>|<note\b([^>]*)>([\s\S]*?)<\/note>/g)) {
      if (t[1] !== undefined) {
        const w = mkWord(t[1], t[2]);
        if (/type="x-ketiv"/.test(t[1])) { ketiv.push(w); continue; }
        if (ketiv.length) { words.push(...ketiv); ketiv = []; }
        words.push(w);
      } else if (/type="variant"/.test(t[3])) {
        // Ketiv / qere: the app reads the qere, so the qere words replace the ketiv ones
        const rd = t[4].match(/<rdg type="x-qere">([\s\S]*?)<\/rdg>/);
        if (!rd) continue;
        for (const q of rd[1].matchAll(/<w\b([^>]*)>([\s\S]*?)<\/w>/g)) words.push(mkWord(q[1], q[2]));
        ketiv = [];
      }
    }
    if (ketiv.length) words.push(...ketiv);
    verses.set(v[1] + ':' + v[2], words);
  }
  return verses;
}

// ── Which letters of a word are the shoresh ──
// Longest ordered match of the shoresh inside the stem; ties → tightest, then rightmost.
// A first-radical י may show as ו (הוֹלִיד, תּוֹלְדוֹת). Missing weak letters simply stay dark.
function alignRoot(stem, root) {
  const eq = (ri, c) => root[ri] === c || (ri === 0 && root[0] === 'י' && c === 'ו');
  let best = null;
  const cur = [];
  (function go(ri, si) {
    if (ri === root.length) {
      if (!cur.length) return;
      const span = cur[cur.length - 1] - cur[0];
      const sum = cur.reduce((a, b) => a + b, 0);
      if (!best || cur.length > best.n || (cur.length === best.n && (span < best.span || (span === best.span && sum > best.sum))))
        best = { n: cur.length, span, sum, idx: cur.slice() };
      return;
    }
    // use root letter ri somewhere at or after si …
    for (let k = si; k < stem.length; k++) if (eq(ri, stem[k])) { cur.push(k); go(ri + 1, k + 1); cur.pop(); }
    // … or leave it out (weak letter dropped)
    go(ri + 1, si);
  })(0, 0);
  return best ? best.idx : [];
}

/** Root letters of an OSHB word, as positions in `cons` (the app's spelling of the same word). */
function rootLetters(w, cons) {
  if (!w.root) return null;
  let start = 0; for (let k = 0; k < w.main; k++) start += w.segs[k].length;
  let end = start + (w.segs[w.main] || '').length;
  if (cons !== w.cons) {
    // Spelling differs a little (plene / defective): keep OSHB's prefix and suffix lengths when
    // those letters agree, and look for the shoresh in whatever is left between them.
    const pre = w.cons.slice(0, start), suf = w.cons.slice(end);
    start = cons.startsWith(pre) ? pre.length : 0;
    end = suf && cons.endsWith(suf) && cons.length - suf.length >= start ? cons.length - suf.length : cons.length;
  }
  return alignRoot(cons.slice(start, end), w.root).map(i => i + start);
}

// ── Line up the app's word spans with OSHB's words, a whole book at a time ──
// (Pasuk by pasuk is not enough: the two editions number some pesukim differently, e.g. the
// Aseret HaDibrot and Bamidbar 25:19 / 26:1.)
const lev = (() => {
  const row = new Int32Array(64);
  return (a, b) => {
    if (b.length > 62) return 99;
    for (let j = 0; j <= b.length; j++) row[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0]; row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const t = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = t;
      }
    }
    return row[b.length];
  };
})();
const matres = s => s.replace(/[וי]/g, '');
function sub(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 9;
  if (matres(a) === matres(b)) return 1;            // plene / defective spelling
  if (a.length === b.length && [...a].sort().join('') === [...b].sort().join('') && lev(a, b) === 2) return 2; // two letters swapped
  const e = lev(a, b);
  return e <= Math.max(1, Math.floor(Math.min(a.length, b.length) / 3)) ? 1 + e : 9;
}
/** Banded global alignment of A (app spans) and O (OSHB words). */
function align(A, O, W = 150) {
  const n = A.length, m = O.length, wid = 2 * W + 1, INF = 1e9;
  const lo = i => Math.max(0, Math.round(i * m / Math.max(1, n)) - W);
  const at = (i, j) => { if (i < 0 || j < 0) return -1; const d = j - lo(i); return d >= 0 && d < wid && j <= m ? i * wid + d : -1; };
  const D = new Float32Array((n + 1) * wid).fill(INF), B = new Uint8Array((n + 1) * wid);
  D[at(0, 0)] = 0;
  let edge = false;
  for (let i = 0; i <= n; i++) {
    const l = lo(i), h = Math.min(m, l + wid - 1);
    for (let j = l; j <= h; j++) {
      const me = at(i, j); if (i === 0 && j === 0) continue;
      let best = INF, k = 0, p;
      if ((p = at(i - 1, j - 1)) >= 0 && D[p] < INF) { const c = D[p] + sub(A[i - 1], O[j - 1].cons); if (c < best) { best = c; k = 1; } }
      if ((p = at(i - 1, j - 2)) >= 0 && D[p] < INF) { const c = D[p] + sub(A[i - 1], O[j - 2].cons + O[j - 1].cons) + 0.5; if (c < best) { best = c; k = 2; } }
      if ((p = at(i - 2, j - 1)) >= 0 && D[p] < INF) { const c = D[p] + sub(A[i - 2] + A[i - 1], O[j - 1].cons) + 0.5; if (c < best) { best = c; k = 3; } }
      if ((p = at(i - 1, j)) >= 0 && D[p] < INF) { const c = D[p] + 4; if (c < best) { best = c; k = 4; } }
      if ((p = at(i, j - 1)) >= 0 && D[p] < INF) { const c = D[p] + 4; if (c < best) { best = c; k = 5; } }
      D[me] = best; B[me] = k;
    }
  }
  const steps = [];
  for (let i = n, j = m; i > 0 || j > 0;) {
    const me = at(i, j);
    if (me < 0) throw new Error('alignment left the band');
    const d = j - lo(i); if (d === 0 || d === wid - 1) edge = true;
    const k = B[me];
    if (k === 1) { steps.push({ k, i: i - 1, j: j - 1 }); i--; j--; }
    else if (k === 2) { steps.push({ k, i: i - 1, j: j - 2 }); i--; j -= 2; }
    else if (k === 3) { steps.push({ k, i: i - 2, j: j - 1 }); i -= 2; j--; }
    else if (k === 4) { steps.push({ k, i: i - 1 }); i--; }
    else if (k === 5) { steps.push({ k, j: j - 1 }); j--; }
    else throw new Error('no path');
  }
  if (edge) console.warn('  (alignment touched the band edge; widen W)');
  return steps.reverse();
}

// ── Build ──
const stats = { spans: 0, gold: 0, rooted: 0, unknown: 0, exact: 0, near: 0, merged: 0, split: 0,
  noLetters: 0, oshbLeft: 0, book: {} };
const examples = { near: [], unknown: [], noLetters: [], merged: [], split: [] };
const forms = new Map();          // cons → Map(root → Map(idxKey → n)) ; '' = no shoresh
const vforms = new Map();         // cons → Map(vowelKey → Map(root → n))
const outDir = path.join(ROOT, 'rootcvs/tanakh');
fs.mkdirSync(outDir, { recursive: true });
let curVk = '';                   // vowel key of the app word being noted
const note = (cons, list) => {
  let f = forms.get(cons); if (!f) forms.set(cons, f = new Map());
  for (const x of list) { let g = f.get(x.r); if (!g) f.set(x.r, g = new Map()); g.set(x.idx, (g.get(x.idx) || 0) + 1); }
  let v = vforms.get(cons); if (!v) vforms.set(cons, v = new Map());
  let vv = v.get(curVk); if (!vv) v.set(curVk, vv = new Map());
  for (const x of list) vv.set(x.r, (vv.get(x.r) || 0) + 1);
};

for (const [code, title] of Object.entries(BOOKS)) {
  const oshb = parseBook(fs.readFileSync(path.join(OSHB, code + '.xml'), 'utf8'));
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'texts/01_Tanakh', title + ' Hebrew.json'), 'utf8'));
  const chapters = toChapters(j.text ?? (j.versions && j.versions[0] && j.versions[0].text) ?? j.he ?? j);
  const roots = [], rootId = new Map();
  const rid = r => { if (!rootId.has(r)) { rootId.set(r, roots.length); roots.push(r); } return rootId.get(r).toString(36); };
  // every word span of the book, in order, remembering its pasuk
  const A = [], where = [], VK = [];
  const shape = chapters.map(c => c.verses.map((txt, vi) => {
    const raw = [...cleanVerse(String(txt || '')).matchAll(WORD_RE)].map(m => m[0]);
    const ws = raw.map(consOf);
    raw.forEach(w => VK.push(vowelKey(w)));
    ws.forEach(w => { where.push(c.label + ':' + (vi + 1)); A.push(w); });
    return ws.length;
  }));
  const O = [].concat(...oshb.values());
  const tok = new Array(A.length).fill('?');
  const tokOf = (w, cons, at) => {
    if (!w.root) return { t: '-', r: '', idx: '' };
    const idx = rootLetters(w, cons);
    // A real form always keeps at least one root letter. None at all means OSHB tagged the word
    // wrongly (נָּא tagged as הלך, בּוֹ as שמח), so it gets no shoresh.
    if (!idx.length) { stats.noLetters++; if (examples.noLetters.length < 15) examples.noLetters.push(`${title} ${at} [${cons}] ${w.root}`); return { t: '-', r: '', idx: '' }; }
    const ik = idx.map(i => i.toString(36)).join('');
    return { t: rid(w.root) + '.' + ik, r: w.root, idx: ik };
  };
  for (const s of align(A, O)) {
    if (s.i !== undefined) curVk = VK[s.i];
    if (s.k === 1) {
      const a = A[s.i], w = O[s.j];
      if (sub(a, w.cons) >= 9) continue;              // too different: leave '?'
      if (a === w.cons) stats.exact++; else { stats.near++; if (examples.near.length < 15) examples.near.push(`${title} ${where[s.i]} app ${a} / oshb ${w.cons}`); }
      const x = tokOf(w, a, where[s.i]); tok[s.i] = x.t; note(a, [x]);
    } else if (s.k === 2) {
      // one app span = two OSHB words (written as one word in this edition)
      const a = A[s.i], w1 = O[s.j], w2 = O[s.j + 1];
      if (sub(a, w1.cons + w2.cons) >= 9) continue;
      stats.merged++; if (examples.merged.length < 10) examples.merged.push(`${title} ${where[s.i]} ${a} = ${w1.cons}+${w2.cons}`);
      const x1 = tokOf(w1, a.slice(0, w1.cons.length), where[s.i]);
      const x2 = tokOf(w2, a.slice(w1.cons.length), where[s.i]);
      const y2 = x2.t === '-' ? x2 : { ...x2, idx: [...x2.idx].map(ch => (parseInt(ch, 36) + w1.cons.length).toString(36)).join('') };
      const parts = [x1, y2].filter(x => x.t !== '-');
      tok[s.i] = parts.length ? parts.map(x => rid(x.r) + '.' + x.idx).join('+') : '-';
      note(a, parts.length ? parts : [{ r: '', idx: '' }]);
    } else if (s.k === 3) {
      // two app spans = one OSHB word: each span gets the shoresh letters that fall inside it
      const a1 = A[s.i], a2 = A[s.i + 1], w = O[s.j];
      if (sub(a1 + a2, w.cons) >= 9) continue;
      stats.split++; if (examples.split.length < 10) examples.split.push(`${title} ${where[s.i]} ${a1}|${a2} = ${w.cons}`);
      const idx = w.root ? rootLetters(w, a1 + a2) : [];
      if (!idx.length) { tok[s.i] = tok[s.i + 1] = '-'; continue; }
      const x = idx.filter(i => i < a1.length), y = idx.filter(i => i >= a1.length).map(i => i - a1.length);
      tok[s.i] = x.length ? rid(w.root) + '.' + x.map(i => i.toString(36)).join('') : '-';
      tok[s.i + 1] = y.length ? rid(w.root) + '.' + y.map(i => i.toString(36)).join('') : '-';
    } else if (s.k === 5) stats.oshbLeft++;
  }
  const bs = { spans: A.length, unknown: 0 };
  tok.forEach((t, i) => {
    if (t === '?') { bs.unknown++; if (examples.unknown.length < 25) examples.unknown.push(`${title} ${where[i]} ${A[i]}`); }
    else { stats.gold++; if (t !== '-') stats.rooted++; }
  });
  stats.spans += A.length; stats.unknown += bs.unknown; stats.book[title] = bs;
  // back into chapters / pesukim
  const out = {}; let p = 0;
  chapters.forEach((c, ci) => { out[c.label] = shape[ci].map(len => { const t = tok.slice(p, p + len).join(' '); p += len; return t; }); });
  fs.writeFileSync(path.join(outDir, title + '.json'), JSON.stringify({
    v: 1, book: title,
    source: 'Open Scriptures Hebrew Bible (morphhb, CC BY 4.0) + rootcvs/Lemma-Root Map CSV.csv; built by tools/build-roots.js',
    roots: roots.map(r => display.get(r) || r), c: out
  }));
}

// ── Form index for texts outside Tanach ──
// "form": "total r:n:idx r:n:idx …" — total counts every time the form appeared (with or without
// a shoresh); idx = the usual letter positions for that shoresh in that form.
const allRoots = [], allId = new Map(), totals = [];
const gid = r => { if (!allId.has(r)) { allId.set(r, allRoots.length); allRoots.push(r); totals.push(0); } return allId.get(r); };
const bestIdx = g => { let b = '', bn = -1; if (g) for (const [ik, c] of g) if (c > bn) { bn = c; b = ik; } return b; };
const f = {};
for (const [cons, m] of [...forms.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
  let total = 0; const parts = [];
  for (const [r, g] of m) {
    let n = 0, bestIdx = '', bestN = -1;
    for (const [ik, c] of g) { n += c; if (c > bestN) { bestN = c; bestIdx = ik; } }
    total += n;
    if (r) { const id = gid(r); totals[id] += n; parts.push(id.toString(36) + ':' + n + ':' + bestIdx); }
  }
  let str = [total, ...parts].join(' ');
  // Vowel layer, only where the letters alone are ambiguous (two analyses, the second ≥ 2%)
  const shares = [...m.values()].map(g => [...g.values()].reduce((a, b) => a + b, 0)).sort((a, b) => b - a);
  if (shares.length > 1 && shares[1] >= Math.max(1, 0.02 * total)) {
    const segs = [];
    for (const [vk, vv] of vforms.get(cons) || []) {
      let n = 0; const ps = [];
      for (const [r, c] of vv) { n += c; if (r) { const id = gid(r); ps.push(id.toString(36) + ':' + c + ':' + bestIdx(m.get(r))); } }
      segs.push(vk + '=' + [n, ...ps].join(' '));
    }
    if (segs.length) str += '|' + segs.join(';');
  }
  f[cons] = str;
}
fs.writeFileSync(path.join(ROOT, 'rootcvs/form-roots.json'), JSON.stringify({
  v: 1,
  source: 'Open Scriptures Hebrew Bible (morphhb, CC BY 4.0) + rootcvs/Lemma-Root Map CSV.csv; built by tools/build-roots.js',
  roots: allRoots.map(r => display.get(r) || r), total: totals, f
}));

const pct = (a, b) => (100 * a / b).toFixed(2) + '%';
console.log(`word spans ${stats.spans}; lined up ${stats.gold} (${pct(stats.gold, stats.spans)}); with a shoresh ${stats.rooted}`);
console.log(`exact ${stats.exact}, near-spelling ${stats.near}, 1 span=2 words ${stats.merged}, 2 spans=1 word ${stats.split}; unknown ${stats.unknown}; OSHB words left over ${stats.oshbLeft}`);
console.log(`rooted words with no root letter visible (dropped as OSHB tagging slips): ${stats.noLetters}`);
console.log(`forms ${forms.size}; shorashim ${allRoots.length}`);
for (const [k, v] of Object.entries(examples)) { console.log(`-- ${k}`); v.forEach(x => console.log('   ' + x)); }
const worst = Object.entries(stats.book).filter(([, b]) => b.unknown).sort((a, b) => b[1].unknown - a[1].unknown).slice(0, 10);
console.log('unknown by book:', worst.map(([t, b]) => `${t} ${b.unknown}/${b.spans}`).join(', '));
