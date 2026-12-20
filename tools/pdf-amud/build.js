// Build shas_json amud data (Yevamot 122b) from chars.json (dump.py output of the shas.org PDF).
// Usage: node build.js chars.json out.json
'use strict';
const fs = require('fs');
const C = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[' };
const BLOCK_L = 118, BLOCK_R = 548, TOP = 40, BOTTOM = 432;   // main daf block (margins, header, closing prayer out)

const keep = C.filter(c => {
  if (!/^(Vilna|Rashi_rc|SF_Neomi)/.test(c.font)) return false;        // margins use FrankRuehl / GHodes / Miriam
  if (c.sz < 8.5) return false;                                        // reference letters (עין משפט, הגהות)
  if (c.x0 < BLOCK_L || c.x1 > BLOCK_R || c.y < TOP || c.y > BOTTOM) return false;
  return c.raw !== ' ';
}).map(c => {
  let ch = c.c;
  if (ch === '\r') ch = 'נ';                     // the Vilna font's nun has no legacy code point
  if (MIRROR[ch]) ch = MIRROR[ch];               // visual-order brackets → logical
  return Object.assign({}, c, { c: ch });
});
const spaces = C.filter(c => c.raw === ' ');

const isGemara = c => /^Vilna(,Bold)?$/.test(c.font) && (c.sz >= 13 || c.sz >= 16);
const gem = keep.filter(isGemara), com = keep.filter(c => !isGemara(c));

// group chars into lines: same size, baseline within 1.2pt
function lines(chars) {
  const out = [];
  for (const c of chars.slice().sort((a, b) => a.y - b.y)) {
    const L = out.find(l => l.sz === c.sz && Math.abs(l.y - c.y) <= 1.2);
    if (L) L.cs.push(c); else out.push({ sz: c.sz, y: c.y, cs: [c] });
  }
  // split a line wherever glyphs of another line on the same row sit between its letters
  const res = [];
  for (const l of out) {
    const cs = l.cs.slice().sort((a, b) => a.x0 - b.x0);
    const others = chars.filter(c => !l.cs.includes(c) && Math.abs(c.y - l.y) <= 2.5);
    let cur = [cs[0]];
    for (let i = 1; i < cs.length; i++) {
      const a = cs[i - 1], b = cs[i];
      const between = others.some(o => (o.x0 + o.x1) / 2 > a.x1 - 0.2 && (o.x0 + o.x1) / 2 < b.x0 + 0.2);
      if (between) { res.push({ sz: l.sz, y: l.y, cs: cur }); cur = []; }
      cur.push(b);
    }
    res.push({ sz: l.sz, y: l.y, cs: cur });
  }
  return res;
}
const gemLines = lines(gem);
// Rashi (left on this amud) vs Tosafot (right): which side of the Gemara the char is on
function side(c) {
  const near = gemLines.filter(l => l.sz >= 13 && l.sz < 16 && Math.abs(l.y - c.y) <= 13);
  const cx = (c.x0 + c.x1) / 2;
  if (near.length) {
    const gL = Math.min(...near.flatMap(l => l.cs.map(x => x.x0)));
    const gR = Math.max(...near.flatMap(l => l.cs.map(x => x.x1)));
    if (cx < gL) return 'L';
    if (cx > gR) return 'R';
  }
  return cx < 333 ? 'L' : 'R';
}
const left = com.filter(c => side(c) === 'L'), right = com.filter(c => side(c) === 'R');

function toLine(l) {
  const cs = l.cs.slice().sort((a, b) => a.x0 - b.x0);            // visual order, as stored elsewhere
  const rd = cs.slice().reverse();                                  // reading order
  let t = '';
  rd.forEach((c, i) => {
    if (i) {
      const prev = rd[i - 1];
      const sp = spaces.some(s => Math.abs(s.y - c.y) <= 1.5 && s.x0 >= c.x1 - 0.3 && s.x1 <= prev.x0 + 0.3);
      if (sp || prev.x0 - c.x1 > 1.0) t += ' ';
    }
    t += c.c;
  });
  return { t, x0: cs[0].x0, x1: cs[cs.length - 1].x1, y: l.y, sz: l.sz, chars: cs.map(c => ({ c: c.c, x0: c.x0, x1: c.x1 })) };
}
function readingOrder(ls) {
  const byY = ls.slice().sort((p, q) => p.y - q.y);
  const out = []; let row = [];
  const flush = () => { row.sort((p, q) => q.x1 - p.x1); out.push(...row); row = []; };
  for (const l of byY) { if (row.length && l.y - row[0].y > 2) flush(); row.push(l); }
  flush();
  return out;
}
const build = cs => readingOrder(lines(cs).map(toLine));
const amud = {
  url: 'https://www.shas.org/daf-pdf/api/?masechta=yevamos&daf=122&amud=b',
  status: 'ok',
  gemara: build(gem),
  rashi: build(left),
  tosafot: build(right),
  stats: {},
  flags: [],
  meta: { rashi_side: 'left', page_width: 419.5 },
  rashi_side: 'left',
  page: { w: 643.6, h: 992.6 },
};
for (const s of ['gemara', 'rashi', 'tosafot'])
  amud.stats[s] = { lines: amud[s].length, flagged_lines: 0, hebrew_chars: amud[s].reduce((n, l) => n + l.chars.filter(c => /[א-ת]/.test(c.c)).length, 0), still_visual: 0 };
fs.writeFileSync(process.argv[3], JSON.stringify(amud));
for (const s of ['gemara', 'rashi', 'tosafot']) {
  console.log('==', s, amud[s].length, 'lines');
  for (const l of amud[s]) console.log(String(l.sz).padEnd(5), String(l.y).padEnd(6), (l.x0 | 0) + '-' + (l.x1 | 0), l.t);
}
