// Builds rootcvs/common-words.json: the words a reader of these texts meets all the time, so that the word list
// (hardWords in app.js) leaves them out.
//   node tools/build-words.js
// A word's count is per 100,000 words, in the text where it is most common (Tanach, Mishna, Gemara or Siddur).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), { load, readWords } = require('./niqqud-lib.js'), M = load();
const OFTEN = 40, SOME = 8, best = new Map();
for (const d of ['01_Tanakh', '02_Mishnah', '03_Gemara', '04_Siddur']) {
  const sum = new Map(); let all = 0;
  for (const f of fs.readdirSync(path.join(ROOT, 'texts', d)).filter(f => /Hebrew\.json$/.test(f))) for (const [w, n] of readWords(M, path.join(ROOT, 'texts', d, f))) { const k = M.wordKey(w); sum.set(k, (sum.get(k) || 0) + n); all += n; }
  for (const [k, n] of sum) best.set(k, Math.max(best.get(k) || 0, n * 1e5 / all));
}
const pick = (lo, hi) => [...best].filter(([k, n]) => n >= lo && n < hi && M.clusters(k).length > 2).map(([k]) => k).sort().join(' ');
const out = { v: 1, source: 'Word counts of the Sefaria texts in texts/; built by tools/build-words.js', often: pick(OFTEN, Infinity), some: pick(SOME, OFTEN) };
fs.writeFileSync(path.join(ROOT, 'rootcvs/common-words.json'), JSON.stringify(out));
console.log(out.often.split(' ').length + ' words met often, ' + out.some.split(' ').length + ' met sometimes');
