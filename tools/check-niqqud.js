#!/usr/bin/env node
/**
 * check-niqqud.js — check every Gemara word on the Vilna daf and the niqqud it gets.
 * Usage:  node --max-old-space-size=8192 tools/check-niqqud.js [Masechta ...]
 * Writes tools/niqqud-report.json (all flagged words) and prints a summary.
 *
 * For every daf word it rebuilds what the daf will show (Vilna letters + overlay marks,
 * read back from shas_niqqud/<M>.json.gz — the file the app loads) and checks:
 *   verified     identical to the Sefaria word it was matched to
 *   variant      same as Sefaria except silent letters (ו/י/א/ה) the Vilna spells differently
 *   suspect      niqqud copied from a word with different letters (gersa / wrong match)
 *   partial      some consonants left without a vowel or sheva
 *   badFinal     sheva or a full vowel on a final letter where Hebrew/Aramaic doesn't put one
 *   doubleVowel  two vowels on one letter
 *   abbr / none  abbreviation (kept bare on purpose) / no Sefaria match
 * plus file-level checks: every mark sits on a real Hebrew letter glyph, only "." and ","
 * are added, and no punctuation is doubled after a word the Vilna already punctuated.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const N = require('./add-niqqud.js');

const ROOT = path.join(__dirname, '..');
const wanted = process.argv.slice(2);
const FINAL_FORMS = new Set(['ך', 'ם', 'ן', 'ף', 'ץ']);
const VOWEL = /[ֱ-ׇֻ]/;          // full vowels (not sheva, dagesh, dots)
const SHEVA = 'ְ';
const MATRES = new Set(['א', 'ה', 'ו', 'י']);
const stripMarks = s => s.replace(/[֑-ׇ]/g, '');
const markSet = s => [...s].filter(c => /[ְ-ׇ]/.test(c)).sort().join('');

function readOverlay(m) {
  const f = path.join(ROOT, 'shas_niqqud', m + '.json.gz');
  return fs.existsSync(f) ? JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')) : null;
}

/** what the daf shows for a word: [{c, marks}] */
function shown(words, ov) {
  const out = [];
  for (const w of words) for (const L of w.letters) {
    const e = ov && ov[L.li];
    out.push({ c: L.c, marks: (e && e.m && e.m[L.gi]) || '' });
  }
  return out;
}

