#!/usr/bin/env node
/**
 * add-niqqud.js — build Vilna-daf niqqud + punctuation overlays from Sefaria's
 * vocalized Gemara (texts/03_Gemara/<M> Gemara Hebrew.json).
 *
 * Usage:  node --max-old-space-size=8192 tools/add-niqqud.js [Masechta ...]
 * Output: shas_niqqud/<Masechta>.json.gz   (loaded by vilna.js only when Niqqud is on)
 *
 * The Vilna text is never changed: only vowel marks are attached to existing glyphs,
 * and only "." / "," are added in the gap after a word.
 *
 * Format: { v:1, masechta, amudim: { "2a": { "<gemara line index>": {
 *            m: { "<glyph index in line.chars>": "<marks>" },
 *            p: [[<glyph index of the word's last letter>, "." | ","], ...] } } } }
 *
 * Matching, most to least strict (Sefaria is used wherever a word can be matched):
 *   1. exact letters (finals normalised), longest common subsequence over the amud ±1
 *   2. inside each unmatched stretch: close spellings (male/chaser, prefix ו, etc.),
 *      and words split across two Vilna tokens (end of line, gaps)
 *   Abbreviations (א"ר, ר"ל) and words with no close Sefaria match stay unvocalized.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const SHAS = path.join(ROOT, 'shas_json');
const GEM = path.join(ROOT, 'texts', '03_Gemara');
const OUT = path.join(ROOT, 'shas_niqqud');
const wanted = process.argv.slice(2);

const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const isLetter = c => c >= 'א' && c <= 'ת';
// vowels, dagesh, shin/sin dots, rafe, holam haser, kamatz katan, meteg (no maqaf / sof pasuq / punctuation)
const isMark = c => /[ְ-ׇֽֿׁׂׅׄ]/.test(c);
const norm = c => FINALS[c] || c;
const bare = w => [...w].filter(isLetter).map(norm).join('');
const dafToIdx = k => { const m = /^(\d+)([ab])$/.exec(k); return m ? (+m[1]) * 2 - 2 + (m[2] === 'b' ? 1 : 0) : -1; };
const fixNun = s => String(s || '').replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F]/g, 'נ');

/** Sefaria word → { letters:[{c,marks}], key, punct } */
function sefWord(tok) {
  const letters = []; let punct = '';
  for (const c of tok) {
    if (isLetter(c)) letters.push({ c: norm(c), marks: '' });
    else if (isMark(c) && letters.length) letters[letters.length - 1].marks += c;
  }
  // trailing punctuation after the last letter
  const bare = tok.replace(/[\u0591-\u05C7]/g, '');
  const tail = bare.slice(bare.search(/[א-ת][^א-ת]*$/) + 1);
  const head = bare.slice(0, Math.max(0, bare.search(/[א-ת]/)));
  if (/[.?!;]/.test(tail)) punct = '.';           // sentence end → "."
  else if (/:/.test(tail)) punct = ':';           // "." unless it introduces a quote (sefWords)
  else if (/,/.test(tail)) punct = ',';
  // quotation marks: ״ before the first letter opens, after the last letter closes
  // (a ״ between letters is an abbreviation, part of the word)
  const qOpen = /[״"“]/.test(head), qClose = /[״"”]/.test(tail);
  return { letters, key: letters.map(l => l.c).join(''), punct, qOpen, qClose };
}
function sefWords(cell) {
  const flat = x => Array.isArray(x) ? x.flatMap(flat) : (typeof x === 'string' ? [x] : []);
  const text = flat(cell).join(' ').replace(/<[^>]*>/g, ' ').replace(/[—–\-־]/g, ' ');
  const ws = text.split(/\s+/).map(sefWord).filter(w => w.key);
  // "דִּכְתִיב: ״…״" — the quote mark already shows the break, so the colon adds nothing
  ws.forEach((w, j) => { if (w.punct === ':') w.punct = (ws[j + 1] && ws[j + 1].qOpen) ? '' : '.'; });
  return ws;
}

