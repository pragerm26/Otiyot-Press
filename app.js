// Otiyot+ Press — app logic. Plain JS, runs from file:// in Chrome/Edge.

/* ───────── Pure logic (no DOM) ───────── */
// Base niqqud always shown in the main panel
const NIKUD_BASE = [
  { k: 'shva_na',   n: 'Shva Na',   c: '#cc0000', m: '\u05B0' },
  { k: 'shva_nach', n: 'Shva Nach', c: '#ff88aa', m: '\u05B0' },
  { k: 'hiriq',     n: 'Chirik',    c: '#ff9900', m: '\u05B4' },
  { k: 'tsere',     n: 'Tzeirei',    c: '#cccc00', m: '\u05B5' },
  { k: 'segol',     n: 'Segol',     c: '#00cc00', m: '\u05B6' },
  { k: 'patach',    n: 'Patach',    c: '#6aa84f', m: '\u05B7' },
  { k: 'kamatz',    n: 'Kamatz',    c: '#6fa8dc', m: '\u05B8' },
  { k: 'holam',     n: 'Cholam',    c: '#0000ff', m: '\u05B9' },
  { k: 'kubutz',    n: 'Kubutz',    c: '#9900ff', m: '\u05BB' },
  { k: 'dagesh',    n: 'Dagesh',    c: '#ff00ff', m: '\u05BC' }
];
// Advanced distinctions — only appear in the Advanced dropdown
const NIKUD_ADV = [
  { k: 'kamatz_katan', n: 'Kamatz Katan', c: '#1a5276', m: '\u05B8' }, // told apart by katanLetters()
  { k: 'hataf_patach', n: 'Chataf Patach', c: '#4caf50', m: '\u05B2' },
  { k: 'hataf_segol',  n: 'Chataf Segol',  c: '#8bc34a', m: '\u05B1' },
  { k: 'hataf_kamatz', n: 'Chataf Kamatz', c: '#009688', m: '\u05B3' }
];
const NIKUD = [...NIKUD_BASE, ...NIKUD_ADV];
const TROPES = [
  { k: 'etnachta',   n: 'Etnachta',    c: '#e5484d', m: '\u0591' },
  { k: 'segol_t',    n: 'Segol',       c: '#ff6d00', m: '\u0592' },
  { k: 'shalshelet', n: 'Shalshelet',  c: '#8d5524', m: '\u0593' },
  { k: 'zaqef_q',    n: 'Zaqef Qatan', c: '#ff9900', m: '\u0594' },
  { k: 'zaqef_g',    n: 'Zaqef Gadol', c: '#cccc00', m: '\u0595' },
  { k: 'tipcha',     n: 'Tipcha',      c: '#00cc00', m: '\u0596' },
  { k: 'revia',      n: 'Revia',       c: '#29abe2', m: '\u0597' },
  { k: 'ole',        n: 'Ole',         c: '#c45c26', m: '\u0598' },
  { k: 'pashta',     n: 'Pashta',      c: '#6fa8dc', m: '\u0599' },
  { k: 'yetiv',      n: 'Yetiv',       c: '#6aa84f', m: '\u059A' },
  { k: 'tevir',      n: 'Tevir',       c: '#9900ff', m: '\u059B' },
  { k: 'geresh',     n: 'Geresh',      c: '#ff00ff', m: '\u059C' },
  { k: 'geresh_m',   n: 'Geresh M.',   c: '#d500f9', m: '\u059D' },
  { k: 'gershayim',  n: 'Gershayim',   c: '#e8b840', m: '\u059E' },
  { k: 'qarney',     n: 'Qarney Para', c: '#795548', m: '\u059F' },
  { k: 'telisha_g',  n: 'Telisha G.',  c: '#6f42c1', m: '\u05A0' },
  { k: 'pazer',      n: 'Pazer',       c: '#00bcd4', m: '\u05A1' },
  { k: 'atnah_h',    n: 'Atnah Haf.',  c: '#e91e63', m: '\u05A2' },
  { k: 'munach',     n: 'Munach',      c: '#a3d977', m: '\u05A3' },
  { k: 'mahpach',    n: 'Mahpach',     c: '#ff88aa', m: '\u05A4' },
  { k: 'mercha',     n: 'Mercha',      c: '#cc0000', m: '\u05A5' },
  { k: 'mercha_k',   n: 'Mercha Kef.', c: '#b71c1c', m: '\u05A6' },
  { k: 'darga',      n: 'Darga',       c: '#555555', m: '\u05A7' },
  { k: 'qadma',      n: 'Qadma',       c: '#0000ff', m: '\u05A8' },
  { k: 'telisha_q',  n: 'Telisha Q.',  c: '#999999', m: '\u05A9' },
  { k: 'yerach',     n: 'Yerach',      c: '#607d8b', m: '\u05AA' },
  { k: 'ole_v',      n: 'Ole veYored', c: '#ff5722', m: '\u05AB' },
  { k: 'iluy',       n: 'Iluy',        c: '#009688', m: '\u05AC' },
  { k: 'dehi',       n: 'Dehi',        c: '#3f51b5', m: '\u05AD' },
  { k: 'zarqa',      n: 'Zarqa',       c: '#0d2340', m: '\u05AE' }
];
const MARK_KEY = {
  '\u05B1': 'hataf_segol', '\u05B2': 'hataf_patach', '\u05B3': 'hataf_kamatz',
  '\u05B4': 'hiriq', '\u05B5': 'tsere',
  '\u05B6': 'segol', '\u05B7': 'patach', '\u05B8': 'kamatz', '\u05C7': 'kamatz',
  '\u05B9': 'holam', '\u05BA': 'holam', '\u05BB': 'kubutz', '\u05BC': 'dagesh'
};
const TROPE_KEY = Object.fromEntries(TROPES.map(t => [t.m, t.k]));
const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
/** When true, clusterKeys gives kamatz katan and the ḥatafim keys of their own. */
let useAdvancedNikud = false;
/** When true, clusterSpans adds the layers for a column whose vowels come from a second font
 *  (the Niqqud font): its vowels and dagesh drawn on their own, and a name for the kind of letter. */
let useNkFont = false;
/** Niqqud font: each kind of pointed letter (its letter with any shin/sin dot, dagesh or not, and its
 *  other marks) gets a class name once (nq0, nq1, …), so the styles can move its vowels to where the
 *  column's own font would put them. Grows as new kinds are drawn; render() restyles after drawing. */
const NK_SPOT = new Map();
function nkSpot(base, dag, vg) {
  const key = base + (dag ? '\u05BC' : '') + '|' + vg;
  let s = NK_SPOT.get(key);
  if (!s) { s = { id: 'nq' + NK_SPOT.size, base, dag, vg }; NK_SPOT.set(key, s); }
  return s.id;
}
const normRoot = s => [...s].map(c => FINAL[c] || c).join('');
// U+034F (combining grapheme joiner) sits inside words in this Tanach text: the hidden ִ of
// יְרוּשָׁלַ͏ִם, the double vowels of the Aseret HaDibrot. It is part of the word, not a break.
const WORD_RE = /(?:[\u05D0-\u05EA][\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u034F]*)+/g;
const CL_RE = /([\u05D0-\u05EA])([\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u034F]*)/g;
const TROPE_RE = /[\u0591-\u05AF]/;
const STAM_RE = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u034F]/g; // niqqud + trope, keeps maqaf / sof pasuk
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const stripMarks = s => s.replace(/[\u0591-\u05C7]/g, '');

function clusters(word) { return [...word.matchAll(CL_RE)].map(m => ({ b: m[1], marks: [...m[2]] })); }

// ── Kamatz katan and shva na (check with tools/eval-niqqud.js after any change) ──
/** The word is from Tanach. Its text marks every kamatz katan itself (ׇ), and a meteg before a shva opens the syllable
 *  (a ga'ya). Elsewhere the word list and the rule find a kamatz katan that isn't marked, and a meteg only shows the stress. */
let tanachMarks = false;
/** Words the rule gets wrong (rootcvs/kamatz-katan.json, built by tools/build-kamatz.js): spelling → its kamatz katan letters. */
let KATAN_WORDS = new Map();
const SHVA = '\u05B0', KAMATZ = '\u05B8', KATAN = '\u05C7', DAGESH = '\u05BC', METEG = '\u05BD';
const BGDKFT = 'בגדכפת';
const hasMark = (c, m) => !!c && c.marks.includes(m);
/** A letter with no vowel and no shva: a vowel letter, or the silent end of a word. */
const noVowel = c => !c.marks.some(m => (m >= '\u05B0' && m <= '\u05BC') || m === KATAN);
const allKamatz = w => w.replace(/\u05C7/g, KAMATZ);
/** A word's letters, vowels and dagesh in a fixed order; not its first letter's dagesh, which a prefix changes. */
const pointed = cl => cl.map((c, i) => c.b + c.marks.filter(m => ((m >= '\u05B0' && m <= DAGESH) || m === KATAN || m === '\u05C1' || m === '\u05C2') && (i || c.b === 'ו' || m !== DAGESH))
  .map(m => m === '\u05BA' ? '\u05B9' : m).sort((a, b) => (allKamatz(a) < allKamatz(b) ? -1 : 1)).join('')).join('');
const pointedWord = w => pointed(clusters(w));
function setKatanWords(list) {
  KATAN_WORDS = new Map(list.map(w => [allKamatz(w), clusters(w).flatMap((c, i) => hasMark(c, KATAN) ? [i] : [])]));
}
/** כָּל with any prefixes: always kamatz katan. */
const isKol = cl => { const n = cl.length; return n > 1 && cl[n - 1].b === 'ל' && cl[n - 2].b === 'כ' && noVowel(cl[n - 1]) && cl.slice(0, -2).every(c => 'ושהבלמד'.includes(c.b) && !noVowel(c)); };
/** The rule: a kamatz before a ḥataf kamatz (צָהֳרַיִם; not the article's: הָעֳנִי), before a shva that a dagesh kal follows
 *  (קָרְבָּן), or in a noun or infinitive with an ending: לְשָׁמְרוֹ, גָּדְלָם, זָכְרֵנוּ (not with ר, where it may be בָּרְכֵנוּ). */
const OWN_ENDING = /^[\u05D0-\u05EA](?:ו\u05B9|\u05B9ו|\u05B8ה\u05BC|\u05B8[םן]|\u05B5(?:נו\u05BC|נ\u05B4י|הו\u05BC|ם)|\u05B6ך\u05B8)$/;
function katanByRule(cl, i) {
  const n = cl[i + 1], a = cl[i + 2];
  if (hasMark(n, '\u05B3')) return !(i === 0 && cl[i].b === 'ה');
  if (!hasMark(n, SHVA) || !a) return false;
  return (hasMark(a, DAGESH) && 'בגדכפ'.includes(a.b)) ||   // not ת: שָׁמָרְתָּ
    (hasMark(a, SHVA) && cl.length > i + 3) ||              // קָדְשְׁךָ
    (n.b !== 'ר' && cl.length > i + 3 && OWN_ENDING.test(pointed([{ b: 'א', marks: [] }, ...cl.slice(i + 2)]).slice(1).replace(/[\u05C1\u05C2]/g, '')));
}
/** Which of a word's letters have a kamatz katan. */
function katanLetters(cl) {
  const out = new Set();
  cl.forEach((c, i) => { if (hasMark(c, KATAN)) out.add(i); });
  if (isKol(cl) && hasMark(cl[cl.length - 2], KAMATZ)) out.add(cl.length - 2);
  if (tanachMarks || out.size || !cl.some(c => hasMark(c, KAMATZ))) return out;
  for (let p = 0; p <= 3 && cl.length - p >= 2; p++) {   // the word, then the word without its prefixes
    if (p && !'ושהבכלמד'.includes(cl[p - 1].b)) break;
    const hit = KATAN_WORDS.get(pointed(cl.slice(p)));
    // a short last syllable (אֱמׇר־נָא) is no guide to a longer word (מַאֲמָר)
    if (hit && !(p && hit.includes(cl.length - p - 2) && noVowel(cl[cl.length - 1]))) { hit.forEach(i => out.add(i + p)); return out; }
  }
  cl.forEach((c, i) => { if (hasMark(c, KAMATZ) && katanByRule(cl, i)) out.add(i); });
  return out;
}

// Words whose shva the rules below can't tell, by their vowels (no dagesh)
const shvaWords = list => new RegExp('(?:' + list.map(w => pointedWord(w).replace(/\u05BC/g, '')).join('|') + ')');
/** A long vowel that is stressed and closed: לָ֫יְלָה, אָ֫רְצָה. The shva is nach. */
const SHUT_LONG = shvaWords(['לָיְלָה', 'בָיְתָה', 'מָוְתָה', 'מִצְרָיְמָה', 'אָרְצָה', 'קֵדְמָה', 'הָלְאָה']);
/** After a prefix's patach, but the מ or י is not a word's own beginning: לַיְלָה, הַמְצָאָה. Nach. */
const SHUT_PREFIX = shvaWords(['לַיְל', 'בַיְת', 'הַיְתִי', 'הַמְלָכָה', 'הַמְצָא', 'הַמְחָאָ', 'הַמְשָׁכָ', 'הַמְטָרָ', 'הַמְלָטָ']);
/** A dagesh chazak that dropped out before a shva: וַיִּסְעוּ, מְבַקְשִׁים, כִּסְאוֹ, הַלְוִיִּם. Na. The | stands after the shva. */
const LOST_DAGESH = new RegExp([...'יתנא'].flatMap(p => [p + 'ִסְ|ע', p + 'ִקְ|ח', p + 'ִשְׂ|א']).concat('בַקְ|ש', 'כִסְ|א', 'מִלְ|מַעְ', 'מִקְ|צֵ', 'מִקְ|צָת', 'הַלְ|וִ')
  .map(w => w.split('|').map(pointedWord).join('\\|')).join('|'));
/** The Mishna and the Gemara write a short vowel full as well (טוּמְאָה, שׁוּלְחָן, דִילְמָא: nach). There a full one is long
 *  only before a soft בגדכפת (טוּבְךָ, מַלְכוּתְךָ), which shows the shva is na, and in these words. */
const LONG_FULL = /[יתנא]י(?:רא|רש|שנ|גע)[ויה]|[הי]ו(?:רמ|זל|קר|דח)[וה]$|[יתנ]וכלו$|פינחס$|סיסרא$|נינוה$/;
/** יִֽרְאוּ (they fear), יִֽישְׁנוּ: a ga'ya stands for the missing י of a long ḥirik. */
const GAYA_HIRIK = /^ו?[יתנא](?:רא|רש|שנ)ו/;
/**
 * Shva na or nach, as it is taught (א ב ג ד ה), with the cases where the rule of thumb goes wrong:
 *   א  the first letter of a word: na.            The last letter, or the two last ones: nach.
 *   ב  the second of two in a row: na (the first: nach).
 *   ג  after a long vowel (kamatz gadol, tzere, cholam, shuruk, ḥirik with י): na. Not after the shuruk of
 *      "and" (וּבְנֵי), a kamatz katan (חָכְמָה), or a long vowel that is stressed and closed (לָ֫יְלָה, תִּשְׁמֹ֫רְנָה).
 *   ד  a letter with a dagesh: na.                Before a letter with a dagesh kal: nach (קָרְבָּן, שָׁמָרְתִּי).
 *   ה  the first of two like letters: na.         Under א ה ח ע: nach (יִהְיֶה, יָדַעְנוּ).
 *   and where a dagesh dropped out: na (וַיְהִי, הַמְדַבֵּר, מְבַקְשִׁים).
 */
function shvaKey(cl, i, katan = katanLetters(cl)) {
  const NA = 'shva_na', NACH = 'shva_nach', c = cl[i], n = cl[i + 1], end = cl[cl.length - 1];
  if (i === 0) return NA;
  // a bare א at the end is silent: וַיַּרְא, שָׁוְא
  if (i >= cl.length - 1 - (end.b === 'א' && noVowel(end) ? 1 : 0) || hasMark(n, SHVA)) return NACH;
  if (hasMark(c, DAGESH) || hasMark(cl[i - 1], SHVA)) return NA;
  if (hasMark(n, DAGESH) && BGDKFT.includes(n.b)) return NACH;
  if ((FINAL[c.b] || c.b) === (FINAL[n.b] || n.b)) return NA;
  if ('אהחע'.includes(c.b)) return NACH;
  // the vowel before it, past a vowel letter: בֵּיתְךָ, יְדִידְךָ, רֹאשְׁךָ
  let j = i - 1;
  const helper = j > 0 && 'איוה'.includes(cl[j].b) && noVowel(cl[j]) ? cl[j--].b : '';
  const v = cl[j], gaya = tanachMarks && hasMark(v, METEG);
  const shuruk = v.b === 'ו' && hasMark(v, DAGESH) && !v.marks.some(m => m >= '\u05B0' && m <= '\u05BB');
  if (shuruk && j === 0) return gaya ? NA : NACH;
  const kamatz = hasMark(v, KAMATZ) && !katan.has(j), tzCh = hasMark(v, '\u05B5') || hasMark(v, '\u05B9') || hasMark(v, '\u05BA');
  const word = pointed(cl).replace(/\u05BC/g, ''), bare = cl.map(x => FINAL[x.b] || x.b).join('');
  const full = shuruk || (hasMark(v, '\u05B4') && helper === 'י');
  if (full && !tanachMarks && !BGDKFT.includes(FINAL[n.b] || n.b) && !LONG_FULL.test(bare)) return NACH;
  if (full || kamatz || tzCh) {
    const left = cl.length - 1 - i, own = n.b === 'נ' && left === 2;
    if (own && tzCh && cl[i + 2].b === 'ה') return NACH;                                         // תִּשְׁמֹרְנָה, לֵכְנָה
    if (own && kamatz && cl[i + 2].b === 'ו' && hasMark(cl[j - 1], KAMATZ)) return NACH;         // שָׁמָרְנוּ (but נָתְנוּ is na)
    return SHUT_LONG.test(word) ? NACH : NA;
  }
  if (hasMark(v, '\u05B7')) {
    if (gaya) return n.b === 'נ' && i + 3 === cl.length && cl[i + 2].b === 'ה' ? NACH : NA;       // not תִּשָּׁאַֽרְנָה
    if (j === 0 && v.b === 'ו' && c.b === 'י') return NA;                                        // וַיְהִי
    const before = cl.slice(0, j), pre = 'הלבכ'.includes(v.b) && before.every(x => 'ושכ'.includes(x.b) || (x.b === 'מ' && hasMark(x, '\u05B5')));
    if (pre && (c.b === 'מ' || c.b === 'י') && !SHUT_PREFIX.test(word)) return NA;               // הַמְדַבֵּר, לַמְנַצֵּחַ, הַיְאֹר
  } else if (gaya && hasMark(v, '\u05B4') && GAYA_HIRIK.test(bare)) return NA;
  return LOST_DAGESH.test((pointed(cl.slice(0, i + 1)) + '|' + pointed(cl.slice(i + 1))).replace(/\u05BC/g, '')) ? NA : NACH;
}

function clusterKeys(cl) {
  const katan = katanLetters(cl);
  cl.forEach((c, i) => {
    let key = null;
    for (const m of c.marks) {
      const k = MARK_KEY[m];
      if (k && k !== 'dagesh') { key = k; break; }
    }
    if (!key && c.marks.includes(SHVA)) key = shvaKey(cl, i, katan);
    // Shuruk: וּ (vav + dagesh, no other vowel) → kubutz color, not dagesh
    if (!key && c.marks.includes(DAGESH)) key = (c.b === 'ו') ? 'kubutz' : 'dagesh';
    if (useAdvancedNikud) {
      if (key === 'kamatz' && katan.has(i)) key = 'kamatz_katan';
    } else {
      // Advanced off: ḥatafim take the colour of their parent vowel, and kamatz katan of kamatz
      if (key === 'hataf_patach') key = 'patach';
      else if (key === 'hataf_segol') key = 'segol';
      else if (key === 'hataf_kamatz') key = 'kamatz';
    }
    c.key = key;
  });
}

// ── Shoresh matching ──────────────────────────────────────────────────────
// Two layers:
//   1. Exact form→root index built from Root-Binyan Examples CSV (primary).
//   2. Improved heuristic subsequence matcher (fallback for unseen forms).
//
// The heuristic fixes the old SUF bug (finals were never normalized), tightens
// scoring, respects prefix order, and adds weak-root patterns (missing first /
// middle / last radical).

const PRE_LETTERS = new Set([...'ושהבכלמאיתנדק']); // + future-tense איתנ, Aramaic ד (דְּאָמַר) and ק (קָאָמַר)
// Endings after the root. Biblical first, then the Mishnah's and the Talmud's (אוֹמְרִין, הִלְכְתָא,
// אָמְרִינַן, קְדוּשָּׁתֵיהּ …), which Rashi and Tosafot use too.
const SUF_RAW = ['', 'ה', 'ו', 'י', 'כ', 'ם', 'ן', 'ת', 'ים', 'ות', 'הו', 'הם', 'הן',
  'ני', 'נו', 'כם', 'כן', 'תי', 'תם', 'תן', 'יו', 'יה', 'ינו', 'יהם', 'יהן', 'תיו',
  'תה', 'תיך', 'תינו', 'תיכם', 'תיהם', 'ך', 'נו', 'כם', 'כן', 'הן',
  'ין', 'ית', 'יות', 'יך', 'יכם', 'תו', 'תך', 'ותיו', 'ותיה', 'ותם', 'ותיהם', 'ותינו', 'ותיך',
  'א', 'תא', 'יא', 'ותא', 'יתא', 'נא', 'ינן', 'נן', 'יהו', 'ייהו', 'נהו', 'ינהו', 'הון', 'כון', 'תיה'];
// Normalize finals so ם/ן/ך etc. match the consonant skeleton we store in data-c
const SUF = new Set(SUF_RAW.map(s => [...s].map(c => FINAL[c] || c).join('')));
const WEAK = new Set([...'אהוינתמי']);
const MAX_EXTRA = 2; // tightened from 3 — fewer false positives
const MAX_SCORE = 10; // reject matches whose best score exceeds this
function combos(n, L, cb) {
  const idx = [];
  (function go(s) {
    if (idx.length === L) { cb(idx.slice()); return; }
    for (let i = s; i < n; i++) { idx.push(i); go(i + 1); idx.pop(); }
  })(0);
}

// Read as one prefix at the "that" level: כְּשֶׁ, מִשֶּׁ, בְּשֶׁ, לִכְשֶׁ, מִכְּשֶׁ ("when", "from when" …) and
// Aramaic כַּד / מִדְּ ("as", "since": כִּדְאָמַר, מִדְּקָאָמַר)
const PRE_UNITS = ['לכש', 'מכש', 'כש', 'מש', 'בש', 'כד', 'מד'];
/** Is pref a legal run of prefixes? In order: ו → one "that" (ש, ד or a unit above) → Aramaic ק (only
 *  right before the root's א: קָאָמַר) → a preposition ב כ ל מ (two only as מִבְּ, מִכְּ, מִלְּ, לְמִ) → the
 *  article ה; or, instead of a preposition and article, one future-tense letter א י ת נ.
 *  `next` = the letter after the prefixes, when known. */
function legalPrefix(pref, next) {
  if (!pref) return true;
  let last = -1, prep = '', that = '';
  for (let i = 0; i < pref.length;) {
    const c = pref[i];
    const unit = last < 1 ? PRE_UNITS.find(u => pref.startsWith(u, i)) : null;
    let o;
    if (unit) { o = 1; that = unit; i += unit.length; }
    else {
      o = c === 'ו' ? 0 : (c === 'ש' || c === 'ד') ? 1 : c === 'ק' ? 1.5 : 'בכלמ'.includes(c) ? 2 : c === 'ה' ? 3 : 'איתנ'.includes(c) ? 4 : -1;
      if (o < 0) return false;
      if (o === 1) that = c;
      i++;
    }
    if (o < last || (o === last && o !== 2)) return false;
    if (o === 1.5 && (i < pref.length || next !== 'א')) return false;
    if (o === 2) {
      if (prep && !(prep === 'מ' && 'בכל'.includes(c)) && !(prep === 'ל' && c === 'מ')) return false;
      prep += c;
    }
    if (o === 3 && /ד$/.test(that)) return false;   // Aramaic has no ה article (דְּהַבָא)
    if (o === 4 && last >= 2) return false;         // לְיִ…, הַתִּ… are not prefixes
    last = o;
  }
  return true;
}
/** Can the first p letters of a pointed word be prefixes, by their vowels? (segs = each letter's marks from
 *  vowelKey, null when unpointed.) A preposition ב כ ל or Aramaic ד has a vowel of its own, never holam or kubutz;
 *  the conjunction ו has one too, never holam (וֹ is a vowel letter); the relative ש is שֶׁ / שַׁ / שָׁ with a shin
 *  dot (מִשְׁקָלָהּ is not מִשֶּׁ + קלל). מ ה and the future-tense letters double as the word's own letters
 *  (מְדַבֵּר, הִקְדִּישׁ), so their vowels say nothing. */
function prefixMarksOk(cons, p, segs) {
  if (!segs) return true;
  for (let k = 0; k < p; k++) {
    const c = cons[k], m = segs[k] || '';
    if ('בכלד'.includes(c) && (!/[\u05B0-\u05B8]/.test(m) || /[\u05B9\u05BB]/.test(m))) return false;
    if (c === 'ו' && (!m || m.includes('\u05B9'))) return false;
    if (c === 'ש' && (!/[\u05B6-\u05B8]/.test(m) || m.includes('\u05C2'))) return false;
  }
  return true;
}
/** Is the letter at word position i a vowel letter (no vowel of its own)? A ו may carry its holam or shuruk
 *  dot; a י nothing. Unpointed words: yes; and a doubled יי / וו, the later spelling of one consonant
 *  (נִתְיַישֵּׁב, מְחוּיָּיב), is not judged. */
function isMater(cons, segs, i) {
  const c = cons[i];
  if (!segs || cons[i - 1] === c || cons[i + 1] === c) return true;
  return !(c === 'ו' ? /[\u05B0-\u05B8\u05BB]/ : /[\u05B0-\u05BB]/).test(segs[i] || '');
}

/**
 * Classify a root into traditional weak categories based on its letters.
 * Only these categories generate dropped-radical variants — strong roots never do.
 */
function weakClasses(t) {
  const cls = new Set();
  if (t.length < 3) return cls;
  const a = t[0], b = t[1], c = t[t.length - 1];
  if (a === 'נ') cls.add('pn');           // פ"נ
  if (a === 'י' || a === 'ו') cls.add('py'); // פ"י / פ"ו
  // ע"ו / ע"י — not ל"ה roots, whose ו / י is a real letter (הָיָה, חָיָה, צִוָּה)
  if (t.length === 3 && (b === 'ו' || b === 'י') && c !== 'ה') cls.add('ay');
  if (c === 'ה') cls.add('lh');            // ל"ה
  if (c === 'א') cls.add('la');            // ל"א
  if (t.length === 3 && b === c) cls.add('aa'); // ע"ע
  if (t === 'לקח') cls.add('pn');           // לקח loses its ל like a פ"נ root (קַח, יִקַּח, מִקָּח)
  return cls;
}

// What may surround a root worn down to two letters, by the letter it lost. `verb` = after a future-tense
// letter (יִפֹּל, וַיָּקָם, וַיִּבֶן); `bare` = after nothing or ו / ש / ה (קָם, שֶׁקָּמוּ, בָּנִיתִי, שְׁבוּ);
// `prep` = after ב כ ל מ, only the infinitive (לָשֶׁבֶת, לִבְנוֹת).
const STUB_ENDS = {
  first: { verb: ['', 'ו', 'י', 'נה'], bare: ['', 'ו', 'י', 'ה', 'ת'], prep: ['ת', 'תו', 'תי', 'תה', 'תכ', 'תמ', 'תנ', 'תכמ'] },
  mid: { verb: ['', 'ו', 'י', 'נה'], bare: ['', 'ה', 'ו', 'תי', 'ת', 'נו', 'תמ', 'תנ', 'ימ', 'ינ', 'ות', 'תה'], prep: [] },
  last: { verb: ['', 'ו', 'י', 'נה'], bare: ['ו', 'ית', 'יתי', 'ינו', 'יתמ', 'יתנ', 'תה'], prep: ['ות', 'ותו', 'ותי', 'ותה', 'ותכ', 'ותמ', 'ותנ'] },
  la: { verb: [], bare: ['תה', 'תי'], prep: [] },
};
/** Letter indexes of a two-letter stub v of shoresh t (kind = which radical was lost) in cons, or null. */
const STUB_COMMON = 100;   // Tanach words with the shoresh, for the Aramaic / passive stub forms below
function stubHit(cons, v, kind, t, segs = null) {
  const ends = STUB_ENDS[kind];
  // (those two only for a common shoresh: a rare one's two letters there are more likely another word's —
  // לְמֵימַר is אמר, not מור; הוּנָא is a name, not נוא)
  const total = t && formRootTotal(t), common = total === null || !(total < STUB_COMMON);
  for (let k = 0; k + 1 < cons.length; k++) {
    if (cons[k] !== v[0] || cons[k + 1] !== v[1]) continue;
    const pre = cons.slice(0, k), end = cons.slice(k + 2), lastPre = pre.slice(-1);
    // Aramaic infinitive לְמֵי (לְמֵיקַם, לְמִיפַּל) and the passive הוּ (הוּבָא, שֶׁהוּקַם) before a worn-down shoresh
    if (kind !== 'last' && kind !== 'la' && /למי$/.test(pre) && legalPrefix(pre.slice(0, -2), 'מ') && prefixMarksOk(cons, k - 2, segs)) {
      if (!end && common) return [k, k + 1];
      continue;
    }
    // (the passive's ה only in the past and participle: יְהוֹאָשׁ is no future form)
    if (kind === 'mid' && /הו$/.test(pre) && legalPrefix(pre.slice(0, -2), 'ה') && !/[איתנ]/.test(pre.slice(0, -2))
      && prefixMarksOk(cons, k - 2, segs)) {
      if (!common) continue;
      if (['', 'ו', 'ה'].includes(end)) return [k, k + 1];
      continue;
    }
    if (!legalPrefix(pre, v[0]) || !prefixMarksOk(cons, k, segs)) continue;
    // A first-letter stub stands bare only as a command or infinitive (שֵׁב, וְתֵן, שֶׁבֶת): not after ש or ה
    const bare = kind === 'first' && lastPre && lastPre !== 'ו' ? null : ends.bare;
    const list = lastPre && 'יתנ'.includes(lastPre) ? ends.verb : lastPre && 'בכלמ'.includes(lastPre) ? ends.prep
      : !lastPre || 'ושה'.includes(lastPre) ? bare : null;   // not after א (אָבוּהַ) or ד (דְּשַׁבָּת)
    if (!list || !list.includes(end)) continue;
    // a future-tense ending must suit its person: ־י only after ת (תָּקוּמִי), ־נָה not after נ (נָקוּם, נֵיקוּמוּ)
    if ((lastPre === 'נ' && (end === 'י' || end === 'נה')) || (lastPre === 'י' && end === 'י')) continue;
    // …and its infinitive in ־ת only if Tanach has one (לָשֶׁבֶת, לָתֵת — נפל has none: מִשַּׁפֶּלֶת is not נפל)
    if (kind === 'first' && end[0] === 'ת' && formRoots && t) {
      const e = formEntry(t === 'נתנ' ? 'תת' : v + 'ת');   // נתן loses both נ's: תֵּת
      if (!e || !e.r.has(t)) continue;
    }
    return [k, k + 1];
  }
  return null;
}

/**
 * Weak-root patterns: ONLY for roots that actually have the relevant weak letter.
 * Strong roots return null immediately. Returns letter indexes into `cons` or null.
 */
function weakRootHits(cons, t, segs = null) {
  const cls = weakClasses(t);
  if (!cls.size) return null; // strong root — no dropped-radical variants
  const variants = [];
  if (cls.has('pn') || cls.has('py')) variants.push([t.slice(1), 'first']);           // פ"נ / פ"י
  if (cls.has('ay') && t.length === 3) variants.push([t[0] + t[2], 'mid']);            // ע"ו / ע"י
  if (cls.has('lh')) variants.push([t.slice(0, -1), 'last']);                           // ל"ה
  if (cls.has('la')) variants.push([t.slice(0, -1), 'la']);                             // ל"א (Mishnaic יָצְתָה)
  if (cls.has('aa')) variants.push([t[0] + t[1], 'mid']);                               // ע"ע
  for (const [raw, kind] of variants) {
    const v = normRoot(raw); // cons is always final-normalized
    if (v.length < 2) continue;
    const hit = v.length === 2 ? stubHit(cons, v, kind, t, segs) : rootHitsHeuristic(cons, v, /*allowWeak*/ false, segs);
    if (hit) return hit;
  }
  return null;
}

// Hitpael's ת swaps places with a first-radical sibilant (הִשְׁתַּמֵּר, הִסְתַּתֵּר) and becomes ט after צ,
// ד after ז (הִצְטַדֵּק, הִזְדַּקֵּן): the one letter other than ו/י allowed inside a root.
const HITP_INFIX = { 'ש': 'ת', 'ס': 'ת', 'צ': 'ט', 'ז': 'ד' };

/**
 * Core heuristic: legal prefixes + the root (+ up to MAX_EXTRA extra letters) + a known ending.
 * Extra letters before / after the root must be weak (preformatives, endings); inside the root only
 * plene ו/י or hitpael's swapped ת. → { idx, sc } (lower sc = fewer affixes / extras) or null.
 */
function heurMatch(cons, t, segs = null, own = true) {
  const n = cons.length, L = t.length;
  // Quick reject: target letters must appear in order somewhere
  { let j = 0; for (let i = 0; i < n && j < L; i++) if (cons[i] === t[j]) j++; if (j < L) return null; }
  let best = null, bs = 1e9;
  for (let p = 0; p <= 3 && p < n; p++) {
    if (!legalPrefix(cons.slice(0, p), cons[p]) || !prefixMarksOk(cons, p, segs)) continue;
    for (let s = 0; s <= 5 && n - s - p >= 2; s++) {
      if (!SUF.has(cons.slice(n - s))) continue;
      const stem = cons.slice(p, n - s);
      const extra = stem.length - L;
      if (extra < 0 || extra > MAX_EXTRA) continue;
      if (extra === 0) {
        if (stem === t && p + s < bs) { bs = p + s; best = Array.from({ length: L }, (_, i) => i + p); }
        continue;
      }
      combos(stem.length, L, idx => {
        if (idx.some((si, j) => stem[si] !== t[j])) return;
        const first = idx[0], last = idx[L - 1];
        const extras = [];
        let early = false, other = 0, vavAfter1 = false, yodAfter2 = false;
        for (let i = 0; i < stem.length; i++) {
          if (idx.includes(i)) continue;
          const c = stem[i];
          // a plene ו / י (inside the shoresh, or the ו of הוּקַם before it) is a vowel letter: with a vowel of its
          // own it is a consonant, another word's (אִוֶּלֶת is not אלה, לְיִשְׂרָאֵל not ל + י + שרה) — but right
          // before a ל"ה shoresh's last letter (רְאִיָּה, עֶרְוָה, עֲלִיַּת)
          if ((c === 'ו' || c === 'י') && i < last && !(i === last - 1 && 'התא'.includes(t[L - 1]))
            && !isMater(cons, segs, p + i)) return;
          if (i > first && i < last) {
            // ו anywhere (שׁוֹמֵר, כָּתוּב); י after the second letter (פָּקִיד), or right after the first as the
            // later plene spelling of a short i (קִידֵּשׁ, טִיהֵר, דִּיבּוּר)
            if (c === 'י' && L >= 3 && i > idx[L - 2]) yodAfter2 = true;
            else if (c === 'י' && i === first + 1) early = true;
            else if (c !== 'ו' && !(i === first + 1 && HITP_INFIX[stem[first]] === c)) return;   // המלכה ≠ הלך
            if (c === 'ו' && i < idx[1]) vavAfter1 = true;
          } else if (!WEAK.has(c)) return;                                                           // מזמור ≠ מור
          else if (i < first) {
            // Before the shoresh, after the prefixes: a ו only after a preformative (הוּקַם, מוּשָׁב — not
            // כּוּסְבַּרְתָּא for סבר); a future-tense י / א after a preposition only as ל / מ + י (Aramaic לִיכְתּוֹב,
            // מִיחַיַּיב, the Mishnah's לִינָּשֵׂא) or ל + א (לְאַשְׁמוֹעִינַן) — not בְּאַנְפִּילְיָא for נפל, בִּישָׁא for נשא;
            // no ה right after a future-tense letter (אַהַהִיא)
            const prev = i ? stem[i - 1] : cons[p - 1] || '';
            if (c === 'ו' && !(prev && 'המתינא'.includes(prev))) return;
            // …and, as the hofal's וּ, never with a hollow shoresh's own middle ו / י still there (הוּקַם, not
            // הוּקוּם: מוּמִין "blemishes" is not מִין) — Aramaic's אוֹ / מוֹ can be (לְאוֹקוֹמֵי, מוֹקֵים)
            if (c === 'ו' && own && L === 3 && 'וי'.includes(t[1]) && t[2] !== 'ה' && segs && (segs[p + i] || '').includes('\u05BC')) return;
            if ((c === 'י' || c === 'א') && !i && prev && 'בכלמה'.includes(prev)
              && !(c === 'י' && (prev === 'ל' || prev === 'מ')) && !(c === 'א' && prev === 'ל')) return;
            if (c === 'ה' && prev && 'איתנ'.includes(prev)) return;
          }
          if (c !== 'ו') other++;
          extras.push(c);
        }
        if (early && other > 1) return;   // the plene י must be the one extra letter besides ו (not הַיְרִיעֹת for רעה)
        // …and comes only in the past tense and nouns (קִידֵּשׁ, קִידּוּשִׁין), never after a future-tense letter
        // or a preformative (יְשִׁיבַת is ישב, not שבת)
        if (early && (first > 0 || (p && 'איתנ'.includes(cons[p - 1])))) return;
        if (vavAfter1 && yodAfter2) return;   // CōCīC is no form of a whole shoresh (מוֹלִיכִין is הלך, not מלך)
        // two yods after the shoresh only in ־יְיהוּ (בָּתַּיְיהוּ), not דְּבָרַיְיתָא for דבר
        if (stem.slice(last + 1).concat(cons.slice(n - s)).startsWith('יי') && cons.slice(n - s) !== 'ייהו') return;
        // No affix (p=0,s=0): one plene ו / י only (שׁוֹמֵר, קִידֵּשׁ, כְּתִיב), or the later noun's two (קִידּוּשׁ, עֵירוּב,
        // שִׁיעוּר). בִּינָה (בין, not בנה) is in the index.
        const noun = KITTUL && L === 3 && extra === 2 && stem[1] === 'י' && stem[3] === 'ו' && idx[2] === 4;
        if (p === 0 && s === 0 && !noun && !(extras.length === 1 && (extras[0] === 'ו' || extras[0] === 'י'))) return;
        const sc = extra * 3 + p + s;
        if (sc < bs) { bs = sc; best = idx.map(i => i + p); }
      });
    }
  }
  return best && bs <= MAX_SCORE ? { idx: best, sc: bs } : null;
}

let KITTUL = true, HIFIL_PN = true;
/** Shorashim with a later shafel form (a ש before the shoresh: שִׁעְבֵּד, שִׁכְלֵל). */
const SHAFEL = new Set(['עבד', 'כלל']);
/** Weak roots spelled with the weak letter CHANGED rather than dropped: פ"י with ו (הוֹלִיד,
 *  תּוֹלְדוֹת), ע"ו with י (הֵקִים, הֵבִיא), ל"ה with י or ת (בָּנִיתִי, לִבְנוֹת). `keep` = the letters that
 *  are the root's own (the ו of פ"י is; the hifil י and the ending י/ת are not). */
function weakSpellings(t) {
  if (t.length !== 3) return [];
  const [a, b, c] = t, out = [];
  // the ו of פ"י comes right after a preformative (הוֹלִיד, מוֹשָׁב, תּוֹלָדָה) — not after ב (בּוֹרֵא)
  if (a === 'י') out.push({ v: 'ו' + b + c, keep: [0, 1, 2], ok: (cons, idx) => idx[0] > 0 && 'המתניא'.includes(cons[idx[0] - 1]) });
  // the causative of a פ"נ shoresh, which drops its נ (הִצִּיל, מַצִּילִין, תַּפִּיל) — a patach or hiriq before it, not the
  // kamatz or tsere of a ע"ו one (הֵקִים, לְהָבִיא); unpointed, they can't be told apart
  if (a === 'נ' && HIFIL_PN && !'הוי'.includes(b + c)) out.push({ v: b + 'י' + c, keep: [0, 2], ok: (cons, idx, segs) => idx[0] > 0
    && 'המתניא'.includes(cons[idx[0] - 1]) && !!segs && /[\u05B4\u05B7]/.test(segs[idx[0] - 1] || '') });
  if (b === 'ו' && c !== 'ה') out.push({ v: a + 'י' + c, keep: [0, 2] });
  if (b === 'י' && c !== 'ה') out.push({ v: a + 'ו' + c, keep: [0, 2] });
  // הלך makes its causative like a פ"י root (הוֹלִיךְ, מוֹלִיכִין)
  if (t === 'הלכ') out.push({ v: 'ולכ', keep: [0, 1, 2], ok: (cons, idx) => idx[0] > 0 && 'המתניא'.includes(cons[idx[0] - 1]) });
  // the later Hebrew / Aramaic shafel: a ש before the shoresh that is no "that" (שִׁעְבּוּד, מִשְׁתַּעְבֵּד,
  // מִמְּשַׁעְבְּדֵי, שִׁכְלֵל) — only for these shorashim, as a ש + shoresh is mostly some other word
  if (SHAFEL.has(t)) out.push({ v: 'ש' + t, keep: [1, 2, 3] }, { v: 'שי' + t, keep: [2, 3, 4] });
  if (c === 'ה') {
    // a future-tense letter right before the shoresh (not the infinitive's מִי: לְמִיתְנָא)
    const future = (cons, k) => k > 0 && 'איתנ'.includes(cons[k - 1]) && cons[k - 2] !== 'מ';
    out.push(
      // ל"ה with י before a past-tense ending (בָּנִיתִי, בָּנִינוּ) or at the end (Aramaic חָזֵי, לִישַׁנֵּי) —
      // not a plural ים / יו (יְרֵאָיו)
      { v: a + b + 'י', keep: [0, 1], ok: (cons, idx) => { const nx = cons[idx[2] + 1]; return !nx || 'תנ'.includes(nx); } },
      // with ת, which is an ending, so only an ending may follow it (לִבְנוֹת, הָיְתָה — not הַיְּתוֹמִים); never
      // after a future-tense letter (but the Mishnah's לֵיעָשׂוֹת) or a ו that is no conjunction (נוֹרְאוֹתֶיךָ is ירא)
      { v: a + b + 'ת', keep: [0, 1], ok: (cons, idx) => {
        const pre = cons.slice(0, idx[0]);
        return SUF.has(cons.slice(idx[2] + 1)) && (/^ו?לי$/.test(pre) || !/[יתא]$|.ו$/.test(pre));
      } },
      // with א: the Mishnah's עֲשָׂאָהּ, עֲשָׂאוּהוּ, עֲשָׂאָן, and at the end Aramaic תְּנָא, חֲזָא, לְמִיתְנָא — but
      // the Aramaic jussive ends in י (לִישָּׁנָא "language" is not שנה)
      { v: a + b + 'א', keep: [0, 1, 2], ok: (cons, idx) => { const nx = cons[idx[2] + 1]; return nx ? 'הונ'.includes(nx) : !future(cons, idx[0]); } });
  }
  return out;
}

/** Letter-pattern guess for spellings the Tanach index does not know. Letter indexes or null. */
function rootHitsHeuristic(cons, t, allowWeak = true, segs = null) {
  t = normRoot(t);
  const n = cons.length, L = t.length;
  if (L < 2 || L > 5 || n < 2) return null;
  let best = heurMatch(cons, t, segs);
  if (allowWeak) for (const w of weakSpellings(t)) {
    const m = heurMatch(cons, w.v, segs, false);
    if (m && (!w.ok || w.ok(cons, m.idx, segs)) && (!best || m.sc + 1 < best.sc)) best = { idx: w.keep.map(k => m.idx[k]), sc: m.sc + 1 };
  }
  if (best) return best.idx;
  return allowWeak ? weakRootHits(cons, t, segs) : null;
}

// ── Exact form→root index (from Root-Binyan Examples) ─────────────────────
/** Map: normalized consonant skeleton → Set of root strings */
const formRootIndex = new Map();
/** Map: root → Set of normalized forms that realize it (for suggestions / stats) */
const rootFormIndex = new Map();

function indexForm(formCons, root) {
  if (!formCons || formCons.length < 2 || !root || root.length < 2) return;
  let set = formRootIndex.get(formCons);
  if (!set) { set = new Set(); formRootIndex.set(formCons, set); }
  set.add(root);
  let rs = rootFormIndex.get(root);
  if (!rs) { rs = new Set(); rootFormIndex.set(root, rs); }
  rs.add(formCons);
}

/**
 * Strip OSHB-style word_text (may contain / for morpheme boundaries and niqqud)
 * down to a pure consonant skeleton compatible with data-c.
 */
function formToCons(wordText) {
  if (!wordText) return '';
  // Drop everything after the first space (verse noise), split on / (morpheme boundary)
  const core = wordText.split(/\s+/)[0];
  // Join morphemes, strip niqqud + cantillation + maqaf, normalize finals
  const letters = [...core.replace(/\//g, '')]
    .filter(c => c >= '\u05D0' && c <= '\u05EA')
    .map(c => FINAL[c] || c);
  return letters.join('');
}

const _rootCache = new Map();
const ROOT_CACHE_MAX = 200000;

// ── Whole-Tanach form index (rootcvs/form-roots.json, built by tools/build-roots.js) ──
// Every spelling that occurs in Tanach → how often, and with which shorashim (from the Open
// Scriptures Hebrew Bible). It replaces the 2,777-word example index; the example index is
// only used when this file cannot be loaded (e.g. a CSV folder picked by hand).
/** Shoresh as the app compares it: no niqqud, no shin/sin dots, no final letters. */
const rootKeyOf = s => normRoot(stripMarks(String(s || '')));
/** Vowel pattern of a pointed word, one group per letter: vowels and shin/sin dots only (no trope,
 *  meteg or dagesh, except the dagesh of וּ), kamatz katan → kamatz, marks sorted, so the same word
 *  pointed by another edition gets the same key. Unpointed words give only dots ("..."). */
function vowelKey(word) {
  return clusters(word).map(c => {
    let m = '';
    for (const x of c.marks) {
      if ((x >= 'ְ' && x <= 'ֻ') || x === 'ׁ' || x === 'ׂ' || x === 'ׇ' || (x === 'ּ' && c.b === 'ו'))
        m += x === 'ׇ' ? 'ָ' : x === 'ֺ' ? 'ֹ' : x;
    }
    return [...m].sort().join('');
  }).join('.');
}
let formRoots = null;            // { roots: [...], total: [...], f: { cons: "n id:n:idx …" } }
const _formEntry = new Map();
/** Tuning (tools/eval-shoresh.js): a spelling counts for a shoresh when at least FORM_SHARE of
 *  its Tanach occurrences pointed like it have it (FORM_SHARE_BARE of all of them, when the word is
 *  unpointed, as in Rashi and Tosafot); a spelling seen FORM_SEEN+ times never gets a guess. */
let FORM_SHARE = 0.2, FORM_SHARE_BARE = 0.4, FORM_SEEN = 1;
let _formTotals = null;
function setFormRoots(json) { formRoots = json && json.f ? json : null; _formEntry.clear(); _rootCache.clear(); _wholeRoot.clear(); _formTotals = null; }
/** How many Tanach words have shoresh t (the answer key's count, names excluded), or null without the index. */
function formRootTotal(t) {
  if (!formRoots || !formRoots.total) return null;
  if (!_formTotals) {
    _formTotals = new Map();
    formRoots.roots.forEach((r, i) => { const k = rootKeyOf(r); _formTotals.set(k, (_formTotals.get(k) || 0) + (+formRoots.total[i] || 0)); });
  }
  return _formTotals.get(t) || 0;
}
function formEntry(cons) {
  if (!formRoots) return null;
  let e = _formEntry.get(cons);
  if (e !== undefined) return e;
  e = null;
  const raw = Object.prototype.hasOwnProperty.call(formRoots.f, cons) ? formRoots.f[cons] : '';
  if (raw) {
    // "n id:n:idx …" for the spelling, then (only where the letters are ambiguous) "|vk=n id:n:idx …;vk=…"
    const bar = raw.indexOf('|');
    e = parseFormDist(bar < 0 ? raw : raw.slice(0, bar), cons);
    if (bar >= 0) {
      e.v = new Map();
      for (const seg of raw.slice(bar + 1).split(';')) {
        const eq = seg.indexOf('=');
        e.v.set(seg.slice(0, eq), parseFormDist(seg.slice(eq + 1), cons));
      }
    }
  }
  _formEntry.set(cons, e);
  return e;
}
function parseFormDist(str, cons) {
  const parts = str.split(' ');
  const d = { n: +parts[0], r: new Map() };
  for (let i = 1; i < parts.length; i++) {
    const [id, n, ix] = parts[i].split(':');
    const key = rootKeyOf(formRoots.roots[parseInt(id, 36)]);
    const prev = d.r.get(key);            // שׁבע and שׂבע share a key: one entry, counts added
    if (prev) prev.n += +n;
    else d.r.set(key, { n: +n, idx: [...(ix || '')].map(c => parseInt(c, 36)).filter(i => i < cons.length) });
  }
  return d;
}

let STEM_LOOKUP = true;
let STEM_MIN = 5;     // a stem must occur this often in Tanach to say "yes" (not אָבֹא ×4 for Aramaic דְּאַבָּא)
let STEM_VETO = 10;   // … and this often to say "no"
let STEM_VETO_WEAK = 50;   // … or this often, against a guess that lights part of the shoresh in letters it calls prefixes
/** The index entry of the word without its prefixes (never a future-tense letter, which is as often the
 *  root's own: אוֹמְרִים is not א + וּמִרְיָם), or with ־ים for ־ין (אוֹמְרִין), where ים is an ending there
 *  (not יָקִים "he will raise" for מַדְלִיקִין) and no more common word lies under one more prefix
 *  (שֶׁ + בֵּין, not שָׁבִין). Fewest prefixes first. → { e, p, plural } or null */
function stemEntry(cons, segs = null) {
  const ok = e => e && e.n >= STEM_MIN;
  const legal = p => !p || (!/[איתנ]/.test(cons.slice(0, p)) && legalPrefix(cons.slice(0, p), cons[p]) && prefixMarksOk(cons, p, segs));
  const exact = p => p && p < cons.length - 1 && legal(p) ? formEntry(cons.slice(p)) : null;
  for (let p = 0; p <= 3 && p < cons.length - 1; p++) {
    if (!legal(p)) continue;
    const e = exact(p);
    if (ok(e)) return { e, p, plural: false };
    const stem = cons.slice(p);
    if (!stem.endsWith('ינ')) continue;
    const pe = formEntry(stem.slice(0, -1) + 'מ');
    if (!ok(pe) || ![...pe.r.values()].some(h => !h.idx.includes(stem.length - 1))) continue;
    const next = exact(p + 1);   // a plural reading yields to a more common word one prefix on (שֶׁ + בֵּין)
    if (!(ok(next) && next.n > pe.n)) return { e: pe, p, plural: true };
  }
  return null;
}
/** The letter-pattern guess, with the word's own vowels when it is pointed. A shoresh read only from worn-down or
 *  changed letters yields to a common one that stands whole in the word (אוֹמְרִים is אמר, not רום or ימר), and a
 *  whole one to a common one that fits much better. */
function guess(cons, t, vk) {
  const segs = segsOf(vk), r = rootHitsHeuristic(cons, t, true, segs);
  const seen = formRootTotal(t);
  if (!r || !r.length || seen === null) return r;
  const whole = r.length === t.length && r.every((p, i) => cons[p] === t[i]);
  if (!whole && seen < WORN_SEEN && !LATER_COMMON.has(t)) return null;   // a rare shoresh needs all its letters (דְּאִי is not דאה)
  const best = wholeRoot(cons, vk, segs);
  if (!best || best.t === t) return r;
  // (a פ"י shoresh keeps its place as a ו: מוֹצָאֵי is יצא, however whole מצא looks there)
  if (!whole) return best.sc <= WHOLE_MAX && !(r.length === t.length && t[0] === 'י' && seen >= best.seen) ? null : r;
  const own = heurMatch(cons, t, segs);
  return own && own.sc >= best.sc + WHOLE_GAP ? null : r;
}
/** The common shoresh that stands whole in a word and fits it best (fewest prefixes, endings and extra letters):
 *  { t, sc }, or null. Tuned on Tanach words (tools/eval-shoresh.js). */
let WHOLE_SEEN = 100, WHOLE_MAX = 6, WHOLE_GAP = 3, WORN_SEEN = 60;
/** …but not these: rare in Tanach, common in the Mishnah and Gemara. */
const LATER_COMMON = new Set('חוב בעה תנה זכה טעה שהה דחה קנה לוה תלה כפה מחה פדה שוה דמה ינק נטל נפק נזק נדר נסכ נשכ דינ לוש דוש צוד סוכ מדד קצצ פרר חגג אתה כשר הוה מול חוש'.split(' '));
const _wholeRoot = new Map();
function wholeRoot(cons, vk, segs) {
  const n = cons.length;
  if (n < 3 || n > 9) return null;
  const k = cons + '|' + (vk || '');
  let best = _wholeRoot.get(k);
  if (best !== undefined) return best;
  best = null;
  const tried = new Set();
  for (let a = 0; a < n - 2; a++) for (let b = a + 1; b < n - 1 && b < a + 4; b++) for (let c = b + 1; c < n && c < b + 4; c++) {
    const t = cons[a] + cons[b] + cons[c];
    if (tried.has(t)) continue; tried.add(t);
    const seen = _formTotals.get(t) || 0; if (seen < WHOLE_SEEN) continue;
    const m = heurMatch(cons, t, segs);
    if (m && (!best || m.sc < best.sc || (m.sc === best.sc && seen > best.seen))) best = { t, sc: m.sc, seen };
  }
  if (_wholeRoot.size >= ROOT_CACHE_MAX) _wholeRoot.clear();
  _wholeRoot.set(k, best);
  return best;
}
/** Can the letters a Tanach stem has before its shoresh follow the prefixes taken off the word? Not a ו
 *  (מוֹשָׁבָה is not מִ + וְשָׁבָה), nor a future-tense י / א after a preposition or ה (לִישָּׁנָא is not
 *  לְ + יִשְׁנָא) — but the Mishnah's infinitive is (לִיתֵּן, לִישָּׂא, לֵילֵךְ: the shoresh lost its first letter). */
function stemJoinOk(pref, pre, lostFirst, segs = null) {
  if (!pre) return true;
  const a = pre[0], b = pref.slice(-1);
  if (a === 'ו') return false;
  if ((a === 'י' || a === 'א') && 'בכלמה'.includes(b)) return a === 'י' && b === 'ל' && lostFirst;
  // the stem's own preposition must be able to follow them: מִ + לָּבֹא is a word, בְּ + בֹא is not (Rashi's
  // בבבא is "in Bava …"). Later Hebrew stacks כְּ before ב and ל (כְּבִמְקוֹם, כִּלְאַחַר יָד) — but a pointed כ before
  // ל needs the hiriq of כִּלְ (כַּלְבָּא "dog" is not כְּ + לָבֹא)
  if ('בכל'.includes(a) && !legalPrefix(pref + a)
    && !(b === 'כ' && (a === 'ב' || (a === 'ל' && (!segs || (segs[pref.length - 1] || '').includes('\u05B4')))))) return false;
  return true;
}
/** Later words left unlit, which the Tanach index or the letter rules would misread: הִלְכָּךְ "therefore"
 *  (not הלך), שֶׁלּוֹ "his" (not the Tanach's שָׁלֵו, שלה), the abbreviation מַתְנִי׳ "Mishnah" (not מָתְנֵי, מתן),
 *  הֲדָדֵי "each other", וְאִילּוּ "whereas", שֶׁל "of" (not נשל), אֵלּוּ "these". */
const LATER_NO_ROOT = new Set(['הלככ', 'הילככ', 'והלככ', 'והילככ', 'דהלככ', 'שלו', 'ושלו', 'משלו', 'מתני',
  'הדדי', 'להדדי', 'מהדדי', 'בהדדי', 'אהדדי', 'ואילו', 'של', 'אלו', 'ואלו']);
/** Later words that Tanach spells alike but means otherwise: their own shoresh and letters, when `is` says the
 *  word is the later one (from its letters' marks, null when unpointed). Aramaic שְׁנָא "differs" (מַאי שְׁנָא) is
 *  שׁנה, as the dictionary lists Aramaic שָׁנָא — not שָׂנֵא "hated" (sin dot) or שֵׁנָא "sleep"; the Mishnah's
 *  מָחוּל "forgiven" is מחל — not מָחוֹל "dance" or מֵחוֹל "than sand" (unpointed, the Tanach reading stands). */
const LATER_ROOT = new Map([
  ['שנא', { root: 'שנה', idx: [0, 1, 2], is: segs => !segs || !/[\u05B5\u05C2]/.test(segs[0]) }],
  ['מחול', { root: 'מחל', idx: [0, 1, 3], is: segs => !!segs && (segs[2] || '').includes('\u05BC') }],
  // רְאָיָה "proof" / רְאִיָּה "seeing" are ראה (Tanach has the spelling only as the name רְאָיָה); Aramaic דָּמֵי
  // "is like" is דמה (not דְּמֵי "blood of")
  ['ראיה', { root: 'ראה', idx: [0, 1], is: () => true }],
  ['דמי', { root: 'דמה', idx: [0, 1], is: segs => !!segs && segs[0].includes('\u05B8') && (segs[1] || '').includes('\u05B5') }],
  // the Mishnah's שׁוֹבָךְ "dovecote" is שׂבך (not שׁוּבְךָ "your return"); עַל גַּבָּהּ "on its back" is גבב (not
  // גָּבַהּ "was high")
  ['שובכ', { root: 'שבכ', idx: [0, 2, 3], is: segs => !segs || (segs[1] || '').includes('\u05B9') }],
  ['גבה', { root: 'גבב', idx: [0, 1], is: segs => !!segs && (segs[0] || '').includes('\u05B7') && /[\u05B7\u05B8]/.test(segs[1] || '') }],
  // Aramaic כַּלְבָּא "dog" (unpointed too: not כְּ + לָבֹא)
  ['כלבא', { root: 'כלב', idx: [0, 1, 2], is: () => true }],
  // צָרִיךְ "needs" (not צָרֶיךָ "your enemies"), תָּנוּ רַבָּנַן (not תְּנוּ "give"), Aramaic שְׁרֵי "permitted" (not שָׂרֵי "officers of"),
  // אָתֵי / אָתוּ "come", מָצֵית "you can", רִבִּי, שֶׁמֵּת "who died"
  ['צריכ', { root: 'צרכ', idx: [0, 1, 3], is: segs => !segs || segs[1].includes('\u05B4') }],
  ['תנו', { root: 'תנה', idx: [0, 1], is: segs => !!segs && segs[0].includes('\u05B8') }],
  ['שרי', { root: 'שרה', idx: [0, 1], is: segs => !!segs && segs[0].includes('\u05C1') && segs[1].includes('\u05B5') }],
  ['אתי', { root: 'אתה', idx: [0, 1], is: segs => !!segs && segs[0].includes('\u05B8') }],
  ['אתו', { root: 'אתה', idx: [0, 1], is: segs => !!segs && segs[0].includes('\u05B8') && (segs[2] || '').includes('\u05BC') }],
  ['מצית', { root: 'מצא', idx: [0, 1], is: segs => !!segs && segs[0].includes('\u05B8') && segs[1].includes('\u05B5') }],
  ['רבי', { root: 'רבב', idx: [0, 1], is: () => true }],
  ['שמת', { root: 'מות', idx: [1, 2], is: segs => !!segs && segs[0].includes('\u05B6') }],
  // …and small words and names with no shoresh: מִשֶּׁל (not מָשָׁל), שֶׁבּוֹ, שֶׁבָּהּ, שֶׁיֵּשׁ, שֶׁבַּיָּם, מְנָא "from where", קַמֵּי "before", אַמֵּי, מָרִי
  ...[['משל', 1, '\u05B6'], ['שבו', 0, '\u05B6'], ['שבה', 0, '\u05B6'], ['שיש', 0, '\u05B6'], ['שבימ', 0, '\u05B6'], ['מנא', 1, '\u05B8'],
    ['קמי', 1, '\u05B5'], ['אמי', 1, '\u05B5'], ['מרי', 0, '\u05B8']].map(([w, i, v]) => [w, { root: '', idx: [], is: segs => !!segs && (segs[i] || '').includes(v) }]),
]);

/** Common words of the Mishnah, Gemara and Siddur that Tanach doesn't spell this way and whose letters would mislead
 *  the guess: their shoresh, with its letters in the word ('' = no shoresh: small words and names). Small words follow
 *  the Tanach dictionary (כּוּלָּן is כלל, מִינֵּיהּ is מננ, as כֹּל and מִן are). They are found under later prefixes too:
 *  a word of up to three letters only under ו ד ש ה, unless marked +; "/" = the first letter's vowel, if pointed. */
const LATER_WORDS = new Map(Object.entries({
  '': `של/ֶ מאי+ מאן+/ַ הא+ לא לאו להו קא אי איהו איהי נינהו ניהו ניהי אפילו אפלו השתא שמא מהו מיהא מיהת מיהו אית איתא איתיה
    איתנהו לית ליתא ליתיה אילו אילך אידך אידי איידי הנהו הריני זהו להלן אטו ודאי מניין מר תיקו טפי הנאה חבית כוותיה כוותי כוותייהו
    דידי דידיה דידן דידהו דידך דידה דידכו עקיבא הונא נחמן חסדא חנינא אביי זירא שמאי עולא רבינא רבין רבא+ אסי ינאי המנונא
    אחא אושעיא הושעיא משרשיא שימי שילא אבהו טרפון בתירא מתנא אדמון תנחום תוכה תוכו תוכן מחיצה מחיצות`,
  'אמר': `אמינא:01 קאמינא:12 אימא:02/ֵ לימא:2 נימא:2 תימא:2 אילימא:4 איתימא:4 מימר:23 מימרא:23 אתמר:23 אימר:023 יימר:23
    אימור:024
    אמורה:013 אמורים:013 אמורין:013 אמורות:013 נאמרה:123 נאמרו:123`,
  'תנה': 'תנן:01 תנא:012 תניא:01 תני:01/ָ תנו:01/ָ תנאי:01 תנינא:01 קתני:12 מתניתין:12 מתניתא:12 מיתני:23 ליתני:23',
  'כלל': 'כולי:02 כולא:02 כולה:02 כולן:02 כולם:02 כולו:02 כוליה:02 כולהו:02 כולנו:02 כולכם:02',
  'מננ': 'הימנו:23 הימנה:23 מינה:02 מיניה:02 מינייהו:02 מינך:02 מינאי:02 מינן:02',
  'אינ': 'אינו:012 אינה:012 אינן:012 איני:012 אינם:012 אינהו:012',
  'בעה': `בעינן:01 בעית:01 בעיא:01 איבעי:23 איבעיא:23 איבעית:23 מיבעי:23 מיבעיא:23 תיבעי:23 ליבעי:23 קמיבעיא:34 מבעיא:12`,
  'אתה': 'אתא:01 אתי:01/ָ קאתי:12 ניתי:2 ליתי:2 מייתי:3 אייתי:3 לייתי:3 אתויי:01 איתויי:02 איתי:2/ַ',
  'תוב': 'מיתיבי:24 איתיביה:24 תיובתא:023 מתיב:13 מותיב:24',
  'היה': 'יהא:1 תהא:1', 'אחד': 'חד+:01 חדא+:01', 'מלל': 'מילי:02 מילתא:02/ִ', 'סופ': 'סיפא:02',
  'ראש': 'רישא:02 רישיה:02', 'רשה': 'רשות:01', 'רבב': 'רבי+:01 רבנן:01 רבן+:01 רבינו:01 רב+:01 רוב+:02 רובא:02 רובו:02 רובה:02 רובן:02 רובם:02',
  'עלמ': 'עלמא:012 עולם:023 עולמים:023', 'שלמ': 'בשלמא:123', 'נוח': 'ניחא:02 מניח:13 מניחין:13 מניחים:13', 'כונ': 'כיון:023',
  'אנש': 'איניש:024 אינש:023 אינשי:023', 'לשנ': 'לישנא:023', 'נפש': 'נפשיה:012 נפשיהו:012 נפשייהו:012', 'תקפ': 'מתקיף:124',
  'קרא': 'קורין:02 איקרי:23 מיקרי:23', 'מצא': 'מצי:01/ָ מצינו:01', 'אזל': 'זיל:02 אזיל:013', 'ארח': 'אורחיה:023 אורחא:023',
  'ענה': 'עונין:02 עונים:02 עונה:02', 'עלה': 'עולין:02 מעליא:12', 'ידה': 'מודה:12 מודים:12 מודין:12 מודי:12 הודה:12',
  'עשה': 'עושה:023 עושין:02 עושים:02 נעשית:12', 'יצא': 'יוצאין:023 מוציא:124 מוציאין:124 מוציאים:124', 'ירה': 'תורה:123',
  'נתנ': 'נותנין:023 ניתן:023 ניתנה:023 ניתנו:023 נתינה:013 נתינת:013', 'נפק': 'נפק:012 נפקא:012 נפיק:013 מפיק:13 אפוקי:13',
  'נתר': 'מותר:23 מותרת:23 מותרין:23 מותרים:23 מותרות:23 היתר:23 התיר:13 התירו:13 מתיר:13 מתירין:13 מתירים:13',
  'שעה': 'שעה+:012 שעת+:01', 'קשה': 'קשיא:01', 'יכל': 'יכול:013 יכולה:013 יכולין:013 יכולים:013', 'ינק': 'תינוק:124 תינוקות:124',
  'דינ': 'דנין:01 דיין:013 דיינין:013 דייני:013', 'דבר': 'דיבור:024', 'שנה': 'שינוי:02', 'מעט': 'מיעוט:024 מיעט:023', 'נזר': 'נזיר:013 נזירות:013',
  'זונ': 'מזונות:123', 'שטה': 'שוטה:023', 'אמנ': 'נאמנין:123', 'כשר': 'כשרה:012 כשירה:023 כשרות:012', 'אבר': 'אברים:012', 'חוב': 'חובתו:012 חובת:012',
  'חלל': 'חולין:02 חלין:01', 'חרר': 'חורין:02', 'גלל': 'מגילה:13 מגילת:13', 'יחד': 'יחוד:013 ייחוד:124', 'תלה': 'תולין:02 תליא:01', 'דחה': 'דוחין:02',
  'גבה': 'גובה:023 גובין:02', 'כפר': 'כפורים:013 כיפורים:024', 'רפא': 'רופא:023', 'אבה': 'אבא:01', 'מעל': 'מועלין:023 מעילה:013', 'חצה': 'מחצה:123',
  'זמנ': 'זמנו:012', 'בוא': 'מבוי:12 ביאה:02 ביאת:02',
  'פרה': 'פירות:02 פירי:02', 'אסר': `אסור:013 אסורה:013 אסורין:013 אסורים:013 אסורות:013 איסור:024 איסורא:024`,
  'שוב': 'תשובה:123 תשובת:123', 'מור': 'תמורה:123 תמורת:123', 'ינה': 'אונאה:12', 'פלל': 'תפילין:13', 'רומ': 'תרומה:123 תרומות:123 תרומת:123',
  'כהנ': 'כהונה:013', 'שחר': 'שחרית:012', 'שבע': 'שבועות:013', 'אות': 'אותן:012', 'צרכ': 'איצטריך:246 אצטריך:135 צורך:023',
}).flatMap(([root, list]) => list.split(/\s+/).map(x => {
  const [, word, wide, idx, vowel] = x.match(/^([א-ת]+)(\+?)(?::(\d+))?(?:\/(.))?$/);
  return [formToCons(word), { root, idx: [...idx || ''].map(Number), wide: !!wide || word.length > 3, vowel }];
})));
const LATER_PREFIX = /^ו?(?:כש|מש|ש|[אבכמ]?ד)?[אהבכלמ]?$/, LATER_PREFIX_SMALL = /^ו?(?:כש|מש|ש|[בכמ]?ד)?ה?$/;
/** The entry of LATER_WORDS a word belongs to, as { root, idx } (idx in this word), or null. */
function laterWord(cons, segs) {
  for (let p = 0; p <= 4 && p < cons.length - 1; p++) {
    const e = LATER_WORDS.get(cons.slice(p));
    if (!e || !(e.wide ? LATER_PREFIX : LATER_PREFIX_SMALL).test(cons.slice(0, p)) || !prefixMarksOk(cons, p, segs)) continue;
    if (e.vowel && segs && !(segs[p] || '').includes(e.vowel)) continue;
    return { root: e.root, idx: e.idx.map(i => i + p) };
  }
  return null;
}

/**
 * Primary entry point. Returns letter indexes into `cons` for highlighting, or null.
 * 1. The spelling occurs in Tanach: answer from what it was there (by its vowels too, `vk` = vowelKey,
 *    when the letters alone are ambiguous).
 * 2. Otherwise (Mishnah / Gemara / Siddur words Tanach never spells this way): letter-pattern guess.
 */
function rootHits(cons, t, vk) {
  if (!cons || !t || t.length < 2) return null;
  t = normRoot(t);
  const k = t + '|' + cons + (vk ? '|' + vk : '');
  let r = _rootCache.get(k);
  if (r !== undefined) return r;
  r = rootHitsCore(cons, t, vk);
  if (_rootCache.size >= ROOT_CACHE_MAX) _rootCache.clear();
  _rootCache.set(k, r);
  return r;
}
/** The index's answer for shoresh t from entry e (the word's letters from `off` on): letter indexes,
 *  null (Tanach has this spelling, (almost) never with t), or undefined (too rare to say). */
function entryHit(e, vk, cons, t, off) {
  const { d, share } = entryFor(e, vk);
  const h = d.r.get(t);
  if (h && h.n >= d.n * share) return h.idx.length ? h.idx.map(i => i + off) : (highlightIndexes(cons, t) || highlightIndexesLoose(cons, t) || []);
  return d.n >= FORM_SEEN ? null : undefined;
}
/** The counts of entry e that speak for a word pointed vk, and the share a shoresh needs in them. Same
 *  letters, different words (אַתָּה / אֹתָהּ, לְךָ / לֵךְ): the vowels decide, when the word is pointed.
 *  `voweled` = they did. */
function entryFor(e, vk) {
  if (!pointedKey(vk)) return { d: e, share: FORM_SHARE_BARE, voweled: false };
  if (!e.v) return { d: e, share: FORM_SHARE, voweled: false };
  const d = VOWEL_NEAR ? vowelLayer(e, vk) : e.v.get(vk);
  return d ? { d, share: FORM_SHARE, voweled: true } : { d: e, share: FORM_SHARE_BARE, voweled: false };
}
/** Is vk the vowel pattern of a pointed word? (An unpointed word's is only dots.) */
const pointedKey = vk => !!vk && /[^.]/.test(vk);
/** Each letter's marks, for a word pointed with vowels (not just shin / sin dots); else null. */
const segsOf = vk => vk && /[\u05B0-\u05BB]/.test(vk) ? vk.split('.') : null;
let VOWEL_NEAR = true;
/** The counts of a spelling's words pointed as vk — or, for a pointing Tanach does not have (another edition,
 *  a later word: בְּשַׁבָּת), of the pointings nearest to it (fewest letters pointed differently), unless
 *  only names have those (the Gemara's מַשְׁמַע is not the name מִשְׁמָע): then the letters decide. */
function vowelLayer(e, vk) {
  const exact = e.v.get(vk);
  if (exact) return exact;
  const want = vk.split('.');
  let best = Infinity, near = [];
  for (const [k, d] of e.v) {
    const have = k.split('.');
    let diff = 0;
    for (let i = 0; i < want.length; i++) if (want[i] !== (have[i] || '')) diff++;
    if (diff < best) { best = diff; near = [d]; } else if (diff === best) near.push(d);
  }
  if (!near.length || best * 2 > want.length) return null;   // nothing close: go by the letters alone
  if (near.every(d => !d.r.size)) return null;
  if (near.length === 1) return near[0];
  const m = { n: 0, r: new Map() };
  for (const d of near) {
    m.n += d.n;
    for (const [k, h] of d.r) { const o = m.r.get(k); if (o) o.n += h.n; else m.r.set(k, { n: h.n, idx: h.idx }); }
  }
  return m;
}
function rootHitsCore(cons, t, vk) {
  if (LATER_NO_ROOT.has(cons)) return null;
  const later = LATER_ROOT.get(cons);
  if (later && later.is(pointedKey(vk) ? vk.split('.') : null)) return t === later.root ? later.idx : null;
  if (formRoots) {
    const e = formEntry(cons);
    if (e) { const r = entryHit(e, vk, cons, t, 0); if (r !== undefined) return r; }
    const word = e ? null : laterWord(cons, segsOf(vk));
    if (word) return word.root === t ? word.idx : null;
    if (!e && STEM_LOOKUP) {
      // Not a Tanach spelling — but maybe one under later prefixes (שֶׁנֶּאֱמַר, מִשֶּׁיָּצָא, דְּקָאָמַר) or with
      // the later plural ־ין for ־ים (אוֹמְרִין)
      const st = stemEntry(cons, segsOf(vk));   // (its prefixes judged by their vowels too)
      if (st) {
        const svk = vk && vk.split('.').slice(st.p).join('.');
        let r = entryHit(st.e, svk, cons, t, st.p);
        if (r && st.plural && r.includes(cons.length - 1)) r = null;   // its מ is this shoresh's own, not ־ים
        const segs = segsOf(vk);
        if (r && r.length && !stemJoinOk(cons.slice(0, st.p), cons.slice(st.p, r[0]), cons[r[0]] !== t[0], segs)) {
          return guess(cons, t, vk);   // not that word after all
        }
        // nor when the Tanach word could not stand after these prefixes with any of its shorashim (לְמֵיקַם "to
        // stand" is not לְמִ + יִקֹּם "will avenge"; מְיוּשֶּׁבֶת is מְ + יוֹשֶׁבֶת, whose י is ישב's own)
        const d = entryFor(st.e, svk).d, pref = cons.slice(0, st.p);
        const joins = ([k, h]) => {
          if (!h.idx.length) return true;
          let pre = cons.slice(st.p, st.p + h.idx[0]);
          const own = pre.lastIndexOf(k[0]);
          if (own >= 0) pre = pre.slice(0, own);
          return stemJoinOk(pref, pre, own < 0 && cons[st.p + h.idx[0]] !== k[0], segs);
        };
        if (r === null && d.r.size && ![...d.r].some(joins)) {
          // …and then a guess that keeps these prefixes, and the Tanach word's own letters before its shoresh, as
          // prefixes (לְמֵיקַם is קום), not one that reads them into another shoresh (לְמִיתַּן "to give" is not
          // ל + מִית + ן, מוֹצְאָן "finds them" not מ + וצא + ן): that one meets the veto below
          const g = guess(cons, t, vk);
          if (!g || g[0] >= st.p + Math.min(...[...d.r.values()].map(h => h.idx[0]))) return g;
        }
        if (r) return r;
        // A common Tanach word without this shoresh: believe it over a guess that keeps its prefixes as
        // prefixes, and (when very common) over one that lights only part of the shoresh (כְּשֶׁ + אַתָּה, not
        // נשא; שֶׁ + בֵּין, not שוב) — but not over a whole shoresh read in them (כַּפָּרָה is כפר, not כְּ + פָּרָה)
        const g = guess(cons, t, vk);
        // (a word pointed like the Tanach one is that word, however rare: וּבְשַׁבָּת is not ישב)
        const veto = entryFor(st.e, svk).voweled ? STEM_MIN : STEM_VETO;
        if (g && r === null && st.e.n >= veto && formRootTotal(t) !== null && formRootTotal(t) < WORN_SEEN && !LATER_COMMON.has(t)) return null;   // nor over a rare one (שֶׁבַּתּוֹרָה is not בתר)
        return g && !(r === null && (st.e.n >= veto && g[0] >= st.p || st.e.n >= STEM_VETO_WEAK && g.length < t.length)) ? g : null;
      }
    }
    return guess(cons, t, vk);
  }
  // No form-roots.json: the old example index (Root-Binyan Examples CSV), then the guess
  const roots = formRootIndex.get(cons);
  if (roots && roots.has(t)) {
    // Prefer full-root subsequence highlight; if a radical dropped (ויבן/בנה),
    // fall through to weak/heuristic so we still light the letters that remain.
    return highlightIndexes(cons, t) || weakRootHits(cons, t) || rootHitsHeuristic(cons, t, false)
      || highlightIndexesLoose(cons, t);
  }
  return rootHitsHeuristic(cons, t, true);
}

/** Pick letter indexes in `cons` that realize `t` as a subsequence (leftmost greedy). */
function highlightIndexes(cons, t) {
  const idx = [];
  let j = 0;
  for (let i = 0; i < cons.length && j < t.length; i++) {
    if (cons[i] === t[j]) { idx.push(i); j++; }
  }
  return j === t.length ? idx : null;
}

/** Highlight every consonant in `cons` that appears in `t` (multiset, left-to-right).
 *  Used only when the index confirmed the form but no ordered subsequence exists
 *  (should be rare after weak patterns). Never invents letters. */
function highlightIndexesLoose(cons, t) {
  const need = new Map();
  for (const c of t) need.set(c, (need.get(c) || 0) + 1);
  const idx = [];
  for (let i = 0; i < cons.length; i++) {
    const n = need.get(cons[i]) || 0;
    if (n > 0) { idx.push(i); need.set(cons[i], n - 1); }
  }
  return idx.length ? idx : null;
}

const _wordCache = new Map();
const WORD_CACHE_MAX = 80000;
function wordHTML(word) {
  const cacheKey = (useAdvancedNikud ? '1' : '0') + (tanachMarks ? 't' : '') + (useNkFont ? 'f|' : '|') + word;
  let h = _wordCache.get(cacheKey);
  if (h !== undefined) return h;
  h = wordHTMLRaw(word);
  if (_wordCache.size >= WORD_CACHE_MAX) _wordCache.clear();
  _wordCache.set(cacheKey, h);
  return h;
}
function wordHTMLRaw(word) {
  const { cl, spans: letterSpans, wordTropes } = clusterSpans(word);
  const cons = cl.map(c => FINAL[c.b] || c.b).join('');
  const wordTpClass = wordTropes.size ? ' tp' + [...wordTropes].map(k => ' tp-' + k).join('') : '';
  return `<span class="w${wordTpClass}" data-c="${cons}">` + letterSpans.join('') + '</span>';
}
/** One <span class="c …"> per letter cluster (base + marks), with niqqud/trope keys.
 *  Also used by the Vilna daf (vilna.js) so its glyphs colour exactly like the text view. */
function clusterSpans(word) {
  const cl = clusters(word);
  clusterKeys(cl);
  // Collect every trope that appears anywhere in the word so we can highlight the whole word
  const wordTropes = new Set();
  const spans = cl.map(c => {
    const tropKeys = c.marks.filter(m => TROPE_RE.test(m)).map(m => TROPE_KEY[m]).filter(Boolean);
    tropKeys.forEach(k => wordTropes.add(k));
    // Full slice = base + all marks as ONE text node (font anchors marks correctly).
    // Otiyot+ overlay technique — Chrome paints combining marks with the base letter's
    // colour, so marks cannot be coloured by wrapping them alone:
    //   .nk-full  letter+all marks (coloured bottom layer)
    //   .top-nv   letter + tropes + shin/sin (no vowels) — ink top for Niqqud-only
    //   .top-nt   letter + vowels + shin/sin (no tropes) — ink top for Trope marks-only
    // CSS picks which top layer is visible; block/word modes hide both.
    // With a Niqqud font (useNkFont), its marks are drawn on their own, with no letter:
    //   .nk-v  the vowels (and meteg), .nk-d  the dagesh,
    // each moved by the styles to where the column's own font puts its own, beside .top-nv.
    const slice = c.b + c.marks.join('');
    let topNv = c.b; // no vowels
    let topNt = c.b; // no tropes
    let vg = '', dag = false, dots = '';   // the Niqqud font's marks: vowels, dagesh; the shin/sin dot stays on the letter
    for (const m of c.marks) {
      const ink = m === '\u05C1' || m === '\u05C2' || m === '\u05BF';
      if (TROPE_RE.test(m) || ink) topNv += m;
      if (!TROPE_RE.test(m)) topNt += m;
      if (m === '\u05BC') dag = true;
      else if (m === '\u05C1' || m === '\u05C2') dots += m;
      else if (!ink && !TROPE_RE.test(m)) vg += m;
    }
    const tpClass = tropKeys.length ? ' tp' + tropKeys.map(k => ' tp-' + k).join('') : '';
    const keyClass = c.key ? ' k-' + c.key : '';
    // Holam / shuruk on ו: colour the whole letter (Otiyot+ isColoredVav) — no niqqud overlay
    const colorWhole = c.b === 'ו' && (c.key === 'holam' || c.key === 'kubutz');
    const needOb = (c.key && !colorWhole) || tropKeys.length;
    if (!needOb) {
      return `<span class="c${keyClass}${tpClass}">${slice}</span>`;
    }
    // l0–l26 = א–ת: a font that moves a mark when a letter follows (Koren's patach under ה ח ע)
    // gets a hidden letter after these layers inside a word (sideCSS)
    let cls = `c ob${keyClass}${tpClass} l${c.b.charCodeAt(0) - 0x5D0}`, lone = '';
    if (useNkFont && (vg || dag)) {
      // after a zero width joiner, so no font adds a dotted circle for a mark with no letter
      cls += ' ' + nkSpot(c.b + dots, dag, vg);
      if (vg) lone += `<span class="top nk-v" aria-hidden="true">\u200D${vg}</span>`;
      if (dag) lone += `<span class="top nk-d" aria-hidden="true">\u200D\u05BC</span>`;
    }
    return `<span class="${cls}">` +
      `<span class="nk-full">${slice}</span>` +
      `<span class="top top-nt" aria-hidden="true">${topNt}</span>` + lone +
      `<span class="top top-nv" aria-hidden="true">${topNv}</span>` +
      `</span>`;
  });
  return { cl, spans, wordTropes };
}
/** Cache processed HTML so re-renders of the same verse (e.g. toggling Rashi) stay cheap. */
const _textHtmlCache = new Map();
const TEXT_HTML_CACHE_MAX = 4000;
function textHTML(t) {
  const key = (useAdvancedNikud ? '1' : '0') + (tanachMarks ? 't' : '') + (useNkFont ? 'f|' : '|') + t;
  let hit = _textHtmlCache.get(key);
  if (hit !== undefined) return hit;
  let out = '', last = 0;
  for (const m of t.matchAll(WORD_RE)) { out += esc(t.slice(last, m.index)) + wordHTML(m[0]); last = m.index + m[0].length; }
  hit = out + esc(t.slice(last));
  if (_textHtmlCache.size >= TEXT_HTML_CACHE_MAX) {
    // Drop oldest ~half to keep memory bounded
    const drop = Math.floor(TEXT_HTML_CACHE_MAX / 2);
    let i = 0;
    for (const k of _textHtmlCache.keys()) {
      if (i++ >= drop) break;
      _textHtmlCache.delete(k);
    }
  }
  _textHtmlCache.set(key, hit);
  return hit;
}

function toChapters(node, label = '') {
  if (typeof node === 'string') return [{ label, verses: [node] }];
  if (Array.isArray(node)) {
    node = node.filter(x => x != null);
    if (node.every(x => typeof x === 'string')) return [{ label, verses: node }];
    return node.flatMap((c, i) => toChapters(c, label ? label + ':' + (i + 1) : String(i + 1)));
  }
  if (node && typeof node === 'object') return Object.keys(node).flatMap(k => toChapters(node[k], k));
  return [];
}

/* ───────── Siddur: the pieces, their names and their places ─────────
 * The three siddurim (Sefaria) are built differently and call the same tefillah by different names. Here each
 * piece gets a place in one order for all three (day → tefillah → part, SIDDUR_PLACES) and one name, in the
 * words teachers use. A long piece that holds many tefillos (Sefard's "Hodu" is all of Pesukei D'Zimra; a
 * whole Shemoneh Esrei) is divided where a known tefillah begins (SIDDUR_MARKS), so Ashrei is Ashrei everywhere. */
const SIDDUR_DAYS = [
  ['Weekday', ['Shacharis', 'Mincha', 'Maariv', 'Bedtime Shema', 'Kiddush Levana', 'Tikkun Chatzos', 'Weekly leining']],
  ['Shabbos', ['Erev Shabbos', 'Friday night', 'Friday night meal', 'Shacharis', 'Musaf', 'Shabbos day meal', 'Mincha', 'Seudah Shelishis', 'Motzei Shabbos', 'Mishnayos']],
  ['Yom Tov & fasts', ['Hallel', 'Rosh Chodesh', 'Yom Tov davening', 'Pesach', 'Shavuos', 'Sukkos', 'Simchas Torah', 'Chanukah', 'Purim', 'Special Shabbosos', 'Lag BaOmer', 'Fast days']],
  ['Brachos & more', ['Birkas HaMazon', 'Food', 'Smells & sights', 'Mitzvos', 'Traveling', 'Simchos', 'Kaddish', 'Mourning', 'Other tefillos']],
];

/** Where a piece goes: the first pattern that fits its path in the file ("Weekday/Shacharit/Amidah/Patriarchs"). */
const SIDDUR_PLACES = [
  // Weekday
  [/^Weekday Shacharit\/.*(\/Korbanot$|B'raita|Morning Prayer|Incense)|^Weekday\/Shacharit\/Preparatory Prayers\/Korbanot/, 'Weekday', 'Shacharis', 'Korbanos'],
  [/^Weekday\/Shacharit\/Preparatory|^Upon Arising|^Preparatory Prayers|^Weekday Shacharit\/(Birchot HaShachar|Petichat|Order of|Hanna)/, 'Weekday', 'Shacharis', 'Getting ready'],
  [/^Weekday[ /]Shacharit\/(Pesukei|Hodu)/, 'Weekday', 'Shacharis', "Pesukei D'Zimra"],
  [/^Weekday[ /]Shacharit\/(Blessings of the Shema|The Shema)/, 'Weekday', 'Shacharis', 'Kriyas Shema'],
  [/^Weekday\/Shacharit\/Amidah|^Weekday Shacharit\/(Amida$|Amidah and After\/Amidah)/, 'Weekday', 'Shacharis', 'Shemoneh Esrei'],
  [/^Weekday\/Shacharit\/Post Amidah|^Weekday Shacharit\/(Vidui|Amidah and After)/, 'Weekday', 'Shacharis', 'Tachanun'],
  [/^Weekday\/Shacharit\/Torah Reading|^Weekday Shacharit\/(Torah Reading and Conclusion\/)?Torah Reading$/, 'Weekday', 'Shacharis', 'Kriyas HaTorah'],
  [/^Weekday\/Shacharit\/Post Service|^Additional Prayers|^Additions for Shacharit/, 'Weekday', 'Shacharis', 'After davening'],
  [/^Weekday[ /]Shacharit/, 'Weekday', 'Shacharis', 'End of davening'],
  [/^Weekday( Mincha|\/Minchah)\/Amidah?/, 'Weekday', 'Mincha', 'Shemoneh Esrei'],
  [/^Weekday( Mincha|\/Minchah)\/(Post Amidah|Tachanun|Avinu|Vidui)/, 'Weekday', 'Mincha', 'Tachanun'],
  [/^Weekday( Mincha|\/Minchah)\/(Ashrei|Korbanot|Offerings|Torah Reading)/, 'Weekday', 'Mincha', 'Korbanos & Ashrei'],
  [/^Weekday( Mincha|\/Minchah)/, 'Weekday', 'Mincha', 'End of davening'],
  [/HaLevana|^Kiddush Levanah|^Blessing of the Moon/, 'Weekday', 'Kiddush Levana', ''],
  [/Shema al Hamita|^Bedtime Shema/, 'Weekday', 'Bedtime Shema', ''],
  [/^The Midnight Rite/, 'Weekday', 'Tikkun Chatzos', ''],
  [/^Weekday\/Maariv\/(Vehu|Barchu|Blessings)|^Weekday (Maariv|Arvit)\/(Barchu|The Shema)/, 'Weekday', 'Maariv', 'Kriyas Shema'],
  [/^Weekday[ /](Maariv|Arvit)\/Amidah/, 'Weekday', 'Maariv', 'Shemoneh Esrei'],
  [/^Weekday[ /](Maariv|Arvit)|^Counting of the Omer/, 'Weekday', 'Maariv', 'End of davening'],
  [/Monday, Thursday$/, 'Weekday', 'Weekly leining', ''],
  // Shabbos
  [/^Shabbat\/Eruv Tavshilin/, 'Yom Tov & fasts', 'Yom Tov davening', 'Erev Yom Tov & Kiddush'],
  [/^Shabbat\/Post Meal Blessing/, 'Brachos & more', 'Birkas HaMazon', ''],
  [/^Shabbat\/Shabbat Eve Mincha\/Amidah/, 'Shabbos', 'Erev Shabbos', 'Shemoneh Esrei of Mincha'],
  [/^Shabbat\/(Shabbat Candle Lighting|Song of Songs|Shabbat Eve Mincha)/, 'Shabbos', 'Erev Shabbos', 'Before Shabbos'],
  [/^Shabbat\/Kabbalat Shabbat/, 'Shabbos', 'Friday night', 'Kabbalas Shabbos'],
  [/^Shabbat\/(Maariv|Shabbat Eve Maariv|Shabbat Arvit)\/(Barchu|Blessings|The Shema|Shema|Veshamru|Half Kaddish|Shabbat Eve)/, 'Shabbos', 'Friday night', 'Kriyas Shema'],
  [/^Shabbat\/(Maariv|Shabbat Eve Maariv|Shabbat Arvit)\/(Amidah|Magen)/, 'Shabbos', 'Friday night', 'Shemoneh Esrei'],
  [/^Shabbat\/(Maariv|Shabbat Eve Maariv|Shabbat Arvit)/, 'Shabbos', 'Friday night', 'End of davening'],
  [/^Shabbat\/Shabbat Evening.*(Zemirot|Songs)/, 'Shabbos', 'Friday night meal', 'Zemiros'],
  [/^Shabbat\/Shabbat Evening/, 'Shabbos', 'Friday night meal', 'Shalom Aleichem & Kiddush'],
  [/^Shabbat\/Shacharit\/Preparatory Prayers\/Korbanot/, 'Shabbos', 'Shacharis', 'Korbanos'],
  [/^Shabbat\/Shacharit\/Preparatory/, 'Shabbos', 'Shacharis', 'Getting ready'],
  [/^Shabbat\/(Shacharit|Shabbat Shacharit|Shabbat Morning Services)\/(Pesukei|Psalms)/, 'Shabbos', 'Shacharis', "Pesukei D'Zimra"],
  [/^Shabbat\/(Shacharit|Shabbat Shacharit|Shabbat Morning Services)\/(Blessings of the|The Shema|Shema)/, 'Shabbos', 'Shacharis', 'Kriyas Shema'],
  [/^Shabbat\/(Shacharit|Shabbat Shacharit|Shabbat Morning Services)\/Amidah/, 'Shabbos', 'Shacharis', 'Shemoneh Esrei'],
  [/^Shabbat\/(Shacharit|Shabbat Shacharit|Shabbat Morning Services)/, 'Shabbos', 'Shacharis', 'Kriyas HaTorah'],
  [/^Shabbat\/(Musaf LeShabbat\/Amidah|Musaf$|Shabbat Mussaf\/Amida)/, 'Shabbos', 'Musaf', 'Shemoneh Esrei'],
  [/^Shabbat\/(Musaf LeShabbat|Shabbat Mussaf)/, 'Shabbos', 'Musaf', 'End of davening'],
  [/^Shabbat\/(Daytime Meal|Shabbat Day Meal)\/Zemirot/, 'Shabbos', 'Shabbos day meal', 'Zemiros'],
  [/^Shabbat\/(Daytime Meal|Shabbat Day Meal)/, 'Shabbos', 'Shabbos day meal', 'Kiddush'],
  [/\/Pirkei Avot$/, 'Shabbos', 'Mincha', 'Pirkei Avos'],
  [/^Shabbat\/(Minchah|Shabbat Mincha)\/Amidah?/, 'Shabbos', 'Mincha', 'Shemoneh Esrei'],
  [/^Shabbat\/(Minchah|Shabbat Mincha)\/Torah Reading/, 'Shabbos', 'Mincha', 'Kriyas HaTorah'],
  [/^Shabbat\/(Minchah|Shabbat Mincha)\/(Ashrei|Uva|Korbanot|Offerings|Half)/, 'Shabbos', 'Mincha', 'Korbanos & Ashrei'],
  [/^Shabbat\/(Minchah|Shabbat Mincha)/, 'Shabbos', 'Mincha', 'End of davening'],
  [/^Shabbat\/(Havdalah|Motzaei Shabbat|Third Meal\/(Motzaei|Gott))/, 'Shabbos', 'Motzei Shabbos', ''],
  [/^Shabbat\/Third Meal/, 'Shabbos', 'Seudah Shelishis', ''],
  [/^Mishna Study/, 'Shabbos', 'Mishnayos', ''],
  // Yom Tov, special days, fasts
  [/\/Rosh (Chodesh|Hodesh)\/Hallel/, 'Yom Tov & fasts', 'Hallel', ''],
  [/\/Rosh (Chodesh|Hodesh)\/Mus+af/, 'Yom Tov & fasts', 'Rosh Chodesh', 'Musaf'],
  [/Rosh (Chodesh|Hodesh)/, 'Yom Tov & fasts', 'Rosh Chodesh', 'Kriyas HaTorah & more'],
  [/Prayer for (Dew|Rain)/, 'Yom Tov & fasts', 'Yom Tov davening', 'Tal & Geshem'],
  [/\/Pesach Haggadah/, 'Yom Tov & fasts', 'Pesach', 'Haggadah'],
  [/Song for Passover|Chol Hamoed Pesach|\/Nissan\//, 'Yom Tov & fasts', 'Pesach', 'Nissan & Erev Pesach'],
  [/Shavuot/, 'Yom Tov & fasts', 'Shavuos', ''],
  [/Hosha'anot|Sukkot\/(Order|First|Sabbath|Hoshana)/, 'Yom Tov & fasts', 'Sukkos', 'Hoshanos'],
  [/Simchat Torah|Shemini Atzeret/, 'Yom Tov & fasts', 'Simchas Torah', ''],
  [/Sukkot|Sukkah|Lulav/, 'Yom Tov & fasts', 'Sukkos', 'Sukkah & Lulav'],
  [/^Festivals\/Shalosh Regalim\/Amida|Maariv, Shacharit|Three Festivals\/(Amidah|Prayers)|Kaddish Before Maariv/, 'Yom Tov & fasts', 'Yom Tov davening', 'Shemoneh Esrei'],
  [/^Festivals\/Shalosh Regalim\/Mussaf|Yom Tov Musaf|Three Festivals\/Mussaf/, 'Yom Tov & fasts', 'Yom Tov davening', 'Musaf'],
  [/Yizkor/, 'Yom Tov & fasts', 'Yom Tov davening', 'Yizkor'],
  [/Yom Tov (Eve|Daytime) Kiddush/, 'Yom Tov & fasts', 'Yom Tov davening', 'Erev Yom Tov & Kiddush'],
  [/\/(Chanukah|Hanukkah)/, 'Yom Tov & fasts', 'Chanukah', ''],
  [/\/Purim/, 'Yom Tov & fasts', 'Purim', ''],
  [/\/Yotzerot/, 'Yom Tov & fasts', 'Special Shabbosos', ''],
  [/^Lag BaOmer/, 'Yom Tov & fasts', 'Lag BaOmer', ''],
  [/^Fast Days and Mourning\/Mourning/, 'Brachos & more', 'Mourning', ''],
  [/^Festivals\/Selichot|^Fast Days|^Torah Readings\/Fast/, 'Yom Tov & fasts', 'Fast days', ''],
  // Brachos and everything else
  [/HaMazon/, 'Brachos & more', 'Birkas HaMazon', ''],
  [/Hanehenin\/Eating|Mealtime|Me'ein|Ha'etz|Ha'adamah|Shehakol|Borei Nefashot|Al Hamihya|Enjoyments/, 'Brachos & more', 'Food', ''],
  [/Sights|Fragrant|Lightning|Lighting and|Rainbow|Ocean|Blossoming|Praise|Shehecheyanu/, 'Brachos & more', 'Smells & sights', ''],
  [/Hamitzvot|Immersing|Mezuza|Challah|Hallah|Terumot|Tithes|Fence|Kelim/, 'Brachos & more', 'Mitzvos', ''],
  [/HaDerech|Traveler/, 'Brachos & more', 'Traveling', ''],
  [/Marriage|Sheva Berachot|Circumcision|Brit Mila|Redeeming/, 'Brachos & more', 'Simchos', ''],
  [/^Kaddish/, 'Brachos & more', 'Kaddish', ''],
  [/^/, 'Brachos & more', 'Other tefillos', ''],
];

/** The name for a key of the files. Most pieces of davening are named by how they begin (SIDDUR_MARKS) instead. */
const SIDDUR_NAME_MAP = {
  // Getting ready and Korbanos
  'Waking Prayers': 'Modeh Ani', 'Netilat Yadayim': 'Netilas Yadayim', 'Elokai Neshama': 'Elokai Neshamah', 'Tzitzit and Tallit': 'Tzitzis & Tallis', 'Tzitzit': 'Tzitzis', 'Tallit': 'Tallis',
  'Order of Talit': 'Tallis', 'Order of Tefillin': 'Tefillin', 'Birchot HaTorah': 'Birchos HaTorah', 'Blessings on Torah': 'Birchos HaTorah', 'Opening Piyutim': 'Mah Tovu', 'Ma Tovu': 'Mah Tovu',
  'Introductory Prayers': 'Tefillah before davening', 'Upon Entering Synagogue': 'Coming into shul', 'Petichat Eliyahu': 'Pasach Eliyahu', "Hanna's Prayer": 'Tefillas Chanah',
  'Birchot HaShachar and Related': 'Birchos HaShachar', 'Birchot HaShachar': 'Birchos HaShachar', 'Morning Blessings': 'Birchos HaShachar', 'Morning Prayer': 'Before Korbanos', 'Akedah': 'Akeidas Yitzchak',
  'Sovereignty of Heaven': "L'Olam Yehei Adam", 'Korbanot': 'Korbanos', 'Offerings': 'Korbanos', 'Terumat HaDeshen': 'Terumas HaDeshen', 'Korban HaTamid': 'Korban Tamid', 'Ketoret': 'Ketores', 'Incense Offering': 'Ketores',
  'Pitum HaKetoret': 'Pitum HaKetores', 'Pitum Haketoret': 'Pitum HaKetores', 'Order of the Temple Service': 'Abaye: order of the Avodah', 'Laws of Sacrifices': 'Eizehu Mekoman',
  'Baraita of Rabbi Yishmael': 'Rabbi Yishmael', "B'raita d'Rabi Yishmael": 'Rabbi Yishmael',
  // Davening
  'Psalms for Shabbat': 'Kapitlach for Shabbos', 'Pesukei Dezimra': "Pesukei D'Zimra", "Pesukei D'Zimrah": "Pesukei D'Zimra", "Barukh She'amar": "Baruch She'amar", 'Ata Hu': 'Atah Hu Hashem',
  'Shema & Blessings': 'Kriyas Shema', 'The Shema': 'Kriyas Shema', 'Amidah': 'Shemoneh Esrei', 'Amida': 'Shemoneh Esrei', 'Barchu': 'Barchu', 'Blessing after Shema': "Emes V'Yatziv",
  'First Blessing after Shema': "Emes V'Emunah", 'Second Blessing after Shema': 'Hashkiveinu', 'Third Blessing after Shema': "Baruch Hashem L'Olam", "Vay'chulu": 'Vayechulu', "Me'ein Sheva": 'Magen Avos',
  'Magen Avot': 'Shemoneh Esrei & Magen Avos', 'Patriarchs': 'Avos', 'Avot': 'Avos', 'Divine Might': 'Gevuros', 'Gevurot': 'Gevuros', 'Keduasha': 'Kedushah', 'Kedusha': 'Kedushah', 'Kedushat HaShem': 'Kedushah',
  'Holiness of God': 'Atah Kadosh', "Holines of God's Name": 'Atah Kadosh', 'Sanctity of the Name': 'Atah Kadosh', 'Redemption': "Re'eh V'Onyeinu", 'Rebuilding Jerusalem': "V'LiYerushalayim", 'Temple Service': "R'tzei",
  'Avodah': "R'tzei", 'Thanksgiving': 'Modim', 'Hodayah': 'Modim', 'Al Hanisim for Chanukkah': 'Al HaNissim for Chanukah', 'Al Hanisim for Purim': 'Al HaNissim for Purim', 'Birkat Kohanim': 'Birkas Kohanim',
  'Peace': 'Sim Shalom', 'Concluding Passage': 'Elokai Netzor', 'Concluding Prayer': 'Elokai Netzor', 'Passages Ending Amidah': 'Elokai Netzor', 'Sanctity of the Day': 'Kedushas HaYom', 'For Shabbat': 'Tikanta Shabbos',
  'For Shabbat Rosh Chodesh': 'Atah Yatzarta', 'Mussaf': 'Musaf',
  // Tachanun and Kriyas HaTorah
  'Vidui and 13 Middot': 'Vidui', 'Avinu Malkenu': 'Avinu Malkeinu', 'For Monday and Thursday': "V'Hu Rachum (Mon & Thu)", 'For Monday & Thursday': "V'Hu Rachum (Mon & Thu)", 'Nefilat Apayim': 'Nefilas Apayim',
  'Nefilat Appayim': 'Nefilas Apayim', 'God of Israel': 'Hashem Elokei Yisrael', 'Torah Reading': 'Kriyas HaTorah', 'Shabbat Torah Reading': 'Atah Hareisa', 'El Erech Appayim': 'Kel Erech Apayim',
  'Vayehi Binsoa': "Vayehi Binso'a", 'Berich Shmei': 'Brich Shmei', 'Lekha Hashem': "L'Cha Hashem", 'Lecha Hashem': "L'Cha Hashem", 'Shema Yisrael (Gadlu)': 'Shema Yisrael & Gadlu', 'Av Harachamim': 'Av HaRachamim',
  'Vetigaleh Veteraeh': "V'Sigaleh V'Seira'eh", 'Veyazor Veyagen': "V'Ya'azor V'Yagein", 'Birkat Hagomel': 'Birkas HaGomel', 'HaGomel': 'Birkas HaGomel', 'Thanksgiving Blessing': 'Birkas HaGomel',
  'Raising the Torah': "V'Zos HaTorah", 'Hagbahah': "V'Zos HaTorah", 'Birkat HaTorah': 'Birchos HaTorah (aliyah)', 'Blessings on Torah Reading': 'Birchos HaTorah (aliyah)', 'Haftarah': 'Birchos HaHaftarah',
  'Haftarah Blessings': 'Birchos HaHaftarah', 'For an Oleh': 'Mi Shebeirach for an oleh', 'Prayer for Oleh': 'Mi Shebeirach for an oleh', 'For Sickness (includes man and woman)': 'Mi Shebeirach for a choleh',
  'Prayer for Sick': 'Mi Shebeirach for a choleh', 'Birth of a Son': 'Mi Shebeirach for a baby boy', 'Birth of Daughter': 'Mi Shebeirach for a baby girl', 'Prayer for Mother after Chilbirth': 'Mi Shebeirach after a birth',
  'Zeved HaBat': 'Zeved HaBas (baby girl)', 'Bar Mitzvah': 'Mi Shebeirach for a bar mitzvah', 'Bar Mitzva': 'Baruch Shepetarani', 'Bat Mitzvah': 'Mi Shebeirach for a bas mitzvah', 'Mi Sheberach': 'Mi Shebeirach',
  'BaHaB Blessing': 'Mi Shebeirach for BaHaB', 'Shabbat Chatan': 'Shabbos Chosson', 'Prayer of the State of Israel': 'Tefillah for the State of Israel', 'Prayer for Israeli Soldiers': 'Mi Shebeirach for soldiers',
  'Prayer for Those Being Held in Captivity': 'Mi Shebeirach for captives', 'Birkat Hachodesh': 'Birkas HaChodesh', 'Birkat HaChodesh': 'Birkas HaChodesh', 'Blessing of New Month': 'Birkas HaChodesh',
  'Announcement of Fast': 'Announcing a fast', 'Prayer for Deceased': 'Kel Malei Rachamim', 'Returning Sefer to Aron': 'Yehalelu', 'Returning Sefer Torah': 'Putting back the Torah', 'LeDavid Mizmor': "L'Dovid Mizmor",
  'Uvenucho Yomar': "Uv'Nucho Yomar", "Va'ani Tefillati": "Va'Ani Sefilasi",
  // End of davening
  "Lamenatze'ach": 'Lamnatzeach (20)', 'Uva Letzion': "Uva L'Tzion", 'Uva LeSion': "Uva L'Tzion", "Ashrei Uva L'Tziyon": 'Ashrei', 'Beit Yaakov': 'Beis Yaakov', 'Alenu': 'Aleinu', 'Song of the Day': 'Shir Shel Yom',
  'LeDavid': "L'Dovid Hashem Ori", "L'David Hashem": "L'Dovid Hashem Ori", 'Ein Kelohenu': 'Ein Kelokeinu', 'Ein Keloheinu': 'Ein Kelokeinu', 'Kaveh': 'Ein Kelokeinu', 'Six Remembrances': 'Six Zechiros',
  'Six Rememberances': 'Six Zechiros', 'Ten Remembrances': 'Ten Zechiros', 'Ten Commandments': 'Aseres HaDibros', 'Thirteen Principles': '13 Ikkarim (Ani Maamin)', 'Thirteen Principles of Faith': '13 Ikkarim (Ani Maamin)',
  'Chapter of Fear of God': 'Parshas HaYirah', 'Chapter of Repentance': 'Parshas HaTeshuvah', 'Chapter of Manna': 'Parshas HaMan', 'Supplications After Prayers': 'Bakashos after davening', 'Chapter of Song': 'Perek Shirah',
  'Torah Reading for Fast Day': 'Kriyas HaTorah on a fast', 'Motzaei Shabbat': 'Chatzi Kaddish', 'Weekday Arvit/Barchu': 'Before Maariv', 'Shabbat Arvit/Barchu': 'Before Maariv', 'Viyehi Noam': 'Vihi Noam', 'Veyiten Lekha': "V'Yiten L'Cha", 'Veyiten Lecha': "V'Yiten L'Cha", 'Sefirat HaOmer': 'Sefiras HaOmer',
  'Counting of the Omer': 'Sefiras HaOmer', 'Birkat HaLevana': 'Kiddush Levana', 'Kiddush Levanah': 'Kiddush Levana', 'Blessing of the Moon': 'Kiddush Levana', "Keri'at Shema al Hamita": 'Kriyas Shema al HaMitah',
  'Bedtime Shema': 'Kriyas Shema al HaMitah', 'LeShem Yichud': "L'Shem Yichud", 'Tzidkatkhah Tzedek': "Tzidkas'cha Tzedek", "Mizmor Shir L'Yom HaShabbat": 'Shir Shel Yom: Shabbos', 'Shir HaKavod': 'Anim Zemiros (Shir HaKavod)',
  // Shabbos
  'Shabbat Candle Lighting': 'Hadlakas Neiros', 'Song of Songs': 'Shir HaShirim', 'Mincha': 'Before Mincha', 'Kabbalat Shabbat': 'Kabbalas Shabbos', 'Lekha Dodi': 'Lecha Dodi', 'Shabbat Eve Maariv': 'Kegavna',
  'Blessing the Children': 'Bentching the children', 'Blessing of Children': 'Bentching the children', 'Shalom Alekhem': 'Shalom Aleichem', 'Eshet Chayil': 'Eishes Chayil', 'Eishet Chayil': 'Eishes Chayil', 'Eshet Hayil': 'Eishes Chayil',
  'Atkinu Seudata': 'Askinu Seudasa', 'Atkenu Seudata': 'Askinu Seudasa', 'Atkinu': 'Askinu Seudasa', 'Shabbat Eve Kiddush': 'Kiddush', 'Shabbat Day Kiddush': 'Kiddush', 'Kiddusha Rabba': 'Kiddush', 'Zemirot': 'Zemiros',
  'Songs for Shabbat': 'Zemiros', 'First Meal': 'First seudah', 'Second Meal': 'Second seudah', 'Third Meal': 'Seudah Shelishis', 'Fourth Meal': 'Melaveh Malkah', 'Daytime Meal': 'Before Kiddush', 'Seder Tikunei Shabbat': 'Tikunei Shabbos',
  'Pirkei Avot': 'Pirkei Avos', 'Mizmor LeDavid': "Mizmor L'Dovid (23)", 'Havdala': 'Havdalah', 'Hamavdil': 'HaMavdil', 'Melava Malka Zemirot': 'Zemiros for Melaveh Malkah', 'Motzei Shabbat Songs': 'Zemiros for Motzei Shabbos',
  'Motzaei Shabbat Prayers': "V'Yiten L'Cha", 'Yom Shabbaton': 'Yom Shabbason',
  // Yom Tov, special days, fasts
  'Rosh Hodesh': 'Order of Rosh Chodesh', 'Yom Tov Eve Kiddush': 'Kiddush for Yom Tov night', 'Yom Tov Daytime Kiddush': 'Kiddush for Yom Tov day', 'Kaddish Before Maariv Amidah': 'Kaddish before Maariv',
  'Maariv, Shacharit & Mincha Amidah': 'Shemoneh Esrei of Yom Tov', 'Yom Tov Musaf Amidah': 'Musaf of Yom Tov', 'Prayers for Three Festivals': 'Order of Yom Tov davening', 'Prayer for Dew': 'Tefillas Tal', 'Prayer for Rain': 'Tefillas Geshem',
  "The'Nasi' Readings": 'The Nasi (Nissan)', 'Learning of the Day': 'The Nasi (Nissan)', 'Search for Hametz': 'Bedikas Chametz', 'Burning Hametz': 'Biur Chametz', 'Pesach Offering': 'Korban Pesach',
  'Letter of Rav Shimshon of Ostropol': "Letter of R' Shimshon of Ostropol", 'Torah Reading for Chol Hamoed Pesach': 'Leining for Chol HaMoed Pesach', 'Song for Passover': 'Mizmor for Pesach', 'Blessing of the Trees': 'Birkas HaIlanos',
  'Kadesh': 'Kadeish', 'Urchatz': "U'Rchatz", 'Rochtzoh': 'Rachtzah', 'Motzi, Matzah': 'Motzi Matzah', 'Shavuot': 'Akdamus', 'Song for Shavuot': 'Mizmor for Shavuos', 'Song for Sukkot': 'Mizmor for Sukkos',
  'Song for Shemini Atzeret': 'Mizmor for Shemini Atzeres', 'Entering the Sukkah': 'Going into the sukkah', 'Prayer Upon Entering Sukkah': 'Going into the sukkah', 'Leaving the Sukkah': 'Leaving the sukkah', 'Blessing on Lulav': 'Lulav',
  'Shaking Lulav': 'Lulav', 'Torah Reading for Chol Hamoed Sukkot': 'Leining for Chol HaMoed Sukkos', 'Order of Hoshanot': 'Order of Hoshanos', 'First Day of Sukkot': 'Hoshanos: first day', 'Second Day of Sukkot': 'Hoshanos: second day',
  'Third Day of Sukkot': 'Hoshanos: third day', 'Fourth Day of Sukkot': 'Hoshanos: fourth day', 'Fifth Day of Sukkot': 'Hoshanos: fifth day', 'Sixth Day of Sukkot': 'Hoshanos: sixth day', "Hosha'ana Rabba": 'Hoshana Rabbah', 'Hoshana Rabba': 'Hoshana Rabbah',
  'First Day & Chol HaMoed': 'Hoshanos: first day & Chol HaMoed', 'Sabbath': 'Hoshanos: Shabbos', 'For Shabbat Chol Hamoed': 'Hoshanos: Shabbos', 'Hakafot': 'Hakafos', 'Evening Torah Reading': 'Leining at night', 'Blessings on Chanukah Candles': 'Lighting the menorah',
  'Menorah Lighting': 'Lighting the menorah', 'Chanukah/Torah Reading': 'Leining for Chanukah', 'Hanukkah/Shacharit': 'Leining for Chanukah', 'Purim/Torah Reading': 'Leining for Purim', 'Shabbat Mussaf/Amida': 'Before Musaf', 'Hanerot Hallalu': 'HaNeiros Halalu', 'Song for Shabbat Chanuka': 'Zemer for Shabbos Chanukah', 'Megillah Reading': 'Megillas Esther', 'Order of Purim Day': 'Order of Purim day', 'Purim Day': 'Leining for Purim',
  'Shabbat Zachor': 'Shabbos Zachor', 'Parashat Sekalim': 'Parshas Shekalim', 'Parashat Zachor': 'Parshas Zachor', 'Parashat Parah': 'Parshas Parah', 'Parashat HaChodesh': 'Parshas HaChodesh', 'Musaf for Hachodesh': 'Musaf for HaChodesh',
  'Shabbat HaGadol': 'Shabbos HaGadol', 'Haggadah for Shabbat Hagadol': 'Haggadah for Shabbos HaGadol', 'Fast of Gedalia': 'Tzom Gedaliah', 'Fast of Gedalya': 'Tzom Gedaliah', 'Ten of Tevet': "Asarah B'Teves", 'Tenth of Tevet': "Asarah B'Teves",
  "Selichot for Asara B'Tevet": "Asarah B'Teves", 'Fast of Esther': 'Taanis Esther', 'Selichot for Taanit Esther': 'Taanis Esther', 'Seventeen of Tamuz': "Shivah Asar B'Tammuz", 'Seventeenth of Tammuz': "Shivah Asar B'Tammuz",
  'Selichot for 17 Tamuz': "Shivah Asar B'Tammuz", 'Selichot for BaHaB': 'BaHaB', 'Selichot for First Monday': 'BaHaB: first Monday', 'Selichot for Thursday': 'BaHaB: Thursday', 'Selichot for Concluding Monday': 'BaHaB: last Monday',
  'Selichot for 20 Sivan': '20 Sivan', 'El Maleh Prayer': 'Kel Malei Rachamim (20 Sivan)', "Selichot for Childrens' Illness": "Selichos for children's illness", 'Fast Day Torah Reading': 'Leining for a fast',
  'Torah Reading for Fast Days': 'Leining for a fast', 'Fast Day Mincha Haftara': 'Haftarah for Mincha of a fast', 'Torah Reading for Rosh Chodesh': 'Leining for Rosh Chodesh',
  // Brachos and everything else
  'Birkat HaMazon': 'Birkas HaMazon', 'Birchat HaMazon': 'Birkas HaMazon', 'Post Meal Blessing': 'Mayim Acharonim', 'Brit Milah': 'Birkas HaMazon at a bris', 'Blessing on Foods': 'HaMotzi', 'Barachot Rishonot': 'Brachos before food',
  'Mealtime Blessings': 'Netilas Yadayim & HaMotzi', 'Al Hamichyah': 'Al HaMichyah', 'Al Hamihya': 'Al HaMichyah', "Me'ein Shalosh": 'Al HaMichyah', 'Borei Nefashot': 'Borei Nefashos', "Ha'etz": 'HaEitz', "Ha'adamah": 'HaAdamah',
  'Blessings on Enjoyments': 'Brachos before food', 'Blessings on Sights Sounds and Smells': 'Brachos on smells, sights & sounds', 'Fragrant Spices': 'Besamim', 'Fragrant Herbs': 'Smelling herbs', 'Fragrant Shrubs': 'Smelling trees & shrubs',
  'Fragrant Fruit': 'Smelling fruit', 'Fragrant Oils': 'Smelling oil', 'Lightning & Thunder': 'Lightning & thunder', 'Blessings on Lighting and Thunder': 'Lightning & thunder', 'Seeing Rainbow': 'Rainbow', 'Seeing Ocean': 'The ocean',
  'Blossoming Fruit Tree': 'Birkas HaIlanos', 'Various Blessings of Praise': 'More brachos of praise', 'Birkhot Hamitzvot': 'Birchos HaMitzvos', 'Immersing Utensils': 'Tevilas Keilim', 'Tevillat Kelim': 'Tevilas Keilim', 'Mezuza': 'Mezuzah',
  'Separating Challah': 'Hafrashas Challah', 'Separating Hallah': 'Hafrashas Challah', 'Separating Terumot & Maasrot': 'Terumos & Maasros', 'Separating Tithes': 'Terumos & Maasros', 'Building a Fence': 'Maakeh (fence on a roof)',
  'Tefillat HaDerech': 'Tefillas HaDerech', "Traveler's Prayer": 'Tefillas HaDerech', "Air Traveler's Prayer": 'Tefillas HaDerech for flying', 'Marriage Blessings': 'Chuppah', 'Marriage': 'Chuppah', 'Sheva Berachot': 'Sheva Brachos',
  'Circumcision': 'Bris Milah', 'Brit Mila': 'Bris Milah', 'Geula LeBrit Milah': 'Yom LaYabashah', 'Redeeming Firstborn': 'Pidyon HaBen', 'Redeeming the First Born': 'Pidyon HaBen', 'Half Kaddish': 'Chatzi Kaddish',
  "Mourner's Kaddish": "Mourner's Kaddish", 'Kaddish DeRabbanan': "Kaddish D'Rabbanan", 'Kaddish Derabbanan': "Kaddish D'Rabbanan", "Kaddish d'Rabbanan": "Kaddish D'Rabbanan", 'Kaddish achar HaKevura': 'Kaddish after a levayah',
  'Kaddish achar Hashlamat Meschet': 'Kaddish after a siyum', 'Asher Yatzar Etchem Badin': 'Asher Yatzar Eschem (cemetery)', 'Havinenu': 'Havineinu', 'Prayer for Taking Medicine': 'Before taking medicine', 'Priestly Blessing': 'Birkas Kohanim',
  'Formula Against Evil Eye': 'Against ayin hara', 'Letter of Ramban': 'Iggeres HaRamban', 'Prayer of the Shelah': 'Tefillas HaShelah', 'Parashat Haman Reading for Tuesday Beshalach': 'Parshas HaMan', 'Prayer for Livelihood': 'Tefillah for parnassah',
  'Awesome Prayer of Rabbeinu Tam': 'Tefillah of Rabbeinu Tam',
};
/** path in the file → its name; a key that means different things in different places is listed with its parent ("Chanukah/Torah Reading"). */
const niceSiddurName = path => { const key = path[path.length - 1] || 'Tefillah'; return SIDDUR_NAME_MAP[path.slice(-2).join('/')] || SIDDUR_NAME_MAP[key] || key; };

/** How known tefillos begin → their name. Letters only, Hashem's name written ה. [pattern, name, the part it opens, the mark it must come after] */
const SIDDUR_MARKS = {
  morning: [
    [/^פתח אליהו/, 'Pasach Eliyahu'], [/^אלהי נשמה/, 'Elokai Neshamah'], [/^מה טבו/, 'Mah Tovu'], [/^אדון עולם/, 'Adon Olam'], [/^יגדל אלהים/, 'Yigdal'], [/^ויהי אחר הדברים/, 'Akeidas Yitzchak'],
    [/^לעולם יהא אדם/, "L'Olam Yehei Adam"], [/^אתה הוא ה אלהינו שהקטירו/, 'Ketores'], [/^איזהו מקומן/, 'Eizehu Mekoman'], [/^רבי ישמעאל אומר/, 'Rabbi Yishmael'],
  ],
  zimra: [
    [/^הודו לה קראו/, 'Hodu'], [/^מזמור שיר חנכת/, 'Mizmor Shir Chanukas HaBayis'], [/^למנצח מזמור לדוד השמים/, 'Lamnatzeach (19)'], [/^רננו צדיקים/, 'Ranenu Tzaddikim (33)'], [/^לדוד בשנותו/, "L'Dovid B'Shanoso (34)"],
    [/^תפלה למשה/, "Tefillah L'Moshe (90)"], [/^ישב בסתר/, "Yosheiv B'Seser (91)"], [/^מזמור שירו לה/, 'Mizmor Shiru (98)'], [/^הללויה הללו את שם ה/, 'Hallelukah (135)'], [/^הודו לה כי טוב/, 'Hodu (136)'],
    [/^האדרת והאמונה/, "HaAderes V'HaEmunah"], [/^ברוך שאמר/, "Baruch She'amar"], [/^מזמור לתודה/, "Mizmor L'Sodah"], [/^מזמור שיר ליום השבת/, 'Mizmor Shir (92)'], [/^ה מלך גאות/, 'Hashem Malach (93)'],
    [/^יהי כבוד/, 'Yehi Chevod'], [/^(אשרי יושבי|תהלה לדוד)/, 'Ashrei'], [/^הללויה הללי נפשי/, 'First Hallelukah'], [/^הללויה כי טוב/, 'Second Hallelukah'], [/^הללויה הללו את ה מן/, 'Third Hallelukah'],
    [/^הללויה שירו/, 'Fourth Hallelukah'], [/^הללויה הללו אל/, 'Fifth Hallelukah'], [/^ברוך ה לעולם אמן/, "Baruch Hashem L'Olam"], [/^ויברך דוי?ד/, 'Vayevarech David'], [/^(ויושע ה|אז ישיר)/, 'Az Yashir'],
    [/^נשמת/, 'Nishmas'], [/^שוכן עד/, 'Shochen Ad'], [/^ישתבח/, 'Yishtabach'], [/^(שיר המעלות )?ממעמקים/, 'Shir HaMaalos Mimaamakim'], [/^ברכו את ה/, 'Barchu', 'Kriyas Shema'],
  ],
  shema: [
    [/^והוא רחום/, "V'Hu Rachum"], [/^ברכו את ה/, 'Barchu'], [/^ברוך אתה ה אלהינו מלך העולם יוצר/, 'Yotzer Or'], [/^הכל יודוך/, 'HaKol Yoducha'], [/^אל אדון/, 'Kel Adon'],
    [/^ברוך אתה ה אלהינו מלך העולם אשר (בדברו|כלה)/, 'HaMaariv Aravim'], [/^אהבה רבה/, 'Ahavah Rabbah'], [/^אהבת עולם/, 'Ahavas Olam'], [/^(אל מלך נאמן|שמע ישראל)/, 'Shema'],
    [/^(אמת )?ו?יציב/, "Emes V'Yatziv"], [/^עזרת אבותינו/, 'Ezras Avoseinu'], [/^(אמת )?ו?אמונה/, "Emes V'Emunah"], [/^השכיבנו/, 'Hashkiveinu'], [/^ברוך ה לעולם אמן/, "Baruch Hashem L'Olam"], [/^ושמרו בני/, "V'Shamru"],
  ],
  amidah: [
    [/^(כי שם ה אקרא|אדני שפתי תפתח|ברוך אתה ה אלהינו ואלהי אבותינו)/, 'Avos'], [/^אתה גבור/, 'Gevuros'], [/^(נקדישך|נקדש את שמך|נעריצך|כתר יתנו)/, 'Kedushah'], [/^אתה קדוש/, 'Atah Kadosh'],
    [/^אתה חונן/, 'Atah Chonen'], [/^השיבנו אבינו/, 'Hashiveinu'], [/^סלח לנו אבינו/, 'Selach Lanu'], [/^ראה (נא )?בענינו/, "Re'eh V'Onyeinu"], [/^רפאנו/, 'Refaeinu'], [/^(ברך עלינו|ברכנו ה)/, 'Barech Aleinu'],
    [/^תקע בשופר/, "Teka B'Shofar"], [/^השיבה שופטינו/, 'Hashivah Shofteinu'], [/^(ו?למלשינים|ו?למינים)/, "V'LaMalshinim"], [/^על הצדיקים/, 'Al HaTzaddikim'], [/^(ו?לירושלים עירך|תשכון בתוך)/, "V'LiYerushalayim"],
    [/^את צמח דוד/, 'Es Tzemach Dovid'], [/^(אב הרחמן )?שמע קולנו/, 'Shema Koleinu'], [/^אתה קדשת/, 'Atah Kidashta'], [/^ישמח משה/, 'Yismach Moshe'], [/^ת?כנת שבת/, 'Tikanta Shabbos'], [/^אתה יצרת/, 'Atah Yatzarta'],
    [/^ראשי חדשים/, 'Roshei Chadashim'], [/^אתה אחד ושמך/, 'Atah Echad'], [/^אתה בחרתנו/, 'Atah Bechartanu'], [/^רצה ה/, "R'tzei"], [/^מודים אנחנו לך/, 'Modim'], [/^אלהינו ואלהי אבותינו ברכנו בברכה/, 'Birkas Kohanim'],
    [/^שים שלום/, 'Sim Shalom'], [/^שלום רב/, 'Shalom Rav'], [/^(יהיו לרצון|אלהי נצו?ר)/, 'Elokai Netzor'], [/^אבינו מלכנו חטאנו/, 'Avinu Malkeinu'], [/^(ויכלו השמים|יום הששי ויכלו)/, 'Vayechulu', 'End of davening', 'Elokai Netzor'],
    [/^צדקתך צדק/, "Tzidkas'cha Tzedek", 'End of davening'], [/^(קוה אל ה|אין כאלהינו)/, 'Ein Kelokeinu', 'End of davening'], [/^עלינו לשבח/, 'Aleinu', 'End of davening'], [/^אנעים זמירות/, 'Anim Zemiros (Shir HaKavod)', 'End of davening'],
    [/^(אשירה ואזמרה|אז ביום השביעי)/, 'Shir HaYichud', 'End of davening'], [/^אדון עולם/, 'Adon Olam', 'End of davening'],
    [/^היום יום שבת/, 'Shir Shel Yom: Shabbos', 'End of davening'], [/^ברכי נפשי את/, 'Barchi Nafshi', 'End of davening'], [/^שיר המעלות אל ה/, 'Shir HaMaalos (120–134)', 'End of davening'],
    [/^לדוד ה אורי/, "L'Dovid Hashem Ori", 'End of davening'],
  ],
  general: [
    [/^(אלהינו ואלהי אבותינו תב[או]|אנא ה אלהינו ואלהי אבותינו)/, 'Vidui'], [/^אל ארך אפים אתה/, '13 Middos'], [/^(ויאמר דוד אל גד|לדוד אליך ה)/, 'Nefilas Apayim'], [/^והוא רחום יכפר/, "V'Hu Rachum (Mon & Thu)"],
    [/^שומר ישראל/, 'Shomer Yisrael'], [/^אבינו מלכנו חטאנו/, 'Avinu Malkeinu'], [/^אל ארך אפים (?!אתה)/, 'Kel Erech Apayim'], [/^אין כמוך באלהים/, 'Ein Kamocha'], [/^אתה הראת/, 'Atah Hareisa'], [/^ויהי בנסע/, "Vayehi Binso'a"],
    [/^בריך שמה/, 'Brich Shmei'], [/^וזאת התורה/, "V'Zos HaTorah"], [/^יהללו את שם/, 'Yehalelu'], [/^לדוד מזמור/, "L'Dovid Mizmor"], [/^ובנחה יאמר/, "Uv'Nucho Yomar"], [/^יקום פורקן/, 'Yekum Purkan'], [/^אב הרחמים שוכן/, 'Av HaRachamim'],
    [/^(אשרי יושבי|תהלה לדוד)/, 'Ashrei'], [/^למנצח מזמור לדוד יענך/, 'Lamnatzeach (20)'], [/^ובא לציון/, "Uva L'Tzion"], [/^עלינו לשבח/, 'Aleinu', 'End of davening'], [/^לדוד ה אורי/, "L'Dovid Hashem Ori"],
    [/^(קוה אל ה|אין כאלהינו)/, 'Ein Kelokeinu'], [/^(אתה הוא ה אלהינו שהקטירו|פטום הקטו?רת)/, 'Pitum HaKetores'], [/^אדון עולם/, 'Adon Olam'], [/^יגדל אלהים/, 'Yigdal'], [/^איזהו מקומן/, 'Eizehu Mekoman'],
    [/^לכו נרננה/, 'Lechu Neranena (95)'], [/^שירו לה שיר חדש/, 'Shiru LaHashem (96)'], [/^ה מלך תגל/, 'Hashem Malach (97)'], [/^מזמור שירו/, 'Mizmor Shiru (98)'], [/^ה מלך ירגזו/, 'Hashem Malach (99)'],
    [/^מזמור לדוד הבו/, "Mizmor L'Dovid (29)"], [/^אנא בכח/, "Ana B'Koach"], [/^(לכה דודי|שמור וזכור)/, 'Lecha Dodi'], [/^מזמור שיר ליום השבת/, 'Mizmor Shir (92)'], [/^ה מלך גאות/, 'Hashem Malach (93)'],
    [/^(כל ישראל יש להם|במה מדליקין)/, 'Bameh Madlikin'], [/^כגונא/, 'Kegavna'], [/^ידיד נפש/, 'Yedid Nefesh'], [/^פתח אליהו/, 'Pasach Eliyahu'], [/^הודו לה כי טוב/, 'Hodu (107)'],
    [/^שלום עליכם/, 'Shalom Aleichem'], [/^רבון כל העולמים/, 'Ribon Kol HaOlamim'], [/^אשת חיל/, 'Eishes Chayil'], [/^ויכלו השמים/, 'Vayechulu'], [/^ויתן לך/, "V'Yiten L'Cha"], [/^ויהי נעם/, 'Vihi Noam'],
  ],
  zemiros: [
    [/^כל מקדש שביעי/, "Kol Mekadesh Shevi'i"], [/^מנוחה ושמחה/, "Menuchah V'Simchah"], [/^מה ידידות/, 'Mah Yedidus'], [/^יום זה לישראל/, "Yom Zeh L'Yisrael"], [/^יה רבון/, 'Kah Ribon'], [/^צמאה נפשי/, 'Tzamah Nafshi'],
    [/^צור משלו/, 'Tzur Mishelo'], [/^יה אכסף/, 'Kah Echsof'], [/^יעידון יגידון/, "Ya'idun Yagidun"], [/^אודה לאל/, 'Odeh LaKel'], [/^בר יוחאי/, 'Bar Yochai'], [/^כי אשמרה/, 'Ki Eshmerah Shabbos'], [/^דרור יקרא/, 'Dror Yikra'],
    [/^יום שבתון אין/, 'Yom Shabbason'], [/^ברוך אל עליון/, 'Baruch Kel Elyon'], [/^יום זה מכבד/, 'Yom Zeh Mechubad'], [/^שמרו שבתותי/, 'Shimru Shabsosai'], [/^ברוך (אדני|ה) יום יום/, 'Baruch Hashem Yom Yom'],
    [/^אשיר לאל/, 'Ashir LaKel'], [/^אל מאו?ד נעלה/, "Kel Me'od Na'alah"], [/^נגילה הללויה/, 'Nagilah Hallelukah'], [/^עזרני אל/, 'Azreini Kel'], [/^אל מסתתר/, 'Kel Mistater'], [/^בני היכלא/, 'Bnei Heichala'],
    [/^מזמור לדוד ה רעי/, "Mizmor L'Dovid (23)"], [/^ידיד נפש/, 'Yedid Nefesh'], [/^המבדיל/, 'HaMavdil'], [/^אליהו הנביא/, 'Eliyahu HaNavi'], [/^אזמר בשבחין/, 'Azamer Bishvachin'], [/^אסדר לסעודתא/, "Asader L'Seudasa"],
  ],
  hallel: [
    [/^ברוך אתה ה אלהינו מלך העולם אשר קדשנו/, 'Bracha before Hallel'], [/^הללויה הללו עבדי/, 'Hallelukah (113)'], [/^בצאת ישראל/, "B'Tzeis Yisrael (114)"], [/^לא לנו/, 'Lo Lanu (115)'], [/^אהבתי/, 'Ahavti (116)'],
    [/^הללו את ה כל גוים/, 'Hallelu (117)'], [/^הודו לה כי טוב/, 'Hodu (118)'], [/^יהללוך/, 'Yehalelucha (bracha after)'],
  ],
  bentching: [
    [/^על נהרות/, 'Al Naharos Bavel'], [/^שיר המעלות בשוב/, 'Shir HaMaalos'], [/^(רבותי|הב לן)/, 'Zimun'], [/^ברוך אתה ה אלהינו מלך העולם (הזן|האל הזן)/, 'HaZan Es HaKol'], [/^נודה לך/, 'Nodeh Lecha'], [/^ו?על הנסים/, 'Al HaNissim'],
    [/^ו?על הכל/, "V'Al HaKol"], [/^רחם/, 'Rachem'], [/^רצה והחליצנו/, "R'tzei V'Hachalitzeinu"], [/^אלהינו ואלהי אבותינו יעלה/, "Ya'aleh V'Yavo"], [/^(ובנה|ותבנה) ירושלים/, "U'Vnei Yerushalayim"],
    [/^ברוך אתה ה אלהינו מלך העולם (לעד )?האל אבינו/, "HaTov V'HaMeitiv"], [/^הרחמן/, 'HaRachaman'],
  ],
  maggid: [
    [/^הא לחמא/, 'Maggid: Ha Lachma Anya'], [/^מה נשתנה/, 'Mah Nishtanah'], [/^עבדים היינו/, 'Avadim Hayinu'], [/^ברוך המקום/, 'The four sons'], [/^מתחלה עובדי/, 'Mitchilah'], [/^והיא שעמדה/, "V'Hi She'amdah"], [/^צא ולמד/, "Tzei U'Lmad"],
    [/^אלו עשר מכות/, 'The ten makkos'], [/^כמה מעלות/, 'Dayeinu'], [/^רבן גמליאל/, 'Rabban Gamliel: Pesach, Matzah, Maror'], [/^בכל דור ודור/, "B'Chol Dor VaDor"], [/^לפיכך/, "L'Fichach"],
  ],
  yom: [['ראשון|אחד', 'Sunday'], ['שני', 'Monday'], ['שלישי', 'Tuesday'], ['רביעי', 'Wednesday'], ['חמישי', 'Thursday'], ['ה?שש?י', 'Friday'], ['שבת', 'Shabbos']].map(([he, en]) => [new RegExp('^היום יום (' + he + ') '), 'Shir Shel Yom: ' + en])
    .concat([[/^(שיר מזמור לאסף|למנצח לבני קרח|מזמור שיר חנכת)/, 'Mizmorim for special days', '', 'Shir Shel Yom: Friday']]),
  // Looked for in the headings and instructions, not in the davening
  headings: [
    [/^קידוש לילי ראש השנה/, 'Rosh Hashanah night: Kiddush & Simanim', 'Erev Yom Tov & Kiddush'], [/^סדר שבעה אושפיזין/, 'Ushpizin', 'Erev Yom Tov & Kiddush'], [/^קידוש לליל שלש/, 'Kiddush for Yom Tov night', 'Erev Yom Tov & Kiddush'],
    [/^זוהר לסעודת סוכה/, 'Zohar for Sukkos', 'Erev Yom Tov & Kiddush'], [/^זוהר לסעודת שמי/, 'Zohar for Shemini Atzeres', 'Erev Yom Tov & Kiddush'], [/^זוהר לסעודת שבועות/, 'Zohar for Shavuos', 'Erev Yom Tov & Kiddush'],
    [/^קידוש היום לראש השנה/, 'Kiddush for Yom Tov day', 'Erev Yom Tov & Kiddush'], [/^שירי סוכות/, 'Songs for Sukkos', 'Erev Yom Tov & Kiddush'],
  ],
  perek: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שש?י'].map((x, i) => [new RegExp('^פרק ' + x + '$'), 'Pirkei Avos: perek ' + (i + 1)]),
  parsha: [[/^פרשת /, 'Leining']],
};
const PARSHIYOS = ("Bereishis,Noach,Lech Lecha,Vayeira,Chayei Sarah,Toldos,Vayeitzei,Vayishlach,Vayeishev,Mikeitz,Vayigash,Vayechi,Shemos,Va'eira,Bo,Beshalach,Yisro,Mishpatim,Terumah,Tetzaveh,Ki Sissa,Vayakhel,Pekudei,"
  + "Vayikra,Tzav,Shemini,Tazria,Metzora,Acharei Mos,Kedoshim,Emor,Behar,Bechukosai,Bamidbar,Naso,Beha'aloscha,Shlach,Korach,Chukas,Balak,Pinchas,Matos,Masei,Devarim,Va'eschanan,Eikev,Re'eh,Shoftim,Ki Seitzei,Ki Savo,Nitzavim,Vayeilech,Ha'azinu,V'Zos HaBerachah").split(',');
/** The aliyos of the 54 parshiyos: parshiyos split by |, aliyos by a space ("2:4-19" = 2:4 to 2:19). From Sefaria's
 *  index, checked against texts/01_Tanakh: every pasuk of the Chumash is in exactly one aliyah. */
const ALIYOS = {
  Genesis: '1:1-2:3 2:4-19 2:20-3:21 3:22-4:18 4:19-22 4:23-5:24 5:25-6:8|6:9-22 7:1-16 7:17-8:14 8:15-9:7 9:8-17 9:18-10:32 11:1-32|12:1-13 12:14-13:4 13:5-18 14:1-20 14:21-15:6 15:7-17:6 17:7-27|18:1-14 18:15-33 19:1-20 19:21-21:4 21:5-21 21:22-34 22:1-24|23:1-16 23:17-24:9 24:10-26 24:27-52 24:53-67 25:1-11 25:12-18|25:19-26:5 26:6-12 26:13-22 26:23-29 26:30-27:27 27:28-28:4 28:5-9|28:10-22 29:1-17 29:18-30:13 30:14-27 30:28-31:16 31:17-42 31:43-32:3|32:4-13 32:14-30 32:31-33:5 33:6-20 34:1-35:11 35:12-36:19 36:20-43|37:1-11 37:12-22 37:23-36 38:1-30 39:1-6 39:7-23 40:1-23|41:1-14 41:15-38 41:39-52 41:53-42:18 42:19-43:15 43:16-29 43:30-44:17|44:18-30 44:31-45:7 45:8-18 45:19-27 45:28-46:27 46:28-47:10 47:11-27|47:28-48:9 48:10-16 48:17-22 49:1-18 49:19-26 49:27-50:20 50:21-26',
  Exodus: '1:1-17 1:18-2:10 2:11-25 3:1-15 3:16-4:17 4:18-31 5:1-6:1|6:2-13 6:14-28 6:29-7:7 7:8-8:6 8:7-18 8:19-9:16 9:17-35|10:1-11 10:12-23 10:24-11:3 11:4-12:20 12:21-28 12:29-51 13:1-16|13:17-14:8 14:9-14 14:15-25 14:26-15:26 15:27-16:10 16:11-36 17:1-16|18:1-12 18:13-23 18:24-27 19:1-6 19:7-19 19:20-20:14 20:15-23|21:1-19 21:20-22:3 22:4-26 22:27-23:5 23:6-19 23:20-25 23:26-24:18|25:1-16 25:17-30 25:31-26:14 26:15-30 26:31-37 27:1-8 27:9-19|27:20-28:12 28:13-30 28:31-43 29:1-18 29:19-37 29:38-46 30:1-10|30:11-31:17 31:18-33:11 33:12-16 33:17-23 34:1-9 34:10-26 34:27-35|35:1-20 35:21-29 35:30-36:7 36:8-19 36:20-37:16 37:17-29 38:1-20|38:21-39:1 39:2-21 39:22-32 39:33-43 40:1-16 40:17-27 40:28-38',
  Leviticus: '1:1-13 1:14-2:6 2:7-16 3:1-17 4:1-26 4:27-5:10 5:11-26|6:1-11 6:12-7:10 7:11-38 8:1-13 8:14-21 8:22-29 8:30-36|9:1-16 9:17-23 9:24-10:11 10:12-15 10:16-20 11:1-32 11:33-47|12:1-13:5 13:6-17 13:18-23 13:24-28 13:29-39 13:40-54 13:55-59|14:1-12 14:13-20 14:21-32 14:33-53 14:54-15:15 15:16-28 15:29-33|16:1-17 16:18-24 16:25-34 17:1-7 17:8-18:5 18:6-21 18:22-30|19:1-14 19:15-22 19:23-32 19:33-37 20:1-7 20:8-22 20:23-27|21:1-15 21:16-22:16 22:17-33 23:1-22 23:23-32 23:33-44 24:1-23|25:1-13 25:14-18 25:19-24 25:25-28 25:29-38 25:39-46 25:47-26:2|26:3-5 26:6-9 26:10-46 27:1-15 27:16-21 27:22-28 27:29-34',
  Numbers: '1:1-19 1:20-54 2:1-34 3:1-13 3:14-39 3:40-51 4:1-20|4:21-37 4:38-49 5:1-10 5:11-6:27 7:1-41 7:42-71 7:72-89|8:1-14 8:15-26 9:1-14 9:15-10:10 10:11-34 10:35-11:29 11:30-12:16|13:1-20 13:21-14:7 14:8-25 14:26-15:7 15:8-16 15:17-26 15:27-41|16:1-13 16:14-19 16:20-17:8 17:9-15 17:16-24 17:25-18:20 18:21-32|19:1-17 19:18-20:6 20:7-13 20:14-21 20:22-21:9 21:10-20 21:21-22:1|22:2-12 22:13-20 22:21-38 22:39-23:12 23:13-26 23:27-24:13 24:14-25:9|25:10-26:4 26:5-51 26:52-27:5 27:6-23 28:1-15 28:16-29:11 29:12-30:1|30:2-17 31:1-12 31:13-24 31:25-41 31:42-54 32:1-19 32:20-42|33:1-10 33:11-49 33:50-34:15 34:16-29 35:1-8 35:9-34 36:1-13',
  Deuteronomy: '1:1-10 1:11-21 1:22-38 1:39-2:1 2:2-30 2:31-3:14 3:15-22|3:23-4:4 4:5-40 4:41-49 5:1-18 5:19-6:3 6:4-25 7:1-11|7:12-8:10 8:11-9:3 9:4-29 10:1-11 10:12-11:9 11:10-21 11:22-25|11:26-12:10 12:11-28 12:29-13:19 14:1-21 14:22-29 15:1-18 15:19-16:17|16:18-17:13 17:14-20 18:1-5 18:6-13 18:14-19:13 19:14-20:9 20:10-21:9|21:10-21 21:22-22:7 22:8-23:7 23:8-24 23:25-24:4 24:5-13 24:14-25:19|26:1-11 26:12-15 26:16-19 27:1-10 27:11-28:6 28:7-69 29:1-8|29:9-11 29:12-14 29:15-28 30:1-6 30:7-10 30:11-14 30:15-20|31:1-3 31:4-6 31:7-9 31:10-13 31:14-19 31:20-24 31:25-30|32:1-6 32:7-12 32:13-18 32:19-28 32:29-39 32:40-43 32:44-52|33:1-7 33:8-12 33:13-17 33:18-21 33:22-26 33:27-29 34:1-12',
};
const ALIYAH_NAMES = ['Kohen', 'Levi', 'Shelishi', "Revi'i", 'Chamishi', 'Shishi', "Shevi'i"];
/** [{ name, book, al: [['1:1', '2:3'], … 7] }], in the order of PARSHIYOS. */
const PARSHA_LIST = Object.entries(ALIYOS).flatMap(([book, s]) => s.split('|').map(p => ({ book, al: p.split(' ').map(r => {
  const [from, to] = r.split('-');
  return [from, to.includes(':') ? to : from.split(':')[0] + ':' + to];
}) }))).map((p, i) => ({ name: PARSHIYOS[i], ...p }));
/** Shabbos Shuvah, and Vayeilech when it is read alone (it always falls then). Ashkenaz as in the ArtScroll Chumash. */
const SHUVAH = 'Hosea 14:2-10, Joel 2:15-27, Micah 7:18-20 / Hosea 14:2-10, Micah 7:18-20';
/** The haftorah of each parsha, in the order of PARSHIYOS: "Ashkenaz / Sefardi" where they differ. A part may name another book
 *  ("Hosea 14:2-10, Joel 2:15-27"). From the usual lists (Wikipedia's "Haftara"), each part's first and last pasuk checked against
 *  the Tanach text in texts/, whose numbering is used (Rosh Hashanah day 2 is Jeremiah 31:2-20 here). A pasuk said again at the end
 *  (Isaiah 66:23, Malachi 3:23) is printed once. */
const HAFT_PARSHA = ['Isaiah 42:5-43:10 / Isaiah 42:5-21', 'Isaiah 54:1-55:5 / Isaiah 54:1-10', 'Isaiah 40:27-41:16', 'II Kings 4:1-37 / II Kings 4:1-23',
  'I Kings 1:1-31', 'Malachi 1:1-2:7', 'Hosea 12:13-14:10 / Hosea 11:7-12:12', 'Obadiah 1:1-21', 'Amos 2:6-3:8', 'I Kings 3:15-4:1', 'Ezekiel 37:15-28',
  'I Kings 2:1-12', 'Isaiah 27:6-28:13, 29:22-23 / Jeremiah 1:1-2:3', 'Ezekiel 28:25-29:21', 'Jeremiah 46:13-28', 'Judges 4:4-5:31 / Judges 5:1-31',
  'Isaiah 6:1-7:6, 9:5-6 / Isaiah 6:1-13', 'Jeremiah 34:8-22, 33:25-26', 'I Kings 5:26-6:13', 'Ezekiel 43:10-27', 'I Kings 18:1-39 / I Kings 18:20-39',
  'I Kings 7:40-50 / I Kings 7:13-26', 'I Kings 7:51-8:21 / I Kings 7:40-50', 'Isaiah 43:21-44:23', 'Jeremiah 7:21-8:3, 9:22-23',
  'II Samuel 6:1-7:17 / II Samuel 6:1-19', 'II Kings 4:42-5:19', 'II Kings 7:3-20', 'Amos 9:7-15 / Ezekiel 22:1-16', 'Ezekiel 22:1-16 / Ezekiel 20:2-20',
  'Ezekiel 44:15-31', 'Jeremiah 32:6-27', 'Jeremiah 16:19-17:14', 'Hosea 2:1-22', 'Judges 13:2-25', 'Zechariah 2:14-4:7', 'Joshua 2:1-24',
  'I Samuel 11:14-12:22', 'Judges 11:1-33', 'Micah 5:6-6:8', 'I Kings 18:46-19:21', 'Jeremiah 1:1-2:3', 'Jeremiah 2:4-28, 3:4 / Jeremiah 2:4-28, 4:1-2',
  'Isaiah 1:1-27', 'Isaiah 40:1-26', 'Isaiah 49:14-51:3', 'Isaiah 54:11-55:5', 'Isaiah 51:12-52:12', 'Isaiah 54:1-10', 'Isaiah 60:1-22',
  'Isaiah 61:10-63:9', SHUVAH, 'II Samuel 22:1-51', 'Joshua 1:1-18 / Joshua 1:1-9'];
/** The haftorahs of special Shabbosos, Yom Tov and fast days, in the order of the year: [group, name, refs]. Sheets keep a haftorah
 *  by its name: when one is renamed, the old id must still find it. */
const HAFT_DAYS = [
  ['Special Shabbosos', 'Shabbos Rosh Chodesh', 'Isaiah 66:1-24'], ['Special Shabbosos', 'Machar Chodesh', 'I Samuel 20:18-42'],
  ['Special Shabbosos', 'Shabbos Shuvah', SHUVAH], ['Special Shabbosos', 'Shabbos Chol HaMoed Sukkos', 'Ezekiel 38:18-39:16'],
  ['Special Shabbosos', 'First Shabbos Chanukah', 'Zechariah 2:14-4:7'], ['Special Shabbosos', 'Second Shabbos Chanukah', 'I Kings 7:40-50'],
  ['Special Shabbosos', 'Parshas Shekalim', 'II Kings 12:1-17 / II Kings 11:17-12:17'], ['Special Shabbosos', 'Parshas Zachor', 'I Samuel 15:2-34 / I Samuel 15:1-34'],
  ['Special Shabbosos', 'Parshas Parah', 'Ezekiel 36:16-38 / Ezekiel 36:16-36'], ['Special Shabbosos', 'Parshas HaChodesh', 'Ezekiel 45:16-46:18 / Ezekiel 45:18-46:15'],
  ['Special Shabbosos', 'Shabbos HaGadol', 'Malachi 3:4-24'], ['Special Shabbosos', 'Shabbos Chol HaMoed Pesach', 'Ezekiel 37:1-14'],
  ['Yom Tov', 'Rosh Hashanah day 1', 'I Samuel 1:1-2:10'], ['Yom Tov', 'Rosh Hashanah day 2', 'Jeremiah 31:2-20'],
  ['Yom Tov', 'Yom Kippur Shacharis', 'Isaiah 57:14-58:14'], ['Yom Tov', 'Yom Kippur Mincha', 'Jonah 1:1-4:11, Micah 7:18-20'],
  ['Yom Tov', 'Sukkos day 1', 'Zechariah 14:1-21'], ['Yom Tov', 'Sukkos day 2', 'I Kings 8:2-21'], ['Yom Tov', 'Shemini Atzeres', 'I Kings 8:54-66'],
  ['Yom Tov', 'Simchas Torah', 'Joshua 1:1-18 / Joshua 1:1-9'],
  ['Yom Tov', 'Pesach day 1', 'Joshua 3:5-7, 5:2-6:1, 6:27 / Joshua 5:2-6:1, 6:27'], ['Yom Tov', 'Pesach day 2', 'II Kings 23:1-9, 23:21-25'],
  ['Yom Tov', 'Pesach day 7', 'II Samuel 22:1-51'], ['Yom Tov', 'Pesach day 8', 'Isaiah 10:32-12:6'],
  ['Yom Tov', 'Shavuos day 1', 'Ezekiel 1:1-28, 3:12'], ['Yom Tov', 'Shavuos day 2', 'Habakkuk 2:20-3:19'],
  ['Fast days', "Tisha B'Av Shacharis", 'Jeremiah 8:13-9:23'], ['Fast days', "Tisha B'Av Mincha", 'Isaiah 55:6-56:8 / Hosea 14:2-10'],
  ['Fast days', 'Fast day Mincha', 'Isaiah 55:6-56:8']];
/** "Isaiah 6:1-7:6, 9:5-6" → [{ book, from: [6, 1], to: [7, 6] }, …]; a part without a book is in the one before it. null if it can't be read. */
function haftParts(refs, book = '') {
  const out = [];
  for (const raw of String(refs).replace(/[–—]/g, '-').split(/\s*,\s*/)) {
    const m = raw.trim().match(/^(?:((?:I{1,2} )?[A-Z][A-Za-z ]*?) )?(\d{1,3}):(\d{1,3})(?:-(?:(\d{1,3}):)?(\d{1,3}))?$/);
    if (!m) return null;
    if (m[1]) book = m[1];
    const from = [+m[2], +m[3]], to = m[5] ? [m[4] ? +m[4] : from[0], +m[5]] : from;
    if (!book || to[0] < from[0] || (to[0] === from[0] && to[1] < from[1])) return null;
    out.push({ book, from, to });
  }
  return out.length ? out : null;
}
const haftSlug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Every haftorah, once for each custom: { id ("p1-a", "shabbos-shuvah-s"), name, group (the menu's heading), cust ('' when all say the
 *  same, 'Ashkenaz', 'Sefardi'), refs, parts }. */
const HAFT_LIST = [...HAFT_PARSHA.map((r, p) => ['p' + p, PARSHA_LIST[p].book, PARSHIYOS[p], r]), ...HAFT_DAYS.map(([g, name, r]) => [haftSlug(name), g, name, r])]
  .flatMap(([id, group, name, r]) => {
    const two = r.split(' / ');
    return two.map((refs, c) => {
      const cust = two.length > 1 ? ['Ashkenaz', 'Sefardi'][c] : '';
      return { id: id + (cust ? '-' + cust[0].toLowerCase() : ''), name, group, cust, refs, parts: haftParts(refs) };
    });
  });
/** The openings to look for in a piece, by its place. None on fasts, special Shabbosos and most brachos: there a known opening is a quote. */
function siddurMarksFor([, day, svc, part], path) {
  const M = SIDDUR_MARKS;
  if (svc === 'Birkas HaMazon') return /Brit Milah|Foods/.test(path) ? [] : M.bentching;
  if (svc === 'Weekly leining') return M.parsha;
  if (part === 'Pirkei Avos') return M.perek;
  if (part === 'Haggadah') return /Maggid$/.test(path) ? M.maggid : [];
  if (svc === 'Hallel') return M.hallel;
  if (/Song of the Day$/.test(path)) return M.yom;
  if (svc === 'Rosh Chodesh' || svc === 'Yom Tov davening') return /^(Shemoneh Esrei|Musaf)$/.test(part) ? M.amidah : svc === 'Rosh Chodesh' ? M.general : [];
  if (!/^(Weekday|Shabbos)$/.test(day) || /^(Bedtime Shema|Kiddush Levana|Tikkun Chatzos|Mishnayos)$/.test(svc) || part === 'After davening') return [];
  if (/^Shemoneh Esrei/.test(part)) return M.amidah;
  if (part === 'Kriyas Shema') return svc === 'Friday night' ? M.shema.concat(M.general) : M.shema;
  if (part === "Pesukei D'Zimra") return M.zimra;
  if (part === 'Korbanos' || part === 'Getting ready') return M.morning;
  return /meal|Seudah|Motzei/.test(svc) ? M.zemiros.concat(M.general) : M.general;
}

/* In these files small print is both instructions ("in the Ten Days of Teshuvah say:") and davening that is only
 * said sometimes (זׇכְרֵנוּ לְחַיִּים). Niqqud tells them apart: instructions have none. */
const SID_VOWEL = /[\u05B0-\u05BB\u05C7]/;
const SID_NAME = /^[^א-ת]*[ולבמכשה]*(ה['׳]|יי|י[-‑]י)[^א-ת]*$/;   // Hashem's name as Ashkenaz prints it, without vowels
/** One stretch of words → [kind, text]…: 'n' an instruction, 't' davening. `small`: small print; `plain`: the davening of this piece has no niqqud. */
function siddurStretch(text, small, plain) {
  const words = text.match(/\s*\S+\s*/g) || [];
  const kinds = words.map(w => !/[א-ת]/.test(w) || SID_NAME.test(w.trim()) ? '' : SID_VOWEL.test(w) ? 't' : 'n');
  const nT = kinds.filter(k => k === 't').length, nN = kinds.filter(k => k === 'n').length;
  if (!nN) return [['t', text]];
  if (!nT) return [[small || (!plain && (nN > 1 || /:\s*$/.test(text))) ? 'n' : 't', text]];
  if (!small) {
    // "חזן: …" before a line of davening
    const m = plain ? null : text.match(/^[^:\u05B0-\u05C7]{2,40}:\s*/);
    return m && !/אמן/.test(m[0]) && m[0].trim().split(/\s+/).length < 7 ? [['n', m[0]], ['t', text.slice(m[0].length)]] : [['t', text]];
  }
  const groups = [];   // [kind, text, words]
  words.forEach((w, i) => {
    const last = groups[groups.length - 1], k = kinds[i];
    if (last && (!k || !last[0] || last[0] === k)) { last[0] = last[0] || k; last[1] += w; if (k) last[2]++; }
    else groups.push([k, w, k ? 1 : 0]);
  });
  groups.forEach((g, i) => {
    const before = groups[i - 1], after = groups[i + 1];
    // One word without niqqud inside davening is part of it; a few words with niqqud inside an instruction are quoted by it
    if (g[0] === 'n' && g[2] < 2 && before && after && !/:\s*$/.test(g[1])) g[0] = 't';
    else if (g[0] === 't' && g[2] < 4 && before && before[0] === 'n' && !/:\s*$/.test(before[1]) && ((after && before[2] > 1) || nT * 4 <= nN || /לצרף|מדלג/.test(before[1]))) g[0] = 'n';
  });
  return groups.map(g => [g[0] || 't', g[1]]);
}
const SID_BRACHA = /^\s*(?:<b>)?\s*(אבות|גבורות|קדושה|בינה|תשובה|סליחה|גאולה|רפואה|דין|צדיקים|עבודה|הודאה|שלום|כתר)\s*(?:<\/b>)?\s*(?=$|<small>)/;   // the names Sefard prints over the brachos of Shemoneh Esrei
/** Sefard's Haggadah prints most of its instructions with niqqud, so they are known by their opening words (letters only). */
const SID_HAGGADAH = new RegExp('^(?:' + [
  'ב(?:שבת|חול) מתחילין', 'במוצאי שבת מוסיפין', 'שותה רב כוס', 'נוטלי[ןם] את הידים', 'טובלין כרפס', 'בעל הבית יבצע', 'מגלה את המצות',
  'מסיר הקערה', 'מניח את הקערה', 'מכסה את המצות', 'יניח הכוס', 'נוהגין להטיף טפה', 'מראה ביד', 'מראה את המ(?:צות|רור)', 'מגביהים את הכוס',
  'שותין את הכוס', 'ו?שות(?:ין|ה) בהסי?בת', 'יקח המצות', 'כל אחד מהמסבים לוקח', 'אוכלים ושותים', 'מוזגין כוס', 'בארץ ישראל אומרים',
  'יש נוהגין בחוץ לארץ', 'בליל (?:ראשון|שני) אומרים',
].join('|') + ')');
/** A line of the file → its runs: 't' davening, 'n' instruction, 'h' heading, 'br' a new line. */
function siddurRuns(raw, plain) {
  const runs = [];
  let depth = 0, head = false;
  const note = /^\s*<small>/.test(raw) && SID_HAGGADAH.test(String(raw).replace(/<[^>]*>|[^א-ת ]/g, '').trim());
  const add = (k, s) => { const last = runs[runs.length - 1]; if (last && last[0] === k) last[1] += s; else runs.push([k, s]); };
  String(raw).replace(SID_BRACHA, '<h>$1</h>')
    .replace(/<big>([\s\S]*?)<\/big>/g, (m, x) => x.replace(/<[^>]*>|[^א-ת]/g, '').length < 2 ? x : `<h>${x}</h>`)   // the large ע and ד of שמע ישראל are letters, not a heading
    .split(/(<\/?(?:small|em|h)>|<br\s*\/?>)/).forEach(tok => {
      if (tok === '<small>' || tok === '<em>') depth++;
      else if (tok === '</small>' || tok === '</em>') depth--;
      else if (tok === '<h>' || tok === '</h>') head = tok === '<h>';
      else if (/^<br/.test(tok)) add('br', ' ');
      else {
        const s = tok.replace(/<[^>]*>|_{3,}/g, '');
        if (!s) return;
        if (head) add('h', s);
        else if (note) add('n', s);
        else if (!/[א-ת]/.test(s)) add(runs.length && runs[runs.length - 1][0] === 'n' ? 'n' : 't', s);   // a space or a bracket goes with what is before it
        else siddurStretch(s, depth > 0, plain).forEach(([k, x]) => add(k, x));
      }
    });
  return runs.filter(([k, s]) => k === 'br' || s.trim());
}
const runsText = (runs, kinds) => runs.filter(r => kinds.includes(r[0])).map(r => r[1]).join('');
/** Letters only, Hashem's name as ה: what SIDDUR_MARKS and a Hebrew search are matched against. */
const siddurBare = s => cleanVerse(s).replace(/י[-‑]י/g, 'ה').replace(/א[-‑]ל/g, 'אל').replace(/[\u05BE–—-]/g, ' ').replace(/[^א-ת ]/g, '')
  .replace(/יהוה/g, 'ה').replace(/(^| )יי(?= |$)/g, '$1ה').replace(/\s+/g, ' ').trim();
/** The first words of a piece, to know it by. Brachos begin alike, so for them the words after מלך העולם. */
function siddurOpening(runs) {
  const words = cleanVerse(runsText(runs, 't')).replace(/[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3]/g, '').replace(/\u05BE/g, ' ').replace(/[^\u05B0-\u05EA' ]/g, '').split(/\s+/).filter(w => /[א-ת]/.test(w));
  if (words.length > 3 && siddurBare(words[0]).length === 1) words.shift();   // the number of a mishna
  const bare = words.map(siddurBare), k = bare.indexOf('העולם');
  const from = bare[0] === 'ברוך' && bare[1] === 'אתה' && k > 0 && k < 8 && words.length > k + 1 ? k + 1 : 0;
  return (from ? '… ' : '') + words.slice(from, from + 3).join(' ');
}

/* The page set as printed siddurim set it: a tefillah opens with a large bold word, the kahal's answers are bold, what is said only
 * sometimes is smaller and set in, שמע is the largest line and ברוך שם a small one, a closing bracha and each pasuk of Ashrei begin a
 * line. The files' own <b> and <small> say where; a few well known words fill in what a file left unmarked. */
const SID_WHEN = /^[(\[]?ו?(?:ב(?:קיץ|חורף|ימות|עש|ראש ה?(?:חד|חוד|שנה)|ר["״]ח|שבת|חנוכה|פורים|תענית|חול|ימים|יו["״]?ט|יום טוב|מוצאי|צום|שמחת|שבועות|סוכות|פסח|שמ["״”]ע)|ל(?:חנוכה|פורים|שבת|פסח|שבועות|סוכות|שמחת|שמיני|שמ["״”]ע|ראש)|כשחל)/;
const SID_TIME = /קיץ|חורף|החמה|הגשמים|תשובה|עש(?:י?["״”]י?)ת|חו?דש|השנה|חנוכה|פורים|תענית|צום|צומות|באב|שבת|יו["״”]ט|טוב|חוה["״”]מ|המועד|סוכות|פסח|שבועות|עצרת|תורה|שכח/;
const SID_FULL = /^(?:יתגדל|יהא ש|על ישראל ועל|תתקבל|עושה שלום|יתברך וישתבח|לעלא|בעלמא|ברכו את ה|ברוך ה המברך|יברכך ה|יאר ה|ישא ה|ו?ברכינו)/;
const SID_ANSWERS = /קדוש קדוש קדוש ה צבאות מלא כל הארץ כבודו|ברוך כבוד ה ממקומו|(?:אמן )?יהא שמי?ה רבא מברך(?: לעלם)?(?: ולעלמי)?(?: לעלמי)?(?: עלמיא)?|ברכו את ה המברך|ברוך ה המברך לעולם ועד|ימלך ה לעולם אלהיך ציון לדר ודר הללויה(?= .*קדוש|$)/g;
/** For every sign of a line that is not a space, in order: 1 bold, 2 small print, 3 both. */
function siddurFlags(raw) {
  const out = []; let bold = 0, small = 0;
  String(raw).split(/(<[^>]*>)/).forEach(t => {
    const tag = t.match(/^<(\/?)(b|small|em)>$/);
    if (tag) { const d = tag[1] ? -1 : 1; if (tag[2] === 'b') bold = Math.max(0, bold + d); else small = Math.max(0, small + d); }
    else if (t[0] !== '<') for (const ch of t.replace(/_{3,}/g, '')) if (ch.trim()) out.push((bold ? 1 : 0) + (small ? 2 : 0));
  });
  return out;
}
/** A piece → its paragraphs: { h: a heading } or { cls, words: [{ k: 't' davening | 'n' instruction | 'br', s, css }] }. */
const _sidBlocks = new WeakMap();   // a piece's verses → its paragraphs, so a class print works them out once
function siddurBlocks(c) {
  if (_sidBlocks.has(c.verses)) return _sidBlocks.get(c.verses);
  const blocks = []; _sidBlocks.set(c.verses, blocks);
  for (const raw of c.verses) {
    const flags = siddurFlags(raw); let at = 0, p = null;
    for (const [k, s] of siddurRuns(raw, c.plain)) {
      if (k === 'h') { at += [...s].filter(x => x.trim()).length; blocks.push({ h: s }); p = null; continue; }
      if (!p) blocks.push(p = { cls: '', words: [] });
      if (k === 'br') { p.words.push({ k, s: '' }); continue; }
      for (const w of s.match(/\s*\S+\s*/g) || []) {
        let n = 0, bold = 0, small = 0;
        for (const ch of w) if (ch.trim()) { const f = flags[at++]; if (ch >= 'א' && ch <= 'ת') { n++; bold += f & 1; small += f >> 1; } }
        p.words.push({ k, s: w, css: '', he: n > 0, bold: bold * 2 > n, small: small * 2 > n });
      }
    }
  }
  const said = p => p.words ? p.words.filter(w => w.k === 't' && w.he) : [], isShema = p => siddurBare(said(p).map(w => w.s).join(' ')) === 'שמע ישראל ה אלהינו ה אחד';
  // A long instruction before the davening is a paragraph of its own …
  for (let i = blocks.length - 1; i >= 0; i--) {
    const w = blocks[i].words || [], n = w.findIndex(x => x.k === 't' && x.he); if (n < 9 || w.slice(0, n).some(x => x.k === 't') || w.filter(x => x.k === 't').length <= w.length - n - w.filter(x => x.k === 't').length) continue;
    blocks.splice(i, 1, { cls: '', words: w.slice(0, n) }, { cls: '', words: w.slice(n) });
  }
  // … and a short label ("בקיץ:", "ועונין הקהל:") stands at the start of what it introduces
  for (let i = blocks.length - 2; i >= 0; i--) {
    const p = blocks[i], next = blocks[i + 1]; if (p.h || next.h || said(p).length || !said(next).length || next.words[0].k !== 't' || isShema(next)) continue;
    const label = p.words.map(w => w.s).join('').trim();
    if (p.words.length > 6 || /קדיש/.test(label) || !(/(?:[:–-]|אומרי?ם?|יאמרו?|עוני[םן]|מברכי?ם?)$/.test(label) || SID_WHEN.test(label))) continue;
    p.words[p.words.length - 1].s = p.words[p.words.length - 1].s.trimEnd() + ' ';
    next.words.unshift(...p.words); blocks.splice(i, 1);
  }
  // Paragraphs in small print: an addition when a time is named for it or an instruction puts it inside a tefillah. Kaddish, Birkas Kohanim, the
  // Yom Tov davening and a piece that opens in small print and stays in it (Kedushah) are the davening itself, whatever size the file gives them.
  const small = p => { const t = said(p); return t.length > 0 && t.filter(w => w.small).length >= t.length * .8; };
  const note = p => p && p.words ? p.words.slice(0, said(p).length ? p.words.indexOf(said(p)[0]) : undefined).filter(w => w.k === 'n').map(w => w.s).join('').trim() : '';
  const count = list => list.reduce((n, p) => n + said(p).length, 0), speak = blocks.filter(p => said(p).length);
  if (speak.length && (c.svc === 'Yom Tov davening' || small(speak[0]) && count(speak.filter(small)) > count(speak) * .6)) speak.flatMap(said).forEach(w => { w.small = false; });
  const norm = speak.filter(p => !small(p)), less = [];
  blocks.forEach((p, i) => {
    const t = said(p), own = note(p), up = blocks[i - 1]; if (!t.length) return;
    if (!small(p)) { if (p !== speak[0] && own && own.split(' ').length < 9 && t.length < 46 && SID_WHEN.test(own)) p.cls = 'sid-add'; return; }
    const lead = own || (up && !up.h && !said(up).length ? note(up) : ''), at = x => blocks.indexOf(x);
    if (SID_FULL.test(siddurBare(t.map(w => w.s).join(' ')))) t.forEach(w => { w.small = false; });
    else if (lead ? SID_TIME.test(lead) || norm.some(x => at(x) < i) && norm.some(x => at(x) > i) : up && up.cls === 'sid-add' && !t[0].bold) p.cls = 'sid-add';
    else less.push(p);
  });
  const main = count(less) > count(speak) * .4;
  less.forEach(p => { if (main) said(p).forEach(w => { w.small = false; }); else p.cls = 'sid-less'; });
  let opened = false;
  for (const p of blocks) {
    const t = said(p); if (!t.length) continue;
    if (t.length < 6 && t.length * 4 < p.words.length) { p.cls = 'sid-only-note'; continue; }   // an instruction that quotes a few words
    const bare = [], from = []; t.forEach((w, i) => { for (const b of siddurBare(w.s).split(' ')) if (b) { bare.push(b); from.push(i); } });
    const text = bare.join(' ');
    if (text === 'שמע ישראל ה אלהינו ה אחד') { p.cls = 'sid-shema'; continue; }
    if (/^(?:בלחש )?ברוך שם כבוד מלכותו לעולם ועד$/.test(text)) { p.cls = 'sid-low'; opened = false; continue; }   // and ואהבת opens again
    // The answers of the kahal, where the file did not print them bold
    for (const m of text.matchAll(SID_ANSWERS)) { const a = text.slice(0, m.index).split(' ').length - 1; for (let i = a; i < a + m[0].split(' ').length; i++) t[from[i]].bold = true; }
    if (/^יתגדל/.test(text) || /Kaddish/.test(c.label)) t.forEach(w => { if (siddurBare(w.s) === 'אמן') w.bold = true; });
    // The opening words
    let n = t.findIndex(w => !w.bold); const main = !p.cls;
    if (!n && main && !opened && t.length > 4) n = siddurBare(t[0].s).length < 3 ? 2 : 1;
    const big = n > 0 && n < 5 && main && (!opened || t.length > 11);
    if (main) opened = true;
    t.forEach((w, i) => { w.css = i < n && big ? 'sid-op' : (w.bold || i < n ? 'sid-b' : '') + (w.small && main ? ' sid-sm' : ''); });
    // The closing bracha begins a line
    const end = text.lastIndexOf('ברוך אתה ה '), i = end < 0 ? 0 : text.slice(0, end).split(' ').length - 1;
    if (i > 3 && bare.length - i < 17) { const w = t[from[i]], before = p.words[p.words.indexOf(w) - 1]; if (before.k === 't') w.line = true; }
  }
  // A skipped line after a paragraph. Short lines that go together (Kaddish, Kedushah, Zimun), a few words put into a sentence and a closing bracha stay close.
  speak.forEach((p, i) => {
    const next = speak[i + 1]; if (!next || blocks.slice(blocks.indexOf(p), blocks.indexOf(next)).some(x => x.h)) return;
    const a = said(p), b = said(next), [ta, tb] = [a, b].map(t => siddurBare(t.map(w => w.s).join(' ')));
    if (b.some(w => w.css === 'sid-op')) p.gap = true;
    else if (p.cls === 'sid-add' && a.length < 7 || next.cls === 'sid-add' && b.length < 7 || b.length < 17 && tb.startsWith('ברוך אתה ה ') || SID_FULL.test(ta) && SID_FULL.test(tb)) return;
    else p.gap = a.length > 20 || b.length > 20;
  });
  return blocks;
}

/** Siddur file → its pieces, in SIDDUR_DAYS order: { label, day, svc, part, he: opening words, alt: name in the file, plain, verses: lines of the file }. */
function toSiddurChapters(root) {
  const leaves = [], pieces = [], M = SIDDUR_MARKS;
  const lines = n => typeof n === 'string' ? (/[א-ת]/.test(n) ? [n] : []) : Object.values(n || {}).flatMap(lines);
  const walk = (n, path) => {
    if (n && typeof n === 'object' && !Array.isArray(n)) Object.keys(n).forEach(k => walk(n[k], k ? path.concat(k) : path));
    else if (Array.isArray(n) && n.length > 1 && n.every(Array.isArray)) n.forEach((x, i) => leaves.push({ path, verses: lines(x), perek: i + 1 }));   // Sefard's Pirkei Avos comes in perakim
    else if (lines(n).length) leaves.push({ path, verses: lines(n) });
  };
  walk(root, []);
  leaves.forEach(({ path, verses, perek }) => {
    const key = path.join('/'), place = SIDDUR_PLACES.find(p => p[0].test(key));
    // A few zemiros and selichos are printed without niqqud: there, no niqqud does not mean an instruction
    let bareWords = 0, pointed = 0;
    verses.forEach(v => siddurRuns(v, true).forEach(([k, s]) => {
      if (k !== 't') return;
      const w = s.trim().split(/\s+/), p = w.filter(x => SID_VOWEL.test(x)).length;
      pointed += p;
      if (!p && w.length > 2 && !/:\s*$/.test(s)) bareWords += w.length;
    }));
    const plain = bareWords > (pointed ? 40 : 15) && bareWords > pointed * .04;
    const marks = siddurMarksFor(place, key), inHeadings = marks === M.perek || marks === M.parsha, used = new Set();
    const piece = (label, part) => ({ label, day: place[1], svc: place[2], part, he: '', alt: path.join(' '), plain, verses: [] });
    let cur = piece(niceSiddurName(path) + (perek ? ': perek ' + perek : ''), place[3]), held = [], parsha = 0, words = 0;
    const find = (list, text) => text && list.find(m => !used.has(m) && m[0].test(text) && (!m[3] || [...used].some(u => u[1] === m[3])));
    const done = () => {
      const last = pieces[pieces.length - 1];
      // The same tefillah going on (its opening line was apart from it in the file) is one piece
      if (last && last.label === cur.label && last.part === cur.part && last.svc === cur.svc && last.day === cur.day) last.verses.push(...cur.verses);
      else if (cur.verses.length) pieces.push(cur);
    };
    verses.forEach(v => {
      const runs = siddurRuns(v, plain), said = siddurBare(runsText(runs, 't'));
      const byHead = find(M.headings, siddurBare(runsText(runs, 'h'))) || (inHeadings && find(marks, siddurBare(runsText(runs, 'nh'))));
      const mark = byHead || (!inHeadings && find(marks, said));
      if (mark) {
        const name = marks === M.parsha ? PARSHIYOS[parsha++] || mark[1] : mark[1];
        if (marks !== M.parsha) used.add(mark);
        // "Kaddish" said after the piece before stays with it; other instructions go with what they introduce
        while (cur.he && held.length && (byHead || /קדיש/.test(siddurBare(held[0])))) cur.verses.push(held.shift());
        if (words > 5) { done(); cur = piece(name, mark[2] || cur.part); words = 0; }
        else { cur.label = name; cur.part = mark[2] || cur.part; }
      }
      if (!said) { held.push(v); return; }   // an instruction or a heading waits for the davening after it
      cur.verses.push(...held, v); held = [];
      words += said.split(' ').length;
      // Every perek opens with כל ישראל: show the words after it
      if (!cur.he) cur.he = siddurOpening(perek > 1 && /^כל ישראל/.test(said) ? runs.slice(runs.findIndex(r => r[0] === 'br') + 1) : runs);
    });
    cur.verses.push(...held);
    done();
  });
  // One order for the three files; parts and pieces stay in the file's own order
  const parts = new Map();
  const rank = c => {
    const d = SIDDUR_DAYS.findIndex(x => x[0] === c.day), k = c.day + '|' + c.svc + '|' + c.part;
    if (!parts.has(k)) parts.set(k, parts.size);
    return (d * 100 + SIDDUR_DAYS[d][1].indexOf(c.svc)) * 1000 + parts.get(k);
  };
  return pieces.map(c => [c, rank(c)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
/** "Shabbos Mincha · Kriyas HaTorah" */
const siddurPlace = (c, withPart = true) => (/^(Shacharis|Mincha|Maariv|Musaf)$/.test(c.svc) ? c.day + ' ' + c.svc : c.svc) + (withPart && c.part ? ' · ' + c.part : '');

/** English spelled any way (Birkat / Birchos, Shabbat / Shabbos, Alenu / Aleinu) → one spelling, to search by. `whole`: the last word is complete. */
const foldEnglish = (s, whole = true) => {
  const t = String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/tz|ts/g, 'z').replace(/sh/g, '$').replace(/(^| )[ck]h/g, '$1x').replace(/ch|kh|ck|[cq]/g, 'k').replace(/th/g, 't').replace(/ph/g, 'f').replace(/w/g, 'v')
    .replace(/a[iy]|[eiy]+/g, 'e').replace(/oo|ou/g, 'u').replace(/[ao]+/g, 'a').replace(/([a-z$])\1+/g, '$1').replace(/h(?= |$)/g, '');
  return whole ? t.replace(/[st](?= |$)/g, 's') : t;
};
/** Other names a teacher may type for a tefillah, a part or a piece, in English or Hebrew letters. */
const SIDDUR_ALSO = {
  'Shacharis': 'morning שחרית', 'Mincha': 'afternoon מנחה', 'Maariv': 'arvit evening מעריב ערבית', 'Musaf': 'מוסף', 'Bedtime Shema': 'hamapil קריאת שמע על המיטה', 'Kiddush Levana': 'moon קידוש לבנה', 'Weekly leining': 'parsha parshah פרשה פרשת השבוע',
  'Korbanos': 'sacrifices קרבנות', "Pesukei D'Zimra": 'psukei dzimra verses of praise פסוקי דזמרה', 'Kriyas Shema': 'shma kriat shema קריאת שמע', 'Shemoneh Esrei': 'amidah amida shmoneh esrei שמונה עשרה שמנה עשרה עמידה', 'Tachanun': 'תחנון', 'Kriyas HaTorah': 'leining layning torah reading קריאת התורה',
  'Erev Shabbos': 'candles ערב שבת', 'Friday night': 'kabbalas shabbos ליל שבת', 'Kabbalas Shabbos': 'קבלת שבת', 'Kiddush': 'קידוש', 'Zemiros': 'songs זמירות', 'Pirkei Avos': 'ethics of the fathers פרקי אבות', 'Seudah Shelishis': 'shalosh seudos סעודה שלישית', 'Motzei Shabbos': 'havdalah מוצאי שבת', 'Havdalah': 'הבדלה',
  'Hallel': 'halel הלל', 'Rosh Chodesh': 'ראש חודש', 'Yom Tov davening': 'יום טוב שלש רגלים', 'Pesach': 'passover פסח', 'Haggadah': 'seder הגדה של פסח', 'Shavuos': 'שבועות', 'Sukkos': 'סוכות', 'Hoshanos': 'הושענות', 'Simchas Torah': 'שמחת תורה', 'Chanukah': 'hanukkah חנוכה', 'Purim': 'פורים', 'Lag BaOmer': 'לג בעומר', 'Fast days': 'selichos taanis תענית סליחות',
  'Birkas HaMazon': 'bentching benching grace after meals ברכת המזון', 'Kaddish': 'קדיש', 'Chatzi Kaddish': 'half חצי קדיש', "Mourner's Kaddish": 'yasom קדיש יתום', 'Kaddish Shalem': 'full קדיש שלם', "Kaddish D'Rabbanan": 'קדיש דרבנן',
  "R'tzei": 'retzei רצה', "R'tzei V'Hachalitzeinu": 'retzei', 'Hadlakas Neiros': 'lighting candles הדלקת נרות', 'Birchos HaHaftarah': 'haftarah brachos הפטרה', 'Against ayin hara': 'evil eye עין הרע', 'Shlach': 'shelach',
  'First Hallelukah': '146', 'Second Hallelukah': '147', 'Third Hallelukah': '148', 'Fourth Hallelukah': '149', 'Fifth Hallelukah': '150',
  'Birchos HaShachar': 'morning blessings ברכות השחר', 'Birchos HaTorah': 'ברכות התורה', 'Tefillin': 'תפילין', 'Tallis': 'טלית', 'Tzitzis': 'ציצית', 'Shema': 'shma שמע', 'Shir Shel Yom': 'song of the day שיר של יום', 'Sefiras HaOmer': 'counting the omer ספירת העומר', 'Al HaMichyah': 'מעין שלש', 'Tefillas HaDerech': 'travel תפילת הדרך', 'Asher Yatzar': 'אשר יצר',
};

const cleanVerse = s => s
  .replace(/<br\s*\/?>/gi, ' ')          // preserve word separation across <br>
  // Footnotes: drop the marker AND the note, which Sefaria puts inline as <i class="footnote">
  // (it used to show up as words of the pasuk: "בספרי ספרד ואשכנז מנשוא")
  .replace(/<sup[^>]*class="[^"]*footnote[^"]*"[^>]*>[\s\S]*?<\/sup>/gi, '')
  .replace(/<i[^>]*class="[^"]*footnote[^"]*"[^>]*>[\s\S]*?<\/i>/gi, '')
  // Any other <sup>: a raised letter is part of the word (מְ<sup>נַ</sup>שֶּׁה, רְשָׁ<sup>עִ</sup>ים), keep it
  .replace(/<sup[^>]*>([\s\S]*?)<\/sup>/gi, (m, x) => /^[א-ת][֑-ׇ]*$/.test(x) ? x : '')
  // Ketiv/qere as Miqra al pi ha-Masorah marks it: (ketiv) [qere]. Read the qere only.
  .replace(/<span[^>]*class="[^"]*mam-kq-k\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '')
  .replace(/<span[^>]*class="[^"]*mam-kq-q\b[^"]*"[^>]*>\s*\[?([\s\S]*?)\]?\s*<\/span>/gi, '$1')
  // Ketiv/qere: keep qere (reading) and drop ketiv when both are present
  .replace(/<span[^>]*class="[^"]*mam-kq[^"]*"[^>]*>[\s\S]*?<span[^>]*class="[^"]*ketiv[^"]*"[^>]*>[\s\S]*?<\/span>[\s\S]*?<span[^>]*class="[^"]*qere[^"]*"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/span>/gi, '$1')
  .replace(/<span[^>]*class="[^"]*qere[^"]*"[^>]*>([\s\S]*?)<\/span>/gi, '$1')
  .replace(/<span[^>]*class="[^"]*ketiv[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '')
  .replace(/<[^>]*>/g, '')
  .replace(/&nbsp;|&thinsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  // Parasha markers: placeholders survive textHTML escaping, then become gap spans
  // {פ} = petucha (open) → four-finger-sized gap; {ס} = setuma (closed) → smaller gap
  .replace(/\{פ\}/g, '§PETUCHA§')
  .replace(/\{ס\}/g, '§SETUMA§')
  .replace(/\s+/g, ' ')
  .trim();

/**
 * Split a Rashi / Tosafot comment into dibbur hamatchil + rest.
 * Prefers text before a dash (– — ‒ − -); falls back to a short opening phrase
 * ending in . or : when no dash is present.
 */
function splitDibbur(plain) {
  const s = String(plain || '').trim();
  if (!s) return { dh: '', rest: '' };
  // En-dash / em-dash / figure-dash / minus / ASCII hyphen between spaces
  const dash = s.match(/^([\s\S]{1,100}?)\s*[–—‒−‐‑-]\s+([\s\S]*)$/);
  if (dash && dash[1].trim()) {
    let left = dash[1].trim();
    // If the left side has multiple clauses, the true dibbur is usually the last short one
    const parts = left.split(/(?<=[.:])\s+/).filter(Boolean);
    if (parts.length > 1 && parts[parts.length - 1].length <= 60) {
      left = parts[parts.length - 1];
    }
    return { dh: left, rest: dash[2].trim() };
  }
  // "LEMMA. commentary…" only when the lemma is short
  const dot = s.match(/^(.{2,55}?[.:])\s+([\s\S]{8,})$/);
  if (dot) return { dh: dot[1].trim(), rest: dot[2].trim() };
  return { dh: '', rest: s };
}

/**
 * Format one or more commentary units with bold דיבור המתחיל.
 * For Tosafot, also mark the first word of the dibbur as large (traditional look).
 * Works in stacked (non-Vilna) mode; Vilna uses its own token path.
 */
function commentaryHTML(raw, opts = {}) {
  tanachMarks = false;
  const pieces = Array.isArray(raw) ? raw.filter(Boolean) : [raw];
  return pieces.map(p => {
    const src = String(p || '');
    // Prefer explicit <b>…</b> as dibbur when present in the source
    const boldMatch = src.match(/^[\s\S]{0,20}?<b[^>]*>([\s\S]+?)<\/b>\s*([\s\S]*)$/i);
    let plain, dh, rest;
    if (boldMatch && boldMatch[1].trim()) {
      dh = cleanVerse(boldMatch[1]);
      rest = cleanVerse(boldMatch[2] || '');
      plain = dh + (rest ? ' ' + rest : '');
    } else {
      plain = cleanVerse(src);
      if (!plain) return '';
      ({ dh, rest } = splitDibbur(plain));
    }
    if (!plain) return '';
    if (!dh) {
      // No clear dibbur — still enlarge first word for Tosafot
      let body = textHTML(plain);
      if (opts.tosafot) {
        body = body.replace(/<span class="w([^"]*)"/, '<span class="w$1 dh-first" style="font-weight:700"');
      }
      return `<div class="comm-unit">${body}</div>`;
    }
    let dhHtml = textHTML(dh);
    // Bold every word of the dibbur (class + inline style so fonts without a bold cut still look heavy)
    dhHtml = dhHtml.replace(/<span class="w([^"]*)"/g, '<span class="w$1 dh" style="font-weight:700"');
    if (opts.tosafot) {
      // First word of the dibbur is larger
      dhHtml = dhHtml.replace(
        /<span class="w([^"]*) dh" style="font-weight:700"/,
        '<span class="w$1 dh dh-first" style="font-weight:700"'
      );
    }
    const restHtml = rest
      ? ` <span class="dh-sep" aria-hidden="true">–</span> ${textHTML(rest)}`
      : '';
    return `<div class="comm-unit"><span class="dh-block" style="font-weight:700">${dhHtml}</span>${restHtml}</div>`;
  }).join('');
}

/** Convert a positive integer to traditional Hebrew gematria (letters). */
function toGimatria(n) {
  n = Math.floor(Number(n));
  if (!isFinite(n) || n <= 0) return String(n);
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  const hundreds = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
  let out = '';
  // thousands: use geresh (׳) after the thousands digit letter(s)
  if (n >= 1000) {
    out += toGimatria(Math.floor(n / 1000)) + '׳';
    n %= 1000;
  }
  out += hundreds[Math.floor(n / 100)] || '';
  n %= 100;
  // special forms 15 / 16 (avoid יה / יו)
  if (n === 15) out += 'טו';
  else if (n === 16) out += 'טז';
  else {
    out += tens[Math.floor(n / 10)] || '';
    out += ones[n % 10] || '';
  }
  return out || String(n);
}
const corpusOf = item => {
  const c = ((item.categories && item.categories[0]) || item.section || '').toLowerCase();
  if (/mishn/.test(c)) return 'mishna';
  if (/talmud|gemara|bavli/.test(c)) return 'gemara';
  if (/siddur|liturg|prayer/.test(c)) return 'siddur';
  return 'tanach';
};

/* ── Hashem's name, for a sheet that may be thrown away ── */
/** A word that holds it, written the way people write it: { w: the new word, end: what follows its last letter }, else
 *  null. יְהֹוָה, אֲדֹנָי and יְיָ become ה׳, אֱלֹהִים and its forms take a ק. The trope stays. The vowels tell אֲדֹנִי (my master)
 *  and וַיי (woe) apart; plain: an unpointed אדני counts. Other names (אֵל, שַׁדַּי, צְבָאוֹת) stay: many are also plain words. */
function shemWord(word, plain = false) {
  const cl = clusters(word), cons = cl.map(c => FINAL[c.b] || c.b).join(''), has = (c, re) => re.test(c.marks.join(''));
  const put = list => list.map(c => c.b + c.marks.join('')).join('');
  let m = cons.match(/^[ושכלבמהד]{0,4}?(יהוה|אדני|ייי?)$/);
  if (m) {
    const at = cons.length - m[1].length, name = cl.slice(at), bare = !name.some(c => c.marks.length), last = name[name.length - 1];
    const trope = cl.flatMap(c => c.marks.filter(x => TROPE_RE.test(x))).join('');
    if (m[1] === 'אדני' && !(bare ? plain : has(name[2], /[\u05B8\u05C7]/))) return null;
    if (m[1][1] === 'י' && !(bare ? !at : has(last, /[\u05B8\u05C7]/))) return null;
    if (m[1] === 'יהוה' && !bare && !has(name[0], /[\u05B0-\u05BB]/) && has(name[2], /[\u05B5\u05B6]/)) return null;   // מִיהְוֵה, to be
    // יֱהֹוִה is read as Elokim
    if (m[1] === 'יהוה' && has(name[2], /\u05B4/) && !has(name[0], /\u05B4/)) return { w: put(cl.slice(0, at)) + 'אֱלֹקִ' + trope + 'ים', end: '' };
    return { w: put(cl.slice(0, at)) + 'ה' + trope, end: '׳' };
  }
  m = cons.match(/^([ושכלבמהדא]{0,4}?)(אלה(?=(?:י.{0,4}|א|נא|כ|כונ|ההונ|ההמ|ות.{0,3})$)|אלוה(?=(?:י.{0,4}|א|ות.{0,4})?$))/);
  if (!m) return null;
  const hey = m[0].length - 1;
  return { w: put(cl.map((c, i) => i === hey ? { b: 'ק', marks: c.marks.filter(x => x !== '\u05BC') } : c)), end: '' };
}

/* ── The word list: a text's hard words ── */
let COMMON_WORDS = new Map();   // a word's key → 2 met often, 1 met sometimes (rootcvs/common-words.json, built by tools/build-words.js)
/** One key for a word's spellings: no dagesh or dot, which come and go with the word before (פַּרְעֹה, פַרְעֹה). */
const wordKey = w => pointedWord(w).replace(/[\u05BC\u05C1]/g, '').replace(/\u05C7/g, '\u05B8');
const setCommonWords = j => { COMMON_WORDS = new Map([['some', 1], ['often', 2]].flatMap(([k, n]) => j[k].split(' ').map(w => [w, n]))); };
/** How hard a word is to read: its letters, its vowels, its shvas, and how seldom one meets it. 0: not for the list. */
function wordWeight(w) {
  const cl = clusters(w), has = re => cl.filter(c => re.test(c.marks.join(''))).length, vowels = has(/[\u05B1-\u05BB\u05C7]/);
  if (cl.length < 3 || vowels < 2 || /["״']/.test(w) || shemWord(w, true) || /(?:צבאות|שדי)$/.test(stripMarks(w))) return 0;   // Hashem's names are never practised on a list
  return cl.length / 2 + vowels + has(/[\u05B0-\u05B3]/) / 2 + [3, 1.5, 0][COMMON_WORDS.get(wordKey(w)) || 0];
}
/** The words of a text worth practising: the hardest `max`, each once, in the order of the text, and which are the hardest `n`. */
function hardWords(words, n, max) {
  const all = new Map();
  for (const raw of words) {
    const w = raw.replace(/[\u0591-\u05AF\u05BD\u034F]|[\u05BE\-\u05C0\u05C3:]+$/g, ''), key = wordKey(w), weight = all.has(key) ? 0 : wordWeight(w);
    if (weight) all.set(key, { w, key, weight, at: all.size });
  }
  // and not again with another prefix (הָרָקִיעַ, לָרָקִיעַ)
  const top = [], tail = k => k.replace(/^[^\u05D0-\u05EA]*[\u05D0-\u05EA][^\u05D0-\u05EA]*/, ''), long = k => k.replace(/[^\u05D0-\u05EA]/g, '').length > 2;
  for (const x of [...all.values()].sort((a, b) => b.weight - a.weight || a.at - b.at)) {
    const t = tail(x.key);
    if (top.length < max && !(long(t) && top.some(y => y.key.endsWith(t) || (long(tail(y.key)) && x.key.endsWith(tail(y.key)))))) top.push(x);
  }
  top.forEach((x, i) => { x.on = i < n; });
  return top.sort((a, b) => a.at - b.at);
}

if (typeof module !== 'undefined') module.exports = { HAFT_LIST, haftParts, PARSHA_LIST, wordKey, wordWeight, hardWords, setCommonWords, shemWord, pointedWord, katanLetters, katanByRule, shvaKey, setKatanWords, allKamatz, isKol, WORD_RE,
  setTanachMarks: on => { tanachMarks = on; }, rootHits, wordHTML, textHTML, toChapters, clusters, clusterKeys, normRoot, setFormRoots, rootKeyOf, vowelKey };

/* ───────── Helpers ───────── */
/** Collapse many calls inside one frame into a single call on the next animation frame. */
function rafOnce(fn) {
  let queued = false;
  return () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; fn(); }); };
}
/** Run low-priority work when the browser is idle (falls back to a short timeout). */
const idle = fn => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 80 }) : setTimeout(fn, 16));
function debounce(fn, ms = 150) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* ───────── UI state: one settings profile per column ───────── */
const $ = id => document.getElementById(id);
/** Canonical FontFace name for the bundled Dyslex-Kriyah font. */
const DYSLEX_FONT = 'UserFont_Dyslex_Kriyah';
const newProfile = () => ({
  content: 'full', font: DYSLEX_FONT, ls: 0, fs: 12,
  wa: true,       // the gaps between words grow along with the letter spacing (wordGap)
  ws: 0, lh: 0,   // extra room between words (px) and between lines (percent)
  // Each highlight starts as a block: the letter (niqqud) or the whole word (shoresh, trope: 'char').
  // Opacity is per mode everywhere:
  //   block / whole-word / the trope's letter / underline  → op    (default 50%)
  //   marks-only / letters            → *Op   (default 100%)
  // font: the Niqqud font ('' = the vowels come from the Hebrew font, like the letters)
  nk: { on: true, mode: 'block', op: 50, charOp: 100, advanced: false, font: '',
        keys: Object.fromEntries(NIKUD.map(n => [n.k, { on: true, color: n.c }])) },
  // Shoresh: underline (barOp) 100%, whole-word (op) 50%, letters (charOp) 100%
  sh: { on: false, mode: 'word', op: 50, barOp: 100, charOp: 100, color: '#e8b840', root: '' },
  tp: { on: false, mode: 'char', op: 50, markOp: 100, keys: Object.fromEntries(TROPES.map(t => [t.k, { on: true, color: t.c }])) }
});
/** The word-spacing of a column. As in Otiyot+, a gap is (0.35 + 0.55 × letter spacing)em once the letters are spread;
 *  a plain space is about 0.25em, and gets the letter spacing too. */
const wordGap = p => p.wa && p.ls > 0 ? `calc(${(0.1 + 0.55 * p.ls).toFixed(3)}em + ${p.ws - p.ls}px)` : p.ws + 'px';
const profiles = { R: newProfile(), L: newProfile() };
let side = 'R', tikkun = false, bothSides = false;
/** Tikkun mode, "Change both sides together": the shown side, where each change is made on the other side too. */
function bothView(a, b) {
  return new Proxy(a, {
    get: (t, k) => { const x = t[k], y = b[k]; return x && typeof x === 'object' && y && typeof y === 'object' ? bothView(x, y) : x; },
    set: (t, k, v) => { t[k] = v; b[k] = v && typeof v === 'object' ? structuredClone(v) : v; return true; }
  });
}
const P = () => tikkun && bothSides ? bothView(profiles[side], profiles[side === 'R' ? 'L' : 'R']) : profiles[side];
/** The settings of a column by its id: R and L on screen, or a student's while their sheets are printed. */
const colOf = id => profiles[id] || clsCols[id];
let clsCols = {};
/** Active opacity for the current mode of each feature. */
const nkOp = p => (p.nk.mode === 'char' ? (p.nk.charOp ?? 100) : p.nk.op);
const shOp = p => p.sh.mode === 'char' ? (p.sh.charOp ?? 100)
  : p.sh.mode === 'bar' ? (p.sh.barOp ?? 100)
  : p.sh.op;
const tpOp = p => (p.tp.mode === 'mark' ? (p.tp.markOp ?? 100) : p.tp.op);
let library = { tanach: [], mishna: [], gemara: [], siddur: [] }, chapters = [], corpus = 'tanach', rootRows = [], rootOcc = new Map(), fonts = [];
let libraryMode = null;
/** Map of book title → FileSystemFileHandle for Rashi Hebrew (folder-picker / offline mode) */
const rashiHandles = new Map();
let pasukRange = null; // { from:{ch,v}, to:{ch,v} } or null
let showTranslation = false, showRashi = false, showRashiEn = false, showTosafot = false, showPdfBreaks = true, showVilna = false, showVilnaNiqqud = false;
let dafNk = true;   // the Vilna daf opens with its niqqud, until the teacher takes it off (kept with the screen's settings)
let dafNkNew = false;   // the settings were kept before that: a daf left open begins with niqqud once
/** When true, each pasuk/mishnah is its own block (line break after). When false, verses flow continuously. */
let lineBreakPostPasuk = false;
let siddurSel = new Set(), sidNotes = true;   // Siddur: the chosen pieces (numbers in chapters), and whether instructions show
let rashiChapters = null;      // parallel structure to chapters, or null
let rashiEnChapters = null;    // English Rashi when available
let tosafotChapters = null;    // Tosafot (Gemara) when available
let translationChapters = null; // English verse text when available
/** Approximate printable page height in CSS pixels (Letter, ~0.5" margins). */
const PDF_PAGE_H = 980;


const SAMPLE = ['בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל נְטִילַת יָדָיִם׃',
  'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ׃'];

let _renderToken = 0, _pendingFlush = null, _restorePreviewAfterPrint = false, _shownPart = 1;
let _moreParts = 0, _moreOf = '';   // "Show more": how many more parts are open, and of which text
const _bookJsonCache = new Map();   // url -> parsed JSON (books stay parsed between visits)
const _rashiJsonCache = new Map();  // url -> parsed commentary chapters
const _missingUrls = new Set();     // commentary urls known to 404
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { if (e.name !== 'AbortError') { console.error(e); alert('Error: ' + e.message); } } };
const setStatus = (id, txt, ok = true) => { const e = $(id); e.textContent = txt; e.classList.toggle('ok', ok); };
/** The page before a text is chosen: how to start. */
const EMPTY_PAGE = `<div class="empty-state">
  <div class="empty-icon">ספר</div>
  <div class="empty-title">Choose a text to begin</div>
  <ol class="empty-steps">
    <li><span><b>Pick</b> Tanach, Mishna, Gemara or Siddur at the top.</span></li>
    <li><span><b>Choose</b> a book and a chapter, or a parsha, or type a range.</span></li>
    <li><span><b>Set</b> the font, spacing and colours in the reading tools.</span></li>
    <li><span><b>Print</b> it, or save it as a PDF, with the button at the top.</span></li>
  </ol>
</div>`;
/** Why the texts did not load, shown on the page (it stays until they do) and in a toast. */
let loadProblem = '';
const problemPage = msg => `<div class="empty-state"><div class="empty-icon">⚠</div>
  <div class="empty-title">The texts could not load</div><div class="empty-sub">${esc(msg)}</div></div>`;
function showLoadProblem(msg) {
  loadProblem = msg;
  setStatus('status-texts', msg, false);
  const v = $('text-viewer');
  if (v) v.innerHTML = problemPage(msg);
  toast(msg, 'warn');
}
let toastTimer;
function toast(msg, kind = '') {
  const t = $('toast'); if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
const showFolderFallback = () => { /* folder picker removed — library is always ./texts */ };
const mix = (c, op) => `color-mix(in srgb, ${c} ${op}%, transparent)`;
/** Hex + 0–100 opacity → rgba() (Otiyot+ style; more reliable on marks than color-mix alone). */
function hexToRgba(hex, op) {
  const h = String(hex || '').replace('#', '');
  if (h.length < 6) return hex;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${(Math.max(0, Math.min(100, op)) / 100).toFixed(2)})`;
}
const setSeg = (id, m) => [...$(id).children].forEach(x => x.classList.toggle('active', x.dataset.m === m));
const setSwatch = (id, c) => { $(id).dataset.v = c; $(id).style.background = c; };
function seg(id, cb) {
  $(id).onclick = e => { const b = e.target.closest('button'); if (b) { setSeg(id, b.dataset.m); cb(b.dataset.m); } };
}
function panel(strip, pnl, chev) {
  const s = $(strip);
  const flip = () => { const o = $(pnl).classList.toggle('open'); $(chev).textContent = o ? '▲' : '▼'; s.setAttribute('aria-expanded', o); };
  s.onclick = flip;
  // The strip is a div with role=button, so Enter and Space are ours to handle
  s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) flip(); } };
}

/* ───────── Niqqud font: the vowels from a second font ───────── */
/** The column's Niqqud font, or '' when its vowels come from its Hebrew font (none chosen, the
 *  same font, or Letters only). While it is set the vowel-font layers are in the HTML. */
const nkFontOf = p => (p.content === 'full' && p.nk.font && p.nk.font !== p.font) ? p.nk.font : '';
const NK_LETTERS = Array.from({ length: 27 }, (_, i) => String.fromCharCode(0x5D0 + i)).join('');  // א–ת
const _fontMetrics = new Map(), _nkFits = new Map();
/** A font measured at 100px once it has loaded: its letter height (ink above the baseline, a few
 *  letters averaged), its line box (ascent + descent, per em), and each letter א–ת's advance.
 *  null while it loads (it is asked to). */
function fontMetrics(fam) {
  let m = _fontMetrics.get(fam);
  if (m) return m;
  const spec = `100px "${fam}"`;
  if (/^UserFont_/.test(fam) && !fonts.some(f => f.name === fam)) return null;   // not here yet: check() would say it is (tryAutoFonts draws again)
  if (!document.fonts.check(spec, NK_LETTERS)) {
    document.fonts.load(spec, NK_LETTERS).then(() => applyStylesSoon(), () => {});
    return null;
  }
  const cx = fontMetrics.cx || (fontMetrics.cx = document.createElement('canvas').getContext('2d'));
  cx.font = spec; cx.textAlign = 'center';
  const adv = [...NK_LETTERS].map(ch => cx.measureText(ch).width);
  const tall = [...'בדהכמש'].reduce((s, ch) => s + cx.measureText(ch).actualBoundingBoxAscent, 0) / 6;
  const a = cx.measureText('א');
  m = { tall: tall || 60, box: (a.fontBoundingBoxAscent + a.fontBoundingBoxDescent) / 100 || 1.2, adv };
  _fontMetrics.set(fam, m);
  return m;
}
/** How font `b`'s vowels sit on font `a`'s letters: `b` is sized so its letters would stand as tall
 *  as `a`'s (r); `a`'s line box (box). null until both fonts have loaded. */
function nkFit(a, b) {
  const key = a + '\n' + b;
  let f = _nkFits.get(key);
  if (f) return f;
  const A = fontMetrics(a), B = fontMetrics(b);
  if (!A || !B) return null;
  f = { r: Math.min(1.8, Math.max(0.55, A.tall / B.tall)), box: A.box };
  _nkFits.set(key, f);
  return f;
}
/** The fit for a column that shows coloured niqqud from a Niqqud font, else null. */
const nkFontFit = p => { const nf = p.nk.on && nkFontOf(p); return nf ? nkFit(p.font, nf) : null; };

/* ───────── Where a font's own anchors put a mark ───────── */
// Fonts carry anchor points that place each vowel on each letter. The browser applies them; to learn
// where, each font is drawn once on a hidden canvas: the letter with the mark, less the letter alone,
// leaves the mark. Also with a letter after it (מ): a coloured letter is drawn on its own, and a font
// may place a mark by what follows it (Koren puts a patach under ה ח ע further right only at the end
// of a word). Measured at 72px: pen (the end of the text) at x = 2em, baseline at y = 1.8em.
const SPOT_PX = 72, SPOT_W = 216, SPOT_H = 216, SPOT_X = 144, SPOT_Y = 130;
const _spots = new Map(), _spotBase = new Map(), _ctxLetters = new Map();
const spotFont = fam => `${SPOT_PX}px "${fam}", 'Arial Hebrew', David, sans-serif`;
function spotCx() {
  if (!spotCx.cx) {
    const cv = document.createElement('canvas'); cv.width = SPOT_W; cv.height = SPOT_H;
    spotCx.cx = cv.getContext('2d', { willReadFrequently: true });
  }
  return spotCx.cx;
}
/** The ink (alpha per pixel) of `s` drawn in font `fam`. */
function spotInk(fam, s) {
  const cx = spotCx();
  cx.clearRect(0, 0, SPOT_W, SPOT_H);
  cx.font = spotFont(fam); cx.direction = 'rtl'; cx.textAlign = 'right'; cx.fillStyle = '#000';
  cx.fillText(s, SPOT_X, SPOT_Y);
  const d = cx.getImageData(0, 0, SPOT_W, SPOT_H).data, a = new Uint8Array(SPOT_W * SPOT_H);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  return a;
}
/** The same for a letter with no marks: kept, as each is compared with many marks (a few at a time). */
function spotBase(fam, s) {
  const key = fam + '\n' + s;
  let a = _spotBase.get(key);
  if (!a) { if (_spotBase.size >= 16) _spotBase.clear(); a = spotInk(fam, s); _spotBase.set(key, a); }
  return a;
}
/** Where `a` has ink that `b` has not: its box in px, to a fraction of a pixel from how much of the
 *  edge pixels is inked; and `lost`, how many pixels of `b`'s ink `a` has not (the letter changed). */
function inkBox(a, b) {
  let l = SPOT_W, r = -1, t = SPOT_H, bt = -1, lost = 0;
  const gain = i => a[i] - (b ? b[i] : 0);
  for (let y = 0, i = 0; y < SPOT_H; y++) for (let x = 0; x < SPOT_W; x++, i++) {
    const d = gain(i);
    if (d > 60) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > bt) bt = y; } else if (d < -60) lost++;
  }
  if (r < 0) return null;
  let cl = 0, cr = 0, ct = 0, cb = 0;   // how much of each edge row / column is inked (0–1)
  for (let y = t; y <= bt; y++) { cl = Math.max(cl, gain(y * SPOT_W + l)); cr = Math.max(cr, gain(y * SPOT_W + r)); }
  for (let x = l; x <= r; x++) { ct = Math.max(ct, gain(t * SPOT_W + x)); cb = Math.max(cb, gain(bt * SPOT_W + x)); }
  return { l: l + 1 - cl / 255, r: r + cr / 255, t: t + 1 - ct / 255, b: bt + cb / 255, lost };
}
/** Where font `fam`'s own anchors put `marks` on `base` (a letter, with any shin/sin dot or dagesh), in
 *  em from the middle of the letter's advance and from the baseline (down is +): { x: the middle of
 *  the marks, top, bot }. `mid`: with a letter after it. null while the font loads, when the font draws
 *  no such marks there, or when the letter itself changes (the marks can't be told apart from it). */
function anchorSpot(fam, base, marks, mid) {
  const key = fam + '\n' + base + '\n' + marks + (mid ? '\n+' : '');
  if (_spots.has(key)) return _spots.get(key);
  if (!fontMetrics(fam)) return null;
  const tail = mid ? '\u05DE' : '';
  const box = inkBox(spotInk(fam, base + marks + tail), spotBase(fam, base + tail));
  let s = null;
  if (box && box.lost < 12) {
    const cx = spotCx(); cx.font = spotFont(fam);
    const c = SPOT_X - cx.measureText(base).width / 2;
    s = { x: ((box.l + box.r) / 2 - c) / SPOT_PX, top: (box.t - SPOT_Y) / SPOT_PX, bot: (box.b - SPOT_Y) / SPOT_PX };
  }
  _spots.set(key, s);
  return s;
}
/** The same for marks drawn on their own (after a zero width joiner), from where the text starts. */
function loneSpot(fam, marks) {
  const key = fam + '\n\u200D' + marks;
  if (_spots.has(key)) return _spots.get(key);
  if (!fontMetrics(fam)) return null;
  const box = inkBox(spotInk(fam, '\u200D' + marks), null);
  const s = box && { x: ((box.l + box.r) / 2 - SPOT_X) / SPOT_PX, top: (box.t - SPOT_Y) / SPOT_PX, bot: (box.b - SPOT_Y) / SPOT_PX };
  _spots.set(key, s);
  return s;
}
/** The letters (0–26 = א–ת) under which font `fam` moves a vowel when a letter follows. null while
 *  it loads. */
const CTX_VOWELS = ['\u05B7', '\u05B8', '\u05B0', '\u05B4', '\u05B9'];   // patach, kamatz, shva, hiriq, holam
function contextLetters(fam) {
  let out = _ctxLetters.get(fam);
  if (out) return out;
  if (!fontMetrics(fam)) return null;
  out = [];
  [...NK_LETTERS].forEach((b, i) => {
    const moves = CTX_VOWELS.some(v => {
      const e = anchorSpot(fam, b, v, false), m = anchorSpot(fam, b, v, true);
      return e && m && (Math.abs(e.x - m.x) > 0.01 || Math.abs(e.top - m.top) > 0.01);
    });
    if (moves) out.push(i);
  });
  _ctxLetters.set(fam, out);
  return out;
}
/** How far to move marks drawn on their own in font `nf` (at r em) so they land where font `font`'s own
 *  anchors put its own: [x, y] in em of the marks' layer. Marks under the letter keep `font`'s gap below
 *  it (their tops meet), marks above it their bottoms; `centre` (the dagesh): their middles meet. */
function markShift(font, nf, r, base, marks, mid, centre) {
  const b = loneSpot(nf, marks);
  if (!b) return [0, 0];
  let a = (mid && anchorSpot(font, base, marks, true)) || anchorSpot(font, base, marks, false), k = 1 / r;
  // Not in this font (no such vowel, or it changes the letter): where the Niqqud font puts it on its own letter
  if (!a) { a = anchorSpot(nf, base, marks, false); k = 1; }
  if (!a) return [-b.x, 0];
  const under = a.top + a.bot > 0;
  const ay = centre ? (a.top + a.bot) / 2 : under ? a.top : a.bot;
  const by = centre ? (b.top + b.bot) / 2 : under ? b.top : b.bot;
  return [a.x * k - b.x, ay * k - by];
}
/** The styles that move each kind of pointed letter's Niqqud-font marks (NK_SPOT) for this column:
 *  --vx/--vy for its vowels, --dx/--dy for its dagesh; the end of a word may differ (Koren). */
function nkSpotCSS(pre, font, nf, r) {
  const f = n => +n.toFixed(4) + 'em';
  const vars = (s, mid) => {
    let v = '';
    if (s.vg) { const [x, y] = markShift(font, nf, r, s.base + (s.dag ? '\u05BC' : ''), s.vg, mid, false); v += `--vx:${f(x)};--vy:${f(y)};`; }
    if (s.dag) { const [x, y] = markShift(font, nf, r, s.base, '\u05BC', mid, true); v += `--dx:${f(x)};--dy:${f(y)};`; }
    return v;
  };
  const ctx = contextLetters(font) || [];
  let css = '';
  // by letter, so each letter is drawn alone once for all its marks
  [...NK_SPOT.values()].sort((x, y) => x.base < y.base ? -1 : x.base > y.base ? 1 : 0).forEach(s => {
    const moves = ctx.includes(s.base.charCodeAt(0) - 0x5D0);   // this font places its marks by the next letter
    const mid = vars(s, moves);
    css += `${pre}.${s.id}{${mid}}`;
    if (moves) {
      const end = vars(s, false);
      if (end !== mid) css += `${pre}.w>.${s.id}:last-child{${end}}`;
    }
  });
  return css;
}

/* ───────── Styles (scoped per column) ───────── */
function sideCSS(id, p, prefix) {
  const pre = prefix || `#pane-${id} `;
  let css = '';
  const fit = !prefix && nkFontFit(p);
  // A coloured letter is drawn on its own, as if it ended its word: where this column's font places a
  // mark by the letter after it (Koren: a patach under ה ח ע sits further right at the end of a word),
  // its layers get a hidden letter after them inside a word (ctxSel, at the end).
  const lays = p.content === 'full' && ((p.nk.on && (fit || p.nk.mode === 'char')) || (p.tp.on && p.tp.mode === 'mark'));
  const ctxL = !prefix && lays ? contextLetters(p.font) : null;
  const ctxIs = ctxL && ctxL.length ? `:is(${ctxL.map(i => '.l' + i).join(',')}):not(:last-child)` : '';
  const ctxSel = [];
  if (prefix) {   // on the daf every letter is in its own box
    const l = contextLetters(p.font);
    if (l && l.length) ctxSel.push(...['.nk-full', '.top-nv'].map(x => `${pre}.vl-ch[data-in]>.c:is(${l.map(i => '.l' + i).join(',')})>${x}::after`));
  }
  // Niqqud font (never on the daf): each pointed letter stacks this column's letter + tropes + shin/sin
  // dot (.top-nv, ink) and that font's vowels (.nk-v) and dagesh (.nk-d), drawn on their own and moved
  // (nkSpotCSS) to where this column's font puts its own; .nk-full stays for its width and for selecting.
  if (fit) {
    const nf = nkFontOf(p);
    const lay = 'font-kerning:none;font-feature-settings:normal;font-variant-ligatures:none;font-synthesis:none;' +
      'pointer-events:none;-webkit-user-select:none;user-select:none';
    css += `${pre}.c.ob{display:inline-grid;justify-items:start;align-items:baseline;white-space:nowrap;background:transparent}`;
    css += `${pre}.c.ob>*{grid-area:1/1}${pre}.c.ob>.nk-full{color:transparent}`;
    css += `${pre}.c.ob>.top-nv{display:block!important;font-family:var(--hf,'Rubik'),'Arial Hebrew',David,sans-serif!important;` +
      `font-size:inherit;font-weight:inherit;font-style:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;${lay}}`;
    // Each starts at the middle of the letter: the middle of its box, less half the letter spacing in the box
    // (a mark drawn on its own gets no letter spacing of its own)
    css += `${pre}.c.ob>.nk-v,${pre}.c.ob>.nk-d{display:flex!important;width:0;justify-self:center;justify-content:center;` +
      `font-family:"${nf}",'Arial Hebrew',David,sans-serif!important;font-size:${fit.r.toFixed(3)}em;font-weight:inherit;` +
      `font-style:inherit;line-height:0;letter-spacing:0;left:calc(var(--ls, 0px) / -2);position:relative;color:inherit;${lay}}`;
    css += `${pre}.c.ob>.nk-v{transform:translate(var(--vx,0),var(--vy,0))}${pre}.c.ob>.nk-d{transform:translate(var(--dx,0),var(--dy,0))}`;
    css += nkSpotCSS(pre, p.font, nf, fit.r);
    if (ctxIs) ctxSel.push(`${pre}.w>.c.ob${ctxIs}>.top-nv::after`);
  }
  // Shared overlay layer metrics (niqqud-only + trope marks-only)
  const obLayer = `display:block!important;grid-area:1/1;` +
    `font-family:var(--hf,'Rubik'),'Arial Hebrew',David,sans-serif!important;` +
    `font-size:inherit;font-weight:inherit;font-style:inherit;line-height:inherit;` +
    `letter-spacing:inherit;font-kerning:none;font-feature-settings:normal;` +
    `font-variant-ligatures:none;font-synthesis:none;text-rendering:geometricPrecision`;
  const inkTop = `color:var(--ink,#1a2f4a);-webkit-text-stroke:.03em var(--ink,#1a2f4a);paint-order:stroke fill;pointer-events:none;-webkit-user-select:none;user-select:none`;

  if (p.bw) css += bwCSS(pre, p, fit);   // marks instead of colours (a printed sheet)
  if (p.nk.on && p.content === 'full' && !p.bw) NIKUD.forEach(n => {
    const k = p.nk.keys[n.k]; if (!k.on) return;
    const rgba = hexToRgba(k.color, nkOp(p));
    if (fit && p.nk.mode === 'block') {
      // Block, Niqqud font: the tint as tall as the text (a band, not the whole grid line)
      css += `${pre}.c.k-${n.k}:not(.ob){background-color:${rgba}}`;
      css += `${pre}.c.k-${n.k}.ob{background:linear-gradient(${rgba},${rgba}) center/100% ${fit.box.toFixed(3)}em no-repeat}`;
    } else if (fit) {
      // Niqqud only, Niqqud font: colour its vowels and dagesh (or the whole letter where there are none)
      css += `${pre}.c.k-${n.k}.ob>.nk-v,${pre}.c.k-${n.k}.ob>.nk-d,${pre}.c.k-${n.k}:not(.ob){color:${rgba}}`;
    } else if (p.nk.mode === 'block') {
      // Block: tinted background on the whole letter (Otiyot+ default)
      css += `${pre}.c.k-${n.k}{background-color:${rgba}}`;
      css += `${pre}.c.k-${n.k}.ob{display:inline}`;
      css += `${pre}.c.k-${n.k}.ob>.top{display:none!important}`;
      css += `${pre}.c.k-${n.k}.ob>.nk-full{display:inline;color:inherit;background:transparent}`;
    } else {
      // Niqqud only: colour bottom layer; show top-nv (no vowels) in ink
      css += `${pre}.c.k-${n.k}.ob{display:inline-grid;justify-items:start;white-space:nowrap;background:transparent}`;
      css += `${pre}.c.k-${n.k}.ob>.nk-full,${pre}.c.k-${n.k}.ob>.top-nv{${obLayer}}`;
      css += `${pre}.c.k-${n.k}.ob>.top-nt{display:none!important}`;
      css += `${pre}.c.k-${n.k}.ob>.nk-full{color:${rgba}}`;
      css += `${pre}.c.k-${n.k}.ob>.top-nv{${inkTop}}`;
      css += `${pre}.c.k-${n.k}:not(.ob){color:${rgba}}`;
      css += `${pre}.c.k-${n.k}.ob-bad{display:inline}`;
      css += `${pre}.c.k-${n.k}.ob-bad>.top{display:none!important}`;
      css += `${pre}.c.k-${n.k}.ob-bad>.nk-full{display:inline;color:${rgba}}`;
      if (ctxIs) ctxSel.push(`${pre}.w>.c.k-${n.k}.ob:not(.ob-bad)${ctxIs}>.nk-full::after`, `${pre}.w>.c.k-${n.k}.ob:not(.ob-bad)${ctxIs}>.top-nv::after`);
    }
  });
  if (p.sh.on && p.sh.root && !p.bw) {
    const c = mix(p.sh.color, shOp(p));
    css += p.sh.mode === 'bar' ? `${pre}.c.sh{background-image:linear-gradient(to top,${c} .16em,transparent .16em)}`
      : p.sh.mode === 'char' ? `${pre}.c.sh{color:${c};font-weight:600}` : `${pre}.w.rm{background-color:${c};border-radius:4px}`;
    // the Vilna daf has no word spans: each glyph carries .sh / .rm itself
    css += p.sh.mode === 'bar' ? `${pre}.vl-ch.sh{background-image:linear-gradient(to top,${c} .16em,transparent .16em)}`
      : p.sh.mode === 'char' ? `${pre}.vl-ch.sh,${pre}.vl-ch.sh *{color:${c}!important;font-weight:600}` : `${pre}.vl-ch.rm{background-color:${c}}`;
  }
  if (p.tp.on && p.content === 'full' && !p.bw) {
    TROPES.forEach(t => {
      const k = p.tp.keys[t.k]; if (!k || !k.on) return;
      const rgba = hexToRgba(k.color, tpOp(p));
      if (p.tp.mode === 'mark') {
        // Marks only: same overlay as niqqud-only, but top-nt hides tropes
        css += `${pre}.c.tp-${t.k}.ob{display:inline-grid;justify-items:start;white-space:nowrap;background:transparent}`;
        css += `${pre}.c.tp-${t.k}.ob>.nk-full,${pre}.c.tp-${t.k}.ob>.top-nt{${obLayer}}`;
        css += `${pre}.c.tp-${t.k}.ob>.top-nv{display:none!important}`;
        css += `${pre}.c.tp-${t.k}.ob>.nk-full{color:${rgba}}`;
        css += `${pre}.c.tp-${t.k}.ob>.top-nt{${inkTop}}`;
        // Clusters with a trope but no overlay wrapper
        css += `${pre}.c.tp-${t.k}:not(.ob){color:${rgba}}`;
        css += `${pre}.c.tp-${t.k}.ob-bad{display:inline}`;
        css += `${pre}.c.tp-${t.k}.ob-bad>.top{display:none!important}`;
        css += `${pre}.c.tp-${t.k}.ob-bad>.nk-full{display:inline;color:${rgba}}`;
        if (ctxIs) ctxSel.push(`${pre}.w>.c.tp-${t.k}.ob:not(.ob-bad)${ctxIs}>.nk-full::after`, `${pre}.w>.c.tp-${t.k}.ob:not(.ob-bad)${ctxIs}>.top-nt::after`);
      } else if (p.tp.mode === 'letter') {
        // The letter that carries the trope: a tint behind it, like the niqqud block
        css += `${pre}.c.tp-${t.k}{background-color:${rgba}}${pre}.c.tp-${t.k}.ob{display:inline}${pre}.c.tp-${t.k}.ob>.top{display:none!important}${pre}.c.tp-${t.k}.ob>.nk-full{display:inline;color:inherit;background:transparent}`;
      } else {
        // Whole word
        css += `${pre}.w.tp-${t.k}{background-color:${rgba};border-radius:4px}`;
      }
    });
  }
  // The hidden letter: a clear מ whose own width is taken back, so it only tells the font that a letter follows
  if (ctxSel.length) {
    const w = fontMetrics(p.font).adv[0x5DE - 0x5D0] / 100;
    css += `${ctxSel.join(',')}{content:"\\5DE"/"";color:transparent;-webkit-text-stroke-color:transparent;margin-inline-end:calc(${-w.toFixed(4)}em - var(--ls, 0px))}`;
  }
  return css;
}
const applyStylesSoon = rafOnce(() => applyStyles());
function applyStyles() {
  $('dyn').textContent = sideCSS('R', profiles.R) + (tikkun ? sideCSS('L', profiles.L) : '') +
    sideCSS('R', profiles.R, '.vilna-daf ');   // Daf niqqud colours follow the right column's settings
  ['R', 'L'].forEach(id => {
    const pane = $('pane-' + id), p = profiles[id]; if (!pane) return;
    pane.style.setProperty('--fs', p.fs + 'pt'); pane.style.setProperty('--ls', p.ls + 'px'); pane.style.setProperty('--hf', p.font);
    pane.style.setProperty('--ws', wordGap(p)); pane.style.setProperty('--lh', p.lh);
  });
  const p = P();
  [...$('nk-dots').children].forEach((d, i) => {
    const n = NIKUD_BASE[i]; if (!n) return;
    const k = p.nk.keys[n.k];
    d.style.background = k ? k.color : '#ccc';
    d.classList.toggle('off', !k || !k.on || !p.nk.on);
  });
  $('sh-dot').style.background = p.sh.color; $('sh-dot').classList.toggle('off', !p.sh.on);
  const tpDots = $('tp-dots');
  if (tpDots) [...tpDots.children].forEach((d, i) => {
    const k = p.tp.keys[TROPES[i].k];
    d.style.background = k ? k.color : '#ccc';
    d.classList.toggle('off', !k || !k.on || !p.tp.on);
  });
  syncSideUI();
  studentsChanged();   // remember the settings, and show whether the picked student's are saved
  // After CSS is applied, check overlay alignment (font-dependent) on next frame
  requestAnimationFrame(() => verifyOverlays());
}

/**
 * Otiyot+ overlay safety net: some fonts swap glyphs when marks attach (or lack
 * niqqud entirely, so the mark falls back to another face). If the two layers
 * don't line up, mark the cluster .ob-bad so CSS hides the top layer and the
 * whole letter takes the highlight colour — no fringe, no guessing.
 * Non-destructive (class only) so switching fonts/modes can recover.
 */
function verifyOverlays(v = $('text-viewer')) {
  if (!v) return;
  const obs = v.querySelectorAll('.c.ob');
  // A column with a Niqqud font has no letter drawn twice, so nothing there to line up
  const nfOn = {};
  // Each letter's two layers to compare: [letter, layer, layer]
  const checks = [];
  for (const ob of obs) {
    const pane = ob.closest('.pane');
    const id = pane ? pane.id.slice(5) : 'R';
    const p = colOf(id);
    if (!(id in nfOn)) nfOn[id] = !!nkFontFit(p);
    // Active mark-only overlay: niqqud-only uses .top-nv, trope marks-only uses .top-nt
    const nkChar = p && p.nk.on && p.nk.mode === 'char' && p.content === 'full';
    const tpMark = p && p.tp.on && p.tp.mode === 'mark' && p.content === 'full';
    if ((!nkChar && !tpMark) || (pane && nfOn[id])) {
      ob.classList.remove('ob-bad');
      continue;
    }
    const nk = ob.querySelector(':scope > .nk-full');
    const top = ob.querySelector(nkChar ? ':scope > .top-nv' : ':scope > .top-nt');
    if (nk && top) checks.push([ob, nk, top]);
  }
  // Three passes (show every letter's layers, measure them all, then mark the bad ones), so the
  // page is laid out once, not once per letter: a long print spent ~6 ms a letter here. A letter
  // whose top layer the styles don't show (no colour for it) has nothing to line up.
  checks.forEach(([ob]) => ob.classList.remove('ob-bad'));
  const bad = checks.filter(([, x, y]) => {
    if (!y.getClientRects().length) return false;
    const a = x.getBoundingClientRect(), b = y.getBoundingClientRect();
    return Math.abs(a.width - b.width) > 0.6 || Math.abs(a.left - b.left) > 0.6 || Math.abs(a.top - b.top) > 0.6;
  });
  bad.forEach(([ob]) => ob.classList.add('ob-bad'));
}

/* ───────── Reading area ───────── */

/* ───────── Tanach pasuk range + Rashi / Translation ───────── */
function parseRef(s) {
  // "1:14" or "1" → { ch, v }  (1-based). Bare chapter → verse 1.
  const m = String(s).trim().match(/^(\d+)(?::(\d+))?$/);
  if (!m) return null;
  return { ch: +m[1], v: m[2] ? +m[2] : 1 };
}
function parseRange(str) {
  // Legacy single-string form: "1:14-6:20" or "1:14 – 6:20" or "3:5-3:10" inclusive
  if (!str || !String(str).trim()) return null;
  const parts = String(str).split(/\s*[-–—]\s*/);
  if (parts.length === 1) {
    const a = parseRef(parts[0]);
    if (!a) return null;
    // single chapter means whole chapter if no verse, else one verse
    const bare = !String(parts[0]).includes(':');
    return { from: a, to: bare ? { ch: a.ch, v: 9999 } : a };
  }
  if (parts.length !== 2) return null;
  const from = parseRef(parts[0]), to = parseRef(parts[1]);
  if (!from || !to) return null;
  // "6" as end means end of chapter 6
  if (!String(parts[1]).includes(':')) to.v = 9999;
  return { from, to };
}

/** Build range from the two separate From / To boxes. */
function parseRangeFromBoxes() {
  const fromEl = $('range-from'), toEl = $('range-to');
  if (!fromEl && !toEl) {
    const legacy = $('pasuk-range');
    return legacy && legacy.value.trim() ? parseRange(legacy.value) : null;
  }
  const fromRaw = (fromEl && fromEl.value || '').trim();
  const toRaw = (toEl && toEl.value || '').trim();
  if (!fromRaw && !toRaw) return null;

  // Gemara: 2a / 5b
  if (corpus === 'gemara') {
    const parseDaf = s => {
      const m = String(s).trim().match(/^(\d+)([ab])?$/i);
      if (!m) return null;
      return { ch: +m[1], v: (m[2] || 'a').toLowerCase() === 'b' ? 1 : 0, label: m[1] + ((m[2] || 'a').toLowerCase()) };
    };
    const from = parseDaf(fromRaw || '2a');
    const to = parseDaf(toRaw || fromRaw || '2a');
    if (!from || !to) return null;
    return { from, to, fromLabel: from.label, toLabel: to.label };
  }

  // Tanach and Mishna: perek or perek:pasuk / perek:mishna
  const from = parseRef(fromRaw || '1:1');
  if (!from) return null;
  let to;
  if (!toRaw) {
    to = { ch: from.ch, v: 9999 };
  } else {
    to = parseRef(toRaw);
    if (!to) return null;
    if (!toRaw.includes(':') && to.v === 1) to.v = 9999;
  }
  return { from, to };
}
function refInRange(ch, v, range) {
  if (!range) return true;
  const a = range.from, b = range.to;
  if (ch < a.ch || ch > b.ch) return false;
  if (ch === a.ch && v < a.v) return false;
  if (ch === b.ch && v > b.v) return false;
  return true;
}
function filterChaptersByRange(chaps, range) {
  if (!range || !chaps) return chaps;
  const out = [];
  chaps.forEach((c, ci) => {
    // label may be "1", "2", or already "2a"
    const chNum = parseInt(c.label, 10) || (ci + 1);
    const verses = [];
    const nums = [];
    (c.verses || []).forEach((t, vi) => {
      const vNum = vi + 1;
      if (refInRange(chNum, vNum, range)) { verses.push(t); nums.push(vNum); }
    });
    if (verses.length) out.push({ label: c.label, verses, verseNums: nums, chNum });
  });
  return out;
}

function toRashiChapters(root) {
  const arr = Array.isArray(root) ? root : [];
  return arr.map((ch, i) => {
    // Keep each comment as its own string so commentaryHTML can bold each dibbur.
    // (Previously joined with spaces, which merged multiple דיבורים into one blob.)
    const verses = (Array.isArray(ch) ? ch : (ch ? [ch] : [])).map(v => {
      if (Array.isArray(v)) return v.map(x => String(x || '')).filter(Boolean);
      return v == null ? '' : String(v);
    });
    return { label: String(i + 1), verses };
  });
}

/** Remap commentary chapters to match current chapter labels by order (Gemara daf, etc.).
 *  Do NOT filter empty commentary — an amud with no Tosafot must keep its slot so later
 *  amudim stay aligned. Zip by the same array index as the primary text: a Gemara amud's own
 *  slot in its file (`idx`), since the blank amudim before 2a (or Tamid's 25b) are not chapters. */
function alignCommentaryLabels(commentary) {
  if (!commentary || !chapters.length) return commentary;
  // If labels already match, keep as-is
  const labels = new Set(chapters.map(c => String(c.label)));
  if (commentary.some(c => labels.has(String(c.label)))) return commentary;
  // Zip by index without dropping empty slots
  return chapters.map((ch, i) => {
    const k = ch.idx ?? i;
    return { label: ch.label, verses: (commentary[k] && commentary[k].verses) || [] };
  });
}

async function fetchRashiJson(url) {
  if (_rashiJsonCache.has(url)) return _rashiJsonCache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const j = await res.json();
  const root = j.text ?? (j.versions && j.versions[0] && j.versions[0].text) ?? j.he ?? j;
  const chaps = toRashiChapters(root);
  if (!chaps.length) throw new Error('empty rashi');
  _rashiJsonCache.set(url, chaps);
  return chaps;
}

/** The commentary in Rashi's place on a masechta's page: Tamid's is the Mefaresh (texts/05_Commentaries/
 *  Tamid Mefaresh Hebrew.json, from Sefaria's "Mefaresh on Tamid"); everywhere else Rashi. */
const sideName = title => /^Tamid$/i.test(title || '') ? { en: 'Mefaresh', he: 'מפרש' } : { en: 'Rashi', he: 'רש״י' };
/** The book picked in the book bar (its library item), or null. */
const curItem = () => { const s = $('select-title'); return (library[corpus] || [])[s && s.value !== '' ? +s.value : -1] || null; };

async function loadSideText(bookTitle, kind, origTitle, preUrl, rashiHandle) {
  // kind: 'rashi-he' | 'rashi-en' | 'tosafot-he'
  // Works offline: prefer FileSystemFileHandle (folder picker), then fetch (http server)

  // 1) Offline handle (file:// + folder picker, or remembered directory)
  const handle = rashiHandle
    || (kind === 'rashi-en'
        ? (rashiHandles.get(bookTitle + '::en') || rashiHandles.get((bookTitle || '').toLowerCase() + '::en'))
        : kind === 'tosafot-he'
          ? (rashiHandles.get(bookTitle + '::tos') || rashiHandles.get((bookTitle || '').toLowerCase() + '::tos'))
          : (rashiHandles.get(bookTitle) || rashiHandles.get((bookTitle || '').toLowerCase())));
  if (handle && handle.getFile) {
    try {
      const text = await (await handle.getFile()).text();
      const j = JSON.parse(text);
      const root = j.text ?? (j.versions && j.versions[0] && j.versions[0].text) ?? j.he ?? j;
      const chaps = toRashiChapters(root);
      if (chaps.length) {
        console.log('Rashi loaded from file handle ·', chaps.length, 'chapters');
        return chaps;
      }
    } catch (e) {
      console.warn('Rashi handle read failed', e);
    }
  }

  // 2) Fetch over http(s)
  const folder = '05_Commentaries';
  const lang = kind === 'rashi-en' ? 'English' : 'Hebrew';
  const base = (bookTitle || '').trim();
  const orig = (origTitle || '').replace(/\.json$/i, '').replace(/\s+Hebrew$/i, '').trim();

  const urls = [];
  const add = u => { if (u && !urls.includes(u)) urls.push(u); };
  if (preUrl) add(preUrl);

  const names = [];
  const push = n => { if (n && !names.includes(n)) names.push(n); };
  const isTos = kind === 'tosafot-he';
  [base, orig].filter(Boolean).forEach(t => {
    if (isTos) {
      push(`${t} Tosafot Hebrew.json`);
      push(`${t} Tosafot ${lang}.json`);
    } else {
      push(`${t} ${sideName(t).en} ${lang}.json`);
      push(`${t} Rashi ${lang.toLowerCase()}.json`);
      push(`Rashi on ${t} ${lang}.json`);
    }
  });
  const alt = base
    .replace(/^I\s+/, '1 ').replace(/^II\s+/, '2 ').replace(/^III\s+/, '3 ')
    .replace(/^1\s+/, 'I ').replace(/^2\s+/, 'II ').replace(/^3\s+/, 'III ');
  if (alt && alt !== base) push(`${alt} Rashi ${lang}.json`);

  names.forEach(name => {
    add(`./texts/${folder}/${encodeURIComponent(name)}`);
    add(`texts/${folder}/${encodeURIComponent(name)}`);
  });

  let lastErr = null;
  for (const url of urls) {
    if (_missingUrls.has(url)) continue;
    try {
      const chaps = await fetchRashiJson(url);
      console.log('Rashi loaded from', url, '·', chaps.length, 'chapters');
      return chaps;
    } catch (e) {
      lastErr = e;
      _missingUrls.add(url);
    }
  }
  console.warn('No Rashi found for', bookTitle, 'last error:', lastErr && lastErr.message);
  return null;
}

const trCache = new Map();
/** Map our clean book title → Sefaria API path for English. */
function sefariaRef(bookTitle, label, idx) {
  let t = (bookTitle || '').trim();
  // Sefaria uses plain Pirkei_Avot (not Mishnah_Pirkei_Avot) and Taanit (not Ta'anit)
  if (corpus === 'mishna') {
    if (/^Pirkei\s*Avot$/i.test(t) || /^Avot$/i.test(t)) t = 'Pirkei_Avot';
    else if (/^Ta['']?anit$/i.test(t)) t = 'Taanit';
    else t = 'Mishnah_' + t.replace(/\s+/g, '_');
    const ch = label || String(idx + 1);
    return `${t}.${ch}`;
  }
  if (corpus === 'gemara') {
    // label is already "2a" / "3b"
    const daf = label || String(idx + 1);
    return `${t.replace(/\s+/g, '_')}.${daf}`;
  }
  // Tanach
  const ch = parseInt(label, 10) || (idx + 1);
  return `${t}.${ch}`;
}
async function loadEnglishTranslation(bookTitle, chaps) {
  try {
    const out = new Array(chaps.length);
    let next = 0;
    let failed = 0;
    // At most 4 Sefaria requests in flight, instead of one per chapter all at once.
    const worker = async () => {
      while (next < chaps.length) {
        const i = next++, c = chaps[i];
        const ref = sefariaRef(bookTitle, c.label, i);
        const key = corpus + ':' + ref;
        if (!trCache.has(key)) {
          const api = `https://www.sefaria.org/api/texts/${encodeURIComponent(ref)}?context=0`;
          const res = await fetch(api);
          if (!res.ok) {
            trCache.set(key, []);
            failed++;
          } else {
            const data = await res.json();
            const eng = data.text || data.en || [];
            trCache.set(key, Array.isArray(eng) ? eng.map(v => (Array.isArray(v) ? v.join(' ') : String(v))) : []);
          }
        }
        out[i] = { label: c.label, verses: trCache.get(key) };
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, chaps.length) }, worker));
    if (failed > 0 && failed === chaps.length) {
      toast('Translation unavailable for this book (Sefaria)', 'warn');
    }
    return out;
  } catch (e) {
    console.warn('English translation unavailable (offline?)', e);
    toast('Translation needs internet (Sefaria)', 'warn');
    return null;
  }
}

/** Fetch English only for the chapters currently on screen (and only the ones not loaded yet).
 *  Returns true when something new was loaded. */
async function ensureTranslation() {
  if (!showTranslation) return false;
  const titleSel = $('select-title');
  const item = (library[corpus] || [])[titleSel && titleSel.value !== '' ? +titleSel.value : -1];
  if (!item) return false;
  if (!translationChapters) translationChapters = [];
  const arr = translationChapters;
  const have = new Set(arr.map(x => x.label));
  const need = getSource().filter((c, i, all) => c.label && !c.other && !have.has(c.label) && all.findIndex(x => x.label === c.label) === i);
  if (!need.length) return false;
  const got = await loadEnglishTranslation(item.title, need.map(c => ({ label: c.label })));
  if (translationChapters !== arr) return false; // book / tab changed while we waited
  if (!got) { toast('Translation needs internet (Sefaria)', 'warn'); return false; }
  got.forEach(g => arr.push(g));
  return true;
}

/** Lock / unlock a control for the current tab. Locked = grayed out + disabled (not clickable). */
/** Show a book-bar option as usable or greyed out (`why` says what blocks it) — or, with `hide`, not at
 *  all while it is off: for an option this tab or book never has. */
function setToolAvail(el, on, why = '', hide = false) {
  if (!el) return;
  el.hidden = hide && !on;
  if (el.dataset.tip === undefined) el.dataset.tip = el.title || '';   // the markup's own tooltip
  el.classList.toggle('unavailable', !on);
  el.title = on ? el.dataset.tip : (why || 'Not available on this tab');
  if (el.tagName === 'LABEL' || el.classList.contains('chk')) {
    el.dataset.why = on ? '' : (why || 'Not available on this tab');
    const input = el.querySelector('input');
    if (input) {
      input.disabled = !on;
      // Turn the option off when it doesn't apply, so state doesn't leak across tabs
      if (!on && input.type === 'checkbox' && input.checked) {
        input.checked = false;
        if (input.id === 'opt-translation') showTranslation = false;
        if (input.id === 'opt-rashi') { showRashi = false; showRashiEn = false; }
        if (input.id === 'opt-rashi-en') showRashiEn = false;
        if (input.id === 'opt-tosafot') showTosafot = false;
        if (input.id === 'opt-vilna') showVilna = false;
        if (input.id === 'opt-vilna-nk') showVilnaNiqqud = false;
        if (input.id === 'opt-line-break') lineBreakPostPasuk = false;
      }
    }
  }
  if (el.id === 'range-tools') {
    // From / To / Go follow the lock; Clear always stays clickable so Siddur
    // (and any locked corpus) can still wipe the page.
    el.querySelectorAll('input, button').forEach(n => {
      if (n.id === 'btn-range-clear') {
        n.disabled = false;
        n.removeAttribute('disabled');
        return;
      }
      n.disabled = !on;
      if (on) n.removeAttribute('disabled');
    });
    if (!on) {
      el.querySelectorAll('input[type="text"]').forEach(n => { n.value = ''; });
      pasukRange = null;
    }
  }
}

function updateTanachToolsVisibility() {
  const el = $('corpus-tools') || $('tanach-tools');
  if (!el) return;
  el.hidden = false;

  const isTanach = corpus === 'tanach';
  const isMishna = corpus === 'mishna';
  const isGemara = corpus === 'gemara';
  const isText = isTanach || isMishna || isGemara;
  const isSiddur = corpus === 'siddur';

  // Placeholders by corpus
  const from = $('range-from'), to = $('range-to');
  if (from && to) {
    if (isGemara) {
      from.placeholder = '2a'; to.placeholder = '5b';
      from.title = 'Starting daf (e.g. 2a)'; to.title = 'Ending daf (e.g. 5b)';
    } else if (isMishna) {
      from.placeholder = '1'; to.placeholder = '5';
      from.title = 'Starting chapter'; to.title = 'Ending chapter';
    } else {
      from.placeholder = '1:1'; to.placeholder = '6:20';
      from.title = 'Starting chapter:verse'; to.title = 'Ending chapter:verse';
    }
  }

  // Per-book: some masechtot (Tamid, etc.) have no Rashi/Tosafot in the catalog — Tamid has the Mefaresh in
  // Rashi's place, under its own name
  const titleSel = $('select-title');
  const item = (library[corpus] || [])[titleSel && titleSel.value !== '' ? +titleSel.value : -1];
  const bookTitle = item ? item.title : '';
  const noRashiBooks = /^(Tamid|Middot|Kinnim)$/i;
  // The commentary's name (Rashi, or Tamid's Mefaresh). Not called "side": that is Tikkun mode's
  // side, which the Vilna daf resets below (the same name here made that line throw).
  const cmt = sideName(isGemara ? bookTitle : '');
  const hasRashi = (isTanach || isGemara) && (!noRashiBooks.test(bookTitle) || cmt.en !== 'Rashi');
  const hasTosafot = isGemara && !noRashiBooks.test(bookTitle);
  const labRashi = $('lab-rashi') && $('lab-rashi').querySelector('span');
  if (labRashi) labRashi.textContent = cmt.en;

  // Options this tab or book never has are hidden; the ones the Vilna daf already holds are greyed, saying so
  const vilnaOn = isGemara && showVilna;
  setToolAvail($('range-tools'), isText, '', true);
  setToolAvail($('lab-translation') || ($('opt-translation') && $('opt-translation').closest('label')), isText && !vilnaOn, 'Not on the Vilna daf', !isText);
  setToolAvail($('lab-rashi'), hasRashi && !vilnaOn, `The Vilna daf already has ${cmt.en === 'Rashi' ? 'Rashi' : 'the ' + cmt.en}`, !hasRashi);
  setToolAvail($('lab-rashi-en'), isTanach, '', true);
  setToolAvail($('lab-tosafot'), hasTosafot && !vilnaOn, 'The Vilna daf already has Tosafot', !hasTosafot);
  setToolAvail($('lab-vilna'), isGemara, '', true);
  setToolAvail($('lab-vilna-nk'), vilnaOn, '', true);
  // The Vilna daf keeps the page's own letter sizes and is one page: no font size, word or line spacing, no Tikkun columns
  ['wa', 'ws', 'lh'].forEach(id => { const e = $(id); if (e) { e.disabled = vilnaOn; e.title = vilnaOn ? 'The Vilna daf keeps the page\'s own lines' : ''; } });
  ['fs', 'fs-minus', 'fs-plus'].forEach(id => {
    const e = $(id); if (!e) return;
    e.disabled = vilnaOn; e.title = vilnaOn ? 'The Vilna daf keeps the page\'s own letter sizes' : '';
  });
  const tk = $('btn-tikkun');
  if (tk) {
    if (vilnaOn && tikkun) { tikkun = false; side = 'R'; bothSides = false; if ($('side-card')) $('side-card').style.display = 'none'; syncSideUI(); }
    tk.setAttribute('aria-pressed', String(tikkun));
    tk.disabled = vilnaOn;
    tk.title = vilnaOn ? 'Tikkun mode is not available on the Vilna daf' : 'Tikkun mode: the text twice, side by side. Right: with niqqud. Left: only the letters, as in a Sefer Torah';
  }
  setToolAvail($('lab-pdf-breaks') || ($('opt-pdf-breaks') && $('opt-pdf-breaks').closest('label')), true);
  setToolAvail($('lab-line-break') || ($('opt-line-break') && $('opt-line-break').closest('label')), (isText || isSiddur) && !vilnaOn, 'The Vilna daf keeps the page\'s own lines');
  if ($('lab-sid-notes')) $('lab-sid-notes').hidden = !isSiddur;

  // Label for the line-break toggle — match the unit of the current tab
  const labBreak = $('lab-line-break');
  if (labBreak) {
    const unit =
      isGemara ? 'segment' :
      isMishna ? 'mishnah' :
      'pasuk';
    const input = labBreak.querySelector('input');
    // rebuild label text while keeping the checkbox
    labBreak.innerHTML = '';
    if (input) labBreak.appendChild(input);
    const txt = document.createElement('span');
    txt.textContent = `Each ${unit} on a new line`;
    labBreak.appendChild(txt);
    if (!vilnaOn) labBreak.title = `When on, each ${unit} starts on a new line. When off, text flows continuously.`;
  }

  // Sidebar: nikud / shoresh stay available for all text corpora (including Gemara Vilna);
  // trope only makes sense on Tanach.
  const tropeRow = $('row-trope');
  const tropeNote = $('trope-avail-note');
  if (tropeRow) tropeRow.classList.toggle('dimmed', !isTanach);
  if (tropeNote) tropeNote.hidden = isTanach;
  const niqqudRow = $('row-niqqud');
  const shoreshRow = $('row-shoresh');
  if (niqqudRow) niqqudRow.classList.remove('dimmed');
  if (shoreshRow) shoreshRow.classList.remove('dimmed');
  syncNkFontUI();
}


function dafSortKey(label) {
  const m = String(label || '').trim().match(/^(\d+)([ab])?$/i);
  if (!m) return 1e9;
  const n = parseInt(m[1], 10);
  const side = (m[2] || 'a').toLowerCase() === 'b' ? 1 : 0;
  return n * 2 + side;
}

function filterByCorpusRange(chaps, range) {
  if (!range || !chaps) return chaps;
  if (corpus === 'gemara') {
    // from/to stored as { ch: dafNumber, v: 0=a 1=b } or we encode daf in a custom way
    const a = dafSortKey(range.fromLabel || (range.from.ch + (range.from.v ? 'b' : 'a')));
    const b = dafSortKey(range.toLabel || (range.to.ch + (range.to.v ? 'b' : 'a')));
    return chaps.filter(c => {
      const k = dafSortKey(c.label);
      return k >= a && k <= b;
    });
  }
  return filterChaptersByRange(chaps, range);
}

/** Return a human-readable error if the requested range has no matching text in the current book, else null. */
function rangeBoundsError(range, chaps) {
  if (!range || !chaps || !chaps.length) return null;
  const filtered = filterByCorpusRange(chaps, range);
  const n = filtered.reduce((s, c) => s + (c.verses ? c.verses.length : 0), 0);
  if (n > 0) return null;

  const fmt = (r) => {
    if (corpus === 'gemara') return range.fromLabel || (r.ch + (r.v ? 'b' : 'a'));
    return r.v >= 9999 ? String(r.ch) : `${r.ch}:${r.v}`;
  };
  const left = fmt(range.from);
  const right = fmt(range.to);
  const maxCh = chaps.length;
  // More specific messages when we can detect the problem
  if (corpus === 'tanach' || corpus === 'mishna') {
    const maxV = (ch) => {
      const c = chaps.find((x, i) => (parseInt(x.label, 10) || (i + 1)) === ch);
      return c && c.verses ? c.verses.length : 0;
    };
    if (range.from.ch > maxCh || range.to.ch > maxCh) {
      return `Range ${left}–${right} is outside this book (only ${maxCh} chapter${maxCh === 1 ? '' : 's'})`;
    }
    if (range.from.ch === range.to.ch) {
      const mv = maxV(range.from.ch);
      if (range.from.v > mv || (range.to.v < 9999 && range.to.v > mv)) {
        const unit = corpus === 'mishna' ? (mv === 1 ? 'mishna' : 'mishnayos') : mv === 1 ? 'verse' : 'verses';
        return `Chapter ${range.from.ch} only has ${mv} ${unit} — ${left}–${right} not found`;
      }
    }
  }
  if (corpus === 'gemara') {
    return `Daf range ${left}–${right} not found in this masechta`;
  }
  return `Range ${left}–${right} not found in this book`;
}

/** Chapters in the current selection (full book, or pasuk/daf range). */
function getVisibleChapters() {
  if (!chapters.length) return [];
  if (haftNow && corpus === 'tanach') return haftNow.src;
  if (pasukRange && (corpus === 'tanach' || corpus === 'mishna' || corpus === 'gemara')) {
    return filterByCorpusRange(chapters, pasukRange);
  }
  return chapters;
}

/** Classic source list — full selection in the DOM (or one chapter from the dropdown). */
function getSource() {
  if (!chapters.length) return [{ label: '', verses: SAMPLE, num: false, verseNums: null }];
  if (corpus === 'siddur') {
    // Siddur pieces are not numbered verses — suppress the "1" badge. Each new place gets its name above it.
    let at = '';
    return chapters.filter((c, i) => siddurSel.has(i)).map(c => {
      const here = siddurPlace(c), where = here !== at ? here : '';
      at = here;
      return { ...c, num: false, where };
    });
  }
  let src = getVisibleChapters();
  const sel = $('select-chapter') ? $('select-chapter').value : 'all';
  // Range or "Whole selection" → everything; otherwise the chosen chapter only
  if (haftNow || pasukRange || !sel || sel === 'all') {
    return src.map(c => ({ ...c, num: true }));
  }
  const i = parseInt(sel, 10);
  if (Number.isFinite(i) && src[i]) return [{ ...src[i], num: true }];
  return src.map(c => ({ ...c, num: true }));
}
/* Tanach answer key: rootcvs/tanakh/<Book>.json (tools/build-roots.js), every word's shoresh and the
   letters that spell it, from the Open Scriptures Hebrew Bible. Fetched per book the first time Shoresh
   is used there; until it arrives (or if it is missing) the letter rules below stand in. */
const _tanachGold = new Map();      // book title → { roots: [key…], c: { chapter: ["token …", …] } } | null | 'loading'
function tanachGold() {
  if (corpus !== 'tanach') return null;
  const sel = $('select-title');
  const item = (library.tanach || [])[sel && sel.value !== '' ? +sel.value : -1];
  if (!item || !item.title) return null;
  const title = item.title, g = _tanachGold.get(title);
  if (g !== undefined) return g === 'loading' ? null : g;
  _tanachGold.set(title, 'loading');
  fetch(`./rootcvs/tanakh/${encodeURIComponent(title)}.json`)
    .then(r => r.ok ? r.json() : null)
    .catch(() => null)
    .then(j => {
      _tanachGold.set(title, j && j.c && Array.isArray(j.roots) ? { roots: j.roots.map(rootKeyOf), c: j.c } : null);
      if (j && corpus === 'tanach' && (profiles.R.sh.root || profiles.L.sh.root)) updateCount();
    });
  return null;
}
/** The key's answer for one word (token "-", "?", "id.letters" or "a+b", ids and letters in base 36):
 *  letter indexes if the word has shoresh t, null if it does not, undefined if the key has no answer. */
function goldHit(g, tok, t) {
  if (!tok || tok === '?') return undefined;
  if (tok === '-') return null;
  for (const part of tok.split('+')) {
    const dot = part.indexOf('.');
    if (g.roots[parseInt(dot < 0 ? part : part.slice(0, dot), 36)] !== t) continue;
    return dot < 0 ? [] : [...part.slice(dot + 1)].map(c => parseInt(c, 36));
  }
  return null;
}
/** A word's vowel pattern (vowelKey), read back from its letter spans — only for spellings whose
 *  shoresh depends on the vowels (the form index has a vowel layer for them). */
function wordVowelKey(letters, cons) {
  const e = formEntry(cons);
  if (!e || !e.v) return undefined;
  let s = '';
  for (const c of letters) s += (c.querySelector('.nk-full') || c).textContent;
  return vowelKey(s);
}
function applyRoot(id, scope) {
  // Vilna daf: the page is absolutely placed glyphs, grouped into words by data-w
  const daf = !$('pane-' + id) && id === 'R' ? document.querySelector('#text-viewer.vilna-mode') : null;
  if (daf) return applyRootDaf(daf);
  const pane = $('pane-' + id); if (!pane) return 0;
  // Full pass clears old highlights; a scoped pass (new chunk) only touches the new nodes.
  if (!scope) {
    pane.querySelectorAll('.sh').forEach(e => e.classList.remove('sh'));
    pane.querySelectorAll('.rm').forEach(e => e.classList.remove('rm'));
  }
  const t = normRoot(stripMarks(colOf(id).sh.root).replace(/\s/g, ''));
  let n = 0;
  if (t.length >= 2) {
    const mark = (w, idx) => {
      n++;
      w.classList.add('rm');
      for (const i of idx) if (w.children[i]) w.children[i].classList.add('sh');
    };
    // Tanach: each pasuk from the answer key, when its words line up with the key's
    const keyed = new Set();
    const gold = tanachGold();
    if (gold) {
      const units = scope
        ? scope.flatMap(e => e.matches('.pasuk-unit[data-v]') ? [e] : [...e.querySelectorAll('.pasuk-unit[data-v]')])
        : pane.querySelectorAll('.pasuk-unit[data-v]');
      for (const u of units) {
        const v = u.dataset.v, cut = v.lastIndexOf(':');
        const line = (gold.c[v.slice(0, cut)] || [])[+v.slice(cut + 1)];
        if (typeof line !== 'string') continue;
        const toks = line ? line.split(' ') : [];
        const ws = u.querySelectorAll('.w');
        if (toks.length !== ws.length) continue;
        ws.forEach((w, k) => {
          const h = goldHit(gold, toks[k], t);
          if (h === undefined) return;       // no answer for this word: letter rules below
          keyed.add(w);
          if (h) mark(w, h.length ? h : (highlightIndexes(w.dataset.c, t) || []));
        });
      }
    }
    // Everything else (other texts, Rashi, a pasuk the key could not line up): index + letter rules
    const words = scope ? scope.flatMap(e => [...e.querySelectorAll('.w')]) : pane.querySelectorAll('.w');
    // Always process every word so counts + highlights stay correct after scroll.
    words.forEach(w => {
      if (keyed.has(w)) return;
      const cons = w.dataset.c;
      const idx = rootHits(cons, t, wordVowelKey(w.children, cons));
      if (idx) mark(w, idx);
    });
  }
  return n;
}
function applyRootDaf(root, p = profiles.R) {
  root.querySelectorAll('.vl-ch.sh, .vl-ch.rm').forEach(e => e.classList.remove('sh', 'rm'));
  if (!p.sh.on) return 0;
  const t = normRoot(stripMarks(p.sh.root).replace(/\s/g, ''));
  if (t.length < 2) return 0;
  const words = new Map();
  root.querySelectorAll('.vl-ch[data-w]').forEach(e => {
    const k = e.dataset.w; (words.get(k) || words.set(k, []).get(k))[+e.dataset.wi] = e;
  });
  let n = 0;
  for (const gl of words.values()) {
    // final letters as their plain forms (ן → נ), as in the text's data-c: the matcher's endings are spelled so
    const cons = gl.map(e => { const c = stripMarks((e.querySelector('.nk-full') || e).textContent).charAt(0); return FINAL[c] || c; }).join('');
    const idx = cons.length >= 2 && rootHits(cons, t, wordVowelKey(gl, cons));
    if (!idx) continue;
    n++;
    gl.forEach(e => e.classList.add('rm'));
    for (const i of idx) if (gl[i]) gl[i].classList.add('sh');
  }
  return n;
}
function applyRoots() {
  // Always refresh highlights for every visible pane so tikkun columns stay independent
  const ids = tikkun ? ['R', 'L'] : ['R'];
  ids.forEach(id => applyRoot(id));   // not forEach(applyRoot): its index would arrive as `scope`
}
/** Closest listed shoreshim for an unknown query (edit-distance ≤ 1, or shared 2-letter stem). */
function nearRoots(t, limit = 3) {
  if (!rootRows.length || t.length < 2) return [];
  const scored = [];
  for (const r of rootRows) {
    if (r.root === t) continue;
    let s = 99;
    // 1-char substitution / insertion / deletion
    if (Math.abs(r.root.length - t.length) <= 1) {
      let i = 0, j = 0, diff = 0;
      while (i < r.root.length && j < t.length) {
        if (r.root[i] === t[j]) { i++; j++; }
        else { diff++; if (r.root.length > t.length) i++; else if (r.root.length < t.length) j++; else { i++; j++; } if (diff > 1) break; }
      }
      diff += (r.root.length - i) + (t.length - j);
      if (diff <= 1) s = Math.min(s, diff);
    }
    // shared first 2 letters
    if (r.root.slice(0, 2) === t.slice(0, 2)) s = Math.min(s, 2);
    if (s < 99) scored.push({ r, s, occ: +r.occ || 0 });
  }
  scored.sort((a, b) => a.s - b.s || b.occ - a.occ);
  const seen = new Set();
  const out = [];
  for (const x of scored) {
    const label = x.r.display || x.r.root;
    if (seen.has(label)) continue;
    seen.add(label);
    out.push(label);
    if (out.length >= limit) break;
  }
  return out;
}

function updateCount() {
  const raw = stripMarks(P().sh.root).replace(/\s/g, '');
  const t = normRoot(raw);
  const el = $('sh-count');
  // Always re-apply so clearing the root (or typing <2 letters) removes old highlights.
  // Both columns are refreshed so each keeps its own independent root highlight in tikkun mode.
  applyRoots();
  el.classList.remove('note-warn');
  if (t.length < 2) {
    el.textContent = 'Type 2–5 root letters to highlight them in the text.';
    return;
  }
  // Count matches in the active column only (the one whose settings are showing)
  const pane = $('pane-' + side);
  const daf = !pane && document.querySelector('#text-viewer.vilna-mode');   // the Vilna daf: letters grouped by word number
  const n = pane ? pane.querySelectorAll('.w.rm').length
    : daf ? new Set([...daf.querySelectorAll('.vl-ch.rm')].map(e => e.dataset.w)).size : 0;
  const shown = raw || t; // prefer what the user typed

  const total = formRootTotal(t);   // words with this shoresh in Tanach (answer key), or null
  if ((rootRows.length || total !== null) && !rootOcc.has(t) && !total) {
    el.classList.add('note-warn');
    const near = nearRoots(t);
    const nearTxt = near.length ? ` · did you mean ${near.join(', ')}?` : '';
    if (n) {
      // Clear contradiction: "no shoresh" + highlights
      el.textContent = `“${shown}” is not in the Tanakh root list · ${n} possible match${n === 1 ? '' : 'es'} (heuristic)${nearTxt}`;
    } else {
      el.textContent = `“${shown}” is not in the Tanakh root list${nearTxt}`;
    }
    return;
  }
  const inTanakh = total ? ` · ${total.toLocaleString()} in Tanakh`
    : total === 0 ? ' · in Tanakh only in names or a ketiv (not highlighted)'
    : rootOcc.has(t) ? ` · ${rootOcc.get(t)} in Tanakh` : '';
  el.textContent = `${n} word${n === 1 ? '' : 's'} in this view` + inTanakh;
}

/** Google-style shoresh suggestions from the root CSV. */
function closeShSuggest() {
  const box = $('sh-suggest'), inp = $('sh-root');
  if (box) { box.hidden = true; box.innerHTML = ''; }
  if (inp) inp.setAttribute('aria-expanded', 'false');
}
function renderShSuggest(q) {
  const box = $('sh-suggest'), inp = $('sh-root');
  if (!box || !inp) return;
  const t = normRoot(stripMarks(q).replace(/\s/g, ''));
  if (t.length < 1) { closeShSuggest(); return; }
  if (!rootRows.length) {
    box.innerHTML = `<div class="sh-suggest-empty">Root list not loaded yet</div>`;
    box.hidden = false;
    inp.setAttribute('aria-expanded', 'true');
    return;
  }
  // Prefer prefix matches, then contains; exact first. Fuzzy near-matches last.
  const scored = [];
  for (const r of rootRows) {
    if (r.root === t) scored.push({ r, s: 0 });
    else if (r.root.startsWith(t)) scored.push({ r, s: 1 });
    else if (r.root.includes(t)) scored.push({ r, s: 2 });
  }
  // If nothing exact-ish, add near roots (e.g. דון → דין)
  if (!scored.length) {
    for (const label of nearRoots(t, 8)) {
      const r = rootRows.find(x => (x.display || x.root) === label || x.root === normRoot(label));
      if (r) scored.push({ r, s: 3 });
    }
  }
  const occOf = r => { const g = formRootTotal(r.root); return g === null ? (+r.occ || 0) : g; };
  scored.sort((a, b) => a.s - b.s || occOf(b.r) - occOf(a.r));
  // One row per shoresh as the app matches it: שׁבע and שׂבע are the same letters
  const byKey = new Map();
  for (const x of scored) {
    const label = x.r.display || x.r.root, o = byKey.get(x.r.root);
    if (o) { if (!o.labels.includes(label)) o.labels.push(label); } else byKey.set(x.r.root, { r: x.r, labels: [label] });
  }
  const top = [...byKey.values()].slice(0, 12);
  if (!top.length) {
    box.innerHTML = `<div class="sh-suggest-empty">No shoresh matching “${esc(t)}”</div>`;
    box.hidden = false;
    inp.setAttribute('aria-expanded', 'true');
    return;
  }
  box.innerHTML = top.map(({ r, labels }, i) => {
    const g = formRootTotal(r.root);
    const occ = g === null ? `${r.occ || ''}× in Tanakh` : g ? `${g.toLocaleString()}× in Tanakh` : 'only names / ketiv';
    return `<div class="sh-suggest-item${i === 0 ? ' active' : ''}" role="option" data-r="${esc(labels[0])}" tabindex="-1">` +
    `<span class="root">${esc(labels.join(' / '))}</span>` +
    `<span class="occ">${esc(occ)}</span>` +
    `</div>`;
  }).join('');
  box.hidden = false;
  inp.setAttribute('aria-expanded', 'true');
}
function pickShSuggest(root) {
  const inp = $('sh-root');
  if (!inp) return;
  inp.value = root;
  const p = P();
  p.sh.root = root;
  if (!p.sh.on) setHighlight('sh', true);
  closeShSuggest();
  updateCount();
  applyStyles();
}


/** Vilna/Sefaria: build daf labels 2a,2b,… from amud count (Sefaria length). */
function dafLabelsFromLength(n) {
  const labels = [];
  const N = Math.max(0, parseInt(n, 10) || 0);
  for (let i = 0; i < N; i++) {
    const num = Math.floor(i / 2) + 2;
    labels.push(num + (i % 2 ? 'b' : 'a'));
  }
  return labels;
}

async function loadGemaraDafListFromSefaria(bookTitle) {
  const url = 'https://www.sefaria.org/api/texts/' + encodeURIComponent(bookTitle) + '?commentary=0&context=0';
  const res = await fetch(url);
  if (!res.ok) throw new Error('Sefaria index ' + res.status);
  const data = await res.json();
  const len = data.length || (Array.isArray(data.he) ? data.he.length : 0) || (Array.isArray(data.text) ? data.text.length : 0);
  if (!len) throw new Error('No daf length for ' + bookTitle);
  return dafLabelsFromLength(len);
}


/** CSS font-family stack for Vilna from the sidebar font picker value. */
function vilnaFontStack(name) {
  const n = String(name || '').trim();
  if (!n || n === 'Rubik') {
    return '"Rubik","Arial Hebrew","Noto Sans Hebrew",sans-serif';
  }
  // UserFont_* from ./fonts or folder scan — quote the face name
  if (/^UserFont_/.test(n) || n.indexOf(' ') >= 0) {
    return '"' + n.replace(/"/g, '') + '","Rubik","Arial Hebrew","Noto Sans Hebrew",sans-serif';
  }
  // Named web/system faces
  return '"' + n.replace(/"/g, '') + '","Rubik","Arial Hebrew","Noto Sans Hebrew",sans-serif';
}

/** The amudim to show. The Vilna daf stays one amud at a time (measured layout is heavy); the chapter menu picks which. */
function vilnaLabels(quiet) {
  const visible = getVisibleChapters();
  const chapSel = $('select-chapter');
  let idx = chapSel ? parseInt(chapSel.value, 10) : 0;
  if (!Number.isFinite(idx) || idx < 0 || idx >= visible.length) idx = 0;
  let labels = visible[idx] && visible[idx].label ? [visible[idx].label] : [];
  // "Whole selection": every amud in the range (capped — each amud is a full measured page)
  if (chapSel && chapSel.value === 'all') {
    const VILNA_MAX = 10;
    labels = visible.map(c => c.label).filter(Boolean);
    if (labels.length > VILNA_MAX) {
      if (!quiet) toast(`Showing the first ${VILNA_MAX} amudim — set a range to see others`);
      labels = labels.slice(0, VILNA_MAX);
    }
  }
  return labels;
}
/** The daf engine's options for one set of settings, once its font is ready to measure. */
async function vilnaOptsFor(p) {
  // Prefer local Otiyot fonts; fall back to the engine defaults.
  // Char budgets INCLUDE spaces (medium targets).
  // Tuned: Rashi +4; Gemara −6 total from prior pass (−2 then −4).
  // Coordinate engine only uses font family/weight from opts.
  // Line sizes come from the shas_json measured boxes (sz), not from these numbers.
  // Use the sidebar Hebrew Font for both Gemara and commentary.
  // Line sizes still come from shas_json (sz); only the face changes.
  const face = vilnaFontStack(p.font);
  const vilnaOpts = {
    fonts: {
      gemara:  { family: face, weight: 400, boldWeight: 700 },
      comment: { family: face, weight: 400, boldWeight: 700 },
    },
    letterSpacing: +p.ls || 0,
    niqqud: showVilnaNiqqud,   // Sefaria niqqud + . , on the Gemara (shas_niqqud/)
    // Colour the daf's niqqud with the same rules/classes as the text view (in one font: the
    // daf is built after awaits, so the flag is set again here)
    clusterSpans: word => { useNkFont = tanachMarks = false; return clusterSpans(word).spans; },
  };
  // Ensure the chosen face is ready before measuring lines
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load('400 18px ' + (p.font || 'Rubik')),
        document.fonts.load('700 18px ' + (p.font || 'Rubik')),
      ]);
    }
  } catch (_) { /* proceed with fallback metrics */ }
  return vilnaOpts;
}

async function renderVilnaGemara() {
  const v = $('text-viewer');
  if (!v) return;
  useNkFont = tanachMarks = false;   // the daf keeps one font: no Niqqud font layers in its glyphs
  if (typeof VilnaGemara === 'undefined') {
    toast('Vilna engine not loaded', 'warn');
    return;
  }
  const titleSel = $('select-title');
  const item = (library[corpus] || [])[titleSel && titleSel.value !== '' ? +titleSel.value : -1];
  const bookTitle = item ? item.title : null;
  if (!bookTitle) {
    v.innerHTML = `<div class="empty-state"><div class="empty-title">Choose a masechta</div></div>`;
    return;
  }
  const labels = vilnaLabels();
  if (!labels.length) {
    v.innerHTML = `<div class="empty-state"><div class="empty-title">Pick a daf</div><div class="empty-sub">Select a daf or set a range like 2a–3b.</div></div>`;
    return;
  }
  const use = labels;
  v.innerHTML = `<div class="empty-state"><div class="empty-title">Loading Vilna layout…</div><div class="empty-sub">${use.map(esc).join(' · ')}</div></div>`;
  const vilnaOpts = await vilnaOptsFor(P());
  try {
    const html = await VilnaGemara.buildVilnaRange(bookTitle, use, vilnaOpts);
    v.innerHTML = html;
    v.classList.remove('has-rashi', 'tikkun');
    v.classList.add('vilna-mode');
    // Scale each daf to the viewer width (preserves trackWiden — see fitToWidth)
    if (typeof VilnaGemara.fitToWidth === 'function') {
      v.querySelectorAll('.vilna-daf').forEach(VilnaGemara.fitToWidth);
    }
    // Retry buttons (if any legacy error cards still emit them)
    v.querySelectorAll('.vilna-retry').forEach(btn => {
      btn.onclick = async () => {
        const ref = btn.dataset.ref;
        btn.disabled = true;
        btn.textContent = 'Loading…';
        try {
          const daf = await VilnaGemara.buildVilnaDaf(ref, vilnaOpts);
          const err = btn.closest('.vilna-error');
          if (err) {
            err.outerHTML = daf.html;
            const newDaf = v.querySelector(`.vilna-daf[data-ref="${ref}"]`);
            if (newDaf && typeof VilnaGemara.fitToWidth === 'function') VilnaGemara.fitToWidth(newDaf);
          }
        } catch (e) {
          btn.disabled = false;
          btn.textContent = 'Retry';
          toast(e.message || 'Retry failed', 'warn');
        }
      };
    });
    if (showPdfBreaks) requestAnimationFrame(() => markPdfPageBreaks());
    if (showVilnaNiqqud || P().sh.on) applyStyles();   // colour CSS + overlay alignment check for the daf
    if (P().sh.on) applyRoots();
    wordsReady();   // so the word list is there when Print is clicked, or Ctrl+P
  } catch (e) {
    v.innerHTML = `<div class="vilna-error"><div class="vilna-error-title">Vilna layout failed</div><div class="vilna-error-msg">${esc(e.message || e)}</div></div>`;
  }
}

/** The pieces of the page for each column in ids, with that column's settings (profs). Each is a function that
 *  writes its HTML, so what is off-screen is not even written until its turn. */
function pageJobs(ids, src, profs) {
  return ids.map(id => {
    const stam = profs[id].content === 'stam';
    // Honour this column's advanced-niqqud and Niqqud font settings while generating its HTML
    useAdvancedNikud = !!(profs[id].nk && profs[id].nk.advanced);
    useNkFont = !!nkFontOf(profs[id]);
    tanachMarks = corpus === 'tanach';
    const pieces = [], places = src.filter(c => c.where).length;   // one place: the title of the printed sheet says it already
    src.forEach((c, ci) => {
      if (c.where) pieces.push(() => `<div class="ch sid-where${places === 1 ? ' sid-one' : ''}" dir="ltr">${esc(c.where)}</div>`);
      if (c.label) pieces.push(() => `<div class="ch${corpus === 'siddur' ? ' sid-title" dir="ltr' : ''}">${esc(String(c.head || c.label))}</div>`);
      const verseNums = c.verseNums || null;
      const isGemara = corpus === 'gemara';
      if (corpus === 'siddur') {
        siddurBlocks(c).forEach((b, i, all) => pieces.push(() => {
          useAdvancedNikud = !!(profs[id].nk && profs[id].nk.advanced); useNkFont = !!nkFontOf(profs[id]); tanachMarks = false;
          return siddurBlockHTML(b, c, stam, i === all.length - 1 && ci < src.length - 1);
        }));
        return;
      }
      (c.verses || []).forEach((txt, i) => pieces.push(() => {
        // Re-assert in case another column's job ran in between (chunked)
        useAdvancedNikud = !!(profs[id].nk && profs[id].nk.advanced);
        useNkFont = !!nkFontOf(profs[id]);
        tanachMarks = corpus === 'tanach';
        const vnRaw = verseNums ? verseNums[i] : (i + 1);
        const vn = (corpus === 'tanach' || corpus === 'mishna') ? toGimatria(vnRaw) : vnRaw;
        const body = stam ? cleanVerse(txt).replace(STAM_RE, '') : cleanVerse(txt);
        let bodyHtml = textHTML(body)
          .replace(/§PETUCHA§/g, '<span class="parasha-gap petucha" aria-hidden="true"></span>')
          .replace(/§SETUMA§/g, '<span class="parasha-gap setuma" aria-hidden="true"></span>');
        const tag = lineBreakPostPasuk ? 'p' : 'span';
        const idx = verseNums ? (verseNums[i] - 1) : i;
        // data-v = chapter:verse index, so Shoresh can read this pasuk's words from the Tanach answer key
        const dv = corpus === 'tanach' && !c.other ? ` data-v="${esc(String(c.label))}:${idx}"` : '';   // c.other: a haftorah's part from another book
        const main = `<${tag} class="pasuk-unit"${dv}>${c.num ? `<span class="vn">${vn}</span>` : ''}${bodyHtml}</${tag}>`;

        let trHtml = '';
        if (showTranslation && translationChapters && !c.other) {
          const tc = translationChapters.find(x => x.label === c.label);
          if (tc && tc.verses) {
            const en = tc.verses[idx];
            if (en) trHtml = `<div class="tr-block"><span class="layer-label">Translation</span>${esc(cleanVerse(String(en)))}</div>`;
          }
        }

        // For non-Gemara (Tanach/Mishnah): pair Rashi by verse index.
        // For Gemara: Rashi/Tosafot are comment lists, not per-segment — dump after the daf.
        let rhHtml = '';
        if (!isGemara && showRashi && rashiChapters && !c.other) {
          const rc = rashiChapters.find(x => x.label === c.label) || rashiChapters[ci];
          if (rc && rc.verses) {
            const rh = rc.verses[idx];
            let enRh = '';
            if (showRashiEn && rashiEnChapters) {
              const rec = rashiEnChapters.find(x => x.label === c.label) || rashiEnChapters[ci];
              if (rec && rec.verses) {
                let e = rec.verses[idx];
                if (Array.isArray(e)) e = e.filter(Boolean).join(' ');
                if (e) enRh = `<div class="rashi-en"><span class="layer-label">Rashi (EN)</span>${esc(cleanVerse(String(e)))}</div>`;
              }
            }
            const hasRh = Array.isArray(rh) ? rh.some(Boolean) : !!rh;
            if (hasRh || enRh) {
              rhHtml += `<div class="pasuk-rashi"><span class="layer-label">רש״י</span>`
                + (hasRh ? `<div class="rashi-body">${commentaryHTML(rh)}</div>` : '')
                + enRh + `</div>`;
            }
          }
        }
        return main + trHtml + rhHtml;
      }));
      // Gemara: append all Rashi + Tosafot for this amud after its segments
      if (isGemara && (showRashi || showTosafot)) {
        pieces.push(() => {
          let html = '';
          if (showRashi && rashiChapters) {
            const rc = rashiChapters.find(x => x.label === c.label) || rashiChapters[ci];
            if (rc && rc.verses) {
              const allRh = (rc.verses || []).filter(v => {
                if (Array.isArray(v)) return v.some(Boolean);
                return !!v && String(v).trim();
              });
              if (allRh.length) {
                const it = curItem();
                html += `<div class="pasuk-rashi"><span class="layer-label">${sideName(it && it.title).he}</span><div class="rashi-body">${allRh.map(rh => commentaryHTML(rh)).join('')}</div></div>`;
              }
            }
          }
          if (showTosafot && tosafotChapters) {
            const tc = tosafotChapters.find(x => x.label === c.label) || tosafotChapters[ci];
            if (tc && tc.verses) {
              const allTh = (tc.verses || []).filter(v => {
                if (Array.isArray(v)) return v.some(Boolean);
                return !!v && String(v).trim();
              });
              if (allTh.length) {
                html += `<div class="pasuk-tosafot"><span class="layer-label">תוספות</span><div class="rashi-body">${allTh.map(th => commentaryHTML(th, { tosafot: true })).join('')}</div></div>`;
              }
            }
          }
          return html;
        });
      }
    });
    return { id, pieces, pos: 0 };
  });
}

function render() {
  const v = $('text-viewer');
  if (!v) return;
  const token = ++_renderToken;   // cancels any chunked render still streaming in
  _pendingFlush = null;
  studentsChanged();   // remember what is on the page (pageNow)
  const loadBar = $('preview-load-bar');
  if (loadBar) loadBar.hidden = true;   // before the daf and the empty page, which never have it
  v.classList.remove('is-preview');
  // Vilna three-column layout for Gemara (async)
  if (corpus === 'gemara' && showVilna && chapters.length) {
    renderVilnaGemara();
    return;
  }
  v.classList.remove('vilna-mode');
  syncParsha(); syncHaft(); syncMishna();
  const ids = tikkun ? ['R', 'L'] : ['R'];
  const src = getSource();
  const hasReal = chapters.length > 0;
  v.classList.toggle('tikkun', tikkun);

  if (corpus === 'siddur' && hasReal && !src.length) {
    v.innerHTML = `<div class="empty-state"><div class="empty-icon">סידור</div><div class="empty-title">Choose a tefillah</div><div class="empty-sub">Pick the day, then the tefillah, then the piece. Or type its name.</div><button type="button" class="btn sky" id="sid-start">Choose a tefillah</button></div>`;
    $('sid-start').onclick = e => { e.stopPropagation(); openSiddurPicker(); };   // not a click outside the menu, which closes it
    applyStyles(); updateCount(); return;   // the count must not describe the page that was here before
  }
  // Empty state when no book loaded (sample only if nothing chosen)
  if (!hasReal && !src.some(c => c.verses && c.verses.length && c.num)) {
    v.innerHTML = loadProblem ? problemPage(loadProblem) : EMPTY_PAGE;
    if (!loadProblem && sheets.length) {
      v.querySelector('.empty-state').insertAdjacentHTML('beforeend', '<button type="button" class="btn sky" id="sheet-start">Open one of my sheets</button>');
      $('sheet-start').onclick = e => { e.stopPropagation(); $('sheet-menu').open = true; };   // not a click outside the menu, which closes it
    }
    applyStyles(); updateCount();
    return;
  }

  let banner = '';
  if (pasukRange && (corpus === 'tanach' || corpus === 'mishna' || corpus === 'gemara')) {
    let left, right;
    if (corpus === 'gemara') {
      left = pasukRange.fromLabel || (pasukRange.from.ch + (pasukRange.from.v ? 'b' : 'a'));
      right = pasukRange.toLabel || (pasukRange.to.ch + (pasukRange.to.v ? 'b' : 'a'));
    } else {
      const fmt = (r) => r.v >= 9999 ? String(r.ch) : `${r.ch}:${r.v}`;
      left = fmt(pasukRange.from); right = fmt(pasukRange.to);
    }
    banner = `<div class="range-banner">${parNow ? `${esc(parName(parNow))} (${left} – ${right})` : `Showing ${left} – ${right} (inclusive)`}</div>`;
  }
  if (haftNow && corpus === 'tanach') banner = `<div class="range-banner">${esc(haftTitle(haftNow.h))}</div>`;

  // Classic full render — entire selection in the DOM (no virtual list)
  v.classList.remove('has-rashi');
  if (v._virtScroll) {
    v.removeEventListener('scroll', v._virtScroll);
    v._virtScroll = null;
  }

  // Chunked render: build the first screenful right away, stream the rest in idle slices.
  const jobs = pageJobs(ids, src, profiles);

  // Tikkun mode: each side starts with its name tag (syncSideUI writes it; a click on it picks that side)
  const tag = id => tikkun ? `<button type="button" class="side-tag" data-side="${id}"></button>` : '';
  v.innerHTML = jobs.map(j => `<div class="pane" id="pane-${j.id}">${tag(j.id)}${j.id === ids[0] ? banner : ''}</div>`).join('');
  // characters of HTML for the initial locked preview: about 50 pesukim, so nearly every aliyah and perek shows
  // whole (a slider step takes ~0.1 s there); a part of the Siddur (a few hundred words) shows whole
  const FIRST_BUDGET = corpus === 'siddur' ? 500000 : 400000;
  const sliceInto = budget => {
    let more = false;
    jobs.forEach(j => {
      const pane = $('pane-' + j.id); if (!pane) return;
      let html = '';
      while (j.pos < j.pieces.length && html.length < budget) html += j.pieces[j.pos++]();
      if (html) {
        const before = pane.childElementCount;
        pane.insertAdjacentHTML('beforeend', html);
        if (profiles[j.id].sh.root) applyRoot(j.id, [...pane.children].slice(before));
      }
      if (j.pos < j.pieces.length) more = true;
    });
    return more;
  };
  let done = false;
  const setPreviewUI = (isPreview) => {
    v.classList.toggle('is-preview', isPreview);
    if (loadBar) loadBar.hidden = !isPreview;
    // Notice + print action live in the floating #preview-load-bar (no in-flow banner)
    const firstPane = $('pane-' + ids[0]);
    if (firstPane) { const old = firstPane.querySelector('.preview-banner'); if (old) old.remove(); }
  };
  const finish = () => {
    if (done || token !== _renderToken) return;
    done = true; _pendingFlush = null;
    setPreviewUI(false);
    updateCount();
    requestAnimationFrame(() => { if (token === _renderToken) markPdfPageBreaks(); });
  };
  // The parts opened with "Show more" stay open (after a print, a change of settings) while the text is the same
  const { opts: _o, root: _r, ...text } = pageNow() || {}, textKey = JSON.stringify(text);
  if (textKey !== _moreOf) { _moreOf = textKey; _moreParts = 0; }
  const more = sliceInto(FIRST_BUDGET * (1 + _moreParts));
  const shownNow = () => { _shownPart = jobs[0].pos / Math.max(1, jobs[0].pieces.length); };   // how much of it is on the screen (printPages)
  shownNow();
  applyStyles();
  if (more) {
    // Stay locked on what is shown. Print expands only for the print job, then restores.
    setPreviewUI(true);
    const moreBtn = $('btn-more-preview');
    if (moreBtn) moreBtn.onclick = () => {   // one more part, under what is there
      if (token !== _renderToken) return;
      _moreParts++;
      const left = sliceInto(FIRST_BUDGET);
      shownNow(); applyStyles();
      if (!left) { finish(); return; }
      updateCount();
      requestAnimationFrame(() => { if (token === _renderToken) markPdfPageBreaks(); });
    };
    _pendingFlush = () => {
      // Expand for print only — afterprint will re-render the locked preview
      _restorePreviewAfterPrint = true;
      sliceInto(Infinity);
      // Don't call finish() — keep preview UI state; just make sure styles/counts are ok
      updateCount();
      applyStyles();
    };
    updateCount();
    requestAnimationFrame(() => { if (token === _renderToken) markPdfPageBreaks(); });
  } else {
    finish();
  }
}

/** For paper only: each perek that runs on (no new line per pasuk) goes in a block of its own. It looks the
 *  same, and Chrome prints all of Bereishis in seconds; without it the time grows with the square of the length. */
function flowBlocks(root) {
  root.querySelectorAll('.pane > .ch').forEach(h => {
    if (!h.nextSibling || h.nextSibling.nodeName !== 'SPAN') return;
    const d = document.createElement('div'); d.className = 'flow';
    while (h.nextSibling && !(h.nextSibling.classList && h.nextSibling.classList.contains('ch'))) d.append(h.nextSibling);
    h.after(d);
  });
}
const flowBlocksOff = root => root.querySelectorAll('.pane > .flow').forEach(d => d.replaceWith(...d.childNodes));

/** About how many sheets of paper: the height on the screen, for the part that is not shown too, at the
 *  paper's width. forms: the students who each get their own copy. */
const PAPER_W = 760;
function printPages(forms) {
  const v = $('text-viewer'), daf = v.querySelectorAll('.vilna-daf').length, pane = $('pane-R');
  if (daf || !pane) return daf * (forms ? forms.length : 1);
  const own = .9 * v.clientWidth / PAPER_W * pane.scrollHeight / _shownPart / PDF_PAGE_H;   // .9: as measured on real prints
  // Letter spacing makes each letter (about 0.73 × the size in px) and each gap (one for about 5 letters) wider
  const wide = p => 1 + (p.ls + p.ws / 5) / (0.73 * p.fs) + (p.wa ? 0.2 * p.ls : 0);
  const size = (p, two) => p.fs * p.fs * (1 + p.lh / 100) * wide(p) * (two ? 2 : 1);
  return forms ? forms.reduce((n, f) => n + Math.max(1, own * size(f.R, f.tikkun) / size(profiles.R, tikkun)), 0) : own;
}
/** Asks first when the print would be very long (the Print buttons; nothing can ask before Ctrl+P). */
function printBigOk(forms) {
  if (sheetSet.words && wordList().some(x => x.on) && wordsOnly) return true;   // only the word list: a page each
  const n = Math.round(printPages(forms)); if (n <= 20) return true;
  const some = forms ? 'fewer students, or less text' : corpus === 'tanach' ? 'a parsha, an aliyah or one perek' : corpus === 'siddur' ? 'fewer pieces' : 'a smaller part';
  return confirm(`This is long: about ${n > 60 ? Math.round(n / 10) * 10 : n} pages.${n > 60 ? ' It can take a minute to get ready.' : ''}\n\nOK prints it all.\nCancel lets you pick ${some} first.`);
}
const printPage = async () => { await wordsReady(); if (printBigOk()) window.print(); };

/** "Genesis · Chapter 1–3", "Berakhot 2b" … for the print title and the PDF file name. */
function printLabel() {
  const titleSel = $('select-title');
  const item = (library[corpus] || [])[titleSel && titleSel.value !== '' ? +titleSel.value : -1];
  if (!item) return '';
  const book = cleanTitle(item.title, corpus);
  if (corpus === 'siddur') {
    // "Siddur Ashkenaz · Ashrei"; several pieces of one tefillah: "… · Shabbos Mincha"
    const chosen = siddurChosen(), at = [...siddurSel].map(i => chapters[i]).filter(Boolean), one = f => new Set(at.map(f)).size === 1;
    if (!at.length) return book;
    if (one(c => siddurPlace(c, false))) return book + ' · ' + (chosen.length === 1 && chosen[0].ids.length === 1 ? chosen[0].name : siddurPlace(at[0], one(c => c.part)));
    return book;
  }
  const v = $('text-viewer');
  if (v && v.classList.contains('vilna-mode')) {
    const refs = [...v.querySelectorAll('.vilna-daf-ref')].map(e => e.textContent.trim()).filter(Boolean);
    return refs.length ? book + ' ' + (refs.length > 1 ? refs[0] + '–' + refs[refs.length - 1] : refs[0]) : book;
  }
  const word = CH_WORD[corpus] || '';
  if (haftNow) return haftTitle(haftNow.h);
  if (parNow) return `${parName(parNow)} (${book} ${parRange(parNow.n, parNow.a).join('–')})`;
  const from = $('range-from') ? $('range-from').value.trim() : '', to = $('range-to') ? $('range-to').value.trim() : '';
  if (pasukRange && from) return book + ' · ' + (to && to !== from ? from + '–' + to : from);
  const vis = getVisibleChapters();
  const sel = $('select-chapter') ? $('select-chapter').value : 'all';
  if (sel !== 'all' && vis[+sel]) return book + ' · ' + word + vis[+sel].label;
  if (vis.length > 1) return book + ' · ' + word + vis[0].label + '–' + vis[vis.length - 1].label;
  return book;
}

/** Insert approximate PDF page-end markers into the preview pane.
 *  Measure first, mutate second — avoids layout thrashing on large texts.
 *  Briefly forces real layout so content-visibility:auto doesn't give
 *  tiny/wrong heights (which previously made only the page-1→2 mark appear). */
function markPdfPageBreaks() {
  document.querySelectorAll('.pdf-page-end').forEach(e => e.remove());
  if (!showPdfBreaks) return;
  const viewer = $('text-viewer');
  const panes = document.querySelectorAll('.pane');
  if (!viewer || !panes.length) return;

  viewer.classList.add('measuring-pages');
  void viewer.offsetHeight; // flush real layout

  panes.forEach(pane => {
    const kids = [...pane.children].filter(
      el => !el.classList.contains('pdf-page-end') && !el.classList.contains('range-banner') && !el.classList.contains('side-tag')
    );
    if (!kids.length) return;

    // Phase 1: measure all positions (no DOM writes → no reflow thrashing)
    const tops = kids.map(el => el.offsetTop);
    const bottoms = kids.map((el, i) => tops[i] + el.offsetHeight);

    // Phase 2: decide insert points
    const inserts = []; // { beforeIndex, page }
    let page = 1;
    let nextBreak = PDF_PAGE_H;
    for (let i = 0; i < kids.length; i++) {
      const top = tops[i];
      const bottom = bottoms[i];
      while (top >= nextBreak - 4) {
        inserts.push({ beforeIndex: i, page });
        page++;
        nextBreak += PDF_PAGE_H;
      }
      while (bottom > nextBreak + 20) {
        page++;
        nextBreak += PDF_PAGE_H;
      }
    }

    // Phase 3: insert from the end so earlier indices stay valid
    for (let j = inserts.length - 1; j >= 0; j--) {
      const { beforeIndex, page: p } = inserts[j];
      const marker = document.createElement('div');
      marker.className = 'pdf-page-end';
      marker.setAttribute('aria-hidden', 'true');
      marker.innerHTML = `<span>PDF page ${p} ends</span>`;
      pane.insertBefore(marker, kids[beforeIndex]);
    }
  });

  viewer.classList.remove('measuring-pages');
}


function makeNikudRow(n, p) {
  // Ensure key exists (older profiles / first run)
  if (!p.nk.keys[n.k]) p.nk.keys[n.k] = { on: true, color: n.c };
  const k = p.nk.keys[n.k];
  const row = document.createElement('div');
  row.className = 'nk-row';
  row.innerHTML = `<button class="swatch" style="background:${k.color}" aria-label="${n.n} colour"></button><span class="nk-char">ב${n.m}</span><span class="nk-label">${n.n}</span>` +
    `<label class="switch sm"><input type="checkbox" aria-label="${n.n}" ${k.on ? 'checked' : ''}><span class="track"></span></label>`;
  const col = row.children[0], sw = row.querySelector('input');
  col.onclick = () => openPicker({ title: n.n + ' colour', preview: 'ב' + n.m, color: k.color, def: n.c, all: true,
    onApply: c => { k.color = c; col.style.background = c; applyStyles(); } });
  sw.onchange = () => { k.on = sw.checked; applyStyles(); };
  row._sw = sw;
  return row;
}
function buildNikud() {
  const p = P();
  // Dots only for the base set (keeps the strip compact)
  $('nk-dots').innerHTML = NIKUD_BASE.map(() => '<div class="dot"></div>').join('');
  const baseBox = $('nk-rows');
  const advBox = $('nk-adv-rows');
  if (baseBox) {
    baseBox.innerHTML = '';
    NIKUD_BASE.forEach(n => baseBox.appendChild(makeNikudRow(n, p)));
  }
  if (advBox) {
    advBox.innerHTML = '';
    NIKUD_ADV.forEach(n => advBox.appendChild(makeNikudRow(n, p)));
  }
}
function buildTropes() {
  const p = P();
  const dots = $('tp-dots');
  if (dots) dots.innerHTML = TROPES.map(() => '<div class="dot"></div>').join('');
  const rows = $('tp-rows');
  if (!rows) return;
  rows.innerHTML = '';
  TROPES.forEach(t => {
    const k = p.tp.keys[t.k], row = document.createElement('div');
    row.className = 'nk-row';
    row.innerHTML = `<button class="swatch" style="background:${k.color}" aria-label="${t.n} colour"></button><span class="nk-char">ב${t.m}</span><span class="nk-label">${t.n}</span>` +
      `<label class="switch sm"><input type="checkbox" aria-label="${t.n}" ${k.on ? 'checked' : ''}><span class="track"></span></label>`;
    const col = row.children[0], sw = row.querySelector('input');
    col.onclick = () => openPicker({ title: t.n + ' colour', preview: 'ב' + t.m, color: k.color, def: t.c, all: false,
      onApply: c => { k.color = c; col.style.background = c; applyStyles(); } });
    sw.onchange = () => { k.on = sw.checked; applyStyles(); };
    row._sw = sw;
    rows.appendChild(row);
  });
}
function loadControls() {
  const p = P();
  $('nk-on').checked = p.nk.on; setSeg('nk-mode', p.nk.mode);
  { const op = nkOp(p); $('nk-op').value = op; $('nk-op-val').textContent = op + '%'; }
  if ($('nk-advanced')) {
    $('nk-advanced').checked = !!p.nk.advanced;
    const rows = $('nk-adv-rows');
    const foot = rows && rows.closest('.nk-adv-footer');
    if (rows) rows.hidden = !p.nk.advanced;
    if (foot) foot.classList.toggle('is-on', !!p.nk.advanced);
  }
  buildNikud();
  $('sh-on').checked = p.sh.on; $('sh-root').value = p.sh.root; setSeg('sh-mode', p.sh.mode); setSwatch('sh-color', p.sh.color);
  { const op = shOp(p); $('sh-op').value = op; $('sh-op-val').textContent = op + '%'; }
  $('tp-on').checked = p.tp.on; setSeg('tp-mode', p.tp.mode);
  { const op = tpOp(p); $('tp-op').value = op; $('tp-op-val').textContent = op + '%'; }
  buildTropes();
  profiles[side].ls = Math.round(+profiles[side].ls) || 0;   // the shown side only, also under "Both"
  $('font-picker').value = p.font; $('ls').value = p.ls; $('fs').value = p.fs;
  $('wa').checked = p.wa; $('ws').value = p.ws; $('lh').value = p.lh; syncSpacing();
  setSeg('side-seg', bothSides ? '' : side); $('side-both').checked = bothSides; setSeg('content-seg', p.content);
  syncNkFontUI();
  applyStyles(); updateCount();
}
/** The numbers beside the spacing sliders, and what Advanced holds while it is closed. */
function syncSpacing() {
  const p = P();
  $('ls-val').textContent = p.ls + 'px'; $('ws-val').textContent = p.ws + 'px'; $('lh-val').textContent = '+' + p.lh + '%';
  $('sp-now').textContent = [p.ws && `Words +${p.ws}px`, p.lh && `Lines +${p.lh}%`].filter(Boolean).join(' · ');
}
/** The Niqqud font list (the Hebrew Font list, plus "Same as letters") for the active column;
 *  greyed out where it can't apply: Letters only, and the Vilna daf. */
function syncNkFontUI() {
  const sel = $('nk-font'), src = $('font-picker');
  if (!sel || !src) return;
  const p = P(), want = p.nk.font || '';
  const list = [['', 'Same as letters'], ...[...src.options].filter(o => !o.dataset.mixed).map(o => [o.value, o.textContent.replace(/\s*\(Default\)$/, '')])];
  const key = JSON.stringify(list);
  if (sel._opts !== key) { sel.replaceChildren(...list.map(([v, t]) => new Option(t, v))); sel._opts = key; }
  sel.value = want;
  if (sel.value !== want) sel.value = '';
  const why = corpus === 'gemara' && showVilna ? 'The Vilna daf keeps one font'
    : p.content === 'stam' ? 'Letters only has no niqqud' : '';
  sel.disabled = !!why;
  sel.title = why || 'Draw the vowels from a second font; the letters keep the Hebrew Font';
}
const HL = ['nk', 'sh', 'tp'], HL_SW = { nk: 'nk-on', sh: 'sh-on', tp: 'tp-on' };
function setHighlight(key, on) {
  const p = P(); p[key].on = on;
  if (on) HL.forEach(k => { if (k !== key) { p[k].on = false; $(HL_SW[k]).checked = false; } });
  $(HL_SW[key]).checked = on;
  applyRoots(); applyStyles(); updateCount();
}
function setAll(on) {
  NIKUD.forEach(n => { if (P().nk.keys[n.k]) P().nk.keys[n.k].on = on; });
  const boxes = [$('nk-rows'), $('nk-adv-rows')];
  boxes.forEach(box => {
    if (box) [...box.children].forEach(r => { if (r._sw) r._sw.checked = on; });
  });
  applyStyles();
}
function setAllTropes(on) {
  TROPES.forEach(t => { if (P().tp.keys[t.k]) P().tp.keys[t.k].on = on; });
  const rows = $('tp-rows');
  if (rows) [...rows.children].forEach(r => { if (r._sw) r._sw.checked = on; });
  applyStyles();
}

/* Colour picker modal (same look as the popup's) */
const PALETTE = ['#cc0000', '#e5484d', '#ff88aa', '#ff00ff', '#9900ff', '#6f42c1', '#0000ff', '#29abe2', '#6fa8dc', '#00bcd4', '#00cc00', '#6aa84f',
  '#a3d977', '#cccc00', '#e8b840', '#ff9900', '#ff6d00', '#8d5524', '#000000', '#555555', '#999999', '#cccccc', '#ffffff', '#0d2340'];
let cp = null;
function cpSet(c) {
  cp.cur = c; $('cp-hex').value = c.slice(1).toUpperCase(); $('cp-hex').classList.remove('invalid');
  $('cp-preview').style.background = c;
  [...$('cp-grid').children].forEach(x => x.classList.toggle('selected', x.dataset.c === c));
}
function openPicker(o) {
  cp = o; $('cp-title').textContent = o.title; $('cp-preview').textContent = o.preview || 'א';
  $('cp-grid').innerHTML = PALETTE.map(c => `<button class="cp-chip" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('');
  $('cp-resetall').style.display = o.all ? 'block' : 'none';
  cpSet(o.color); $('cp-overlay').classList.add('open');
  cpOpener = document.activeElement;   // the keyboard goes into the picker, and back when it closes
  ($('cp-grid').querySelector('.selected') || $('cp-hex')).focus();
}
let cpOpener = null;
const closePicker = () => {
  $('cp-overlay').classList.remove('open'); cp = null;
  if (cpOpener && document.contains(cpOpener)) cpOpener.focus();
};
function initPicker() {
  $('cp-grid').onclick = e => { const b = e.target.closest('.cp-chip'); if (b) cpSet(b.dataset.c); };
  $('cp-hex').oninput = e => {
    let v = e.target.value.replace('#', '').trim();
    if (/^[0-9a-f]{3}$/i.test(v)) v = [...v].map(x => x + x).join('');
    const ok = /^[0-9a-f]{6}$/i.test(v);
    e.target.classList.toggle('invalid', !ok && v.length > 0);
    if (ok) { cp.cur = '#' + v.toLowerCase(); $('cp-preview').style.background = cp.cur; [...$('cp-grid').children].forEach(x => x.classList.toggle('selected', x.dataset.c === cp.cur)); }
  };
  $('cp-reset').onclick = () => cpSet(cp.def);
  $('cp-apply').onclick = () => { cp.onApply(cp.cur); closePicker(); };
  $('cp-cancel').onclick = $('cp-close').onclick = closePicker;
  $('cp-overlay').onclick = e => { if (e.target.id === 'cp-overlay') closePicker(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cp) closePicker(); });
  $('cp-resetall').onclick = () => { NIKUD.forEach(n => P().nk.keys[n.k].color = n.c); buildNikud(); applyStyles(); closePicker(); };
  const bind = (id, grp, title, preview, def) => { $(id).onclick = () => openPicker({ title, preview, color: P()[grp].color, def,
    onApply: c => { P()[grp].color = c; setSwatch(id, c); applyStyles(); } }); };
  bind('sh-color', 'sh', 'Shoresh colour', 'שׁ', '#e8b840');
}

/* ───────── Library: Sefaria_Library_Reorganized folder ───────── */
// Canonical order, so books list in a logical order instead of alphabetically.
const TANAKH = { 'Torah': 'genesis exodus leviticus numbers deuteronomy',
  "Nevi'im": 'joshua judges isamuel iisamuel ikings iikings isaiah jeremiah ezekiel hosea joel amos obadiah jonah micah nahum habakkuk zephaniah haggai zechariah malachi',
  'Ketuvim': 'psalms proverbs job songofsongs ruth lamentations ecclesiastes esther daniel ezra nehemiah ichronicles iichronicles' };
const SEDARIM = { 'Zeraim': 'berakhot peah demai kilayim sheviit terumot maasrot maasersheni challah orlah bikkurim',
  'Moed': 'shabbat eruvin pesachim shekalim yoma sukkah beitzah roshhashanah taanit megillah moedkatan chagigah',
  'Nashim': 'yevamot ketubot nedarim nazir sotah gittin kiddushin',
  'Nezikin': 'bavakamma bavametzia bavabatra sanhedrin makkot shevuot eduyot avodahzarah avot pirkeiavot horayot',
  'Kodashim': 'zevachim menachot chullin bekhorot arakhin temurah keritot meilah tamid middot kinnim',
  'Tahorot': 'kelim oholot negaim parah tahorot mikvaot niddah makhshirin zavim tevulyom yadayim oktzin' };
const SECMAP = { tanach: TANAKH, mishna: SEDARIM, gemara: SEDARIM };
const FOLDER_CORPUS = { tanakh: 'tanach', tanach: 'tanach', mishnah: 'mishna', mishna: 'mishna', gemara: 'gemara', talmud: 'gemara', siddur: 'siddur' };
const SUFFIX = { tanach: / Hebrew$/, mishna: / Mishnah Hebrew$/, gemara: / Gemara Hebrew$/, siddur: / Hebrew$/ };
const keyOf = t => t.toLowerCase()
  .replace(/^i\s+/, 'i ').replace(/^ii\s+/, 'ii ')
  .replace(/^1\s+/, 'i ').replace(/^2\s+/, 'ii ')
  .replace(/[''`]/g, '')
  .replace(/[^a-z]/g, '');

function place(c, title) {
  const map = SECMAP[c];
  if (!map) return { section: c === 'siddur' ? 'Siddur' : 'All', ord: 0, si: 0 };
  const k = keyOf(title);
  let si = 0;
  for (const [sec, list] of Object.entries(map)) {
    const o = list.split(' ').indexOf(k);
    if (o >= 0) return { section: sec, ord: o, si };
    si++;
  }
  return { section: 'Other', ord: 999, si: 99 };
}

const LIB_FOLDERS = {
  tanach: '01_Tanakh', mishna: '02_Mishnah', gemara: '03_Gemara', siddur: '04_Siddur'
};
const LIB_BASE = './texts';

function cleanTitle(raw, c) {
  let t = (raw || '').replace(/\.json$/i, '');
  // strip language / corpus suffixes in any order
  t = t.replace(/\s+Hebrew$/i, '')
       .replace(/\s+Mishnah$/i, '')
       .replace(/\s+Gemara$/i, '')
       .replace(/\s+English$/i, '')
       .replace(/;/g, '')
       .trim();
  return t;
}

function finishLibraryLoad(label) {
  loadProblem = '';
  const n = c => (library[c] || []).length;
  const total = n('tanach') + n('mishna') + n('gemara') + n('siddur');
  setStatus('status-texts',
    `${label}: ${n('tanach')} Tanakh · ${n('mishna')} Mishnah · ${n('gemara')} Gemara · ${n('siddur')} Siddur`,
    total > 0);
  document.querySelectorAll('.tab').forEach(tab => {
    tab.disabled = !n(tab.dataset.c);
  });
  if (!n(corpus)) {
    const first = ['tanach', 'mishna', 'gemara', 'siddur'].find(c => n(c));
    if (first) {
      corpus = first;
      markTab(first);
    }
  }
  updateTanachToolsVisibility(); updateChapterUI();
  fillSections();
  if (!pageReady) {   // the first time: back to the page that was open last
    const last = tidyPage(stuRead(PAGE_KEY));
    if (last && last.opts.vilna && dafNkNew) last.opts.vilnaNk = true;
    pageReady = true;
    if (last) guard(openPage)(last, true);
  }
}

// Always load the library from the local relative path ./texts
// (same folder layout as the app: OtiyotPress/texts/…).
async function tryAutoLoad() {
  try {
    const catRes = await fetch(`${LIB_BASE}/00_Catalog_Index.json`);
    if (!catRes.ok) {
      showLoadProblem(location.protocol === 'file:'
        ? 'Serve the app (npx serve) so ./texts can load'
        : 'Could not load ./texts/00_Catalog_Index.json');
      return false;
    }
    const catalog = await catRes.json();
    library = { tanach: [], mishna: [], gemara: [], siddur: [] };
    const sectionMap = { Tanakh: 'tanach', Mishnah: 'mishna', Gemara: 'gemara', Siddur: 'siddur' };
    for (const [secName, sec] of Object.entries(catalog.sections || {})) {
      const c = sectionMap[secName];
      if (!c || !Array.isArray(sec.books)) continue;
      for (const b of sec.books) {
        const origTitle = b.title || '';
        const rawTitle = origTitle.replace(/;/g, '');
        if (/Rashi|Tosafot/i.test(rawTitle)) continue;
        const title = cleanTitle(rawTitle, c);
        if (!title) continue;
        const folder = LIB_FOLDERS[c];
        const fileName = encodeURIComponent(origTitle + '.json');
        library[c].push({
          title,
          origTitle: rawTitle, // e.g. "Genesis Hebrew" — used to resolve Rashi filenames
          url: `${LIB_BASE}/${folder}/${fileName}`,
          // Pre-resolved Rashi path (Tanach only) so we don't guess filenames later
          rashiUrl: c === 'tanach'
            ? `${LIB_BASE}/05_Commentaries/${encodeURIComponent(title + ' Rashi Hebrew.json')}`
            : null,
          ...place(c, title)
        });
      }
      library[c].sort((x, y) => x.si - y.si || x.ord - y.ord || x.title.localeCompare(y.title));
    }
    libraryMode = 'fetch';
    finishLibraryLoad('Library (auto)');
    return (library.tanach.length + library.mishna.length + library.gemara.length + library.siddur.length) > 0;
  } catch (e) {
    console.warn('Auto-load failed (open via local server, or pick the texts folder):', e);
    showLoadProblem(location.protocol === 'file:'
      ? 'Serve the app (npx serve) so ./texts can load'
      : ('Could not load ./texts: ' + (e.message || e)));
    return false;
  }
}

async function scanTexts(dir) {
  library = { tanach: [], mishna: [], gemara: [], siddur: [] };
  libraryMode = 'fs';
  rashiHandles.clear();

  // Accept either the "texts" folder (01_Tanakh/…) or its parent (OtiyotPress/ with texts/)
  let root = dir;
  let hasNumbered = false;
  for await (const e of dir.values()) {
    if (e.kind === 'directory' && /^\d+_/.test(e.name)) { hasNumbered = true; break; }
  }
  if (!hasNumbered) {
    // maybe user picked the app root — look for a "texts" child
    for await (const e of dir.values()) {
      if (e.kind === 'directory' && /^(texts|Sefaria_Library_Reorganized)$/i.test(e.name)) {
        root = e;
        break;
      }
    }
  }

  for await (const e of root.values()) {
    if (e.kind !== 'directory') continue;
    const m = e.name.match(/^\d+_(.+)$/);
    const folderKey = m ? m[1].toLowerCase() : '';

    // Special case: Commentaries → index Rashi + Tosafot for offline use
    if (/commentar/.test(folderKey)) {
      for await (const f of e.values()) {
        if (f.kind !== 'file' || !/\.json$/i.test(f.name)) continue;
        const raw = f.name.replace(/\.json$/i, '');
        const rm = raw.match(/^(.+?)\s+(?:Rashi|Mefaresh)\s+(Hebrew|English)$/i);
        if (rm) {
          const book = rm[1].trim();
          const lang = rm[2].toLowerCase();
          if (lang === 'hebrew') {
            rashiHandles.set(book, f);
            rashiHandles.set(book.toLowerCase(), f);
          } else {
            rashiHandles.set(book + '::en', f);
            rashiHandles.set(book.toLowerCase() + '::en', f);
          }
          continue;
        }
        const tm = raw.match(/^(.+?)\s+Tosafot\s+Hebrew$/i);
        if (tm) {
          const book = tm[1].trim();
          rashiHandles.set(book + '::tos', f);
          rashiHandles.set(book.toLowerCase() + '::tos', f);
        }
      }
      continue;
    }

    const c = FOLDER_CORPUS[folderKey];
    if (!c) continue;
    const all = [];
    for await (const f of e.values()) {
      if (f.kind === 'file' && /\.json$/i.test(f.name)) all.push(f);
    }
    const heb = all.filter(f => /Hebrew\.json$/i.test(f.name));
    (heb.length ? heb : all).forEach(f => {
      const raw = f.name.replace(/\.json$/i, '');
      if (/Rashi|Tosafot/i.test(raw)) return;
      const title = cleanTitle(raw, c);
      library[c].push({ title, origTitle: raw, handle: f, ...place(c, title) });
    });
    library[c].sort((x, y) => x.si - y.si || x.ord - y.ord || x.title.localeCompare(y.title));
  }

  // Attach rashiHandle onto each Tanach book when we found a matching file
  (library.tanach || []).forEach(item => {
    const h = rashiHandles.get(item.title) || rashiHandles.get((item.title || '').toLowerCase());
    if (h) item.rashiHandle = h;
  });

  finishLibraryLoad(dir.name);
  if (rashiHandles.size) {
    toast(`Offline library ready · ${rashiHandles.size / 2 | 0} Rashi files`, 'ok');
  }
}

function fillSections() {
  const items = library[corpus] || [];
  const cat = $('select-category');
  const titleSel = $('select-title');
  const chapSel = $('select-chapter');
  if (!cat || !titleSel) return;

  if (!items.length) {
    cat.innerHTML = '<option value="">No books loaded</option>';
    cat.hidden = false;
    titleSel.innerHTML = '<option value="">Book</option>';
    if (chapSel) chapSel.innerHTML = '<option value="">Chapter</option>';
    return;
  }

  // Preserve order of first appearance (canonical via place())
  const secs = [];
  const seen = new Set();
  items.forEach(x => {
    if (!seen.has(x.section)) { seen.add(x.section); secs.push(x.section); }
  });

  cat.innerHTML = secs.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  cat.hidden = secs.length < 2;   // the Siddur has one section: no menu for it
  // Ensure a section is selected
  if (!cat.value && secs.length) cat.value = secs[0];
  fillBooks();
}

function fillBooks() {
  const cat = $('select-category');
  const titleSel = $('select-title');
  if (!cat || !titleSel) return;
  const sec = cat.value;
  const items = library[corpus] || [];
  const opts = ['<option value="">Book</option>'];
  items.forEach((x, i) => {
    if (x.section === sec) opts.push(`<option value="${i}">${esc(x.title)}</option>`);
  });
  titleSel.innerHTML = opts.join('');
  // Clear chapters until a book is chosen
  const chapSel = $('select-chapter');
  if (chapSel) chapSel.innerHTML = '<option value="">Chapter</option>';
  chapters = [];
  siddurSel = new Set();
  buildSiddurPicker(); updateChapterUI();
  render(); // clear stale text from previous book/section
}

const CH_WORD = { tanach: 'Chapter ', mishna: 'Chapter ', gemara: 'Daf ', siddur: '' };

function updateChapterUI() {
  const sid = corpus === 'siddur';
  const hasChapters = chapters.length > 0;
  const cs = $('select-chapter'), pk = $('siddur-picker');
  // Chapter dropdown only for Tanach / Mishnah / Gemara
  if (cs) cs.hidden = sid || !hasChapters;
  // Siddur multi-select picker
  if (pk) pk.hidden = !(sid && hasChapters);
  // Prev/Next: the chapter before or after; on the Siddur the piece (syncSiddur names it)
  [['ch-prev', 'Previous chapter'], ['ch-next', 'Next chapter']].forEach(([id, name]) => {
    const b = $(id); if (!b) return;
    b.hidden = !hasChapters;
    if (!sid) { b.disabled = false; b.title = name; b.setAttribute('aria-label', name); }
  });
}
/* ───────── Siddur: choosing tefillos (day → tefillah → part → piece, or a search) ───────── */
/** What the menu shows. part: the open one ('' is a name too: a tefillah in one part), null when all are closed. */
const sidView = { day: '', svc: '', part: undefined, q: '' };
const sidIds = (day, svc, part) => {
  const ids = [];
  chapters.forEach((c, i) => { if (c.day === day && c.svc === svc && (part === undefined || c.part === part)) ids.push(i); });
  return ids;
};
const sidAttr = s => esc(String(s)).replace(/"/g, '&quot;');
const sidGo = (...place) => `data-go="${sidAttr(place.join('|'))}"`;                                  // a button that goes to a day, a tefillah or a part
const sidAll = ids => `<button type="button" class="sid-all" data-ids="${ids}"></button>`;             // syncSiddur() writes "Add all" / "Remove all"
const sidRow = (i, at = '', he = chapters[i].he) => `<label class="sid-piece"><input type="checkbox" data-i="${i}"><span class="sid-txt"><span class="sid-name">${esc(chapters[i].label)}</span>${at ? `<span class="sid-at">${esc(at)}</span>` : ''}</span><span class="sid-he" lang="he" dir="rtl">${esc(he)}</span></label>`;

/** Draw the menu for sidView. Ticking a box never redraws it (syncSiddur), so the list stays where it is. */
function buildSiddurPicker() {
  const list = $('siddur-list'); if (!list) return;
  const days = $('sid-days'), svcs = $('sid-svcs'), V = sidView;
  if (corpus !== 'siddur' || !chapters.length) {
    list.innerHTML = days.innerHTML = svcs.innerHTML = '';
    syncSiddur();
    return;
  }
  const had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.go : '';
  const dayNames = SIDDUR_DAYS.map(d => d[0]).filter(d => chapters.some(c => c.day === d));
  if (!dayNames.includes(V.day)) V.day = dayNames[0];
  const svcNames = [...new Set(chapters.filter(c => c.day === V.day).map(c => c.svc))];
  if (!svcNames.includes(V.svc)) { V.svc = svcNames[0]; V.part = undefined; }
  const ids = sidIds(V.day, V.svc), parts = [...new Set(ids.map(i => chapters[i].part))];
  if (V.part !== null && !parts.includes(V.part)) V.part = parts[0];
  const searching = V.q.trim().length > 1;
  $('siddur-picker').classList.toggle('searching', searching);
  days.innerHTML = dayNames.map(d => `<button type="button" ${sidGo(d)} aria-pressed="${d === V.day}">${esc(d)}</button>`).join('');
  svcs.innerHTML = svcNames.map(s => `<button type="button" ${sidGo(V.day, s)} aria-pressed="${s === V.svc}"><span>${esc(s)}</span><span class="sid-dot"></span></button>`).join('');
  if (searching) list.innerHTML = sidResultsHTML(V.q);
  else {
    const name = siddurPlace({ day: V.day, svc: V.svc }, false);
    list.innerHTML = `<div class="sid-head"><span>${esc(name)}</span>${ids.length > 1 ? sidAll(ids) : ''}</div>` + parts.map(p => {
      const mine = sidIds(V.day, V.svc, p), rows = () => `<div class="sid-pieces">${mine.map(i => sidRow(i)).join('')}</div>`;
      if (parts.length < 2) return rows();
      const open = p === V.part;
      return `<div class="sid-part${open ? ' open' : ''}"><div class="sid-part-head"><button type="button" class="sid-open" ${sidGo(V.day, V.svc, p)} aria-expanded="${open}"><span>${esc(p)}</span><span class="sid-num" data-ids="${mine}"></span></button>${sidAll(mine)}</div>${open ? rows() : ''}</div>`;
    }).join('');
  }
  syncSiddur();
  if (had) { const b = [...$('siddur-picker').querySelectorAll('[data-go]')].find(x => x.dataset.go === had); if (b) b.focus({ preventScroll: true }); }
}

/** The chosen pieces by name; a whole part is one name. [{ name, ids }] in the siddur's order. */
function siddurChosen() {
  const places = new Map();
  [...siddurSel].sort((a, b) => a - b).forEach(i => {
    const c = chapters[i]; if (!c) return;
    const k = c.day + '|' + c.svc + '|' + c.part;
    if (!places.has(k)) places.set(k, []);
    places.get(k).push(i);
  });
  return [...places.values()].flatMap(ids => {
    const c = chapters[ids[0]];
    return ids.length > 1 && ids.length === sidIds(c.day, c.svc, c.part).length ? [{ name: c.part || c.svc, ids }] : ids.map(i => ({ name: chapters[i].label, ids: [i] }));
  });
}

/** Ticks, counts, the chosen list and ◀ ▶, after any change of what is chosen. */
function syncSiddur() {
  const pk = $('siddur-picker'); if (!pk) return;
  const n = siddurSel.size, chosen = siddurChosen(), idsOf = e => e.dataset.ids.split(',').map(Number);
  $('siddur-count').textContent = !n ? 'Choose a tefillah' : chosen.length === 1 ? chosen[0].name : n + ' pieces';
  pk.querySelectorAll('input[data-i]').forEach(cb => { cb.checked = siddurSel.has(+cb.dataset.i); });
  pk.querySelectorAll('.sid-all').forEach(b => {
    const all = idsOf(b).every(i => siddurSel.has(i));
    b.textContent = all ? 'Remove all' : 'Add all';
    b.classList.toggle('on', all);
  });
  pk.querySelectorAll('.sid-num').forEach(e => {
    const ids = idsOf(e), k = ids.filter(i => siddurSel.has(i)).length;
    e.textContent = k ? `${k} of ${ids.length}` : ids.length;
    e.classList.toggle('on', k > 0);
  });
  const places = new Set([...siddurSel].flatMap(i => chapters[i] ? [chapters[i].day, chapters[i].day + '|' + chapters[i].svc] : []));
  pk.querySelectorAll('#sid-days [data-go], #sid-svcs [data-go]').forEach(b => b.classList.toggle('has', places.has(b.dataset.go)));
  const SHOW = 3;
  $('sid-chosen').innerHTML = !n ? '<span class="sid-none">Nothing chosen yet</span>'
    : chosen.slice(0, SHOW).map(g => `<button type="button" class="sid-chip" data-ids="${g.ids}" title="Take ${sidAttr(g.name)} off the page"><span>${esc(g.name)}</span> ×</button>`).join('') + (chosen.length > SHOW ? `<span class="sid-none">+${chosen.length - SHOW} more</span>` : '');
  $('siddur-none').disabled = !n;
  if (corpus === 'siddur') [['ch-prev', -1, 'Before'], ['ch-next', 1, 'After']].forEach(([id, d, word]) => {
    const b = $(id), c = chapters[siddurStep(d)]; if (!b) return;
    b.disabled = !c;
    b.title = c ? `${word} this: ${c.label}` : '';
    b.setAttribute('aria-label', c ? `${d < 0 ? 'Previous' : 'Next'} piece: ${c.label}` : d < 0 ? 'Previous piece' : 'Next piece');
  });
}

/** The piece ◀ or ▶ goes to: the one before the first chosen, or after the last (nothing chosen: where the menu is). */
function siddurStep(d) {
  if (!siddurSel.size) return d > 0 ? sidIds(sidView.day, sidView.svc, sidView.part === null ? undefined : sidView.part)[0] : -1;
  return d > 0 ? Math.max(...siddurSel) + 1 : Math.min(...siddurSel) - 1;
}
function stepSiddur(d) {
  const i = siddurStep(d), c = chapters[i]; if (!c) return;
  siddurSel = new Set([i]);
  Object.assign(sidView, { day: c.day, svc: c.svc, part: c.part });
  buildSiddurPicker(); render();
  $('text-viewer').scrollTop = 0;
}
function openSiddurPicker() {
  const pk = $('siddur-picker'); if (!pk || pk.hidden) return;
  pk.open = true;
  // Ready to type, but on a touch screen that would bring up the keyboard
  if (window.matchMedia('(pointer: fine)').matches) $('sid-q').focus({ preventScroll: true });
}

/** A typing mistake or two between words (both folded). */
function sidNear(a, b) {
  const max = a.length < 4 ? 0 : a.length < 6 ? 1 : 2;
  if (!max || Math.abs(a.length - b.length) > max) return false;
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] <= max;
}
/** What a search finds: { groups: whole tefillos and parts, others: those that only hold the word in their name, pieces: [number, Hebrew to show], near: only by a close spelling }.
 *  English goes by sound (foldEnglish), Hebrew by letters: a name, then opening words, then any words of the piece. */
function sidSearch(q) {
  const also = s => SIDDUR_ALSO[String(s).split(':')[0]] || '';
  const places = [...new Set(chapters.map(c => c.day + '|' + c.svc))].flatMap(k => {
    const [day, svc] = k.split('|'), parts = [...new Set(sidIds(day, svc).map(i => chapters[i].part))];
    return [{ day, svc, ids: sidIds(day, svc) }].concat(parts.length > 1 ? parts.map(part => ({ day, svc, part, ids: sidIds(day, svc, part) })) : []);
  }).filter(g => g.ids.length > 1);
  const best = list => list.filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (/[א-ת]/.test(q)) {
    const want = ' ' + siddurBare(q), has = s => (' ' + siddurBare(also(s))).includes(want);
    const pieces = chapters.map((c, i) => {
      if (c.bare === undefined) c.bare = ' ' + siddurBare(c.verses.map(v => runsText(siddurRuns(v, c.plain), 't')).join(' '));
      if (has(c.label)) return [0, i, c.he];
      const at = c.bare.indexOf(want);
      if (at === 0 || (' ' + siddurBare(c.he)).startsWith(want)) return [1, i, c.he];
      return at < 0 ? [-1] : [2, i, '… ' + c.bare.slice(at + 1).split(' ', 5).join(' ')];
    });
    return { groups: places.filter(g => has(g.part || g.svc)), others: [], pieces: best(pieces).map(x => x.slice(1)) };
  }
  const words = q.trim().split(/\s+/).map(w => [foldEnglish(w), foldEnglish(w, false)]).filter(w => w[0] && w[1]);
  if (!words.length) return { groups: [], others: [], pieces: [] };
  const fold = (...s) => foldEnglish(s.join(' ')).split(' ').filter(Boolean);
  const joined = words.map(w => w[1]).join('');
  const starts = (x, w) => x.startsWith(w[0]) || x.startsWith(w[1]), near = (x, w) => starts(x, w) || sidNear(w[0], x);
  const spelled = t => ' ' + t.toLowerCase().replace(/[^a-z ]/g, '').replace(/([a-z])\1+/g, '$1'), typed = spelled(q.trim());
  // 0 the name starts so, 1 all the words are in the name, 2 some are in its place ("ashrei mincha"), -1 no;
  // 3 and 4: like 0 and 1, but only the sound is alike (kaddish, Chodesh)
  const rank = (name, place, same) => {
    const its = fold(name, also(name)), where = fold(...place), hit = list => words.map(w => list.some(x => same(x, w))), inName = hit(its), inPlace = hit(where);
    const far = spelled(name + ' ' + also(name)).includes(typed) ? 0 : 3;
    if (joined.length > 3 && its.join('').startsWith(joined)) return far;
    if (!inName.some(Boolean)) return -1;
    const missing = words.filter((w, k) => !inName[k] && !inPlace[k]).length;
    if (missing) return same === near && words.some((w, k) => inName[k] && w[0].length > 2) ? 5 + missing + (same(its[0], words[0]) ? 0 : .5) : -1;   // the closest names may lack a word (alenu leshabeach)
    return !inName.every(Boolean) ? 2 : same(its[0], words[0]) ? far : far + 1;
  };
  const find = same => {
    const gs = best(places.map((g, k) => [rank(g.part || g.svc, [g.day, g.svc, also(g.svc)], same), k, g]));
    const ps = best(chapters.map((c, k) => [rank(c.label, [c.day, c.svc, c.part, also(c.svc), also(c.part)], same), k]));
    const exact = [...gs, ...ps].some(x => x[0] < 2);
    // A part comes before the pieces when it goes by that name, not when the word is only somewhere in it (Korbanos & Ashrei)
    const named = ([r, , g]) => r < 5 && (r < 2 || !exact) && (r % 3 === 0 || (r % 3 === 1 && !!also(g.part || g.svc)));
    return { groups: gs.filter(named).map(x => x[2]), others: gs.filter(x => !named(x)).map(x => x[2]), pieces: ps.map(([, k]) => [k, chapters[k].he]) };
  };
  const found = find(starts);
  return found.groups.length || found.others.length || found.pieces.length ? found : { ...find(near), near: true };
}
function sidResultsHTML(q) {
  const { groups, others, pieces, near } = sidSearch(q), MAX = 40;
  const whole = list => !list.length ? '' : '<div class="sid-group">A whole part</div>' + list.slice(0, 12).map(g => {
    const name = siddurPlace(g, false);
    return `<div class="sid-part"><div class="sid-part-head"><button type="button" class="sid-open" ${g.part === undefined ? sidGo(g.day, g.svc) : sidGo(g.day, g.svc, g.part)}><span>${esc(g.part || name)}</span>${g.part ? `<span class="sid-at">${esc(name)}</span>` : ''}<span class="sid-num" data-ids="${g.ids}"></span></button>${sidAll(g.ids)}</div></div>`;
  }).join('');
  if (!groups.length && !others.length && !pieces.length) return '<div class="sid-nothing">Nothing found. Try the first words of the tefillah, in English or Hebrew letters.</div>';
  return (near ? '<div class="sid-group">Closest names</div>' : '')
    + whole(groups)
    + (pieces.length ? '<div class="sid-group">One piece</div><div class="sid-pieces">' + pieces.slice(0, MAX).map(([i, he]) => sidRow(i, siddurPlace(chapters[i]), he)).join('') + '</div>' : '')
    + (pieces.length > MAX ? `<div class="sid-nothing">${pieces.length - MAX} more. Type another word to narrow it down.</div>` : '')
    + whole(others);
}

/** Wire the menu once (init). */
function initSiddurPicker() {
  const pk = $('siddur-picker'), q = $('sid-q'); if (!pk || !q) return;
  const changed = () => { syncSiddur(); render(); };
  pk.addEventListener('change', e => {
    const cb = e.target.closest('input[data-i]'); if (!cb) return;
    cb.checked ? siddurSel.add(+cb.dataset.i) : siddurSel.delete(+cb.dataset.i);
    changed();
  });
  pk.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'siddur-none') { siddurSel.clear(); changed(); return; }
    if (b.id === 'sid-done') { pk.open = false; $('siddur-count').focus(); return; }
    if (b.dataset.ids) {   // Add all / Remove all, or a chosen name's ×
      const ids = b.dataset.ids.split(',').map(Number), off = b.classList.contains('sid-chip') || ids.every(i => siddurSel.has(i));
      ids.forEach(i => off ? siddurSel.delete(i) : siddurSel.add(i));
      changed();
      return;
    }
    if (b.dataset.go === undefined) return;
    const [day, svc, part] = b.dataset.go.split('|'), searching = pk.classList.contains('searching');
    if (svc === undefined) Object.assign(sidView, { day, svc: '', part: undefined });
    else if (part === undefined) Object.assign(sidView, { day, svc, part: undefined });
    else Object.assign(sidView, { day, svc, part: !searching && sidView.part === part ? null : part });
    if (searching) q.value = sidView.q = '';
    buildSiddurPicker();
    const open = $('siddur-list').querySelector('.sid-part.open');
    if (part === undefined) $('siddur-list').scrollTop = 0;
    else if (open) open.scrollIntoView({ block: 'nearest' });
  });
  q.oninput = debounce(() => { sidView.q = q.value; buildSiddurPicker(); $('siddur-list').scrollTop = 0; }, 120);
  pk.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !pk.open) return;
    e.preventDefault();
    if (q.value) { q.value = sidView.q = ''; buildSiddurPicker(); q.focus(); }
    else { pk.open = false; $('siddur-count').focus(); }
  });
  if ($('opt-sid-notes')) $('opt-sid-notes').onchange = e => { sidNotes = e.target.checked; render(); };
}

/** One paragraph of a siddur piece (siddurBlocks) as page HTML; instructions are left out while their switch is off. */
function siddurBlockHTML(b, c, stam, last = false) {
  if (b.h) return `<div class="sid-h">${esc(cleanVerse(b.h))}</div>`;
  const lines = lineBreakPostPasuk || /^Ashrei/.test(c.label), keep = sidNotes || !c.he;   // a piece that is only an instruction (c.he is empty) always shows
  let out = '', said = false, run = null, brk = false;
  const flush = () => {
    if (!run) return;
    const text = cleanVerse(run.s), pad = x => x ? ' ' : '';
    const html = run.k === 'n' ? `<span class="sid-note${run.n < 7 && /[:–-]\s*$/.test(run.s) ? ' sid-lab' : ''}">${esc(text)}</span>` : textHTML(stam ? text.replace(STAM_RE, '') : text);
    out += pad(/^\s/.test(run.s)) + (run.css ? `<span class="${run.css}">${html}</span>` : html) + pad(/\s$/.test(run.s));
    run = null;
  };
  for (const w of b.words) {
    if (w.k === 'n' && !keep) continue;
    if (w.k === 'br' || w.line || brk) { flush(); if (!/<br>\s*$/.test(out)) out += '<br>'; brk = false; if (w.k === 'br') continue; }
    if (run && (run.k !== w.k || run.css !== (w.css || '').trim())) flush();
    run = run || { k: w.k, css: (w.css || '').trim(), s: '', n: 0 };
    run.s += w.s; run.n++;
    if (w.k === 't') { said = said || w.he; brk = lines && /[:׃]\s*$/.test(w.s); }
  }
  flush();
  out = out.replace(/^(?:\s|<br>)+|(?:\s|<br>)+$/g, '');
  return out ? `<p class="pasuk-unit sid-line${said ? b.cls && ' ' + b.cls : ' sid-only-note'}${b.gap || last ? ' sid-gap' : ''}">${out}</p>` : '';
}

function fillChapterSelect() {
  const chapSel = $('select-chapter');
  const visible = getVisibleChapters();
  if (chapSel) {
    const prev = chapSel.value;
    chapSel.innerHTML =
      visible.map((c, i) => `<option value="${i}">${CH_WORD[corpus] || ''}${esc(c.label)}</option>`).join('') +
      (visible.length > 1 ? '<option value="all">Whole selection</option>' : '');
    // A range of pesukim shows whole, so the menu says "Whole selection" while it is on
    const was = chapSel._range; chapSel._range = (corpus === 'tanach' || corpus === 'mishna') && !!pasukRange && visible.length > 1;
    if (visible.length) {
      if (chapSel._range || (prev === 'all' && !was)) chapSel.value = 'all';
      else {
        const keep = parseInt(prev, 10);
        chapSel.value = (Number.isFinite(keep) && keep >= 0 && keep < visible.length) ? String(keep) : '0';
      }
      const at = pageWant ? visible.findIndex(c => c.label === pageWant.ch) : -1;   // a sheet being opened names its chapter
      if (at >= 0) chapSel.value = String(at); else if (pageWant && pageWant.ch === 'all' && visible.length > 1) chapSel.value = 'all';
    }
  }
  siddurSel = new Set(pageWant ? sidFind(pageWant.sid) : []);
  const first = chapters[Math.min(...siddurSel)];
  if (first) Object.assign(sidView, { day: first.day, svc: first.svc, part: first.part });
  buildSiddurPicker(); updateChapterUI();
}

/* ───────── Parsha and aliyah (Chumash): a quick way to a range ───────── */
let parNow = null;   // { n: parsha, a: aliyah, or -1 for all of it } while the range on the page is exactly that
const parRange = (n, a) => { const al = PARSHA_LIST[n].al; return a < 0 ? [al[0][0], al[6][1]] : al[a]; };
const parName = at => PARSHA_LIST[at.n].name + (at.a < 0 ? '' : ' · ' + ALIYAH_NAMES[at.a]);
function parFind() {
  const it = curItem();
  if (corpus !== 'tanach' || !it || !pasukRange) return null;
  const ref = r => r.ch + ':' + r.v, from = ref(pasukRange.from), to = ref(pasukRange.to);
  for (let n = 0; n < PARSHA_LIST.length; n++) if (PARSHA_LIST[n].book === it.title)
    for (let a = -1; a < 7; a++) { const r = parRange(n, a); if (r[0] === from && r[1] === to) return { n, a }; }
  return null;
}
/** The two menus and ◀ ▶ follow the page (every render): a typed range that is a whole parsha shows as that parsha. */
function syncParsha() {
  const sel = $('select-parsha'), al = $('select-aliyah'); if (!sel || !al) return;
  parNow = parFind();
  sel.hidden = corpus !== 'tanach' || $('select-category').value !== 'Torah';
  sel.value = parNow ? String(parNow.n) : '';
  // The aliyah menu always stands beside the parsha menu, so it is easy to find; it wakes up when a parsha is picked
  al.hidden = sel.hidden; al.disabled = !parNow; al.title = parNow ? `The aliyos of ${PARSHA_LIST[parNow.n].name}` : 'Pick a parsha first';
  al.value = parNow ? String(parNow.a) : '';
  if (parNow) [['ch-prev', 'Previous '], ['ch-next', 'Next ']].forEach(([id, word]) => {
    const b = $(id); b.title = word + (parNow.a < 0 ? 'parsha' : 'aliyah'); b.setAttribute('aria-label', b.title);
  });
}
/** Show a parsha (a = -1) or one of its aliyos, opening its Chumash first if another book is open. */
const pickParsha = guard(async (n, a) => {
  haftNow = null;
  const i = library.tanach.findIndex(x => x.title === PARSHA_LIST[n].book);
  if (i < 0) { toast(PARSHA_LIST[n].book + ' is not in the library', 'warn'); return; }
  [$('range-from').value, $('range-to').value] = parRange(n, a);
  if ($('select-title').value !== String(i)) { $('select-title').value = String(i); await openBook(); }
  else await applyTanachOptions();
  $('text-viewer').scrollTop = 0;
});
/** ◀ ▶ while a parsha is on the page: the next parsha, or the next aliyah (on into the next parsha). */
function stepParsha(d) {
  let { n, a } = parNow;
  if (a < 0) n += d;
  else { a += d; if (a > 6) { n++; a = 0; } else if (a < 0) { n--; a = 6; } }
  if (PARSHA_LIST[n]) pickParsha(n, a);
}
/** Another book was picked: the parsha's range belongs to the last one. */
function dropParsha() {
  if (!parNow) return;
  $('range-from').value = $('range-to').value = ''; pasukRange = null;
}
function initParsha() {
  const sel = $('select-parsha'); if (!sel) return;
  const books = [...new Set(PARSHA_LIST.map(p => p.book))];
  sel.innerHTML = '<option value="">Parsha</option>' + books.map(b => `<optgroup label="${b}">` +
    PARSHA_LIST.map((p, i) => p.book === b ? `<option value="${i}">${esc(p.name)}</option>` : '').join('') + '</optgroup>').join('');
  $('select-aliyah').innerHTML = '<option value="" hidden>Aliyah</option><option value="-1">All 7 aliyos</option>' + ALIYAH_NAMES.map((a, i) => `<option value="${i}">${esc(a)}</option>`).join('');
  sel.onchange = () => {
    if (sel.value !== '') { pickParsha(+sel.value, -1); return; }
    $('select-chapter').value = '0'; onChapterChange();   // "Parsha": back to choosing by chapter
  };
  $('select-aliyah').onchange = e => { if (parNow) pickParsha(parNow.n, +e.target.value); };
}

/* ───────── Haftorahs: one menu; the Navi opens on just those pesukim ───────── */
let haftNow = null;          // { h: a HAFT_LIST entry, src: its pieces as getVisibleChapters gives them } while a haftorah is on the page
let haftCust = 'Ashkenaz';   // the custom picked last: ◀ ▶ keep to it
const haftTitle = h => `Haftorah ${h.name}${h.cust ? ', ' + h.cust : ''} (${h.refs.replace(/-/g, '–')})`;
/** Open a haftorah: its first book in the book menu, its pieces (a part from another book too) on the page. */
const pickHaft = guard(async id => {
  const h = HAFT_LIST.find(x => x.id === id), lib = library.tanach || [];
  if (!h || !h.parts) return;
  const at = b => lib.findIndex(x => x.title === b), miss = h.parts.find(p => at(p.book) < 0);
  if (miss) { toast(miss.book + ' is not in the library', 'warn'); return; }
  const books = new Map();
  for (const b of new Set(h.parts.map(p => p.book))) books.set(b, toChapters(await bookRoot(lib[at(b)])).filter(c => c.verses && c.verses.length));
  const main = h.parts[0].book, many = books.size > 1;
  const src = h.parts.flatMap(p => filterChaptersByRange(books.get(p.book), { from: { ch: p.from[0], v: p.from[1] }, to: { ch: p.to[0], v: p.to[1] } })
    .map(c => ({ ...c, head: many ? p.book + ' ' + c.label : '', other: p.book === main ? '' : p.book })));
  if (h.cust) haftCust = h.cust;
  const i = at(main);
  pasukRange = null; $('range-from').value = $('range-to').value = '';
  if ($('select-category').value !== lib[i].section) { $('select-category').value = lib[i].section; fillBooks(); }
  haftNow = { h, src };
  if ($('select-title').value !== String(i) || !chapters.length) { $('select-title').value = String(i); await openBook(); }
  else await applyTanachOptions();
  $('text-viewer').scrollTop = 0;
});
/** ◀ ▶ while a haftorah is on the page: the one before or after, in the custom picked last. */
function stepHaft(d) {
  const L = HAFT_LIST;
  for (let j = L.indexOf(haftNow.h) + d; j >= 0 && j < L.length; j += d) if (!L[j].cust || L[j].cust === haftCust) { pickHaft(L[j].id); return; }
}
/** The menu follows the page (every render). It is there on Torah and Nevi'im, and while a haftorah is shown. */
function syncHaft() {
  const sel = $('select-haft'); if (!sel) return;
  if (corpus !== 'tanach') haftNow = null;
  sel.hidden = corpus !== 'tanach' || (!haftNow && $('select-category').value === 'Ketuvim');
  sel.value = haftNow ? haftNow.h.id : '';
  if (!haftNow) return;
  $('select-chapter').hidden = true;   // the haftorah is its own list of pesukim
  [['ch-prev', 'Previous haftorah'], ['ch-next', 'Next haftorah']].forEach(([id, t]) => { const b = $(id); b.title = t; b.setAttribute('aria-label', t); });
}
function initHaft() {
  const sel = $('select-haft'); if (!sel) return;
  const groups = [...new Set(HAFT_LIST.map(h => h.group))];
  sel.innerHTML = '<option value="">Haftorah</option>' + groups.map(g => `<optgroup label="${esc(g)}">` + HAFT_LIST.filter(h => h.group === g && h.parts)
    .map(h => `<option value="${h.id}">${esc(h.name + (h.cust ? ' (' + h.cust + ')' : ''))}</option>`).join('') + '</optgroup>').join('');
  sel.onchange = () => {
    if (sel.value) { pickHaft(sel.value); return; }
    // "Haftorah": back to choosing by chapter, at the haftorah's first chapter
    const first = haftNow && haftNow.src.find(c => !c.other);
    haftNow = null; fillChapterSelect();
    $('select-chapter').value = String(Math.max(0, first ? chapters.findIndex(c => c.label === first.label) : 0));
    onChapterChange();
  };
}

/* ───────── One mishna at a time ───────── */
const perekNo = (c, i) => parseInt(c.label, 10) || (i + 1);
const perekAt = p => chapters.findIndex((c, i) => perekNo(c, i) === p);
/** The perek on the page when it is one perek (a range inside it, or the chapter menu): its number, else 0. */
function mishnaPerek() {
  if (corpus !== 'mishna' || !chapters.length) return 0;
  if (pasukRange) return pasukRange.from.ch === pasukRange.to.ch ? pasukRange.from.ch : 0;
  const s = $('select-chapter'), i = s && s.value !== 'all' ? parseInt(s.value, 10) : NaN;
  return chapters[i] ? perekNo(chapters[i], i) : 0;
}
/** One mishna on the page: { p, m }, else null. */
const mishnaOne = () => corpus === 'mishna' && pasukRange && pasukRange.from.ch === pasukRange.to.ch && pasukRange.from.v === pasukRange.to.v
  ? { p: pasukRange.from.ch, m: pasukRange.from.v } : null;
/** The Mishna menu follows the page (every render): there while one perek, or part of it, is shown. */
function syncMishna() {
  const sel = $('select-mishna'); if (!sel) return;
  const p = mishnaPerek(), c = p ? chapters[perekAt(p)] : null, r = pasukRange;
  sel.hidden = !c;
  if (!c) return;
  const n = c.verses.length;
  if (sel.dataset.for !== p + ':' + n) {
    sel.dataset.for = p + ':' + n;
    sel.innerHTML = '<option value="all">Whole perek</option>' + c.verses.map((_, i) => `<option value="${i + 1}">Mishna ${i + 1}</option>`).join('')
      + '<option value="" hidden>Some mishnayos</option>';
  }
  sel.value = !r || (r.from.v <= 1 && r.to.v >= n) ? 'all' : r.from.v === r.to.v ? String(r.from.v) : '';
  if (mishnaOne()) [['ch-prev', 'Previous mishna'], ['ch-next', 'Next mishna']].forEach(([id, t]) => { const b = $(id); b.title = t; b.setAttribute('aria-label', t); });
}
/** Show mishna m of perek p, or the whole perek (m = 'all'). */
const pickMishna = guard(async (p, m) => {
  if (m === 'all') {
    pasukRange = null; $('range-from').value = $('range-to').value = '';
    fillChapterSelect(); $('select-chapter').value = String(perekAt(p));
    await onChapterChange();
  } else {
    $('range-from').value = $('range-to').value = p + ':' + m;
    await applyTanachOptions();
  }
  $('text-viewer').scrollTop = 0;
});
/** ◀ ▶ while one mishna is shown: the next one, on into the next perek. */
function stepMishna(d) {
  const { p, m } = mishnaOne(), i = perekAt(p), c = chapters[i];
  if (c && m + d >= 1 && m + d <= c.verses.length) { pickMishna(p, m + d); return; }
  const to = chapters[i + d];
  if (c && to) pickMishna(perekNo(to, i + d), d > 0 ? 1 : to.verses.length);
}
function initMishna() {
  const sel = $('select-mishna'); if (!sel) return;
  sel.onchange = () => { const p = mishnaPerek(); if (p && sel.value) pickMishna(p, sel.value === 'all' ? 'all' : +sel.value); };
}

async function applyTanachOptions() {
  const titleSel = $('select-title');
  const item = (library[corpus] || [])[titleSel && titleSel.value !== '' ? +titleSel.value : -1];
  const bookTitle = item ? item.title : null;
  const loadToken = ++_renderToken; // cancel if user switches book while we await

  pasukRange = parseRangeFromBoxes();
  if (($('range-from') && $('range-from').value.trim() || $('range-to') && $('range-to').value.trim()) && !pasukRange) {
    toast('Could not parse range — use e.g. From 1:14  To 6:20', 'warn');
  }

  // Only fetch what is newly needed; layers already loaded stay in memory so toggling is instant.
  const sideEn = sideName(corpus === 'gemara' ? bookTitle : '').en;
  if (showRashi && bookTitle && !rashiChapters) {
    toast(`Loading ${sideEn}…`);
    const loaded = await loadSideText(
      bookTitle, 'rashi-he',
      item && item.origTitle,
      item && item.rashiUrl,
      item && item.rashiHandle
    );
    if (loadToken !== _renderToken) return; // user switched sefer
    rashiChapters = loaded;
    if (!rashiChapters) {
      const viaFile = location.protocol === 'file:';
      toast(viaFile
        ? 'Serve the app (npx serve) so Rashi can load from ./texts'
        : `No ${sideEn} found for ` + bookTitle + ' — check texts/05_Commentaries', 'warn');
    } else {
      rashiChapters = alignCommentaryLabels(rashiChapters);
      toast(`${sideEn} ready · ` + rashiChapters.length + ' sections', 'ok');
    }
  }
  if (showRashi && showRashiEn && bookTitle && !rashiEnChapters) {
    toast('Loading Rashi (EN)…');
    const enUrl = item && item.rashiUrl
      ? item.rashiUrl.replace('Rashi%20Hebrew', 'Rashi%20English').replace('Rashi Hebrew', 'Rashi English')
      : null;
    const loadedEn = await loadSideText(bookTitle, 'rashi-en', item && item.origTitle, enUrl, null);
    if (loadToken !== _renderToken) return;
    rashiEnChapters = loadedEn;
    if (!rashiEnChapters) toast('No English Rashi for ' + bookTitle, 'warn');
  }
  if (showTosafot && bookTitle && corpus === 'gemara' && !tosafotChapters) {
    toast('Loading Tosafot…');
    const loadedTos = await loadSideText(bookTitle, 'tosafot-he', item && item.origTitle, null, null);
    if (loadToken !== _renderToken) return;
    tosafotChapters = loadedTos;
    if (!tosafotChapters) toast('No Tosafot for ' + bookTitle, 'warn');
    else {
      tosafotChapters = alignCommentaryLabels(tosafotChapters);
      toast('Tosafot ready · ' + tosafotChapters.length + ' sections', 'ok');
    }
  }

  if (loadToken !== _renderToken) return;
  // Rebuild chapter list from the active range (one section shown at a time)
  fillChapterSelect();
  if (showTranslation && bookTitle) { toast('Loading translation…'); await ensureTranslation(); }
  if (loadToken !== _renderToken) return;
  render();

  if (pasukRange) {
    const a = pasukRange.from, b = pasukRange.to;
    const fmt = (r) => {
      if (corpus === 'gemara') return pasukRange.fromLabel || (r.ch + (r.v ? 'b' : 'a'));
      return r.v >= 9999 ? String(r.ch) : `${r.ch}:${r.v}`;
    };
    const visible = getVisibleChapters();
    const n = visible.reduce((s, c) => s + (c.verses ? c.verses.length : 0), 0);
    if (n === 0) {
      const err = rangeBoundsError(pasukRange, chapters);
      toast(err || `Range ${fmt(a)}–${fmt(b)} not found`, 'warn');
    } else {
      toast(`Range ${fmt(a)}–${fmt(b)} · ${visible.length} section${visible.length === 1 ? '' : 's'}`, 'ok');
    }
  }
}

/** A book's text (the array in its JSON), from the library: fetched once, then kept. */
async function bookRoot(item) {
  let j;
  if (item.url) {
    if (_bookJsonCache.has(item.url)) j = _bookJsonCache.get(item.url);
    else {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error('Could not load ' + item.title + ' (' + res.status + ')');
      j = await res.json();
      _bookJsonCache.set(item.url, j);
    }
  } else if (item.handle) {
    j = JSON.parse(await (await item.handle.getFile()).text());
  } else {
    throw new Error('No source for ' + item.title);
  }
  return j.text ?? (j.versions && j.versions[0] && j.versions[0].text) ?? j.he ?? j;
}
const openBook = guard(async () => {
  const titleSel = $('select-title');
  if (!titleSel || titleSel.value === '') return;
  const item = (library[corpus] || [])[+titleSel.value];
  if (!item) return;

  rashiChapters = null;
  rashiEnChapters = null;
  tosafotChapters = null;
  translationChapters = null;

  // Gemara + Vilna: daf list + text from local JSON only (no Sefaria)
  if (corpus === 'gemara' && showVilna) {
    toast('Loading local daf list…');
    try {
      let labels;
      if (typeof VilnaGemara !== 'undefined' && VilnaGemara.listDafim) {
        labels = await VilnaGemara.listDafim(item.title);
      } else {
        // Fallback: derive labels from local Gemara file using real array indexes
        const res = await fetch('./texts/03_Gemara/' + encodeURIComponent(item.title + ' Gemara Hebrew.json'));
        if (!res.ok) throw new Error('Missing local Gemara for ' + item.title);
        const j = await res.json();
        const root = j.text || j.he || [];
        labels = [];
        root.forEach((seg, i) => {
          if (!seg || (Array.isArray(seg) && !seg.length)) return;
          const x = i + 2;
          labels.push(Math.floor(x / 2) + (x % 2 === 0 ? 'a' : 'b'));
        });
      }
      if (!labels.length) throw new Error('No amudim in local file for ' + item.title);
      chapters = labels.map(label => ({ label, verses: [''] }));
      fillChapterSelect();
      updateTanachToolsVisibility();
      const chapSel = $('select-chapter');
      if (chapSel && chapters.length && !pageWant) chapSel.value = '0';
      toast(item.title + ' · ' + labels.length + ' amudim (local)', 'ok');
      render();
      return;
    } catch (e) {
      console.warn(e);
      toast(e.message || 'Local Vilna data missing', 'warn');
      // fall through to non-Vilna local JSON view
    }
  }

  const root = await bookRoot(item);
  if (corpus === 'gemara' && Array.isArray(root) && root.some(Array.isArray)) {
    // Use real array index so gaps and non-2a starts (e.g. Tamid 25b) label correctly
    chapters = [];
    root.forEach((seg, i) => {
      const verses = toChapters(seg).flatMap(c => c.verses).filter(Boolean);
      if (!verses.length) return;
      const x = i + 2;
      const label = Math.floor(x / 2) + (x % 2 === 0 ? 'a' : 'b');
      chapters.push({ label, verses, idx: i });   // idx: the amud's slot in the file, as in its Rashi / Tosafot
    });
  } else if (corpus === 'siddur') {
    chapters = toSiddurChapters(root);
  } else {
    chapters = toChapters(root);
    chapters = chapters.filter(c => c.verses && c.verses.length);
  }

  fillChapterSelect();
  updateTanachToolsVisibility();
  if (item) toast(item.title, 'ok');
  if (corpus === 'tanach' || corpus === 'mishna' || corpus === 'gemara') {
    await applyTanachOptions();
  } else {
    render();
    if (!siddurSel.size) openSiddurPicker();   // nothing is chosen yet: the menu is the next step
  }
});

/** Drop the active range but stay on the chapter/daf at index `i` of the range's menu:
 *  the menu is rebuilt for the whole book, so the index must be translated. Returns the
 *  chapter's index in the whole book (or -1). */
function clearRangeAt(i) {
  const vis = getVisibleChapters();
  const lab = vis[i] ? vis[i].label : null;
  pasukRange = null;
  if ($('range-from')) $('range-from').value = '';
  if ($('range-to')) $('range-to').value = '';
  if ($('pasuk-range')) $('pasuk-range').value = '';
  const full = lab == null ? -1 : chapters.findIndex(c => c.label === lab);
  fillChapterSelect();
  if (full >= 0 && $('select-chapter')) $('select-chapter').value = String(full);
  return full;
}
const onChapterChange = guard(async () => {
  // Choosing a specific chapter clears any active range so the dropdown works;
  // "Whole selection" means the range itself, so it stays.
  const sel = $('select-chapter');
  if (pasukRange && sel && sel.value !== 'all') clearRangeAt(parseInt(sel.value, 10));
  render();
  if (showTranslation && await ensureTranslation()) render();
});
function stepChapter(d) {
  if (corpus === 'siddur') { stepSiddur(d); return; }
  if (haftNow) { stepHaft(d); return; }
  if (parNow) { stepParsha(d); return; }
  if (mishnaOne()) { stepMishna(d); return; }
  const s = $('select-chapter');
  if (!s || !s.options.length) return;
  // Clear range so arrows navigate chapters instead of being overridden
  // (from the chapter now shown, not from the same menu position in the whole book)
  if (pasukRange) {
    const cur = s.value === 'all' ? 0 : parseInt(s.value, 10);
    const full = clearRangeAt(Number.isFinite(cur) ? cur : 0);
    if (full >= 0) s.selectedIndex = full;
  }
  const i = s.selectedIndex + d;
  if (i >= 0 && i < s.options.length) {
    s.selectedIndex = i;
    onChapterChange();
  }
}

/* ───────── Folder importers (remembered between sessions) ───────── */
async function* walkFiles(dir) {
  for await (const e of dir.values()) { if (e.kind === 'file') yield e; else yield* walkFiles(e); }
}
function parseCSV(text) {
  rootRows = []; rootOcc = new Map();
  text.replace(/^\uFEFF/, '').split('\n').slice(1).forEach(line => {
    if (!line.trim()) return;
    const row = []; let q = false, cur = '';
    for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { row.push(cur); cur = ''; } else cur += ch; }
    row.push(cur);
    const display = (row[0] || '').trim();
    // Key without shin/sin dots (ישׁב → ישב), as the user types it and the text is matched
    const root = rootKeyOf(display); if (!root) return;
    rootOcc.set(root, String((+rootOcc.get(root) || 0) + (+row[2] || 0)));
    rootRows.push({ root, display, occ: row[2], ex: (row[53] || '').trim() });
  });
}

/** Parse Root-Binyan Examples CSV → form→root index for exact shoresh hits. */
function parseExamplesCSV(text) {
  formRootIndex.clear();
  rootFormIndex.clear();
  let n = 0;
  text.replace(/^\uFEFF/, '').split('\n').slice(1).forEach(line => {
    if (!line.trim()) return;
    const row = []; let q = false, cur = '';
    for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { row.push(cur); cur = ''; } else cur += ch; }
    row.push(cur);
    // columns: root,binyan,osis_id,book,chapter,verse,word_id,word_text,...
    const root = normRoot((row[0] || '').trim());
    const wordText = (row[7] || '').trim();
    if (!root || !wordText) return;
    const cons = formToCons(wordText);
    if (cons.length >= 2) { indexForm(cons, root); n++; }
  });
  _rootCache.clear();
  return formRootIndex.size; // unique forms, not row count
}

async function scanRoots(dir) {
  const csvs = []; for await (const f of walkFiles(dir)) if (/\.csv$/i.test(f.name)) csvs.push(f);
  const pick = csvs.find(f => /master/i.test(f.name)) || csvs[0];
  if (!pick) throw new Error('No .csv file found in that folder.');
  parseCSV(await (await pick.getFile()).text());
  const ex = csvs.find(f => /example/i.test(f.name) || /binyan/i.test(f.name));
  let indexed = 0;
  if (ex) indexed = parseExamplesCSV(await (await ex.getFile()).text());
  const parts = [`${rootRows.length} roots`];
  if (indexed) parts.push(`${indexed} indexed forms`);
  setStatus('status-csv', `${pick.name} (${parts.join(' · ')})`);
  updateCount();
}
/** Dyslex-Kriyah draws the plain hyphen as a final mem: leave that one character to the next font. */
const fontRange = file => /^Dyslex/i.test(file) ? { unicodeRange: 'U+0-2C, U+2E-10FFFF' } : {};
async function scanFonts(dir) {
  let bad = 0;
  for await (const h of walkFiles(dir)) {
    if (!/\.(otf|ttf|woff2?)$/i.test(h.name) || fonts.some(f => f.file === h.name)) continue;
    try {
      const name = 'UserFont_' + h.name.replace(/[^a-zA-Z0-9]/g, '_');
      const ff = new FontFace(name, await (await h.getFile()).arrayBuffer(), fontRange(h.name)); await ff.load(); document.fonts.add(ff);
      fonts.push({ name, file: h.name, label: fontLabel(h.name) });
    } catch (e) { bad++; }
  }
  {
    const dyslex = fonts.find(f => /dyslex/i.test(f.file) || f.name === DYSLEX_FONT);
    const others = fonts.filter(f => f !== dyslex);
    let opts = '';
    if (dyslex) {
      opts += `<option value="${esc(dyslex.name)}">${esc(dyslex.label || 'Dyslex-Kriyah')} (Default)</option>`;
    }
    opts += '<option value="Rubik">Rubik</option>';
    opts += '<option value="Frank Ruhl Libre">Frank Ruhl Libre</option>';
    opts += '<option value="Noto Sans Hebrew">Noto Sans Hebrew</option>';
    opts += '<option value="David Libre">David Libre</option>';
    opts += others.map(f => `<option value="${esc(f.name)}">${esc(f.label || fontLabel(f.file))}</option>`).join('');
    $('font-picker').innerHTML = opts;
    settleFonts(dyslex);
    $('font-picker').value = P().font;
    syncNkFontUI();
  }
  setStatus('status-fonts', fonts.length ? `${fonts.length} fonts loaded` + (bad ? `, ${bad} skipped` : '') : 'The bundled fonts could not load', fonts.length > 0);
}
const FOLDERS = { texts: { scan: scanTexts, st: 'status-texts' }, roots: { scan: scanRoots, st: 'status-csv' }, fonts: { scan: scanFonts, st: 'status-fonts' } };
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('otiyot-press', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbGet = async k => { try { const db = await idb(); return await new Promise(r => { const q = db.transaction('h').objectStore('h').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); } catch (e) { return null; } };
const idbSet = async (k, v) => { try { (await idb()).transaction('h', 'readwrite').objectStore('h').put(v, k); } catch (e) { /* remembering is optional */ } };
// Click = reconnect the remembered folder (one permission click); pencil = choose a different one.
async function openFolder(key, forcePick) {
  const h = !forcePick && await idbGet(key);
  if (h) {
    try {
      if ((await h.queryPermission({ mode: 'read' })) === 'granted' || (await h.requestPermission({ mode: 'read' })) === 'granted') { await FOLDERS[key].scan(h); return; }
    } catch (e) { /* fall through to the picker */ }
  }
  const d = await showDirectoryPicker({ mode: 'read' });
  await FOLDERS[key].scan(d); await idbSet(key, d);
}
/** Conversational display label from a font filename (strips extension). */
function fontLabel(file) {
  return String(file || '').replace(/\.(otf|ttf|woff2?)$/i, '');
}

/** After the font list is rebuilt: a column whose font isn't on it (the start-up placeholder, or a
 *  remembered font that is gone) gets Dyslex-Kriyah, and a Niqqud font that is gone goes back to
 *  "Same as letters". A font the teacher chose stays: before Dec 2026 any font not loaded from a file,
 *  Rubik included, was reset here, which would undo remembered and student settings. */
function settleFonts(dyslex) {
  const have = new Set([...$('font-picker').options].map(o => o.value));
  let font = false, nk = false;
  for (const p of [profiles.R, profiles.L]) {
    if (dyslex && !have.has(p.font)) { p.font = dyslex.name; font = true; }
    if (p.nk.font && !have.has(p.nk.font)) { p.nk.font = ''; nk = true; }
  }
  if (nk) render(); else if (font) applyStylesSoon();
}
async function tryAutoFonts() {
  // Filenames match the friendly names on disk under ./fonts/
  const fontFiles = [
    'Koren.otf',
    'Koren Bold.otf',
    'Hadasim.otf',
    'Frank Ruehl.otf',
    'Shlomo Stam.otf',
    'Torah no crown.otf',
    'Ashkenaz Torah.otf',
    'Sefarad Torah.otf',
    'Rashi.otf',
    'Dyslex-Kriyah.otf'
  ];
  let loaded = 0;
  for (const file of fontFiles) {
    if (fonts.some(f => f.file === file)) continue;
    try {
      const name = 'UserFont_' + file.replace(/[^a-zA-Z0-9]/g, '_');
      const ff = new FontFace(name, `url(./fonts/${encodeURIComponent(file)})`, fontRange(file));
      await ff.load();
      document.fonts.add(ff);
      fonts.push({ name, file, label: fontLabel(file) });
      loaded++;
    } catch (e) { /* missing or file:// blocked */ }
  }
  if (loaded || fonts.length) {
    const sel = $('font-picker');
    if (sel) {
      const dyslex = fonts.find(f => f.file === 'Dyslex-Kriyah.otf' || f.name === DYSLEX_FONT);
      const others = fonts.filter(f => f !== dyslex);
      let opts = '';
      if (dyslex) {
        opts += `<option value="${esc(dyslex.name)}">${esc(dyslex.label || 'Dyslex-Kriyah')} (Default)</option>`;
      }
      opts += '<option value="Rubik">Rubik</option>';
    opts += '<option value="Frank Ruhl Libre">Frank Ruhl Libre</option>';
    opts += '<option value="Noto Sans Hebrew">Noto Sans Hebrew</option>';
    opts += '<option value="David Libre">David Libre</option>';
      opts += others.map(f => `<option value="${esc(f.name)}">${esc(f.label || fontLabel(f.file))}</option>`).join('');
      sel.innerHTML = opts;
      settleFonts(dyslex);
      sel.value = P().font;
      syncNkFontUI();
    }
    if (loaded) {   // a page put back before its fonts were here was measured without them
      applyStylesSoon();
      if (corpus === 'gemara' && showVilna && chapters.length) render();
    }
    setStatus('status-fonts', fonts.length ? `${fonts.length} fonts loaded` : 'The bundled fonts could not load', fonts.length > 0);
  }
  return loaded > 0;
}

async function tryAutoRoots() {
  const masterCandidates = [
    './rootcvs/Tanakh Root Master CSV.csv',
    './rootcvs/Tanakh%20Root%20Master%20CSV.csv'
  ];
  const exampleCandidates = [
    './rootcvs/Root-Binyan Examples CSV.csv',
    './rootcvs/Root-Binyan%20Examples%20CSV.csv'
  ];
  let loadedMaster = false;
  for (const url of masterCandidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      parseCSV(await res.text());
      loadedMaster = true;
      break;
    } catch (e) { /* try next */ }
  }
  let indexed = 0;
  try {
    // Every Tanach spelling with its shorashim (tools/build-roots.js, from the Open Scriptures Hebrew Bible)
    const res = await fetch('./rootcvs/form-roots.json');
    if (res.ok) { const j = await res.json(); setFormRoots(j); indexed = formRoots ? Object.keys(formRoots.f).length : 0; }
  } catch (e) { /* fall back to the example CSV */ }
  if (!indexed) for (const url of exampleCandidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      indexed = parseExamplesCSV(await res.text());
      break;
    } catch (e) { /* try next */ }
  }
  if (loadedMaster || indexed) {
    const parts = [];
    if (loadedMaster) parts.push(`${new Set(rootRows.map(r => r.root)).size} roots`);
    if (indexed) parts.push(`${indexed.toLocaleString()} ${formRoots ? 'Tanach spellings' : 'indexed forms'}`);
    setStatus('status-csv', `Root data (${parts.join(' · ')})`, true);
    updateCount();
    return true;
  }
  return false;
}

/** The kamatz katan word list. Without it the rule alone decides. */
async function loadKatanWords() {
  try {
    const res = await fetch('./rootcvs/kamatz-katan.json');
    if (res.ok) setKatanWords((await res.json()).words.split(' '));
  } catch (e) { /* the rule alone */ }
}

/** The common words, which the word list leaves out. Without them it goes by the look of a word alone. */
async function loadCommonWords() {
  try {
    const res = await fetch('./rootcvs/common-words.json');
    if (res.ok) setCommonWords(await res.json());
  } catch (e) { /* every word counts as rare */ }
}

async function autoReconnect() {
  loadCommonWords();
  await loadKatanWords();   // before the first text is coloured
  // Prefer auto-load from bundled folders (no upload needed when served locally)
  const ok = await tryAutoLoad();
  await tryAutoFonts();
  await tryAutoRoots();
  if (ok) return;
  for (const key of Object.keys(FOLDERS)) {
    const h = await idbGet(key); if (!h) continue;
    try {
      if ((await h.queryPermission({ mode: 'read' })) === 'granted') await FOLDERS[key].scan(h);
      else setStatus(FOLDERS[key].st, `Saved: ${h.name}. Click to reconnect`, false);
    } catch (e) { /* ignore */ }
  }
}

/* ───────── Search panels ───────── */
/** The words on the page. The Vilna daf places each letter alone, so its words are rebuilt from the letters. */
function pageWords() {
  const v = $('text-viewer');
  const letters = v.querySelectorAll('.vl-ch[data-w]');
  if (letters.length) {
    const words = new Map();
    letters.forEach(e => { const k = e.dataset.w; (words.get(k) || words.set(k, []).get(k))[+e.dataset.wi] = e; });
    return [...words.values()].map(gl => gl.map(e => e ? (e.querySelector('.nk-full') || e).textContent : '').join(''));
  }
  // Text view: one entry per word span (its coloured layer holds the pointed letters), so a pasuk
  // number never sticks to the words beside it. English and other text split on spaces.
  const out = [...v.querySelectorAll('.w')].map(w =>
    [...w.querySelectorAll('.c')].map(c => (c.querySelector('.nk-full') || c).textContent).join('') || w.textContent);
  const rest = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement.closest('.w, .vn, .layer-label, [aria-hidden="true"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  for (let n; (n = rest.nextNode());) out.push(...n.data.split(/\s+/));
  return out.filter(Boolean);
}
function wordSearch() {
  const q = stripMarks($('word-search-input').value.trim()), out = $('word-search-results');
  if (!q) { out.innerHTML = ''; return; }
  const hits = [...new Set(pageWords().filter(w => stripMarks(w).includes(q)))].slice(0, 20);
  out.innerHTML = hits.map(h => `<div dir="auto">${esc(h)}</div>`).join('') || '<div style="color:var(--muted)">No matches on this page</div>';
}
/** The CSV's example cell, "1Chr.10.4 | word: וַ/יֹּאמֶר | morph: …", as a word and a reference ("1 Chr 10:4"). */
function rootExample(ex) {
  const parts = String(ex || '').split('|').map(s => s.trim());
  const ref = (parts[0] || '').replace(/^(\d?)([A-Za-z]+)\.(\d+)\.(\d+)$/, (_, n, b, c, v) => `${n ? n + ' ' : ''}${b} ${c}:${v}`);
  const w = parts.find(s => s.startsWith('word:'));
  return { ref, word: w ? w.slice(5).trim().replace(/\//g, '') : '' };
}
function rootSearch() {
  const q = rootKeyOf($('root-search-input').value.trim()), out = $('root-search-results');
  if (!q) { out.innerHTML = ''; return; }
  const m = rootRows.filter(r => r.root === q);
  if (!m.length) {
    out.innerHTML = `<div style="color:var(--muted)">${rootRows.length ? 'Not in the Tanach root list' : 'The root list is still loading'}</div>`;
    return;
  }
  // One entry per shoresh (the list can hold a root more than once), counted as the Shoresh card counts it
  const g = formRootTotal(q), csv = +rootOcc.get(q) || 0;
  const times = g === null ? (csv ? `${csv.toLocaleString('en-US')} times in Tanach` : '')
    : g ? `${g.toLocaleString('en-US')} times in Tanach` : 'In Tanach only in names';
  const ex = rootExample((m.find(r => r.ex) || {}).ex);
  const label = [...new Set(m.map(r => r.display || r.root))].join(' / ');
  out.innerHTML = `<div class="rs-hit" data-r="${esc(q)}" title="Click to light up this shoresh in the text">` +
    `<div class="rs-top"><span class="rs-root" dir="rtl">${esc(label)}</span><span class="rs-occ">${esc(times)}</span></div>` +
    (ex.word ? `<div class="rs-ex">e.g. <span dir="rtl">${esc(ex.word)}</span>${ex.ref ? ' · ' + esc(ex.ref) : ''}</div>` : '') +
    `</div>`;
}

/* ───────── Init ───────── */
/* ───────── Student profiles: each student's settings, kept in this browser ───────── */
// A student keeps both columns' settings and whether Tikkun is on. The shoresh being searched belongs
// to the lesson: it is never saved, and it stays put when you switch students. The settings on screen
// are also remembered after a reload. Nothing leaves the computer except a file the teacher saves.
const STU_KEY = 'otiyot-press.students', LAST_KEY = 'otiyot-press.settings';
const STU_MODES = { content: ['full', 'stam'], 'nk.mode': ['block', 'char'], 'sh.mode': ['word', 'bar', 'char'], 'tp.mode': ['char', 'letter', 'mark'] };
let students = [], stuCur = '', stuStore = true, stuReady = false;
let classes = [], clsView = '';                    // [{ id, name, ids: its students }]; the class the window shows ('' = all students)
let stuAsking = 'new';                             // what the name box is for: new (students) | class | class-rename
let stuEditing = '';                               // the student opened in the list, to rename, move or delete
let stuTimer = 0, stuNoteTimer = 0;
/** Saved settings laid over today's defaults: a missing, unknown or broken value keeps the default, so
 *  settings from an older version, or a file from another computer, load safely. */
function fillProfile(def, val, path) {
  if (def && typeof def === 'object') {
    const src = val && typeof val === 'object' && !Array.isArray(val) ? val : {}, out = {};
    for (const k of Object.keys(def)) out[k] = fillProfile(def[k], src[k], path ? path + '.' + k : k);
    return out;
  }
  if (typeof val !== typeof def) return def;
  if (typeof def === 'number') {
    if (!isFinite(val)) return def;
    if (path === 'fs') return Math.min(200, Math.max(6, Math.round(val * 2) / 2));
    return Math.min({ ls: 10, ws: 40 }[path] || 100, Math.max(0, Math.round(val)));
  }
  if (typeof def !== 'string') return val;                                    // on / off
  if (STU_MODES[path]) return STU_MODES[path].includes(val) ? val : def;
  if (path.endsWith('color')) return /^#[0-9a-f]{3,8}$/i.test(val) ? val : def;
  if (path === 'font' || path === 'nk.font') return /^[\w .()-]{1,80}$/.test(val) || (path === 'nk.font' && !val) ? val : def;
  return def;                                                                 // sh.root: never kept
}
const mergeProfile = saved => fillProfile(newProfile(), saved && saved.ws > 0 && !('wa' in saved) ? { ...saved, wa: false } : saved, '');
/** The start-up placeholder and the loaded Dyslex-Kriyah face are the same font. */
const realFont = f => f === DYSLEX_FONT ? ((fonts.find(x => /dyslex/i.test(x.file)) || {}).name || f) : f;
/** A student's (or the screen's) settings in one tidy form, so two can be compared. */
function stuForm(s) {
  const col = p => { const c = mergeProfile(p); c.font = realFont(c.font); c.nk.font = realFont(c.nk.font); return c; };
  return { R: col(s.R), L: col(s.L), tikkun: s.tikkun === true };
}
const stuSnap = () => stuForm({ R: profiles.R, L: profiles.L, tikkun });
const stuFind = id => students.find(s => s.id === id);
const stuName = () => (stuFind(stuCur) || {}).name || '';
const stuId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const stuDirty = s => JSON.stringify(stuSnap()) !== JSON.stringify(stuForm(s));
/** A sentence that ends in a name: no second full stop after "Dina R." */
const stuDot = t => /[.!?]$/.test(t) ? t : t + '.';
const stuCleanName = n => typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
function stuRead(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
function stuWrite(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); stuStore = true; } catch (e) { stuStore = false; } }
const stuSaveList = () => stuWrite(STU_KEY, { v: 1, list: students, classes });
const clsFind = id => classes.find(c => c.id === id);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/** Put saved settings on screen: both columns and Tikkun. The shoresh being searched stays. */
function stuApply(s, draw = true) {
  const f = stuForm(s);
  for (const id of ['R', 'L']) { f[id].sh.root = profiles[id].sh.root; profiles[id] = f[id]; }
  tikkun = f.tikkun; bothSides = false;
  noteStep();
  if (!tikkun) side = 'R';
  $('side-card').style.display = tikkun ? '' : 'none';
  $('btn-tikkun').setAttribute('aria-pressed', String(tikkun));
  _wordCache.clear(); _textHtmlCache.clear();
  if (draw) { updateTanachToolsVisibility(); loadControls(); render(); }
}
/** After every settings change (applyStyles): remember the screen's settings, refresh the Save state. */
function studentsChanged() { clearTimeout(stuTimer); stuTimer = setTimeout(stuRemember, 300); }
function stuRemember() {
  clearTimeout(stuTimer); stuTimer = 0;
  if (!stuReady) return;
  stuWrite(LAST_KEY, { v: 1, ...stuSnap(), student: stuCur || null, dafNk });
  if (pageReady && !pageWant) stuWrite(PAGE_KEY, pageNow());
  stuStatus(); syncSheets();
}
/** A line in the Students and classes window, for a few seconds. */
function stuNote(text, ok = true) {
  const e = $('stu-note');
  e.textContent = text; e.className = 'status ' + (ok ? 'ok' : 'warn');
  clearTimeout(stuNoteTimer);
  stuNoteTimer = setTimeout(() => { e.textContent = ''; }, 8000);
}
/** The Student card: Save shows only when the picked student's settings have changed. */
function stuStatus() {
  const s = stuFind(stuCur), dirty = !!s && stuDirty(s), st = $('stu-status');
  $('stu-save').hidden = !dirty;
  $('stu-save').title = s ? `Keep these settings for ${s.name}` : '';
  $('btn-print-class').hidden = students.length < 2;
  st.textContent = stuStore ? '' : 'This browser is not letting the app save. Settings last until the page closes.';
  st.className = 'status warn';
}
/** The Student menu, by class. A student in two classes is there twice. */
function stuFill() {
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
  students.sort(byName); classes.sort(byName);
  const pick = $('stu-pick'), used = new Set(), opt = s => new Option(s.name, s.id);
  const group = (label, list) => { const g = document.createElement('optgroup'); g.label = label; g.append(...list.map(opt)); return g; };
  const groups = classes.filter(c => c.ids.length).map(c => group(c.name, students.filter(s => c.ids.includes(s.id) && used.add(s.id))));
  const rest = students.filter(s => !used.has(s.id));
  pick.hidden = !students.length;
  $('stu-open').textContent = students.length ? 'Edit list' : '+ Add students';
  pick.replaceChildren(new Option('No student', ''), ...(!groups.length ? students.map(opt) : rest.length ? [...groups, group('Not in a class', rest)] : groups));
  if (!stuFind(stuCur)) stuCur = '';
  pick.value = stuCur;
  if (!clsFind(clsView)) clsView = '';
}
/** Before leaving a student whose settings have changed: true = save them, false = don't, null = stay with this student. */
const stuKeep = s => new Promise(answer => {
  const box = $('keep-overlay'), end = v => { box.classList.remove('open'); $('stu-pick').focus(); answer(v); };
  $('keep-title').textContent = `Save the changes for ${s.name}?`;
  $('keep-yes').onclick = () => end(true); $('keep-no').onclick = () => end(false);
  box.onclick = e => { if (e.target === box) end(null); };
  box.onkeydown = e => { if (e.key === 'Escape') end(null); };
  box.classList.add('open'); $('keep-yes').focus();
});

/* The Students and classes window */
const clsChip = (text, on, click, cls = '') => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cls-chip' + cls; b.textContent = text; b.onclick = click;
  if (!cls) b.setAttribute('aria-pressed', String(on));
  return b;
};
const stuFocus = () => $('stu-classes').querySelector('[aria-pressed="true"]').focus();
/** The classes on top, with how many students are in each. */
function stuChips() {
  const go = id => { $('stu-note').textContent = ''; stuEditing = ''; stuShow(id); stuFocus(); };
  $('stu-classes').replaceChildren(...(!students.length && !classes.length ? [] : [clsChip(`All students (${students.length})`, !clsView, () => go('')),
    ...classes.map(c => clsChip(`${c.name} (${c.ids.length})`, c.id === clsView, () => go(c.id)))]), clsChip('+ New class', false, () => stuAsk('class'), ' new'));
  const c = clsFind(clsView), n = c ? c.ids.length : students.length;
  $('stu-class').hidden = !students.length; $('stu-class').disabled = !n;
  $('stu-class').textContent = c ? `Print for ${c.name}` : 'Print for several students';
  $('stu-export').hidden = !students.length && !classes.length;
  $('class-all').hidden = !students.length;
  $('class-all').textContent = n && n === students.length ? 'Untick all' : 'Tick all';
}
/** Draws the window: all the students, or one class with a tick beside who is in it. */
function stuShow(view = clsView) {
  clsView = clsFind(view) ? view : '';
  stuChips();
  const c = clsFind(clsView);
  $('stu-class-btns').hidden = !c;
  $('stu-list').replaceChildren(...students.map(s => {
    const span = (text, cls) => { const e = document.createElement('span'); e.textContent = text; e.className = cls; return e; };
    if (c) {
      const lab = document.createElement('label'), box = document.createElement('input');
      lab.className = 'chk'; box.type = 'checkbox'; box.checked = c.ids.includes(s.id); box.value = s.id;
      box.onchange = () => { clsPut(c, s, box.checked); stuChips(); };
      lab.append(box, span(s.name, ''));
      return lab;
    }
    if (s.id === stuEditing) return stuEditor(s);
    const row = document.createElement('button');
    row.type = 'button'; row.className = 'stu-item'; row.value = s.id; row.onclick = () => stuEdit(s.id);
    row.append(span(s.name, ''), span(classes.filter(x => x.ids.includes(s.id)).map(x => x.name).join(', '), 'stu-in'), span('Edit', 'stu-ed'));
    return row;
  }));
  stuAsk('new', false);
}
/** Put a student in a class, or take them out. */
function clsPut(c, s, on) { c.ids = c.ids.filter(x => x !== s.id).concat(on ? s.id : []); stuSaveList(); stuFill(); }
/** Open a student in the list ('' = close the one that is open). */
function stuEdit(id) {
  const was = stuEditing;
  stuEditing = id; stuShow();
  const to = id ? $('stu-list').querySelector('.stu-edit input') : [...$('stu-list').children].find(e => e.value === was);
  if (to) to.focus();
}
/** The opened student: name, classes, Delete. Each change is kept as it is made. */
function stuEditor(s) {
  const div = cls => { const e = document.createElement('div'); e.className = cls; return e; };
  const btn = (text, cls, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + cls; b.textContent = text; b.onclick = f; return b; };
  const row = div('stu-edit'), top = div('stu-line'), name = document.createElement('input');
  name.type = 'text'; name.value = s.name; name.maxLength = 40; name.autocomplete = 'off'; name.setAttribute('aria-label', 'Name');
  const keep = () => {
    const n = stuCleanName(name.value) || s.name, twin = students.find(x => x !== s && x.name.toLowerCase() === n.toLowerCase());
    if (twin) { stuNote(stuDot(`There is already a student called ${twin.name}`), false); return false; }
    if (n !== s.name) { s.name = n; stuSaveList(); stuFill(); stuStatus(); $('stu-note').textContent = ''; }
    name.value = n;
    return true;
  };
  const done = () => { if (keep()) stuEdit(''); else name.focus(); };
  name.onchange = keep;
  name.onkeydown = e => { if (e.key === 'Enter') done(); };
  row.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); name.value = s.name; stuEdit(''); } };
  const del = btn('Delete', '', () => stuDelete(s.id)); del.setAttribute('aria-label', 'Delete ' + s.name);
  top.append(name, btn('Done', ' sky', done), del);
  row.append(top);
  if (classes.length) {
    const cl = div('cls-chips'); cl.append('Class:');
    cl.append(...classes.map(c => { const b = clsChip(c.name, c.ids.includes(s.id), () => { const on = !c.ids.includes(s.id); clsPut(c, s, on); stuChips(); b.setAttribute('aria-pressed', String(on)); }); return b; }));
    row.append(cl);
  }
  return row;
}
/** What the name box is for. */
function stuAsk(kind, focus = true) {
  const c = clsFind(clsView), old = kind === 'class-rename' ? c : null;
  stuAsking = kind;
  $('stu-ask').textContent = kind === 'class' ? 'Class name' : old ? 'New name' : 'Add students';
  $('stu-name-ok').textContent = old ? 'Rename' : 'Add';
  $('stu-name-cancel').hidden = kind === 'new';
  $('stu-name').value = old ? old.name : '';
  $('stu-name').placeholder = kind === 'class' ? 'Class 3A' : kind === 'new' ? 'Dina, Moshe, Yossi' : '';
  $('stu-tip').textContent = kind === 'class' ? 'Next you tick who is in it.' : old ? ''
    : c ? (students.length ? `Tick who is in ${c.name}.` : 'Type the names, with commas between them.')
    : !students.length ? 'First names or initials, with commas between them.'
    : 'To give a student their own settings: pick the name beside 🎓, change the page, click Save.';
  if (focus) { $('stu-note').textContent = ''; $('stu-name').focus(); $('stu-name').select(); }
}
/** Add or Rename was clicked. */
function stuAskEnd() {
  const kind = stuAsking, same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const names = (kind === 'new' ? $('stu-name').value.split(/[,;\n]/) : [$('stu-name').value]).map(stuCleanName).filter(Boolean);
  if (!names.length) { stuNote('Type a name first.', false); $('stu-name').focus(); return; }
  const name = names[0], c = clsFind(clsView);
  stuEditing = '';
  if (kind !== 'new') {
    const twin = classes.find(x => same(x.name, name) && !(kind === 'class-rename' && x === c));
    if (twin) { stuNote(stuDot(`There is already a class called ${twin.name}`), false); $('stu-name').focus(); return; }
    // A new class starts with the students who are in no class yet: type the names, name the class, done
    const free = students.filter(s => !classes.some(k => k.ids.includes(s.id))).map(s => s.id);
    if (kind === 'class') { const k = { id: stuId(), name, ids: free }; classes.push(k); clsView = k.id; } else c.name = name;
    stuSaveList(); stuFill(); stuShow();
    stuNote(kind !== 'class' ? stuDot(`Renamed to ${name}`) : free.length ? `Added ${name}. Untick who isn't in it.`
      : `Added ${name}. ` + (students.length ? 'Tick its students, or type new ones.' : 'Now type the names of its students.'));
    if (kind === 'class') $('stu-name').focus();
    return;
  }
  const added = [], here = [];
  for (const n of names) {
    let s = students.find(x => same(x.name, n));
    if (s) { if (!added.includes(s)) here.push(s); } else { s = { id: stuId(), name: n, ...stuSnap() }; students.push(s); added.push(s); }
    if (c && !c.ids.includes(s.id)) c.ids.push(s.id);
  }
  if (!added.length && !c) { stuNote(stuDot(`There is already a student called ${here[0].name}`), false); $('stu-name').focus(); return; }
  if (added.length === 1 && names.length === 1) stuCur = added[0].id;
  stuSaveList(); stuFill(); stuRemember(); stuShow();
  stuNote(names.length === 1 ? stuDot(added.length ? `Added ${name} with the settings on the page` : `${here[0].name} is now in ${c.name}`)
    : `Added ${plural(added.length, 'student')}` + (here.length ? (c ? `, and ${here.length} who ${here.length > 1 ? 'were' : 'was'} already here` : ` (${here.length} already here)`) : '') + (added.length ? ' with the settings on the page.' : '.'));
  $('stu-name').focus();
}
function stuDelete(id) {
  const s = stuFind(id); if (!s) return;
  if (!confirm(`Delete ${s.name}?\n\nTheir saved settings will be gone. The page stays as it is.`)) return;
  stuEditing = '';
  students = students.filter(x => x !== s); classes.forEach(c => { c.ids = c.ids.filter(x => x !== id); });
  stuSaveList(); stuFill(); stuRemember(); stuShow(); if (students.length) stuFocus(); else $('stu-name').focus();
  stuNote(stuDot(`Deleted ${s.name}`));
}
function clsDelete() {
  const c = clsFind(clsView); if (!c || !confirm(`Delete the class ${c.name}?\n\nIts students stay in the list.`)) return;
  classes = classes.filter(x => x !== c); clsView = '';
  stuSaveList(); stuFill(); stuShow(); stuFocus(); stuNote(stuDot(`Deleted the class ${c.name}`));
}
function stuOpen() {
  $('stu-note').textContent = ''; stuEditing = '';
  stuShow();
  $('stu-overlay').classList.add('open');
  if (students.length) stuFocus(); else $('stu-name').focus();
}
function stuClose() { $('stu-overlay').classList.remove('open'); $('stu-open').focus(); }
/** Hand the teacher a file to keep (it goes to their Downloads). */
function saveFile(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
/** The students and classes as a file, to move them to another computer or give them to another teacher. */
function stuExport() {
  saveFile('Otiyot Press students.json', { app: 'Otiyot+ Press', kind: 'students', v: 1, students: students.map(({ name, R, L, tikkun }) => ({ name, R, L, tikkun })),
    classes: classes.map(c => ({ name: c.name, students: c.ids.map(id => stuFind(id).name) })) });
  stuNote(`Saving ${plural(students.length, 'student')} as "Otiyot Press students.json".`);
}
/** Adds the file's students and classes; one with a name already here replaces that student's settings, and a class
 *  already here gets the file's students too. */
async function stuImport(file) {
  let j = null;
  try { j = JSON.parse(await file.text()); } catch (e) { /* not a student list */ }
  const list = Array.isArray(j) ? j : j && Array.isArray(j.students) ? j.students : null;
  const called = (arr, name) => arr.find(x => x.name.toLowerCase() === name.toLowerCase());
  let added = 0, replaced = 0, cur = false;
  for (const x of list || []) {
    const name = stuCleanName(x && x.name);
    if (!name) continue;
    const set = stuForm(x), old = called(students, name);
    if (old) { Object.assign(old, set); replaced++; cur = cur || old.id === stuCur; }
    else { students.push({ id: stuId(), name, ...set }); added++; }
  }
  for (const x of j && Array.isArray(j.classes) ? j.classes : []) {
    const name = stuCleanName(x && x.name); if (!name) continue;
    let c = called(classes, name); if (!c) classes.push(c = { id: stuId(), name, ids: [] });
    for (const n of Array.isArray(x.students) ? x.students : []) { const s = called(students, stuCleanName(n)); if (s && !c.ids.includes(s.id)) c.ids.push(s.id); }
  }
  if (!added && !replaced) { stuNote(list ? 'No students found in that file.' : 'That file is not a student list.', false); return; }
  stuSaveList(); stuFill();
  if (cur) stuApply(stuFind(stuCur));
  stuRemember(); stuShow();
  stuNote(`Loaded ${plural(added + replaced, 'student')}` + (replaced ? ` (${replaced} already here, now updated)` : '') + '.');
}
function initStudents() {
  if (!$('stu-pick')) return;
  try { localStorage.setItem(LAST_KEY + '.test', '1'); localStorage.removeItem(LAST_KEY + '.test'); } catch (e) { stuStore = false; }
  const saved = stuRead(STU_KEY);
  students = (saved && Array.isArray(saved.list) ? saved.list : []).filter(s => s && stuCleanName(s.name))
    .map(s => ({ id: typeof s.id === 'string' && s.id ? s.id : stuId(), name: stuCleanName(s.name), ...stuForm(s) }));
  classes = (saved && Array.isArray(saved.classes) ? saved.classes : []).filter(c => c && stuCleanName(c.name))
    .map(c => ({ id: typeof c.id === 'string' && c.id ? c.id : stuId(), name: stuCleanName(c.name), ids: [...new Set(Array.isArray(c.ids) ? c.ids : [])].filter(stuFind) }));
  const last = stuRead(LAST_KEY);
  dafNk = !(last && last.dafNk === false); dafNkNew = !!last && !('dafNk' in last);
  if (last && typeof last === 'object' && last.R) {
    // Kept from before Tikkun mode had its usual sides: the left side starts over, unless it was set up by hand and is showing
    if (!('wa' in last.R) && !(last.tikkun && last.L && last.L.content !== 'stam')) last.L = last.tikkun ? tikkunLeft(mergeProfile(last.R)) : null;
    // … and before block highlights were the start for all: the screen's own settings begin with them once
    if (!('wa' in last.R) && !last.student) for (const p of [last.R, last.L]) if (p) for (const h of ['nk', 'sh', 'tp']) if (p[h]) delete p[h].mode;
    stuApply(last, false);
    stuCur = typeof last.student === 'string' ? last.student : '';
  }
  stuFill();
  $('stu-pick').onchange = async e => {
    const next = e.target.value, was = stuFind(stuCur);
    if (was && stuDirty(was)) {
      e.target.value = stuCur;
      const keep = await stuKeep(was);
      if (keep === null) return;
      if (keep) { Object.assign(was, stuSnap()); stuSaveList(); }
    }
    stuCur = $('stu-pick').value = next;
    const s = stuFind(next);
    if (s) stuApply(s);
    stuRemember();
  };
  $('stu-save').onclick = () => {
    const s = stuFind(stuCur); if (!s) return;
    Object.assign(s, stuSnap()); stuSaveList(); stuRemember(); toast(`Saved for ${s.name}`);
    $('stu-pick').focus();   // Save is gone now
  };
  $('stu-open').onclick = stuOpen;
  $('stu-close').onclick = stuClose;
  $('stu-overlay').onclick = e => { if (e.target.id === 'stu-overlay') stuClose(); };
  $('stu-overlay').onkeydown = e => { if (e.key === 'Escape') { if (stuAsking === 'new') stuClose(); else stuAsk('new'); } };
  $('stu-name-ok').onclick = stuAskEnd;
  $('stu-name-cancel').onclick = () => stuAsk('new');
  $('stu-name').onkeydown = e => { if (e.key === 'Enter') stuAskEnd(); };
  $('class-all').onclick = () => {
    const c = clsFind(clsView), all = c.ids.length === students.length;
    c.ids = all ? [] : students.map(s => s.id);
    $('stu-note').textContent = '';
    stuSaveList(); stuFill(); stuShow(); $('class-all').focus();
  };
  $('class-rename').onclick = () => stuAsk('class-rename');
  $('class-delete').onclick = clsDelete;
  $('stu-export').onclick = stuExport;
  $('stu-import').onclick = () => $('stu-file').click();
  $('stu-file').onchange = guard(async e => { const f = e.target.files[0]; e.target.value = ''; if (f) await stuImport(f); });
  addEventListener('pagehide', () => { if (stuTimer) stuRemember(); });
  stuReady = true;
  stuStatus();
}

/* ───────── Sheets: a page kept by name, to open again ───────── */
// A sheet keeps what is on the page (the text, Rashi and the rest, the shoresh searched) and how it looks. While a
// student is picked, opening one keeps that student's settings. No student is named in a sheet. The page on screen
// is also remembered, so a reload brings it back. Words changed by hand ("Edit the text") are not kept.
const SHEET_KEY = 'otiyot-press.sheets', PAGE_KEY = 'otiyot-press.page';
const PAGE_OPTS = { translation: 'opt-translation', rashi: 'opt-rashi', rashiEn: 'opt-rashi-en', tosafot: 'opt-tosafot', vilna: 'opt-vilna', vilnaNk: 'opt-vilna-nk', lines: 'opt-line-break', notes: 'opt-sid-notes' };
let sheets = [], sheetCur = '', sheetTyped = false;
let pageReady = false;   // the last page was put back (or there was none), so what is on screen may be remembered
let pageWant = null;     // the page being opened, while its book loads
/** A Siddur piece by its place and name, not its number, which may change in a later version. Twins are counted: "…|2". */
function sidKeys() {
  const seen = new Map();
  return chapters.map(c => {
    const k = [c.day, c.svc, c.part, c.label].join('|'), n = (seen.get(k) || 0) + 1;
    seen.set(k, n);
    return n > 1 ? k + '|' + n : k;
  });
}
/** Names as they were when the first sheets were saved (before Dec 20, 2026), so those sheets still find their pieces. */
const SID_WAS = { 'Kaddish Yasom': "Mourner's Kaddish", 'Retzei': "R'tzei", "Retzei V'Hachalitzeinu": "R'tzei V'Hachalitzeinu", 'Racheim': 'Rachem', 'Lighting candles': 'Hadlakas Neiros',
  'Haftarah brachos': 'Birchos HaHaftarah', 'For ayin hara': 'Against ayin hara', 'Shelach': 'Shlach', 'Ki Sisa': 'Ki Sissa', 'Haazinu': "Ha'azinu", 'Hoshanos: day 1 & Chol HaMoed': 'Hoshanos: first day & Chol HaMoed' };
['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'].forEach((w, i) => {
  SID_WAS['Hoshanos: day ' + (i + 1)] = `Hoshanos: ${w.toLowerCase()} day`;
  if (i < 5) SID_WAS[`Hallelukah (${146 + i})`] = w + ' Hallelukah';
});
const sidKeyNow = k => k.split('|').map(s => SID_WAS[s] || s.replace(/^Krias /, 'Kriyas ')).join('|');
function sidFind(keys) {
  const all = new Map(sidKeys().map((k, i) => [k, i]));
  return keys.map(k => all.get(k) ?? all.get(sidKeyNow(k))).filter(i => i !== undefined);
}
/** What is on the page now, as plain data; null for an empty page. */
function pageNow() {
  const it = curItem(); if (!it || !chapters.length) return null;
  const pg = { corpus, book: it.title, from: '', to: '', ch: '', sid: [], root: [profiles.R.sh.root, profiles.L.sh.root], opts: {}, haft: '' };
  for (const k in PAGE_OPTS) pg.opts[k] = $(PAGE_OPTS[k]).checked;
  if (corpus === 'siddur') { const keys = sidKeys(); pg.sid = [...siddurSel].sort((a, b) => a - b).map(i => keys[i]); return pg; }
  if (haftNow && corpus === 'tanach') { pg.haft = haftNow.h.id; return pg; }
  if (pasukRange) {
    const ref = (r, lab) => corpus === 'gemara' ? lab : r.v >= 9999 ? String(r.ch) : r.ch + ':' + r.v;
    pg.from = ref(pasukRange.from, pasukRange.fromLabel); pg.to = ref(pasukRange.to, pasukRange.toLabel);
  }
  const v = $('select-chapter').value, at = getVisibleChapters()[+v];
  pg.ch = v === 'all' ? 'all' : at ? String(at.label) : '';
  return pg;
}
/** A saved page, checked bit by bit (it may come from a file): what is wrong or missing is left out. */
function tidyPage(x) {
  if (!x || typeof x !== 'object' || !['tanach', 'mishna', 'gemara', 'siddur'].includes(x.corpus) || typeof x.book !== 'string') return null;
  const str = (v, re) => typeof v === 'string' && re.test(v) ? v : '';
  const ref = v => str(v, /^\d{1,3}(:\d{1,3}|[ab])?$/), o = x.opts && typeof x.opts === 'object' ? x.opts : {}, opts = {};
  for (const k in PAGE_OPTS) opts[k] = typeof o[k] === 'boolean' ? o[k] : k === 'notes';
  return { corpus: x.corpus, book: x.book.slice(0, 80), from: ref(x.from), to: ref(x.to), ch: str(x.ch, /^(all|\d{1,3}[ab]?)$/),
    sid: (Array.isArray(x.sid) ? x.sid : []).filter(k => typeof k === 'string' && k.length < 200).slice(0, 800),
    root: [0, 1].map(i => str(Array.isArray(x.root) ? x.root[i] : '', /^[א-ת ]{0,12}$/)), opts,
    haft: x.corpus === 'tanach' && HAFT_LIST.some(h => h.id === x.haft) ? x.haft : '' };
}
/** Put a page on screen: its tab, book, options, and range, chapter or pieces. */
async function openPage(pg, quiet) {
  const list = library[pg.corpus] || [], i = list.findIndex(x => x.title === pg.book);
  if (i < 0) { if (!quiet) toast(pg.book + ' is not in the library', 'warn'); return false; }
  pageWant = pg;
  try {
    showTab(pg.corpus);
    $('select-category').value = list[i].section; fillBooks(); $('select-title').value = String(i);
    const o = pg.opts;
    for (const k in PAGE_OPTS) $(PAGE_OPTS[k]).checked = o[k];
    showTranslation = o.translation; showRashi = o.rashi; showRashiEn = o.rashi && o.rashiEn; showTosafot = o.tosafot;
    showVilna = o.vilna; showVilnaNiqqud = o.vilnaNk; lineBreakPostPasuk = o.lines; sidNotes = o.notes;
    ['R', 'L'].forEach((id, k) => { profiles[id].sh.root = pg.root[k]; });
    $('range-from').value = pg.from; $('range-to').value = pg.to;
    if (pg.corpus !== 'siddur') pasukRange = parseRangeFromBoxes();
    updateTanachToolsVisibility();
    if (pg.haft) await pickHaft(pg.haft); else await openBook();
    loadControls();
    $('text-viewer').scrollTop = 0;
  } finally { pageWant = null; studentsChanged(); }
  return true;
}
const sheetCleanName = n => typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
const tidySheet = x => {
  const name = sheetCleanName(x && x.name), page = tidyPage(x && x.page);
  return name && page ? { id: typeof x.id === 'string' && x.id ? x.id : stuId(), name, at: +x.at || 0, page, ...stuForm(x) } : null;
};
const sheetFind = id => sheets.find(s => s.id === id);
const sheetSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function sheetStore() { stuWrite(SHEET_KEY, { v: 1, list: sheets }); return stuStore; }
/** "Genesis 12:1–12:13 · Rashi", under a sheet's name. */
function sheetAbout({ corpus: c, book, from, to, ch, sid, opts: o, haft }) {
  const hf = haft && HAFT_LIST.find(h => h.id === haft);
  const at = c === 'siddur' ? ` · ${sid.length} piece${sid.length === 1 ? '' : 's'}` : from ? ` ${from}${to && to !== from ? '–' + to : ''}` : ch && ch !== 'all' ? ' ' + ch : '';
  const more = [o.vilna && 'Vilna daf', o.translation && 'English', o.rashi && sideName(c === 'gemara' ? book : '').en, o.tosafot && 'Tosafot'].filter(Boolean);
  return [hf ? haftTitle(hf) : book + at, ...(c === 'siddur' ? [] : more)].join(' · ');
}
function sheetNote(text, ok = true) { const e = $('sheet-note'); e.textContent = text; e.className = 'status ' + (ok ? 'ok' : 'warn'); }
/** The name offered for the page: the open sheet's while its text is still on the page, else what the page is. */
function syncSheets() {
  if (!$('sheet-menu')) return;
  const pg = pageNow(), open = sheetFind(sheetCur), can = !!pg && (pg.corpus !== 'siddur' || pg.sid.length > 0);
  if (!sheetTyped) $('sheet-name').value = !can ? '' : open && sheetSame(open.page, pg) ? open.name : printLabel();
  $('sheet-name').disabled = $('sheet-save').disabled = !can;
  $('sheet-name').placeholder = can ? 'Name this sheet' : 'Choose a text first';
  $('sheet-export').disabled = !sheets.length;
}
function sheetFill() {
  sheets.sort((a, b) => b.at - a.at);
  const row = s => {
    const div = document.createElement('div'), go = document.createElement('button'), del = document.createElement('button');
    div.className = 'sheet-row' + (s.id === sheetCur ? ' on' : '');
    go.type = del.type = 'button'; go.className = 'sheet-go'; del.className = 'sheet-del';
    const nm = document.createElement('span'), sub = document.createElement('span');
    nm.className = 'sheet-nm'; nm.textContent = s.name; nm.dir = 'auto'; sub.className = 'sheet-sub'; sub.textContent = sheetAbout(s.page);
    go.append(nm, sub); go.onclick = () => openSheet(s.id);
    del.textContent = '✕'; del.title = 'Delete ' + s.name; del.setAttribute('aria-label', del.title); del.onclick = e => { e.stopPropagation(); sheetDelete(s.id); };
    div.append(go, del);
    return div;
  };
  const none = document.createElement('div'); none.className = 'sheet-none'; none.textContent = 'No sheets yet. Choose a text, then click Save.';
  $('sheet-list').replaceChildren(...(sheets.length ? sheets.map(row) : [none]));
  syncSheets();
}
function sheetSave() {
  const name = sheetCleanName($('sheet-name').value), page = pageNow();
  if (!page) return;
  if (!name) { sheetNote('Type a name first.', false); $('sheet-name').focus(); return; }
  const twin = sheets.find(s => s.name.toLowerCase() === name.toLowerCase());
  if (twin && !confirm(`There is already a sheet called ${twin.name}.\n\nReplace it with the page on screen?`)) return;
  const s = twin || { id: stuId() };
  Object.assign(s, { name, at: Date.now(), page: tidyPage(page), ...stuSnap() });
  if (!twin) sheets.push(s);
  sheetCur = s.id; sheetTyped = false;
  const kept = sheetStore();
  sheetFill();
  if (!kept) sheetNote('This browser is not letting the app save, so the sheet is gone when the page closes.', false);
  else sheetNote($('opt-edit').checked ? 'Saved. Words you changed by hand are not kept in a sheet.' : '✓ Saved', !$('opt-edit').checked);
}
const openSheet = guard(async id => {
  const s = sheetFind(id); if (!s) return;
  $('sheet-menu').open = false;
  if (!stuFind(stuCur)) stuApply(s, false);
  if (!await openPage(s.page)) return;
  sheetCur = id; sheetTyped = false; sheetNote('');
  sheetFill();
  toast(stuName() ? `${s.name}, with ${stuName()}'s settings` : s.name, 'ok');
});
function sheetDelete(id) {
  const s = sheetFind(id);
  if (!s || !confirm(`Delete the sheet ${stuDot(s.name)}\n\nThe page on screen stays as it is.`)) return;
  sheets = sheets.filter(x => x !== s);
  if (sheetCur === id) sheetCur = '';
  sheetStore(); sheetFill(); sheetNote(stuDot('Deleted ' + s.name));
}
/** Adds a file's sheets. A name that is already here for another page gets a number, so nothing is lost. */
async function sheetImport(file) {
  let j = null;
  try { j = JSON.parse(await file.text()); } catch (e) { /* not a list of sheets */ }
  const list = j && Array.isArray(j.sheets) ? j.sheets : null;
  let n = 0;
  for (const x of list || []) {
    const s = tidySheet(x); if (!s) continue;
    const named = nm => sheets.find(y => y.name.toLowerCase() === nm.toLowerCase());
    const twin = named(s.name);
    if (twin && sheetSame(twin.page, s.page)) { Object.assign(twin, { ...s, id: twin.id }); n++; continue; }
    if (twin) { let k = 2; while (named(`${s.name} (${k})`)) k++; s.name += ` (${k})`; }
    sheets.push({ ...s, id: stuId() }); n++;
  }
  if (!n) { sheetNote(list ? 'No sheets found in that file.' : 'That file has no sheets in it.', false); return; }
  const kept = sheetStore(); sheetFill();
  sheetNote(kept ? `Loaded ${n} sheet${n > 1 ? 's' : ''}.` : 'This browser is not letting the app save them.', kept);
}
function initSheets() {
  if (!$('sheet-menu')) return;
  const saved = stuRead(SHEET_KEY);
  sheets = (saved && Array.isArray(saved.list) ? saved.list : []).map(tidySheet).filter(Boolean);
  $('sheet-menu').ontoggle = () => { if ($('sheet-menu').open) { sheetTyped = false; sheetNote(''); sheetFill(); } };
  $('sheet-name').oninput = () => { sheetTyped = true; };
  $('sheet-name').onkeydown = e => { if (e.key === 'Enter') sheetSave(); };
  $('sheet-menu').onkeydown = e => { if (e.key === 'Escape') { $('sheet-menu').open = false; $('sheet-menu').firstElementChild.focus(); } };
  $('sheet-save').onclick = sheetSave;
  $('sheet-export').onclick = () => {
    saveFile('Otiyot Press sheets.json', { app: 'Otiyot+ Press', kind: 'sheets', v: 1, sheets: sheets.map(({ id, ...s }) => s) });
    sheetNote(`Saving ${sheets.length} sheet${sheets.length > 1 ? 's' : ''} as "Otiyot Press sheets.json".`);
  };
  $('sheet-import').onclick = () => $('sheet-file').click();
  $('sheet-file').onchange = guard(async e => { const f = e.target.files[0]; e.target.value = ''; if (f) await sheetImport(f); });
  sheetFill();
}

/* ───────── Print for several students: the text on the page, once for each ticked student ───────── */
// Every ticked student gets the same text in their own saved settings, with their name on top, starting on a new page.
// The sheets are built in #class-print, off the screen, printed in one go, then thrown away; the page stays as it was.
let clsOn = 0;                  // how many students' sheets are ready to print
const clsSkip = new Set();      // the students unticked last time (until the page closes)
const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
function clsSync() {
  const boxes = [...$('cls-list').querySelectorAll('input')], n = boxes.filter(b => b.checked).length;
  $('cls-go').disabled = !n; $('cls-go').textContent = n ? `Print for ${n} student${n > 1 ? 's' : ''}` : 'Tick a student';
  $('cls-all').textContent = n === boxes.length ? 'Untick all' : 'Tick all';
  // The classes: a click ticks that class and no one else
  const on = new Set(boxes.filter(b => b.checked).map(b => b.value)), is = ids => ids.length === on.size && ids.every(id => on.has(id));
  const all = classes.filter(c => c.ids.length);
  $('cls-classes').replaceChildren(...(all.length ? [['Everyone', students.map(s => s.id)], ...all.map(c => [c.name, c.ids])] : []).map(([name, ids], i) =>
    clsChip(name, is(ids), () => { clsTick(ids); clsSync(); $('cls-classes').children[i].focus(); })));
}
/** Tick these students, and no others. */
function clsTick(ids) {
  students.forEach(s => clsSkip[ids.includes(s.id) ? 'delete' : 'add'](s.id));
  $('cls-list').querySelectorAll('input').forEach(b => { b.checked = !clsSkip.has(b.value); });
}
/** Who gets a sheet. With a class: its students are ticked. */
function clsOpen(classId) {
  const pg = pageNow(), src = pg ? getSource() : [], c = clsFind(classId);
  if (!src.length) { toast('Choose a text first', 'warn'); return false; }
  if (c) clsTick(c.ids);
  $('cls-what').textContent = printLabel() + ', each in their own settings.';
  $('cls-list').replaceChildren(...students.map(s => {
    const lab = document.createElement('label'), box = document.createElement('input'), name = document.createElement('span');
    lab.className = 'chk'; box.type = 'checkbox'; box.value = s.id; box.checked = !clsSkip.has(s.id); name.textContent = s.name;
    box.onchange = () => { clsSkip[box.checked ? 'delete' : 'add'](s.id); clsSync(); };
    lab.append(box, name);
    return lab;
  }));
  $('cls-overlay').classList.add('open');
  clsSync(); $('cls-go').focus();
  return true;
}
const clsClose = () => { $('cls-overlay').classList.remove('open'); };
/** Empty the students' sheets again (after printing, or when building them stopped). */
function clsEnd() {
  clsOn = 0; clsCols = {};
  $('class-print').replaceChildren(); $('dyn-class').textContent = ''; $('dyn').media = '';
  document.body.classList.remove('class-on');
}
/** One student's settings, ready to print: the lesson's shoresh, and a font this computer has. */
function clsForm(s) {
  const f = stuForm(s.id === stuCur ? stuSnap() : s), have = new Set([...$('font-picker').options].map(o => o.value));   // the picked student: as on screen
  f.R.sh.root = profiles.R.sh.root; f.L.sh.root = profiles.L.sh.root || profiles.R.sh.root;
  for (const p of [f.R, f.L]) {
    if (!have.has(p.font)) p.font = realFont(DYSLEX_FONT);
    if (p.nk.font && !have.has(p.nk.font)) p.nk.font = '';
  }
  return { name: s.name, ...f };
}
/** A column's font, size and spacing. */
function paneVars(pane, p) { for (const [k, v] of [['--fs', p.fs + 'pt'], ['--ls', p.ls + 'px'], ['--hf', p.font], ['--ws', wordGap(p)], ['--lh', p.lh]]) pane.style.setProperty(k, v); }
async function clsBuild(list, step) {
  const daf = corpus === 'gemara' && showVilna, src = daf ? null : getSource(), title = printLabel(), book = curItem().title;
  const labels = daf ? vilnaLabels() : null, box = $('class-print'), css = sheetSet.bw ? [BW_INK.replaceAll('.v', '#class-print .v')] : [];
  const words = sheetSet.words ? wordList().filter(x => x.on) : [];
  for (const [i, f] of list.entries()) {
    step(i);
    await frame();
    const cols = f.tikkun && !daf ? ['R', 'L'] : ['R'], used = cols.flatMap(c => [f[c].font, nkFontOf(f[c])]).filter(Boolean);
    await Promise.all(used.map(n => document.fonts.load(`16px "${n}"`, 'אבג').catch(() => {})));
    const one = document.createElement('div'), head = document.createElement('div'), page = document.createElement('section');
    one.className = 'class-one' + (daf ? ' class-daf' : ''); one.id = 'cls-' + i;
    head.className = 'print-title'; head.textContent = f.name;
    page.className = 'viewer' + (daf ? ' vilna-mode' : cols.length > 1 ? ' tikkun' : '');
    box.append(one);
    if (words.length && wordsOnly) { one.append(page); wordPage(words, f, i + 'w', title, f.name, page); page.remove(); continue; }
    if (daf && !sheetSet.name) one.append(head);
    one.append(page);
    if (daf) {
      page.innerHTML = await VilnaGemara.buildVilnaRange(book, labels, await vilnaOptsFor(f.R));
      css.push(sideCSS('R', sheetForm(f.R), `#cls-${i} .vilna-daf `));
      applyRootDaf(page, f.R);
      const first = page.querySelector('.vilna-daf-header');
      if (first && sheetSet.name) first.after(sheetHead('', f.name));
      $('dyn-class').textContent = css.join('');
      if (words.length) wordPage(words, f, i + 'w', title, f.name, page);
      continue;
    }
    for (const job of pageJobs(cols, src, f)) {
      const id = i + job.id, p = f[job.id], pane = document.createElement('div');
      clsCols[id] = p;
      pane.className = 'pane'; pane.id = 'pane-' + id;
      paneVars(pane, p);
      pane.innerHTML = job.pieces.map(f => f()).join('');
      page.append(pane);
      css.push(sideCSS(id, sheetForm(p)));
      $('dyn-class').textContent = css.join('');
      if (p.sh.on && p.sh.root) applyRoot(id);
      if (sheetSet.shem) shemOn(pane, p);
    }
    verifyOverlays(page);
    flowBlocks(page);
    const panes = [...page.querySelectorAll('.pane')];
    if ((sheetSet.lines || sheetSet.count) && panes.length === 1) numberLines(panes[0]);
    page.before(sheetHead(title, f.name));
    if (words.length) wordPage(words, f, i + 'w', title, f.name, page);
  }
  if (daf) { await frame(); await document.fonts.ready; await frame(); }   // the daf engine settles its lines a moment after they are placed
}
const clsPrint = guard(async () => {
  const ids = new Set([...$('cls-list').querySelectorAll('input')].filter(b => b.checked).map(b => b.value));
  const list = students.filter(s => ids.has(s.id)).map(clsForm); if (!list.length) return;
  const go = $('cls-go'), text = $('cls-overlay').querySelectorAll('button, input');
  await wordsReady();
  if (!printBigOk(list)) return;
  text.forEach(b => { b.disabled = true; });
  try {
    clsEnd();
    await clsBuild(list, i => { go.textContent = `Getting ready: ${i + 1} of ${list.length}`; });
    clsOn = list.length;
    document.body.classList.add('class-on');
    clsClose();
    window.print();
  } catch (e) { clsEnd(); throw e; } finally { text.forEach(b => { b.disabled = false; }); clsSync(); }
});
function initClassPrint() {
  if (!$('cls-overlay')) return;
  $('btn-print-class').onclick = () => clsOpen();
  $('stu-class').onclick = () => { if (clsOpen(clsView)) stuClose(), $('cls-go').focus(); };
  $('cls-close').onclick = clsClose;
  $('cls-edit').onclick = () => { clsClose(); stuOpen(); };
  $('cls-overlay').onclick = e => { if (e.target.id === 'cls-overlay') clsClose(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('cls-overlay').classList.contains('open')) clsClose(); });
  $('cls-all').onclick = () => {
    const boxes = [...$('cls-list').querySelectorAll('input')], on = !boxes.every(b => b.checked);
    boxes.forEach(b => { b.checked = on; clsSkip[on ? 'delete' : 'add'](b.value); });
    clsSync();
  };
  $('cls-go').onclick = clsPrint;
}

/* ───────── The printed sheet: name and date, line numbers, word count, word list, black and white, Hashem's name ───────── */
// The teacher's switches (the arrow beside Print), the same for every text and student. They are for paper only: put on
// just before printing (sheetOn) or on each student's sheet (clsBuild), and taken off after (sheetOff).
const PRINT_KEY = 'otiyot-press.print';
// nk, tp: the vowels or tropes that get a mark in black and white, one for each look ('' = that look is free).
// same: all of them get the grey block instead, as many as the teacher picks (all; until then, the same three)
const sheetSet = { name: false, lines: false, count: false, words: false, bw: false, shem: false, nk: ['kamatz', 'patach', 'segol'], tp: ['etnachta', 'zaqef_q', 'tipcha'], same: false, all: { nk: null, tp: null } };
const samePick = kind => sheetSet.all[kind] || sheetSet[kind].filter(Boolean);
const BW_LOOK = ['background-color:rgba(0,0,0,.23)', 'outline:max(1px,.05em) solid #000', 'border-bottom:.13em solid #000;margin-bottom:-.13em'];   // a grey block, a box, a line under
// All the same: the grey block with a thin gap at its sides, so letters beside each other stay apart
const BW_SAME = 'background:linear-gradient(rgba(0,0,0,.23),rgba(0,0,0,.23)) center/calc(100% - .08em) 100% no-repeat';
const bwLook = i => sheetSet.same ? BW_SAME : BW_LOOK[i];
const BW_INK = '.viewer,.vilna-daf{--ink:#000;color:#000!important}';
/** Black and white: [[vowel or trope, its look]]. A column already narrowed down to three colours or fewer keeps those;
 *  any other gets the teacher's three, or with one mark for all, every one the teacher picked. */
function bwMarks(p) {
  const kind = p.content !== 'full' ? '' : p.nk.on ? 'nk' : p.tp.on ? 'tp' : ''; if (!kind) return [];
  const on = (kind === 'tp' ? TROPES : p.nk.advanced ? NIKUD : NIKUD_BASE).map(n => n.k).filter(k => (p[kind].keys[k] || {}).on);
  if (on.length <= BW_LOOK.length) return on.map((k, i) => [k, sheetSet.same ? 0 : i]);
  if (sheetSet.same) return samePick(kind).filter(k => on.includes(k)).map(k => [k, 0]);
  return sheetSet[kind].map((k, i) => [k, i]).filter(([k]) => on.includes(k));
}
/** A column's settings as they go on the sheet. In black and white every highlight is a mark around the letter or the word. */
const sheetForm = p => !sheetSet.bw ? p : { ...p, nk: { ...p.nk, mode: 'block' }, tp: { ...p.tp, mode: p.tp.mode === 'mark' ? 'letter' : p.tp.mode }, bw: bwMarks(p) };
/** The marks (sideCSS, for a sheetForm in black and white). */
function bwCSS(pre, p, fit) {
  const what = p.nk.on ? '.c.k-' : p.tp.mode === 'char' ? '.w.tp-' : '.c.tp-';
  let css = p.bw.map(([k, i]) => {
    const at = pre + what + k;
    // With a Niqqud font a letter is a grid as tall as the line: its mark goes on a band as tall as the text
    return !fit ? `${at}{${bwLook(i)}}` : `${at}:not(.ob){${bwLook(i)}}` +
      `${at}.ob::before{content:"";grid-area:1/1;align-self:center;justify-self:stretch;height:${fit.box.toFixed(3)}em;${bwLook(i)}}`;
  }).join('');
  if (p.sh.on && p.sh.root) css += p.sh.mode === 'bar' ? `${pre}:is(.c,.vl-ch).sh{background-image:linear-gradient(to top,#000 .16em,transparent .16em)}`
    : p.sh.mode === 'char' ? `${pre}:is(.c,.vl-ch).sh{${BW_LOOK[0]}}` : `${pre}:is(.w,.vl-ch).rm{${BW_LOOK[0]}}`;
  return css;
}
/** The top of a sheet: its title, and a line for the name and the date. */
function sheetHead(title, name) {
  const el = document.createElement('div');
  el.className = 'sheet-head';
  if (title) { const t = document.createElement('div'); t.className = 'print-title'; t.textContent = title + (name && !sheetSet.name ? ' — ' + name : ''); el.append(t); }
  if (sheetSet.name) {
    const row = document.createElement('div'); row.className = 'sheet-name';
    row.innerHTML = `<span>Name<b>${esc(name || '')}</b></span><span>Date<b></b></span>`;
    el.append(row);
  }
  return el;
}
/* The word list: an extra page with the text's hard words (hardWords), in boxes, with three circles to tick. */
const WORDS_ON = 18, WORDS_MAX = 30;
let wordsFor = '', wordPick = new Map(), wordsOnly = false;   // the page the teacher's clicks belong to; the words put in or taken out; no text, only the list
/** The daf's own data has no niqqud: its words come from the Gemara text, which must be loaded first. */
const wordsReady = async () => { if (sheetSet.words && corpus === 'gemara' && showVilna && chapters.length) await VilnaGemara.LocalData.loadBookText(curItem().title).catch(() => {}); };
/** The words on offer for this page, in the order of the text: [{ w, key, on }]. */
function wordList() {
  const daf = corpus === 'gemara' && showVilna, at = printLabel(); let lines = [];
  if (at !== wordsFor) { wordsFor = at; wordPick = new Map(); wordsOnly = false; }
  if (!at || !chapters.length) return [];
  if (daf) {
    const D = VilnaGemara.LocalData, j = D._jsonCache.get(D.gemaraUrl(curItem().title));
    if (!j) return [];
    lines = vilnaLabels(true).flatMap(l => (j.text || j.he || [])[D.dafIndex(l)] || []);
  } else lines = getSource().flatMap(c => (c.verses || []).flatMap(v => corpus === 'siddur' ? siddurRuns(v, c.plain).filter(r => r[0] === 't').map(r => r[1]) : [v]));
  return hardWords(lines.flatMap(l => cleanVerse(String(l)).match(WORD_RE) || []), WORDS_ON, WORDS_MAX).map(x => ({ ...x, on: wordPick.has(x.key) ? wordPick.get(x.key) : x.on }));
}
/** The word page in a student's settings, put after `node`. id: its column's name, for the styles. */
function wordPage(words, f, id, title, name, node) {
  const p = [f.R, f.L].find(x => x && x.content === 'full') || f.R, page = document.createElement('section'), pane = document.createElement('div'), css = document.createElement('style');
  clsCols[id] = p;
  useAdvancedNikud = !!p.nk.advanced; useNkFont = !!nkFontOf(p); tanachMarks = corpus === 'tanach';
  page.className = 'viewer word-page'; pane.className = 'pane'; pane.id = 'pane-' + id;
  paneVars(pane, p);
  pane.innerHTML = words.map(x => `<div class="wp-box"><div class="wp-word">${wordHTML(p.content === 'full' ? x.w : x.w.replace(STAM_RE, ''))}</div><i></i><i></i><i></i></div>`).join('');
  css.textContent = sideCSS(id, sheetForm(p)) + (sheetSet.bw ? '.word-page{--ink:#000;color:#000!important}' : '');
  page.append(css, sheetHead('Word list · ' + title, name), pane);
  node.after(page);
  if (p.sh.on && p.sh.root) applyRoot(id);
  // The words as big as one sheet allows, with as many boxes in a row as the longest word leaves room for (three at most)
  const all = [...pane.querySelectorAll('.w')];
  for (const size of [36, 32, 28, 25, 22, 20]) {
    pane.style.setProperty('--fs', size + 'pt');
    pane.style.setProperty('--cols', Math.max(1, Math.min(3, Math.floor(750 / (Math.max(...all.map(w => w.getBoundingClientRect().width)) + 34)))));
    if (pane.offsetHeight < 870) break;
  }
  verifyOverlays(page);
}
/** Hashem's name as ה׳ in a column, remembering each word as it was. */
let shemWas = [];
function shemOn(pane, p) {
  useAdvancedNikud = !!p.nk.advanced; useNkFont = !!nkFontOf(p); tanachMarks = corpus === 'tanach';
  const box = document.createElement('div');
  // Letters only: the vowels that tell אֲדֹנָי from אֲדֹנִי are in the Tanach text itself
  const pointed = w => {
    const at = w.closest('[data-v]'), [lab, i] = at ? at.dataset.v.split(/:(?=\d+$)/) : [], c = at && chapters.find(x => String(x.label) === lab);
    return c && (cleanVerse(c.verses[c.verseNums ? c.verseNums.indexOf(+i + 1) : +i] || '').match(WORD_RE) || [])[[...at.querySelectorAll('.w')].indexOf(w)];
  };
  pane.querySelectorAll('.w[data-c*="יהוה"],.w[data-c*="אדני"],.w[data-c*="אלה"],.w[data-c*="אלוה"],.w[data-c$="יי"]').forEach(w => {
    const word = [...w.children].map(c => (c.querySelector(':scope > .nk-full') || c).textContent).join('');
    const full = p.content !== 'full' && w.dataset.c.endsWith('אדני') && pointed(w);
    const to = full ? shemWord(full) && shemWord(word, true) : shemWord(word, corpus === 'siddur'); if (!to) return;
    box.innerHTML = wordHTML(to.w);
    const n = box.firstChild;
    if (w.classList.contains('rm')) n.classList.add('rm');
    if (!to.end) [...w.children].forEach((c, i) => { if (c.classList.contains('sh') && n.children[i]) n.children[i].classList.add('sh'); });
    if (to.end) n.append(to.end);
    shemWas.push([n, w]); w.replaceWith(n);
  });
}
/** Number the lines of a column and count their words, as they will be on paper: laid out at the width of the narrower sheet (A4),
 *  each line that wraps is kept as it is with a line break, and each line with words from the text gets its number at its start
 *  and the words so far at its end. */
const LN_SKIP = '.ch, .sid-h, .pasuk-rashi, .pasuk-tosafot, .tr-block, .rashi-en, .layer-label', LN_SCREEN = '.range-banner, .pdf-page-end, .virt-page-end, .side-tag';
const LN_JOIN = /^[\[\](״"”“׳'’‘\u0591-\u05BD\u05C7\u200D-\u200F\u2011]+$/;   // signs inside one word: רש״י, שֶׁ״מִּשְׁפָּטֶיךָ (a makaf joins two words)
function numberLines(pane) {
  const v = pane.closest('.viewer'), range = document.createRange(), lines = [];
  pane.classList.add('ln-on', 'ln-fit'); v.classList.add('measuring-pages');
  pane.classList.toggle('ln-no', sheetSet.lines); pane.classList.toggle('ln-wc', sheetSet.count);
  const em = parseFloat(getComputedStyle(pane).fontSize);
  let last = null, fresh = true;   // fresh: a new block or a line break, so this line starts here by itself
  const add = (node, r, at) => {
    if (!r || !r.width) return;
    const mid = (r.top + r.bottom) / 2;
    if (fresh || last == null || mid > last + em) lines.push({ node, at, fresh, words: 0 });
    fresh = false; last = mid;
    if (at != null || !node.classList.contains('w')) return;
    const gap = node.previousSibling, before = gap && gap.nodeType === 3 && LN_JOIN.test(gap.data) && gap.previousSibling, l = lines[lines.length - 1];
    l.text = true;
    if (!(before && before.nodeType === 1 && before.matches('.w'))) l.words++;
  };
  (function look(el) {
    for (const n of el.childNodes) {
      if (n.nodeType === 3) for (const m of n.data.matchAll(/\S+/g)) { range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length); add(n, range.getClientRects()[0], m.index); }
      else if (n.nodeType !== 1 || n.matches(LN_SCREEN)) continue;
      else if (n.nodeName === 'BR' || n.matches(LN_SKIP)) fresh = true;
      else if (n.matches('.w, .vn, .parasha-gap')) add(n, n.getClientRects()[0]);
      else { const block = n.nodeName !== 'SPAN'; fresh ||= block; look(n); fresh ||= block; }
    }
  })(pane);
  let no = lines.filter(l => l.text).length, sum = lines.reduce((n, l) => n + l.words, 0);
  const put = (at, cls, n) => { const s = document.createElement('span'); s.className = cls; s.innerHTML = `<i>${n}</i>`; at.before(s); };
  for (const l of lines.reverse()) {   // from the end, so the places in a text stay right
    const at = l.at ? l.node.splitText(l.at) : l.node;
    if (!l.fresh) { const br = document.createElement('br'); br.className = 'ln-br'; at.before(br); }
    if (!l.text) continue;
    if (sheetSet.lines) put(at, 'ln', no--);
    if (sheetSet.count) { put(at, sum > 9999 ? 'ln wc long' : 'ln wc', sum); sum -= l.words; }
  }
  pane.classList.remove('ln-fit'); v.classList.remove('measuring-pages');
}
/** Just before printing the page on screen: everything that is only for the paper. */
function sheetOn(v) {
  const title = printLabel(), daf = v.classList.contains('vilna-mode'), ids = tikkun && !daf ? ['R', 'L'] : ['R'];
  if (!title || (daf ? !v.querySelector('.vilna-daf') : !ids.every(id => $('pane-' + id)))) return;
  if (!daf) {
    if (sheetSet.shem) { ids.forEach(id => shemOn($('pane-' + id), profiles[id])); verifyOverlays(v); }
    flowBlocks(v);
    if ((sheetSet.lines || sheetSet.count) && ids.length === 1) numberLines($('pane-R'));
  }
  const words = sheetSet.words ? wordList().filter(x => x.on) : [], only = words.length > 0 && wordsOnly;
  if (sheetSet.bw) {
    $('dyn').media = 'screen';   // the colours stay on the screen
    $('dyn-print').textContent = ids.map(id => sideCSS(id, sheetForm(profiles[id]))).join('') + sideCSS('R', sheetForm(profiles.R), '.vilna-daf ') + BW_INK;
  }
  if (words.length) wordPage(words, { R: profiles.R, L: tikkun && profiles.L }, 'Rw', title, stuName(), v);
  v.classList.toggle('not-printed', only);
  if (only) return;
  const head = sheetHead(daf ? '' : title, stuName());
  if (!daf) v.before(head);
  else if (sheetSet.name) { v.querySelector('.vilna-daf-header').after(head); document.body.classList.add('sheet-measure'); VilnaGemara.printFit(); document.body.classList.remove('sheet-measure'); }
}
/** After printing: the page as it was (v: null when it is drawn again anyway). */
function sheetOff(v) {
  $('dyn-print').textContent = ''; $('dyn').media = '';
  const was = shemWas; shemWas = [];
  if (!clsOn) clsCols = {};
  $('text-viewer').classList.remove('not-printed');
  if (!v) return;
  was.forEach(([n, w]) => n.replaceWith(w));
  const nums = v.querySelectorAll('.ln, .ln-br');
  if (nums.length) { nums.forEach(e => e.remove()); v.querySelectorAll('.ln-on').forEach(e => { e.classList.remove('ln-on', 'ln-no', 'ln-wc'); e.normalize(); }); }
  flowBlocksOff(v);
}
const SHEET_ON = ['name', 'lines', 'count', 'words', 'bw', 'shem'];
/** The switches, the words of the word list, and in black and white which vowels (or tropes) get a mark, three kinds or one. */
function sheetSync() {
  const p = P(), daf = corpus === 'gemara' && showVilna, two = tikkun && !daf;
  for (const k of SHEET_ON) $('pr-' + k).checked = sheetSet[k];
  const noLines = daf ? 'Not on the Vilna daf' : two ? 'Not in Tikkun mode' : '', off = { lines: noLines, count: noLines, shem: daf ? 'Not on the Vilna daf' : '' };
  for (const k in off) { $('pr-' + k).disabled = !!off[k]; $('pr-' + k + '-note').textContent = off[k] || $('pr-' + k + '-note').dataset.t; }
  $('pr-words-more').hidden = !sheetSet.words;
  if (sheetSet.words) {
    const list = wordList(), n = list.filter(x => x.on).length, at = [...$('pr-words-pick').children].indexOf(document.activeElement);
    $('pr-words-tip').textContent = list.length ? `${n} word${n === 1 ? '' : 's'}. Click a word to put it in or take it out.` : 'No words with niqqud on this page.';
    $('pr-only').checked = wordsOnly; $('pr-only').disabled = !n;
    $('pr-words-pick').replaceChildren(...list.map(x => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bw-chip'; b.setAttribute('aria-pressed', String(x.on));
      b.innerHTML = `<span class="key-let">${esc(x.w)}</span>`; b.onclick = () => { wordPick.set(x.key, !x.on); sheetSync(); };
      return b;
    }));
    if (at >= 0 && $('pr-words-pick').children[at]) $('pr-words-pick').children[at].focus();
  }
  const kind = p.content !== 'full' ? '' : p.nk.on ? 'nk' : p.tp.on ? 'tp' : '', box = $('pr-bw-pick'), tip = $('pr-bw-tip');
  box.hidden = tip.hidden = !sheetSet.bw; $('pr-bw-how').hidden = !sheetSet.bw || !kind;
  if (!sheetSet.bw) return;
  const same = sheetSet.same; setSeg('pr-bw-how', same ? 'same' : 'three');
  for (const b of $('pr-bw-how').children) b.setAttribute('aria-pressed', String(b.classList.contains('active')));
  const pane = $('pane-R'), here = k => !pane || !pane.querySelector('.w') || pane.querySelector('.tp-' + k);
  const list = !kind ? [] : kind === 'nk' ? (p.nk.advanced ? NIKUD : NIKUD_BASE).filter(n => p.nk.keys[n.k].on) : TROPES.filter(t => p.tp.keys[t.k].on && (here(t.k) || sheetSet.tp.includes(t.k)));
  const marks = new Map(kind ? bwMarks(p) : []), fixed = list.length <= BW_LOOK.length, full = !same && marks.size >= BW_LOOK.length;
  tip.textContent = !kind ? (p.sh.on ? 'The words of the shoresh get a grey block.' : 'No colours are on, so there is nothing to mark.')
    : fixed ? 'Only these colours are on, so each one gets a mark.' : same ? 'They all get the same grey block. Pick as many as you like.' : full ? 'Up to 3 at a time. Turn one off to pick another.' : 'Pick up to 3.';
  box.replaceChildren(...list.map(n => {
    const b = document.createElement('button'), s = document.createElement('span'), i = marks.get(n.k);
    b.type = 'button'; b.className = 'bw-chip'; b.setAttribute('aria-pressed', String(i != null)); b.disabled = fixed || (full && i == null);
    s.className = 'key-let'; s.textContent = 'ב' + n.m; if (i != null) s.style.cssText = bwLook(i);
    b.append(s, n.n);
    b.onclick = () => {
      const set = sheetSet[kind];
      if (same) sheetSet.all[kind] = i != null ? samePick(kind).filter(k => k !== n.k) : [...samePick(kind), n.k];
      else if (i != null) set[i] = '';
      else { const free = set.findIndex((k, j) => ![...marks.values()].includes(j)); set[free] = n.k; }
      sheetKeep(); $('pr-bw-pick').children[list.indexOf(n)].focus();
    };
    return b;
  }));
  if (!same || !kind || fixed) return;
  // One click for all of them, and one more for the usual three
  const b = document.createElement('button'), every = list.every(n => marks.has(n.k));
  b.type = 'button'; b.className = 'bw-chip'; b.id = 'pr-bw-all'; b.textContent = kind === 'nk' ? 'All vowels' : 'All tropes'; b.setAttribute('aria-pressed', String(every));
  b.onclick = () => { sheetSet.all[kind] = every ? null : (kind === 'nk' ? NIKUD : TROPES).map(n => n.k); sheetKeep(); $('pr-bw-all').focus(); };
  box.append(b);
}
const sheetKeep = () => { stuWrite(PRINT_KEY, sheetSet); sheetSync(); };
function initSheetSet() {
  const menu = $('print-menu'), s = stuRead(PRINT_KEY) || {}; if (!menu) return;
  for (const k of SHEET_ON) {
    if (typeof s[k] === 'boolean') sheetSet[k] = s[k];
    $('pr-' + k).onchange = async e => { sheetSet[k] = e.target.checked; if (k === 'words') await wordsReady(); sheetKeep(); };
  }
  for (const [k, list] of [['nk', NIKUD], ['tp', TROPES]]) if (Array.isArray(s[k])) sheetSet[k] = BW_LOOK.map((_, i) => list.some(n => n.k === s[k][i]) ? s[k][i] : '');
  sheetSet.same = s.same === true;
  for (const [k, list] of [['nk', NIKUD], ['tp', TROPES]]) if (s.all && Array.isArray(s.all[k])) sheetSet.all[k] = list.map(n => n.k).filter(x => s.all[k].includes(x));
  seg('pr-bw-how', m => { sheetSet.same = m === 'same'; sheetKeep(); });
  $('pr-only').onchange = e => { wordsOnly = e.target.checked; };
  menu.ontoggle = async () => { if (menu.open) { await wordsReady(); sheetSync(); } };
  menu.onkeydown = e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } };
  sheetSync();
}

/* ───────── Tikkun mode: two sides, and which one the settings change ───────── */
// The left side's Sefer Torah font: the first of these that is loaded
const SCROLL_FONTS = ['Ashkenaz Torah.otf', 'Shlomo Stam.otf', 'Torah no crown.otf', 'Sefarad Torah.otf'];
const scrollFont = () => (SCROLL_FONTS.map(f => fonts.find(x => x.file === f)).find(Boolean) || {}).name || 'UserFont_Ashkenaz_Torah_otf';   // before the fonts are loaded too
/** Two sides' settings are the same, as two saved students would be (the searched shoresh doesn't count). */
const sameSides = (a, b) => { const f = stuForm({ R: a, L: b }); return JSON.stringify(f.R) === JSON.stringify(f.L); };
const SIDE_ROWS = ['row-font', 'row-size', 'row-spacing', 'row-niqqud', 'row-shoresh', 'row-trope'];
/** Frame the side the settings change, name each side on the page, and mark each setting card
 *  with its side. Runs with every applyStyles(). */
function syncSideUI() {
  const both = tikkun && bothSides;
  ['R', 'L'].forEach(id => {
    const pane = $('pane-' + id); if (!pane) return;
    const on = tikkun && (both || side === id);
    pane.classList.toggle('picked', on);
    const tag = pane.querySelector(':scope > .side-tag');
    if (tag) {
      tag.textContent = (id === 'R' ? 'Right side' : 'Left side') +
        (both ? ' · Changing both sides' : on ? ' · Changing this side' : ' · Click to change it');
      tag.setAttribute('aria-pressed', String(on));
    }
  });
  const chip = !tikkun ? '' : both ? 'Both sides' : side === 'R' ? 'Right side' : 'Left side';
  document.querySelectorAll('.side-chip').forEach(c => { c.textContent = chip; c.hidden = !chip; });
  const differ = both && !sameSides(profiles.R, profiles.L), note = $('side-note');
  if (note) { note.hidden = !differ; note.textContent = differ ? 'The two sides are different. A change here goes to both.' : ''; }
  if ($('side-copy')) $('side-copy').hidden = both;
  // Under "Both", a font the two sides don't share shows no single font
  const sel = $('font-picker');
  let mixed = sel.querySelector('option[data-mixed]');
  if (both && profiles.R.font !== profiles.L.font) {
    if (!mixed) { mixed = new Option('One on each side', ''); mixed.dataset.mixed = '1'; mixed.disabled = true; sel.prepend(mixed); }
    mixed.selected = true;
  } else if (mixed) { mixed.remove(); sel.value = profiles[side].font; }
  if (both && profiles.R.content !== profiles.L.content) setSeg('content-seg', '');
}
/** The left side of a Tikkun: the right side's text as only letters, in a Sefer Torah font, with no highlight. */
function tikkunLeft(R) {
  const L = structuredClone(R);
  L.content = 'stam'; L.font = scrollFont(); L.nk.on = L.sh.on = L.tp.on = false;
  return L;
}
const tikkunReset = () => { profiles.R.content = 'full'; profiles.L = tikkunLeft(profiles.R); };
// The size and spacing the two sides had in common: they stay in step while only one side shows
const STEP_KEYS = ['fs', 'ls', 'wa', 'ws', 'lh'];
let inStep = [];
const noteStep = () => { inStep = STEP_KEYS.filter(k => profiles.L[k] === profiles.R[k]); };
/** Turn Tikkun mode on or off. On: the two sides as they were left, or the usual ones (right: niqqud and trope, left:
 *  only the letters) when the left side was never set up. The settings change the right side first. */
function setTikkun(on) {
  if (!on) noteStep();
  else if (sameSides(profiles.L, newProfile()) || sameSides(profiles.L, profiles.R)) tikkunReset();
  else inStep.forEach(k => { profiles.L[k] = profiles.R[k]; });
  tikkun = on; side = 'R'; bothSides = false;
  $('side-card').style.display = on ? '' : 'none';
  $('btn-tikkun').setAttribute('aria-pressed', String(on));
  _wordCache.clear(); _textHtmlCache.clear();
  loadControls(); render();
}

/** Show which tab is open, to the eye and to a screen reader. */
function markTab(c) {
  document.querySelectorAll('.tab').forEach(x => { const on = x.dataset.c === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on); });
}
/** Go to a tab (Tanach, Mishna, Gemara, Siddur): nothing chosen there yet. */
function showTab(c) {
  corpus = c; haftNow = null;
  markTab(c);
  chapters = [];
  rashiChapters = null;
  translationChapters = null;
  pasukRange = null; siddurSel = new Set();
  if ($('range-from')) $('range-from').value = '';
  if ($('range-to')) $('range-to').value = '';
  if ($('pasuk-range')) $('pasuk-range').value = '';
  if ($('opt-translation')) { $('opt-translation').checked = false; }
  if ($('opt-rashi')) { $('opt-rashi').checked = false; }
  if ($('opt-rashi-en')) { $('opt-rashi-en').checked = false; }
  if ($('opt-tosafot')) { $('opt-tosafot').checked = false; }
  showTranslation = false; showRashi = false; showRashiEn = false; showTosafot = false; /* showVilna persists */
  rashiEnChapters = null; tosafotChapters = null;
  const chapSel = $('select-chapter');
  if (chapSel) chapSel.innerHTML = '<option value="">Chapter</option>';
  updateTanachToolsVisibility();
  fillSections();
  // fillBooks (via fillSections) calls render() to clear stale text
}
function init() {
  initPicker();
  panel('sp-strip', 'sp-panel', 'sp-chev'); panel('nk-strip', 'nk-panel', 'nk-chev'); panel('sh-strip', 'sh-panel', 'sh-chev'); panel('tp-strip', 'tp-panel', 'tp-chev');
  // Only one of Niqqud / Shoresh / Trope highlighting can be on at a time
  $('nk-on').onchange = e => setHighlight('nk', e.target.checked);
  $('sh-on').onchange = e => setHighlight('sh', e.target.checked);
  $('tp-on').onchange = e => setHighlight('tp', e.target.checked);
  if ($('nk-advanced')) {
    const syncAdvUI = (on) => {
      const rows = $('nk-adv-rows');
      const foot = rows && rows.closest('.nk-adv-footer');
      if (rows) rows.hidden = !on;
      if (foot) foot.classList.toggle('is-on', !!on);
    };
    $('nk-advanced').onchange = e => {
      const p = P();
      p.nk.advanced = e.target.checked;
      // Ensure all advanced keys exist (older profiles / first run)
      NIKUD_ADV.forEach(n => {
        if (!p.nk.keys[n.k]) p.nk.keys[n.k] = { on: true, color: n.c };
      });
      useAdvancedNikud = p.nk.advanced;
      syncAdvUI(p.nk.advanced);
      _wordCache.clear();
      _textHtmlCache.clear();
      buildNikud();
      render();
      applyStyles();
    };
    // Initial state
    syncAdvUI(!!P().nk.advanced);
  }
  $('nk-all-on').onclick = () => setAll(true); $('nk-all-off').onclick = () => setAll(false);
  // Niqqud font: adds or drops the vowel-font layers, so the page is rebuilt
  if ($('nk-font')) $('nk-font').onchange = e => { P().nk.font = e.target.value; render(); };
  if ($('tp-all-on')) $('tp-all-on').onclick = () => setAllTropes(true);
  if ($('tp-all-off')) $('tp-all-off').onclick = () => setAllTropes(false);
  seg('nk-mode', m => {
    P().nk.mode = m;
    // Slider shows the opacity for the active mode (block vs niqqud-only are independent)
    const op = nkOp(P());
    $('nk-op').value = op;
    $('nk-op-val').textContent = op + '%';
    applyStyles();
  });
  seg('sh-mode', m => {
    P().sh.mode = m;
    const op = shOp(P());
    $('sh-op').value = op;
    $('sh-op-val').textContent = op + '%';
    applyStyles();
  });
  seg('tp-mode', m => {
    P().tp.mode = m;
    const op = tpOp(P());
    $('tp-op').value = op;
    $('tp-op-val').textContent = op + '%';
    applyStyles();
  });
  $('nk-op').oninput = e => {
    const v = +e.target.value;
    if (P().nk.mode === 'char') P().nk.charOp = v; else P().nk.op = v;
    $('nk-op-val').textContent = v + '%';
    applyStylesSoon();
  };
  $('sh-op').oninput = e => {
    const v = +e.target.value;
    if (P().sh.mode === 'char') P().sh.charOp = v;
    else if (P().sh.mode === 'bar') P().sh.barOp = v;
    else P().sh.op = v;
    $('sh-op-val').textContent = v + '%';
    applyStylesSoon();
  };
  $('tp-op').oninput = e => {
    const v = +e.target.value;
    if (P().tp.mode === 'mark') P().tp.markOp = v; else P().tp.op = v;
    $('tp-op-val').textContent = v + '%';
    applyStylesSoon();
  };

  // Shoresh search: typing a root turns the highlight on and marks it in the active column only.
  // Each tikkun column has its own independent root / colour / mode.
  // Debounced so large perakim stay snappy while you type.
  const debouncedRootUpdate = debounce(() => {
    updateCount();
    applyStyles();
  }, 120);
  const debouncedShSuggest = debounce(q => renderShSuggest(q), 80);
  $('sh-root').oninput = e => {
    const p = P(); p.sh.root = e.target.value;
    if (e.target.value.trim() && !p.sh.on) setHighlight('sh', true);
    debouncedRootUpdate();
    debouncedShSuggest(e.target.value);
  };
  $('sh-root').onkeydown = e => {
    const box = $('sh-suggest');
    if (!box || box.hidden) {
      if (e.key === 'Escape') closeShSuggest();
      return;
    }
    const items = [...box.querySelectorAll('.sh-suggest-item')];
    if (!items.length) {
      if (e.key === 'Escape') closeShSuggest();
      return;
    }
    let i = items.findIndex(el => el.classList.contains('active'));
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (i >= 0) items[i].classList.remove('active');
      i = (i + 1) % items.length;
      items[i].classList.add('active');
      items[i].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (i >= 0) items[i].classList.remove('active');
      i = (i - 1 + items.length) % items.length;
      items[i].classList.add('active');
      items[i].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const pick = items[i >= 0 ? i : 0];
      if (pick) pickShSuggest(pick.dataset.r);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeShSuggest();
    }
  };
  $('sh-root').onblur = () => {
    // Delay so a click on a suggestion still registers
    setTimeout(closeShSuggest, 150);
  };
  $('sh-suggest').onmousedown = e => {
    // Prevent input blur from firing before click
    e.preventDefault();
    const item = e.target.closest('.sh-suggest-item');
    if (item && item.dataset.r) pickShSuggest(item.dataset.r);
  };
  $('root-search-results').onclick = e => {
    const d = e.target.closest('[data-r]'); if (!d) return;
    P().sh.root = d.dataset.r; setHighlight('sh', true);
    loadControls(); // refreshes the input + re-applies highlight for the active side
  };

  let _lsVilnaTimer = null;
  const pageMarksSoon = debounce(() => markPdfPageBreaks(), 300);   // the "PDF page ends" marks follow the new size
  const applyLs = (v) => {
    P().ls = +v;
    syncSpacing(); applyStylesSoon(); pageMarksSoon();
    // Vilna paints letter-spacing inline — rebuild daf after a short debounce
    if (corpus === 'gemara' && showVilna) {
      clearTimeout(_lsVilnaTimer);
      _lsVilnaTimer = setTimeout(() => render(), 120);
    }
  };
  $('ls').oninput = e => applyLs(e.target.value);
  $('ls').onchange = e => applyLs(e.target.value);
  // Words and lines: the daf keeps the page's own, so these are off there (updateTanachToolsVisibility)
  const spaced = () => { syncSpacing(); applyStylesSoon(); pageMarksSoon(); };
  $('wa').onchange = e => { P().wa = e.target.checked; spaced(); };
  $('ws').oninput = e => { P().ws = +e.target.value; spaced(); };
  $('lh').oninput = e => { P().lh = +e.target.value; spaced(); };
  $('font-picker').onchange = e => {
    P().font = e.target.value;
    // Rebuild HTML so overlay layers are fresh for the new face (verifyOverlays
    // may have stripped .top on the previous font).
    _wordCache.clear();
    _textHtmlCache.clear();
    applyStyles();
    render();
  };
  const setSize = v => {
    let n = parseFloat(String(v).replace(',', '.'));
    if (!isFinite(n)) n = P().fs;
    P().fs = Math.min(200, Math.max(6, Math.round(n * 2) / 2)); $('fs').value = P().fs; applyStyles(); pageMarksSoon();
  };
  $('fs').onchange = e => setSize(e.target.value);
  $('fs').onkeydown = e => { if (e.key === 'Enter') { setSize(e.target.value); e.target.blur(); } };
  $('fs-minus').onclick = () => setSize(P().fs - 1); $('fs-plus').onclick = () => setSize(P().fs + 1);

  // Tikkun mode: two copies of the text, each side with its own full settings profile (niqqud, shoresh,
  // trope, font, size, content)
  $('btn-tikkun').onclick = () => setTikkun(!tikkun);
  $('side-reset').onclick = () => { tikkunReset(); side = 'R'; bothSides = false; loadControls(); render(); };
  // Each setting card says which side it changes
  SIDE_ROWS.forEach(id => {
    const t = $(id) && $(id).querySelector('.row-title');
    if (t) t.insertAdjacentHTML('beforeend', '<span class="side-chip" hidden></span>');
  });
  // Picking a side loads its settings into the sidebar
  seg('side-seg', m => { bothSides = false; side = m; loadControls(); });
  $('side-both').onchange = e => { bothSides = e.target.checked; loadControls(); };
  // Click a side of the page, or its name tag, to change that side. Selecting text doesn't switch.
  $('text-viewer').addEventListener('click', e => {
    const pane = tikkun && e.target.closest('.pane'); if (!pane) return;
    const id = pane.id === 'pane-L' ? 'L' : 'R', sel = getSelection();
    if (!e.target.closest('.side-tag') && sel && !sel.isCollapsed) return;
    if (id !== side || bothSides) { bothSides = false; side = id; loadControls(); }
  });
  // Content mode (full niqqud vs letters-only) is also per side
  seg('content-seg', m => { P().content = m; syncNkFontUI(); render(); });
  $('side-copy').onclick = () => {
    const o = side === 'R' ? 'L' : 'R';
    const c = structuredClone(profiles[side]);
    // Keep the other side's content mode (stam vs full) so you can still mix them
    c.content = profiles[o].content;
    profiles[o] = c;
    render();
  };

  [['roots', 'btn-csv', 'chg-roots'], ['fonts', 'btn-fonts', 'chg-fonts']].forEach(([k, b, c]) => {
    const btn = $(b), chg = $(c);
    if (btn) btn.onclick = guard(() => openFolder(k));
    if (chg) chg.onclick = guard(() => openFolder(k, true));
  });
  window.addEventListener('beforeprint', () => { if (clsOn) return; if (_pendingFlush) _pendingFlush(); sheetOn($('text-viewer')); });
  // Copy: a stacked letter (Niqqud only, Trope marks only, a Niqqud font) is a small grid, which
  // the browser copies as a line of its own; copy the selected text as plain letters instead.
  const stacked = p => p.content === 'full' &&
    ((p.nk.on && (p.nk.mode === 'char' || !!nkFontFit(p))) || (p.tp.on && p.tp.mode === 'mark'));
  document.addEventListener('copy', e => {
    const v = $('text-viewer'), s = getSelection();
    if (!v || v.classList.contains('vilna-mode') || !s.rangeCount || s.isCollapsed ||
      !v.contains(s.getRangeAt(0).commonAncestorContainer)) return;
    if (!stacked(profiles.R) && !(tikkun && stacked(profiles.L))) return;
    v.classList.add('copying');      // index.html: the letters laid out inline, as in Block mode
    const text = s.toString();
    v.classList.remove('copying');
    e.clipboardData.setData('text/plain', text);
    e.preventDefault();
  });
  // Which sefer / which part, as the PDF's file name (on the paper: sheetHead)
  let _docTitle = null;
  window.addEventListener('beforeprint', () => {
    const lab0 = printLabel();
    if (!lab0) return;
    if (clsOn) {   // several students: each sheet has its own title; only the file name is needed here
      _docTitle = document.title;
      document.title = `${lab0} — ${clsOn} student${clsOn > 1 ? 's' : ''} — Otiyot+ Press`;
      $('dyn').media = 'not all';   // the screen's colours stay off the students' dafim
      return;
    }
    const lab = stuName() ? lab0 + ' — ' + stuName() : lab0;   // the picked student, on paper and in the file name
    _docTitle = document.title;
    document.title = lab + ' — Otiyot+ Press';
  });
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('.sheet-head, .word-page').forEach(e => e.remove());
    if (_docTitle != null) { document.title = _docTitle; _docTitle = null; }
    if (clsOn) clsEnd();
  });
  // After print: drop back to the locked preview so the on-screen view never stays "fully loaded"
  window.addEventListener('afterprint', () => {
    if (_restorePreviewAfterPrint) {
      _restorePreviewAfterPrint = false;
      _pendingFlush = null;
      sheetOff(null);
      render();
    } else sheetOff($('text-viewer'));
  });
  // Re-fit Vilna dafim when the window is resized
  let _vilnaResizeTimer = null;
  window.addEventListener('resize', () => {
    if (!showVilna || corpus !== 'gemara') return;
    clearTimeout(_vilnaResizeTimer);
    _vilnaResizeTimer = setTimeout(() => {
      const v = $('text-viewer');
      if (v && typeof VilnaGemara !== 'undefined' && typeof VilnaGemara.fitToWidth === 'function') {
        v.querySelectorAll('.vilna-daf').forEach(VilnaGemara.fitToWidth);
      }
    }, 120);
  });
  $('btn-print').onclick = printPage;
  // Load Full Preview = same as Print / Ctrl+P (no separate "load into preview" step)
  const fullPrev = $('btn-full-preview');
  if (fullPrev) fullPrev.onclick = printPage;
  // Word & root search slides in only when needed — page stays full width
  const util = $('utility');
  const toggleTools = open => {
    if (open === undefined) open = !util.classList.contains('open');
    util.classList.toggle('open', open);
    util.hidden = !open;
    if ($('btn-tools')) $('btn-tools').setAttribute('aria-pressed', String(open));
    if (open && $('word-search-input')) $('word-search-input').focus();
  };
  // Narrow screens: the reading tools slide in from the left
  const appEl = document.querySelector('.app');
  const setDrawer = open => {
    appEl.classList.toggle('drawer-open', open);
    if ($('btn-drawer')) $('btn-drawer').setAttribute('aria-expanded', String(open));
    if ($('drawer-scrim')) $('drawer-scrim').hidden = !open;
  };
  if ($('btn-drawer')) $('btn-drawer').onclick = () => setDrawer(!appEl.classList.contains('drawer-open'));
  if ($('btn-drawer-close')) $('btn-drawer-close').onclick = () => setDrawer(false);
  if ($('drawer-scrim')) $('drawer-scrim').onclick = () => setDrawer(false);
  // Esc closes the drawer, unless a colour picker is open in it (it closes first; capture runs before its handler)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && appEl.classList.contains('drawer-open') && !document.querySelector('.cp-overlay.open')) setDrawer(false);
  }, true);
  if ($('btn-tools')) $('btn-tools').onclick = () => toggleTools();
  if ($('btn-tools-close')) $('btn-tools-close').onclick = () => toggleTools(false);
  $('tabs').onclick = e => {
    const tab = e.target.closest('.tab'); if (!tab || tab.disabled) return;
    showTab(tab.dataset.c);
  };
  $('select-category').onchange = () => { dropParsha(); haftNow = null; fillBooks(); };
  $('select-title').onchange = () => { dropParsha(); haftNow = null; openBook(); };
  initParsha(); initHaft(); initMishna();
  $('select-chapter').onchange = onChapterChange;

  // Tanach range + Translation / Rashi
  const applyRange = guard(async () => {
    haftNow = null;   // a typed range is in the book on screen
    const hasInput = ($('range-from') && $('range-from').value.trim()) || ($('range-to') && $('range-to').value.trim());
    pasukRange = parseRangeFromBoxes();
    if (hasInput && !pasukRange) {
      toast('Use From / To like 1:14 and 6:20 (inclusive)', 'warn');
      return;
    }
    if (pasukRange && chapters.length) {
      const err = rangeBoundsError(pasukRange, chapters);
      if (err) {
        toast(err, 'warn');
        return;
      }
    }
    await applyTanachOptions();
  });
  if ($('btn-range-apply')) $('btn-range-apply').onclick = applyRange;
  ['range-from', 'range-to', 'pasuk-range'].forEach(id => {
    const el = $(id);
    if (el) el.onkeydown = e => { if (e.key === 'Enter') applyRange(); };
  });
  if ($('btn-range-clear')) $('btn-range-clear').onclick = guard(async () => {
    if ($('more-menu')) $('more-menu').open = false;
    if ($('range-from')) {
      $('range-from').value = '';
      $('range-from').disabled = false;
    }
    if ($('range-to')) {
      $('range-to').value = '';
      $('range-to').disabled = false;
    }
    if ($('pasuk-range')) $('pasuk-range').value = '';
    pasukRange = null;
    // Re-enable in case a prior lock left the button stuck
    const clearBtn = $('btn-range-clear');
    if (clearBtn) {
      clearBtn.disabled = false;
      clearBtn.removeAttribute('disabled');
    }
    const goBtn = $('btn-range-apply');
    if (goBtn) {
      goBtn.disabled = false;
      goBtn.removeAttribute('disabled');
    }
    // Also clear the text on the page — unload book / chapters and show empty state
    chapters = [];
    rashiChapters = null;
    translationChapters = null;
    rashiEnChapters = null;
    tosafotChapters = null;
    siddurSel = new Set();
    if ($('opt-translation')) { $('opt-translation').checked = false; showTranslation = false; }
    if ($('opt-rashi')) { $('opt-rashi').checked = false; showRashi = false; }
    if ($('opt-rashi-en')) { $('opt-rashi-en').checked = false; showRashiEn = false; }
    if ($('opt-tosafot')) { $('opt-tosafot').checked = false; showTosafot = false; }
    const titleSel = $('select-title');
    if (titleSel) titleSel.value = '';
    const chapSel = $('select-chapter');
    if (chapSel) chapSel.innerHTML = '<option value="">Chapter</option>';
    buildSiddurPicker();
    updateChapterUI();
    updateTanachToolsVisibility();
    render();
    toast('Page cleared', 'ok');
  });
  if ($('opt-translation')) $('opt-translation').onchange = guard(async e => {
    showTranslation = e.target.checked;
    await applyTanachOptions();
  });
  if ($('opt-rashi')) $('opt-rashi').onchange = guard(async e => {
    showRashi = e.target.checked;
    if (!showRashi && $('opt-rashi-en')) {
      $('opt-rashi-en').checked = false;
      showRashiEn = false;
    }
    await applyTanachOptions();
  });
  if ($('opt-rashi-en')) $('opt-rashi-en').onchange = guard(async e => {
    showRashiEn = e.target.checked;
    if (showRashiEn && !showRashi) {
      showRashi = true;
      if ($('opt-rashi')) $('opt-rashi').checked = true;
    }
    await applyTanachOptions();
  });
  if ($('opt-tosafot')) $('opt-tosafot').onchange = guard(async e => {
    showTosafot = e.target.checked;
    await applyTanachOptions();
  });
  if ($('opt-vilna')) $('opt-vilna').onchange = e => {
    showVilna = e.target.checked;
    showVilnaNiqqud = $('opt-vilna-nk').checked = showVilna && dafNk;
    updateTanachToolsVisibility();
    // Chapters may have been built as placeholders (verses: ['']) for Vilna;
    // re-open the book so non-Vilna gets real text (or Vilna gets labels).
    const titleSel = $('select-title');
    if (titleSel && titleSel.value !== '') openBook();
    else render();
  };
  if ($('opt-vilna-nk')) $('opt-vilna-nk').onchange = e => {
    showVilnaNiqqud = dafNk = e.target.checked;
    render(); studentsChanged();
  };
  if ($('opt-pdf-breaks')) $('opt-pdf-breaks').onchange = e => {
    showPdfBreaks = e.target.checked;
    markPdfPageBreaks();
  };
  if ($('opt-line-break')) $('opt-line-break').onchange = e => {
    lineBreakPostPasuk = e.target.checked;
    render();
  };
  if ($('opt-edit')) $('opt-edit').onchange = e => {
    const v = $('text-viewer');
    if (v) v.contentEditable = e.target.checked ? 'true' : 'false';
  };

  $('ch-prev').onclick = () => stepChapter(-1); $('ch-next').onclick = () => stepChapter(1);
  $('word-search-input').oninput = debounce(wordSearch, 180);
  $('root-search-input').oninput = debounce(rootSearch, 120);
  initSiddurPicker();
  // The Siddur and More menus close on a click anywhere else (composedPath: a click may redraw the menu it was in)
  document.addEventListener('click', e => {
    ['siddur-picker', 'more-menu', 'sheet-menu', 'print-menu'].forEach(id => { const d = $(id); if (d && d.open && !e.composedPath().includes(d)) d.open = false; });
  });
  // Sync checkbox UI to JS defaults
  if ($('opt-vilna')) $('opt-vilna').checked = showVilna;
  if ($('opt-vilna-nk')) $('opt-vilna-nk').checked = showVilnaNiqqud;
  if ($('opt-pdf-breaks')) $('opt-pdf-breaks').checked = showPdfBreaks;
  if ($('opt-line-break')) $('opt-line-break').checked = lineBreakPostPasuk;
  if ($('opt-translation')) $('opt-translation').checked = showTranslation;
  if ($('opt-rashi')) $('opt-rashi').checked = showRashi;
  if ($('opt-rashi-en')) $('opt-rashi-en').checked = showRashiEn;
  if ($('opt-tosafot')) $('opt-tosafot').checked = showTosafot;
  initStudents();   // the student list, and the settings remembered from last time
  initSheets(); initClassPrint(); initSheetSet();
  updateTanachToolsVisibility(); updateChapterUI();
  loadControls(); render(); autoReconnect();
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