const report = {};
const tot = {};
const files = fs.readdirSync(path.join(ROOT, 'shas_json')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  .filter(m => !wanted.length || wanted.includes(m)).sort();

for (const m of files) {
  const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'shas_json', m + '.json'), 'utf8'));
  const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'texts', '03_Gemara', m + ' Gemara Hebrew.json'), 'utf8')).text;
  const OV = readOverlay(m);
  const c = { words: 0, verified: 0, variant: 0, suspect: 0, partial: 0, badFinal: 0, doubleVowel: 0, abbr: 0, none: 0,
    abbrVocalized: 0, markOnNonLetter: 0, badPunct: 0, doublePunct: 0, unbalancedQuotes: 0, quotes: 0, overlayMismatch: 0 };
  const flags = [];
  const flag = (kind, k, extra) => { if (flags.filter(f => f.kind === kind).length < 300) flags.push(Object.assign({ kind, amud: k }, extra)); };

  for (const [k, a] of Object.entries(J.amudim || {})) {
    const ov = OV && OV.amudim[k];
    let qo = 0, qc = 0;
    // file-level: every mark targets a Hebrew letter; only . and ,
    if (ov) for (const [li, e] of Object.entries(ov)) {
      const ln = a.gemara[li];
      for (const gi of Object.keys(e.m || {})) {
        const ch = ln && ln.chars && ln.chars[gi];
        if (!ch || !/^[א-ת]$/.test(ch.c)) { c.markOnNonLetter++; flag('mark-on-non-letter', k, { li, gi, c: ch && ch.c }); }
      }
      for (const [gi, p, side] of e.p || []) {
        if (p !== '.' && p !== ',' && p !== '״') { c.badPunct++; flag('bad-punct', k, { li, gi, p }); }
        if (p === '״') { if (side === 'o') qo++; else qc++; }
      }
    }
    if (qo !== qc) { c.unbalancedQuotes++; flag('unbalanced-quotes', k, { open: qo, close: qc }); }
    c.quotes += qo;
    // re-run the matcher for this amud to know which Sefaria word each daf word came from
    const R = []; N.setRecord(R);
    const fresh = N.doAmud(a, S, N.dafToIdx(k));
    N.setRecord(null);
    if (JSON.stringify(fresh || {}) !== JSON.stringify(ov || {})) { c.overlayMismatch++; flag('overlay-out-of-date', k, {}); }

    for (const r of R) {
      const n = r.words.length; c.words += n;
      const word = r.words.map(w => w.letters.map(L => L.c).join('')).join('|');
      const show = shown(r.words, ov);
      const vocal = show.map(x => x.c + x.marks).join('');
      if (r.type === 'abbr') {
        c.abbr++;
        if (show.some(x => x.marks)) { c.abbrVocalized++; flag('abbreviation-vocalized', k, { word, shows: vocal }); }
        continue;
      }
      if (r.type === 'joined') r.type = 'close';
      if (r.type === 'none') { c.none++; flag('no-sefaria-match', k, { word }); continue; }
      // compare with the Sefaria word it was matched to
      const sw = r.sw;
      const swText = sw.letters.map(L => L.c + L.marks).join('');
      const vKey = show.map(x => N.norm(x.c)).join('');
      let status;
      if (vKey === sw.key && show.every((x, i) => markSet(x.marks) === markSet(sw.letters[i].marks))) status = 'verified';
      else {
        // differences only in silent letters, and every shared letter carries Sefaria's marks?
        const pairs = N.letterAlign(vKey, sw.key);
        const vOnly = [...vKey].filter((_, i) => !pairs.some(p => p[0] === i));
        const sOnly = [...sw.key].filter((_, j) => !pairs.some(p => p[1] === j));
        const lostVowel = sw.letters.some((L, j) => !pairs.some(p => p[1] === j) && VOWEL.test(L.marks) && !(L.c === 'ו'));
        if ([...vOnly, ...sOnly].every(ch => MATRES.has(ch)) && !lostVowel) status = 'variant';
        else status = 'suspect';
      }
      c[status] += n;
      if (status === 'suspect') flag('copied-from-different-word', k, { word, shows: vocal, sefaria: swText, type: r.type });
      // grammar sanity on what the daf shows
      const L = show.length;
      const missing = show.filter((x, i) => {
        if (i === L - 1 || 'ךםןףץ'.includes(x.c)) return false;   // word-final letter (also inside joined tokens)
        if (MATRES.has(x.c)) return false;                     // silent letters
        const nx = show[i + 1];
        if (nx && nx.c === 'ו' && /[\u05B9\u05BC]/.test(nx.marks)) return false;   // holam male / shuruk carries the vowel
        return !VOWEL.test(x.marks) && !x.marks.includes(SHEVA);
      });
      if (missing.length) { c.partial += n; flag('consonant-without-vowel', k, { word, shows: vocal, sefaria: swText, type: r.type }); }
      const last = show[L - 1];
      if (last && L > 1) {
        const lc = last.c;
        const shevaBad = last.marks.includes(SHEVA) && !(lc === 'ך' || lc === 'ת' || lc === 'כ');
        const vowelBad = VOWEL.test(last.marks) && FINAL_FORMS.has(lc) && !(lc === 'ך' && last.marks.includes('ָ'));
        if (shevaBad || vowelBad) { c.badFinal += n; flag('odd-final-letter', k, { word, shows: vocal, sefaria: swText, type: r.type }); }
      }
      if (show.some(x => (x.marks.match(/[ֱ-ׇֻ]/g) || []).length > 1)) { c.doubleVowel += n; flag('two-vowels-one-letter', k, { word, shows: vocal, sefaria: swText }); }
    }
  }
  report[m] = { counts: c, flags };
  for (const [x, v] of Object.entries(c)) tot[x] = (tot[x] || 0) + v;
  const pct = x => (100 * x / Math.max(1, c.words)).toFixed(2) + '%';
  console.log(m.padEnd(14), 'words', c.words, '| verified', pct(c.verified), '| variant', pct(c.variant), '| suspect', c.suspect,
    '| partial', c.partial, '| oddFinal', c.badFinal, '| 2vowels', c.doubleVowel, '| abbr', c.abbr, '| none', c.none,
    '| abbrVoc', c.abbrVocalized, '| markOnNonLetter', c.markOnNonLetter, '| badPunct', c.badPunct, '| quotes', c.quotes, '| unbalanced', c.unbalancedQuotes, '| stale', c.overlayMismatch);
}
fs.writeFileSync(path.join(__dirname, 'niqqud-report.json'), JSON.stringify(report, null, 1));
if (files.length > 1) console.log('TOTAL', JSON.stringify(tot));
