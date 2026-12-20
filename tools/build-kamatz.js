// Builds rootcvs/kamatz-katan.json: the words whose kamatz the rule in app.js gets wrong.
//   node tools/build-kamatz.js
// Tanach and the Gemara mark kamatz katan with a sign of its own (ׇ). Every pointed word there is compared with the
// rule (katanByRule); where they differ, the word goes in the list, spelled as the texts spell it most often. The
// Mishna, the Siddur and the rest, which don't mark it, are then coloured by the list first and the rule second.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), { load, readWords, exceptions } = require('./niqqud-lib.js');
const M = load(), files = ['01_Tanakh', '03_Gemara'].flatMap(d => fs.readdirSync(path.join(ROOT, 'texts', d)).map(f => readWords(M, path.join(ROOT, 'texts', d, f))));
// Words of the Siddur and the Mishna that are in neither text
const MORE = 'זׇכְרֵנוּ יׇפְיָפִית'.split(' ').map(M.pointedWord);
// and Aramaic אָמְרִי, which Tanach's אׇמְרִי would hide
const NOT = new Set(['אׇמְרִי'].map(M.pointedWord));
const words = [...new Set([...exceptions(M, files, i => i < 39), ...MORE])].filter(w => !NOT.has(w)).sort();
fs.writeFileSync(path.join(ROOT, 'rootcvs/kamatz-katan.json'), JSON.stringify({ v: 1, source: 'The ׇ signs of the Sefaria Tanach and Gemara texts in texts/; built by tools/build-kamatz.js', words: words.join(' ') }));
console.log(words.length + ' words');