/** Vilna tokens for one amud: words with glyph refs, in reading order.
 *  Each letter carries { li (gemara line index), gi (index in that line's chars) }. */
function vilnaWords(amud, vocab) {
  const lines = amud.gemara || [];
  const perLine = lines.map((ln, li) => {
    if (!Array.isArray(ln.chars) || !ln.chars.length) return null;
    const g = ln.chars.map((ch, gi) => ({ c: fixNun(ch.c), li, gi, x0: ch.x0, x1: ch.x1 }))
      .filter(o => o.c && !/\s/.test(o.c)).sort((a, b) => b.x0 - a.x0);
    if (!g.length) return null;
    const t = fixNun(ln.t).replace(/\s+/g, ' ').trim();
    const toks = [];
    if (t.replace(/ /g, '') === g.map(o => o.c).join('')) {
      let p = 0;
      for (const tok of t.split(' ')) { toks.push(g.slice(p, p + tok.length)); p += tok.length; }
    } else {
      // text and glyphs disagree: split by visible gaps between glyphs (letters inside a
      // word touch; word gaps can be as small as ~2pt on tight lines)
      const gapMin = 1.0;
      let cur = [g[0]];
      for (let q = 1; q < g.length; q++) {
        if (g[q - 1].x0 - g[q].x1 > gapMin) { toks.push(cur); cur = []; }
        cur.push(g[q]);
      }
      toks.push(cur);
    }
    return { ln, toks };
  });
  // Glue a word that the PDF split into two touching pieces of the same printed row
  // ("אנ" | "י" → אני, "הקב"" | "ה" → הקב"ה)
  for (let li = 0; li + 1 < perLine.length; li++) {
    const A = perLine[li], B = perLine[li + 1];
    if (!A || !B || !A.toks.length || !B.toks.length) continue;
    if (Math.abs(A.ln.y - B.ln.y) > 1.5 || Math.abs(A.ln.x0 - B.ln.x1) > 1.2) continue;
    const head = A.toks[A.toks.length - 1], tail = B.toks[0];
    if (head[head.length - 1].x0 - tail[0].x1 > 0.2 * (A.ln.sz || 13)) continue;   // real space at the seam
    // Some rows are stored one word per piece (all touching), so only glue when the join is
    // a real word: Sefaria has it and not both halves, or it completes an abbreviation (הקב"|ה)
    const k = g => g.filter(o => isLetter(o.c)).map(o => norm(o.c)).join('');
    const hk = k(head), tk = k(tail);
    const headTxt = head.map(o => o.c).join('');
    const abbrJoin = /["'״׳]$/.test(headTxt) && tk.length <= 2;
    const wordJoin = vocab && vocab.has(hk + tk) && !(vocab.has(hk) && vocab.has(tk));
    if (!abbrJoin && !wordJoin) continue;
    A.toks[A.toks.length - 1] = head.concat(tail); B.toks.shift();
  }
  const out = [];
  for (const L of perLine) if (L) for (const glyphs of L.toks) {
    const letters = glyphs.filter(o => isLetter(o.c));
    if (!letters.length) continue;
    const tok = glyphs.map(o => o.c).join('');
    const inner = tok.replace(/^[^\u05D0-\u05EA]+|[^\u05D0-\u05EA]+$/g, '');
    const abbr = /["'״׳]/.test(inner) || /^[\u05D0-\u05EA]+['׳"״]$/.test(tok.replace(/[.:,;?!)\]]+$/, ''));
    const vPunct = /[.:,;?!]$/.test(tok.replace(/[)\]]+$/, ''));
    const last = letters[letters.length - 1];
    const vQuote = /^[^\u05D0-\u05EA]*["״]/.test(tok);
    out.push({ li: last.li, letters, key: letters.map(o => norm(o.c)).join(''), abbr, vPunct, vQuote, lastGi: last.gi, firstLi: letters[0].li, firstGi: letters[0].gi });
  }
  return out;
}

