#!/usr/bin/env node
/**
 * fix-lost-nun.js — restore נ/ן glyphs the PDF extraction dropped at the START, END or
 * MIDDLE of a word (fix-shas.js only handled a nun that split one word into two).
 *
 * Usage: node --max-old-space-size=8192 tools/fix-lost-nun.js [--dry] [Masechta ...]
 *
 * A nun is restored only with BOTH kinds of evidence:
 *   1. physical: an empty slot on the line where the nun was printed —
 *        start of word: the space before it is a nun wider than the line's normal space
 *        end of word:   the space after it is a nun wider than normal
 *        middle:        the word is split by a gap ("לש ות", "קאמרי ן")
 *   2. textual: Sefaria (Gemara/Rashi/Tosafot, amud ±1) has the word with that nun,
 *      and (for start/end) only one of the two neighbouring words can take it.
 * The glyph goes into the empty slot, and the line's `t` is rebuilt from its glyphs.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const wanted = args.filter(a => !a.startsWith('--'));
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const TO_FINAL = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
const isLetter = c => c >= 'א' && c <= 'ת';
const norm = c => FINALS[c] || c;
const flat = x => Array.isArray(x) ? x.flat(Infinity).filter(v => typeof v === 'string') : [];
const words = s => s.replace(/<[^>]*>/g, ' ').replace(/[֑-ׇ]/g, '').replace(/[^א-ת\s]/g, ' ')
  .split(/\s+/).filter(Boolean).map(w => [...w].map(norm).join(''));
const dafToIdx = k => { const m = /^(\d+)([ab])$/.exec(k); return m ? (+m[1]) * 2 - 2 + (m[2] === 'b' ? 1 : 0) : -1; };
const load = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')).text; } catch { return null; } };
const GAP = 1.0;   // pt: letters inside a word touch; word gaps are >= ~2pt

function tokens(ln) {
  const g = (ln.chars || []).filter(c => c.c && c.c.trim()).sort((a, b) => b.x0 - a.x0);
  const toks = []; let cur = [];
  for (let i = 0; i < g.length; i++) {
    if (cur.length && g[i - 1].x0 - g[i].x1 > GAP) { toks.push(cur); cur = []; }
    cur.push(g[i]);
  }
  if (cur.length) toks.push(cur);
  return toks.map(t => ({ g: t, key: t.filter(o => isLetter(o.c)).map(o => norm(o.c)).join(''),
    pure: t.every(o => isLetter(o.c)), right: t[0].x1, left: t[t.length - 1].x0 }));
}
function rebuildT(ln) {
  const g = ln.chars.filter(c => c.c && c.c.trim()).sort((a, b) => b.x0 - a.x0);
  let t = '';
  for (let i = 0; i < g.length; i++) { if (i && g[i - 1].x0 - g[i].x1 > GAP) t += ' '; t += g[i].c; }
  ln.t = t;
}

const files = fs.readdirSync(path.join(ROOT, 'shas_json')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  .filter(m => !wanted.length || wanted.includes(m)).sort();
const total = { start: 0, end: 0, middle: 0, ambiguous: 0, finals: 0 };
const samples = [];
for (const m of files) {
  const file = path.join(ROOT, 'shas_json', m + '.json');
  const J = JSON.parse(fs.readFileSync(file, 'utf8'));
  const SG = load(path.join(ROOT, 'texts/03_Gemara', m + ' Gemara Hebrew.json'));
  const SR = load(path.join(ROOT, 'texts/05_Commentaries', m + ' Rashi Hebrew.json'));
  const ST = load(path.join(ROOT, 'texts/05_Commentaries', m + ' Tosafot Hebrew.json'));
  const st = { start: 0, end: 0, middle: 0, ambiguous: 0, finals: 0 };
  for (const [k, a] of Object.entries(J.amudim || {})) {
    const i = dafToIdx(k);
    const vocab = new Set(), pairs = new Set();
    for (const S of [SG, SR, ST]) if (S) for (const n of [i - 1, i, i + 1]) {
      const ws = words(flat(S[n] || []).join(' '));
      ws.forEach((w, j) => { vocab.add(w); if (j) pairs.add(ws[j - 1] + ' ' + w); });
    }
    const pair = (x, y) => !!(x && y && pairs.has(x + ' ' + y));
    for (const sect of ['gemara', 'rashi', 'tosafot']) for (const ln of a[sect] || []) {
      if (!Array.isArray(ln.chars) || ln.chars.length < 4) continue;
      const T = tokens(ln);
      if (T.length < 2) continue;
      const sz = ln.sz || 13, nunW = 0.27 * sz;
      const gaps = []; for (let q = 1; q < T.length; q++) gaps.push(T[q - 1].left - T[q].right);
      const sorted = gaps.slice().sort((x, y) => x - y);
      const Gm = sorted[Math.floor(sorted.length / 2)];
      const adds = [];
      for (let q = 1; q < T.length; q++) {
        const A = T[q - 1], B = T[q], gap = gaps[q - 1];      // A is to the right (earlier), B to the left
        if (!A.pure || !B.pure || !A.key || !B.key) continue;
        // middle: A + נ + B is one word (the nun fell out of the middle, leaving a gap)
        const mid = A.key + 'נ' + B.key;
        const prevK = q >= 2 ? T[q - 2].key : null, nextK = q + 1 < T.length ? T[q + 1].key : null;
        // short pieces need the neighbouring word to agree too (Sefaria has the word pair)
        const midCtx = mid.length >= 5 || pair(prevK, mid) || pair(mid, nextK);
        if (vocab.has(mid) && !(vocab.has(A.key) && vocab.has(B.key)) && gap >= 0.2 * sz && midCtx) {
          adds.push({ kind: 'middle', x0: B.right + (gap - Math.min(nunW, gap - 0.4)) / 2, w: Math.min(nunW, gap - 0.4), fin: false, A, B });
          continue;
        }
        // start/end: the space is a nun wider than normal
        const extra = gap - Gm;
        if (extra < 0.2 * sz || gap < 1.35 * Gm) continue;
        // Sefaria must have the restored word next to the same neighbour (word pair)
        const endOk = vocab.has(A.key + 'נ') && pair(A.key + 'נ', B.key);
        const startOk = vocab.has('נ' + B.key) && pair(A.key, 'נ' + B.key);
        let kind = null;
        if (endOk && !startOk) kind = 'end';
        else if (startOk && !endOk) kind = 'start';
        else if (endOk && startOk) { st.ambiguous++; continue; }
        if (!kind) continue;
        const w = Math.min(nunW, extra - 0.4);
        if (kind === 'end') adds.push({ kind, x0: A.left - 0.2 - w, w, fin: true, A, B });
        else adds.push({ kind, x0: B.right + 0.2, w, fin: false, A, B });
      }
      // Pass 2: a word can't end in a plain נ — the extraction stored some final letters
      // (ם ן ץ ף) as נ ("מלחנ הפנינ" = מלחם הפנים). Use the final form Sefaria has.
      let finals = 0;
      T.forEach((A, q) => {
        const letG = A.g.filter(o => isLetter(o.c));
        const trail = A.g.slice(A.g.indexOf(letG[letG.length - 1]) + 1);
        // letters then (optionally) punctuation only
        if (A.key.length < 2 || !A.g.slice(0, A.g.length - trail.length).every(o => isLetter(o.c))) return;
        if (!trail.every(o => /^[.:,;?!]$/.test(o.c))) return;
        // last on the line with no punctuation: may continue on the next line (שנ|אמר)
        if (q === T.length - 1 && !trail.length) return;
        const lastG = letG[letG.length - 1];
        if (lastG.c !== 'נ') return;
        const prevK = q ? T[q - 1].key : null, nextK = q + 1 < T.length ? T[q + 1].key : null;
        if (nextK && vocab.has(A.key + nextK)) return;          // really one word split by a gap
        const stem = A.key.slice(0, -1);
        const opts = [['ן', 'נ'], ['ם', 'מ'], ['ץ', 'צ'], ['ף', 'פ'], ['ך', 'כ']].filter(([, b]) => vocab.has(stem + b));
        let pick = null;
        if (opts.length === 1) pick = opts[0];
        else if (opts.length > 1) {
          const ctx = opts.filter(([, b]) => pair(prevK, stem + b) || pair(stem + b, nextK));
          if (ctx.length === 1) pick = ctx[0];
        }
        if (!pick) return;
        if (pick[0] === 'ן' && lastG.c === 'נ') { lastG.c = 'ן'; finals++; return; }
        lastG.c = pick[0]; finals++;
      });
      st.finals = (st.finals || 0) + finals;
      if (finals) { if (samples.length < 80 && !samples.some(x => x.kind === 'final' && x.m === m)) samples.push({ m, k, sect, kind: 'final', before: ln.t }); }
      if (!adds.length) { if (finals) rebuildT(ln); continue; }
      for (const ad of adds) {
        if (ad.kind === 'middle') {   // the letter before the nun can no longer be a final form
          const last = ad.A.g[ad.A.g.length - 1];
          if (FINALS[last.c]) last.c = FINALS[last.c];
        }
        ln.chars.push({ c: ad.fin ? 'ן' : 'נ', x0: +ad.x0.toFixed(1), x1: +(ad.x0 + ad.w).toFixed(1) });
        st[ad.kind]++;
        if (samples.length < 60 && samples.filter(s => s.kind === ad.kind).length < 20)
          samples.push({ m, k, sect, kind: ad.kind, before: ad.A.key + ' ' + ad.B.key });
      }
      rebuildT(ln);
    }
  }
  if (!DRY) fs.writeFileSync(file, JSON.stringify(J));
  for (const x of Object.keys(st)) total[x] += st[x];
  console.log(m.padEnd(14), JSON.stringify(st));
}
console.log('TOTAL', JSON.stringify(total), DRY ? '(dry run)' : '');
for (const s of samples) console.log(' ', s.m, s.k, s.sect, s.kind.padEnd(6), s.before);
