// Shared by build-kamatz.js and eval-niqqud.js (dev only, not shipped)
const fs = require('fs'), path = require('path');
/** The pure part of app.js, as eval-shoresh.js loads it. */
exports.load = (file = path.join(__dirname, '..', 'app.js')) => {
  const src = fs.readFileSync(file, 'utf8'), m = { exports: {} };
  new Function('module', 'exports', src.slice(0, src.indexOf('/* ───────── UI state')))(m, m.exports);
  return m.exports;
};
/** A text file's pointed words, in one spelling each, and how often each comes. */
exports.readWords = (M, file) => {
  const W = new Map();
  (function walk(x) {
    if (typeof x === 'string') for (const m of x.replace(/<[^>]*>/g, '').matchAll(M.WORD_RE)) { if (/[\u05B0-\u05BB\u05C7]/.test(m[0])) { const w = M.pointedWord(m[0]); W.set(w, (W.get(w) || 0) + 1); } }
    else if (x && typeof x === 'object') Object.values(x).forEach(walk);
  })(JSON.parse(fs.readFileSync(file, 'utf8')));
  return W;
};
const byRule = (M, w) => { const cl = M.clusters(w); return cl.map((c, i) => c.b + c.marks.map(m => m === '\u05B8' && M.katanByRule(cl, i) ? '\u05C7' : m).join('')).join(''); };
/** Words that the rule alone gets wrong. Where the texts disagree: Tanach's most common spelling, or both texts'
 *  for a kamatz in the last syllable (מַאֲכָל is מַאֲכׇל only before a makaf). */
exports.exceptions = (M, files, isTanach = () => false) => {
  const D = new Map();
  files.forEach((W, f) => { for (const [w, n] of W) { const k = M.allKamatz(w); if (!k.includes('\u05B8') || M.isKol(M.clusters(k))) continue; const d = D.get(k) || new Map(); d.set(w, (d.get(w) || 0) + n); D.set(k, d); if (isTanach(f)) { const t = D.get('T' + k) || new Map(); t.set(w, (t.get(w) || 0) + n); D.set('T' + k, t); } } });
  const most = d => [...d].sort((a, b) => b[1] - a[1])[0][0], last = w => /[\u05B8\u05C7][\u05C1\u05C2\u05BC]*[\u05D0-\u05EA]$/.test(w);
  return [...D].flatMap(([k, d]) => { if (k[0] === 'T') return []; const t = D.get('T' + k), w = most(t && !last(k) ? t : d); return M.pointedWord(byRule(M, k)) === w ? [] : [w]; });
};