/** LCS over keys → pairs [vi, si] */
function lcsPairs(A, B, eq) {
  const n = A.length, m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = eq(A[i], B[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (eq(A[i], B[j])) { pairs.push([i, j]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  return pairs;
}
/** letter-level LCS of two strings → pairs [i, j] and length */
function letterAlign(a, b) {
  const pairs = lcsPairs([...a], [...b], (x, y) => x === y);
  return pairs;
}
function similarity(a, b) {
  if (!a || !b) return 0;
  const k = letterAlign(a, b).length;
  return (2 * k) / (a.length + b.length);
}

const st = { words: 0, exact: 0, close: 0, split: 0, abbr: 0, none: 0, punct: 0 };
// When set (by tools/check-niqqud.js), every daf word's match is recorded here
let RECORD = null;
const rec = (type, words, sw) => { if (RECORD) RECORD.push({ type, words, sw }); };

/** Is it safe to copy Sefaria's marks onto Vilna letters spelled differently?
 *  Never if that could show a wrong reading:
 *   - a Sefaria letter with a vowel/sheva is missing from the middle of the Vilna word
 *     (קרית ← קְרִיאַת, כ|ישתא ← כְּנִישְׁתָּא)
 *   - an extra Vilna consonant would sit bare at the start or in the middle (כדאמר ← דְּאָמַר);
 *     extra silent letters (א ה ו י) and an extra final letter are fine
 *   - a final form ן ם ך ף ץ would get a full vowel (רבן ← רַבָּנַן) */
function safeCopy(vLetters, sw) {
  const vk = vLetters.map(o => norm(o.c)).join('');
  if (vk === sw.key) return true;
  const pairs = letterAlign(vk, sw.key);
  if (!pairs.length) return false;
  const vA = new Set(pairs.map(p => p[0])), sA = new Set(pairs.map(p => p[1]));
  const sN = sw.key.length, vN = vk.length;
  // the word's last letter must be Sefaria's last letter (endings change the vowels: עבודת ≠ עֲבוֹדָה)
  const lastPair = pairs[pairs.length - 1];
  if (lastPair[0] !== vN - 1) return false;
  for (let j = lastPair[1] + 1; j < sN; j++)          // Sefaria extras after it: silent and unmarked only
    if (!'אהוי'.includes(sw.key[j]) || sw.letters[j].marks) return false;
  // nothing extra before the Vilna's first letter; Sefaria may have a prefix (ו ה ב כ ל מ ש ד), never a lost נ
  if (pairs[0][0] !== 0) return false;
  for (let j = 0; j < pairs[0][1]; j++) if (!'והבכלמשד'.includes(sw.key[j])) return false;
  // middle: a missing Sefaria letter only if silent and unmarked (not כּוּלּוֹ → כלו, not רַבֵּינוּ → רבי|ו)
  for (let j = pairs[0][1] + 1; j < lastPair[1]; j++)
    if (!sA.has(j) && (!'אהוי'.includes(sw.key[j]) || sw.letters[j].marks)) return false;
  // an extra Vilna letter in the middle only if it is a silent letter (male spelling)
  for (let i = 1; i < vN - 1; i++) if (!vA.has(i) && !'אהוי'.includes(vk[i])) return false;
  // a final form never takes a full vowel (רבן ← רַבָּנַן)
  for (const [vi, si] of pairs) {
    const c = vLetters[vi].c;
    if ('ןםךףץ'.includes(c) && /[\u05B1-\u05BB\u05C7]/.test(sw.letters[si].marks) && !(c === 'ך' && /\u05B8/.test(sw.letters[si].marks))) return false;
  }
  return true;
}
/** several Sefaria words as one (for Vilna tokens printed without spaces) */
function joinSef(ws) {
  return { letters: ws.flatMap(w => w.letters), key: ws.map(w => w.key).join(''), punct: ws[ws.length - 1].punct };
}

/** record niqqud for Vilna letters from a Sefaria word, letter-aligned */
function transfer(res, vLetters, sw) {
  const vk = vLetters.map(o => norm(o.c)).join('');
  const pairs = vk === sw.key ? [...vk].map((_, i) => [i, i]) : letterAlign(vk, sw.key);
  let n = 0;
  for (const [vi, si] of pairs) {
    const marks = sw.letters[si].marks;
    if (!marks) continue;
    const L = vLetters[vi];
    const e = res[L.li] || (res[L.li] = { m: {}, p: [] });
    e.m[L.gi] = marks; n++;
  }
  return n;
}
// Punctuation is decided after matching (quotes must be placed in pairs): HITS remembers
// which Sefaria words (first..last) each Vilna word took its letters from.
let HITS = [];
function addPunct(res, vw, sw, wFirst, wLast) { HITS.push({ vw, wFirst, wLast }); }
function placePunct(res, W) {
  const byFirst = new Map(), byLast = new Map();
  for (const h of HITS) { byFirst.set(h.wFirst, h); byLast.set(h.wLast, h); }
  const put = (li, item) => { const e = res[li] || (res[li] = { m: {}, p: [] }); e.p.push(item); st.punct++; };
  // quotes: pair each opening ״ with the next closing ״ in Sefaria; show both or neither
  const closes = new Set();
  for (let a = 0; a < W.length; a++) {
    if (!W[a].qOpen) continue;
    let b = a; while (b < W.length && !W[b].qClose) b++;
    if (b >= W.length || b - a > 60) continue;
    const ho = byFirst.get(a), hc = byLast.get(b);
    if (!ho || !hc || ho.vw.vQuote) { a = b; continue; }
    put(ho.vw.firstLi, [ho.vw.firstGi, '״', 'o']);
    closes.add(hc);
    a = b;
  }
  for (const h of HITS) {
    if (closes.has(h)) put(h.vw.li, [h.vw.lastGi, '״']);
    const p = W[h.wLast].punct;
    if (p && !h.vw.vPunct) put(h.vw.li, [h.vw.lastGi, p]);
  }
}

function doAmud(amud, S, i) {
  const W = [i - 1, i, i + 1].flatMap(n => (S[n] ? sefWords(S[n]) : []));
  const V = vilnaWords(amud, new Set(W.map(w => w.key)));
  if (!V.length) return null;
  const res = {};
  HITS = [];
  st.words += V.length;
  const pairs = lcsPairs(V, W, (v, s) => !v.abbr && v.key === s.key);
  const used = new Set();
  for (const [vi, si] of pairs) {
    transfer(res, V[vi].letters, W[si]);
    addPunct(res, V[vi], W[si], si, si); used.add(vi); st.exact++; rec('exact', [V[vi]], W[si]);
  }
  // Gaps between anchors: close spellings and split words
  const anchors = [[-1, -1], ...pairs, [V.length, W.length]];
  for (let k = 0; k + 1 < anchors.length; k++) {
    const [va, sa] = anchors[k], [vb, sb] = anchors[k + 1];
    let s = sa + 1;
    for (let v = va + 1; v < vb; v++) {
      const vw = V[v];
      if (vw.abbr) { st.abbr++; rec('abbr', [vw], null); continue; }
      let done = false;
      // (a) this Vilna word + the next one = one Sefaria word (split / end-of-line)
      if (v + 1 < vb && !V[v + 1].abbr) {
        const joined = vw.key + V[v + 1].key;
        for (let q = s; q < sb && q < s + 3 && !done; q++) {
          const both = vw.letters.concat(V[v + 1].letters);
          if ((W[q].key === joined || (joined.length >= 4 && similarity(joined, W[q].key) >= 0.85)) && safeCopy(both, W[q])) {
            transfer(res, vw.letters.concat(V[v + 1].letters), W[q]); addPunct(res, V[v + 1], W[q], q, q); HITS[HITS.length - 1].vw = Object.assign({}, V[v + 1], { firstLi: vw.firstLi, firstGi: vw.firstGi });
            st.split += 2; rec('split', [vw, V[v + 1]], W[q]); s = q + 1; v++; done = true;
          }
        }
      }
      // (b) a Vilna token printed without spaces = several Sefaria words in a row
      if (!done && vw.key.length >= 4) {
        for (let q = s; q < sb && q < s + 3 && !done; q++) {
          let acc = '';
          for (let r = q; r < sb && r < q + 8; r++) {
            acc += W[r].key;
            if (acc.length > vw.key.length) break;
            if (r > q && acc === vw.key) {
              transfer(res, vw.letters, joinSef(W.slice(q, r + 1))); addPunct(res, vw, W[r], q, r);
              st.close++; rec('joined', [vw], joinSef(W.slice(q, r + 1))); s = r + 1; done = true; break;
            }
          }
        }
      }
      // (c) close spelling of one Sefaria word nearby
      if (!done) {
        let best = -1, bs = 0;
        for (let q = s; q < sb && q < s + 4; q++) {
          const sim = similarity(vw.key, W[q].key);
          const need = Math.min(vw.key.length, W[q].key.length) <= 2 ? 1 : (vw.key.length <= 3 ? 0.8 : 0.75);
          if (sim >= need && sim > bs && safeCopy(vw.letters, W[q])) { bs = sim; best = q; }
        }
        if (best >= 0) {
          transfer(res, vw.letters, W[best]);
          addPunct(res, vw, W[best], best, best); st.close++; rec('close', [vw], W[best]); s = best + 1; done = true;
        }
      }
      if (!done) { st.none++; rec('none', [vw], null); }
    }
  }
  placePunct(res, W);
  for (const e of Object.values(res)) { if (!e.p || !e.p.length) delete e.p; }
  return res;
}

module.exports = { vilnaWords, sefWords, doAmud, dafToIdx, stats: st, setRecord: r => { RECORD = r; }, letterAlign, similarity, norm, isLetter };
if (require.main !== module) return;

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);
const files = fs.readdirSync(SHAS).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  .filter(m => !wanted.length || wanted.includes(m)).sort();
const total = {};
for (const m of files) {
  for (const k of Object.keys(st)) st[k] = 0;
  const J = JSON.parse(fs.readFileSync(path.join(SHAS, m + '.json'), 'utf8'));
  const S = JSON.parse(fs.readFileSync(path.join(GEM, m + ' Gemara Hebrew.json'), 'utf8')).text;
  const out = { v: 1, masechta: m, source: 'Sefaria William Davidson vocalized Gemara', amudim: {} };
  for (const [k, a] of Object.entries(J.amudim || {})) {
    const r = doAmud(a, S, dafToIdx(k));
    if (r && Object.keys(r).length) out.amudim[k] = r;
  }
  const gz = zlib.gzipSync(Buffer.from(JSON.stringify(out), 'utf8'), { level: 9 });
  fs.writeFileSync(path.join(OUT, m + '.json.gz'), gz);
  const pct = x => (100 * x / Math.max(1, st.words)).toFixed(1) + '%';
  console.log(m.padEnd(14), 'words', st.words, '| exact', pct(st.exact), '| close', pct(st.close), '| split', pct(st.split),
    '| abbrev', pct(st.abbr), '| none', pct(st.none), '| vocalized', pct(st.exact + st.close + st.split), '| punct', st.punct, '|', (gz.length / 1024).toFixed(0) + ' KB');
  for (const [x, v] of Object.entries(st)) total[x] = (total[x] || 0) + v;
}
if (files.length > 1) console.log('TOTAL vocalized', (100 * (total.exact + total.close + total.split) / total.words).toFixed(1) + '%', 'abbrev', (100 * total.abbr / total.words).toFixed(1) + '%', 'none', (100 * total.none / total.words).toFixed(1) + '%', 'punct', total.punct);
