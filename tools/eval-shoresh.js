#!/usr/bin/env node
/**
 * eval-shoresh.js — how accurate is shoresh highlighting?
 *
 * Usage:  node tools/eval-shoresh.js [--tune] [--errors]
 *
 * The answer key is rootcvs/tanakh/*.json (tools/build-roots.js: every Tanach word's shoresh
 * from the Open Scriptures Hebrew Bible). In Tanach the app reads that key directly, so Tanach
 * is exact. This script measures the matcher the app uses everywhere else (Mishnah, Gemara,
 * Siddur, Rashi, the Vilna daf), in three versions:
 *   before      app.js at git HEAD (2,777-word example index + letter-pattern guess)
 *   guess only  the current letter-pattern guess with no index
 *   new         rootcvs/form-roots.json index + guess, tested on books held OUT of the index
 *               (5-fold by book), i.e. as if every word were from a text it has never seen
 * Scores are per word occurrence, over 300 shorashim (the 150 most common + 150 others).
 *   precision = lit words that really have the shoresh; recall = words with it that light up;
 *   letters   = of the correctly lit words, how many light exactly the right letters.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const TUNE = process.argv.includes('--tune');
const ERRORS = process.argv.includes('--errors');
const QUICK = process.argv.includes('--quick');      // only the held-out score, split by seen / unseen spelling

function loadApp(src) {
  const cut = src.indexOf('/* ───────── UI state');
  if (cut < 0) throw new Error('UI-state marker not found in app.js');
  const ctx = { console, Map, Set, Array, Object, String, Number, Boolean, Math, JSON, RegExp, parseInt, parseFloat, isNaN, Infinity };
  vm.createContext(ctx);
  vm.runInContext(src.slice(0, cut) + `
    this.rootHits = rootHits; this.normRoot = normRoot; this.FINAL = FINAL; this._rootCache = _rootCache;
    this.cleanVerse = cleanVerse; this.WORD_RE = WORD_RE; this.toChapters = toChapters;
    this.formRootIndex = formRootIndex; this.indexForm = indexForm; this.formToCons = formToCons;
    if (typeof setFormRoots === 'function') {
      this.setFormRoots = setFormRoots; this.rootKeyOf = rootKeyOf; this.vowelKey = vowelKey;
      this.tune = (share, seen, bare) => { FORM_SHARE = share; FORM_SEEN = seen; if (bare !== undefined) FORM_SHARE_BARE = bare; _rootCache.clear(); };
      this.tuning = () => [FORM_SHARE, FORM_SEEN, FORM_SHARE_BARE];
    }`, ctx);
  if (process.env.SHORESH_SET && src === NOW_SRC) vm.runInContext(process.env.SHORESH_SET, ctx);   // experiments: SHORESH_SET="X = 1"
  return ctx;
}
const NOW_SRC = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const now = loadApp(NOW_SRC);
const SHIPPED = now.tuning ? now.tuning() : null;   // the values app.js ships with
let before = null;
try { before = loadApp(execSync('git show HEAD:app.js', { cwd: ROOT, maxBuffer: 64 << 20 }).toString('utf8')); }
catch (e) { console.warn('(no git HEAD app.js — skipping "before")'); }

function csvRows(file) {
  return fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/).slice(1).filter(l => l.trim()).map(line => {
    const row = []; let q = false, cur = '';
    for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { row.push(cur); cur = ''; } else cur += ch; }
    row.push(cur); return row;
  });
}
if (before) {
  // exactly what the old app did: Root-Binyan Examples CSV → form index (root keys kept their shin dots)
  for (const r of csvRows(path.join(ROOT, 'rootcvs/Root-Binyan Examples CSV.csv'))) {
    const root = before.normRoot((r[0] || '').trim()), cons = before.formToCons((r[7] || '').trim());
    if (root && cons.length >= 2) before.indexForm(cons, root);
  }
}

// ── Answer key: every word span of the Tanach with its shorashim and letters ──
const consOf = s => [...String(s)].filter(c => c >= 'א' && c <= 'ת').map(c => now.FINAL[c] || c).join('');
const books = fs.readdirSync(path.join(ROOT, 'rootcvs/tanakh')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
const perBook = new Map();          // book → Map(cons → { n, r: Map(root → Map(idx → n)), v: Map(vk → { n, r: Map(root → n) }) })
const rootFreq = new Map();
let spans = 0, keyed = 0;
for (const b of books) {
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, 'rootcvs/tanakh', b + '.json'), 'utf8'));
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'texts/01_Tanakh', b + ' Hebrew.json'), 'utf8'));
  const forms = new Map();
  for (const c of now.toChapters(j.text)) {
    c.verses.forEach((txt, vi) => {
      const raw = [...now.cleanVerse(String(txt || '')).matchAll(now.WORD_RE)].map(m => m[0]);
      const ws = raw.map(consOf);
      const toks = (g.c[c.label][vi] || '').split(' ').filter(Boolean);
      if (toks.length !== ws.length) throw new Error(`${b} ${c.label}:${vi + 1}: ${ws.length} words, ${toks.length} tokens — rebuild with tools/build-roots.js`);
      ws.forEach((cons, k) => {
        spans++;
        const t = toks[k]; if (t === '?') return;
        keyed++;
        let f = forms.get(cons); if (!f) forms.set(cons, f = { n: 0, r: new Map(), v: new Map() });
        f.n++;
        const vk = now.vowelKey(raw[k]);
        let fv = f.v.get(vk); if (!fv) f.v.set(vk, fv = { n: 0, r: new Map() });
        fv.n++;
        if (t === '-') return;
        for (const part of t.split('+')) {
          const [id, ix] = part.split('.');
          const r = now.rootKeyOf(g.roots[parseInt(id, 36)]);
          let m = f.r.get(r); if (!m) f.r.set(r, m = new Map());
          m.set(ix || '', (m.get(ix || '') || 0) + 1);
          fv.r.set(r, (fv.r.get(r) || 0) + 1);
          rootFreq.set(r, (rootFreq.get(r) || 0) + 1);
        }
      });
    });
  }
  perBook.set(b, forms);
}

// shorashim to test: the 150 most common and 150 others (fixed seed)
const byFreq = [...rootFreq.entries()].sort((a, b) => b[1] - a[1]).map(([r]) => r);
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const rest = byFreq.slice(150).filter(r => rootFreq.get(r) >= 3);
for (let i = rest.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [rest[i], rest[k]] = [rest[k], rest[i]]; }
const Q = [...byFreq.slice(0, 150), ...rest.slice(0, 150)];
const TOP = new Set(byFreq.slice(0, 150));

function merge(list) {
  const out = new Map();
  for (const forms of list) for (const [cons, f] of forms) {
    let o = out.get(cons); if (!o) out.set(cons, o = { n: 0, r: new Map(), v: new Map() });
    o.n += f.n;
    for (const [r, m] of f.r) { let om = o.r.get(r); if (!om) o.r.set(r, om = new Map()); for (const [ix, c] of m) om.set(ix, (om.get(ix) || 0) + c); }
    for (const [vk, fv] of f.v) {
      let ov = o.v.get(vk); if (!ov) o.v.set(vk, ov = { n: 0, r: new Map() });
      ov.n += fv.n; for (const [r, c] of fv.r) ov.r.set(r, (ov.r.get(r) || 0) + c);
    }
  }
  return out;
}
/** The same JSON shape as rootcvs/form-roots.json (tools/build-roots.js), from a set of forms. */
function indexJSON(forms, vowels = true) {
  const roots = [], id = new Map(), f = {}, total = [];
  const rid = r => { if (!id.has(r)) { id.set(r, roots.length); roots.push(r); } return id.get(r).toString(36); };
  for (const [cons, o] of forms) {
    const parts = [o.n], best = new Map(), shares = [];
    let rooted = 0;
    for (const [r, m] of o.r) {
      let n = 0, b = '', bn = -1; for (const [ix, c] of m) { n += c; if (c > bn) { bn = c; b = ix; } }
      best.set(r, b); shares.push(n); rooted += n;
      parts.push(rid(r) + ':' + n + ':' + b);
      const i = id.get(r); total[i] = (total[i] || 0) + n;
    }
    if (o.n - rooted > 0) shares.push(o.n - rooted);
    shares.sort((a, b) => b - a);
    let str = parts.join(' ');
    if (vowels && shares.length > 1 && shares[1] >= Math.max(1, 0.02 * o.n)) {
      str += '|' + [...o.v].map(([vk, fv]) => vk + '=' + [fv.n, ...[...fv.r].map(([r, c]) => rid(r) + ':' + c + ':' + best.get(r))].join(' ')).join(';');
    }
    f[cons] = str;
  }
  return { roots, total, f };
}

function score(app, test, acc, errs, useVowels, trainForms) {
  for (const [cons, o] of test) for (const q of Q) {
    const sub = trainForms ? (trainForms.has(cons) ? acc.seen : acc.unseen) : null;
    const m = o.r.get(q);
    const groups = useVowels ? [...o.v].map(([vk, fv]) => [vk, fv.n, fv.r.get(q) || 0]) : [['', o.n, m ? [...m.values()].reduce((a, b) => a + b, 0) : 0]];
    const band = TOP.has(q) ? 'top' : 'rest';
    for (const [vk, n, g] of groups) {
      const hit = app.rootHits(cons, q, vk || undefined);
      if (hit) {
        acc.tp += g; acc.fp += n - g; acc[band].tp += g; acc[band].fp += n - g;
        if (sub) { sub.tp += g; sub.fp += n - g; }
        if (g && m) {   // letters: share of this form's occurrences whose root letters match the lit ones
          const key = [...hit].sort((a, b) => a - b).map(i => i.toString(36)).join('');
          const tot = [...m.values()].reduce((a, b) => a + b, 0);
          acc.lettersOk += g * (m.get(key) || 0) / tot;
        }
        if (errs && n - g > 0 && (!trainForms || !trainForms.has(cons) || !QUICK)) errs.fp.push([n - g, q, cons + (vk ? ' ' + vk : '')]);
      } else {
        acc.fn += g; acc[band].fn += g; if (sub) sub.fn += g;
        if (errs && g && (!trainForms || !trainForms.has(cons) || !QUICK)) errs.fn.push([g, q, cons + (vk ? ' ' + vk : '')]);
      }
    }
  }
}
const fresh = () => ({ tp: 0, fp: 0, fn: 0, lettersOk: 0, top: { tp: 0, fp: 0, fn: 0 }, rest: { tp: 0, fp: 0, fn: 0 },
  seen: { tp: 0, fp: 0, fn: 0 }, unseen: { tp: 0, fp: 0, fn: 0 } });
const pct = x => (100 * x).toFixed(1).padStart(5) + '%';
function line(label, a) {
  const P = a.tp / Math.max(1, a.tp + a.fp), R = a.tp / Math.max(1, a.tp + a.fn), F = 2 * P * R / Math.max(1e-9, P + R);
  const sub = b => { const p = b.tp / Math.max(1, b.tp + b.fp), r = b.tp / Math.max(1, b.tp + b.fn); return `${pct(p)}/${pct(r)}`; };
  console.log(`  ${label.padEnd(26)} precision ${pct(P)}  recall ${pct(R)}  F1 ${pct(F)}  letters ${pct(a.lettersOk / Math.max(1, a.tp))}   common ${sub(a.top)}  rarer ${sub(a.rest)}`);
  return F;
}

const all = merge(perBook.values());
console.log(`Answer key: ${keyed} of ${spans} Tanach word spans (${(100 * keyed / spans).toFixed(3)}%), ${rootFreq.size} shorashim; testing ${Q.length} shorashim over ${all.size} spellings`);
console.log('In Tanach the app reads the key itself, so Tanach highlighting matches it word for word.\n');
console.log('The matcher for everything else (scored on Tanach words; "unseen" = 5-fold by book):');

const folds = [0, 1, 2, 3, 4].map(k => books.filter((b, i) => i % 5 === k));
function crossVal(errs, vowels) {
  const acc = fresh();
  for (const held of folds) {
    const train = merge(books.filter(b => !held.includes(b)).map(b => perBook.get(b)));
    now.setFormRoots(indexJSON(train, vowels));
    score(now, merge(held.map(b => perBook.get(b))), acc, errs, vowels, train);
  }
  return acc;
}

const errs = ERRORS ? { fp: [], fn: [] } : null;
const split = a => {
  for (const [k, lab] of [['seen', '  …spelling in the index'], ['unseen', '  …spelling guessed']]) {
    const b = a[k], P = b.tp / Math.max(1, b.tp + b.fp), R = b.tp / Math.max(1, b.tp + b.fn);
    console.log(`  ${lab.padEnd(26)} precision ${pct(P)}  recall ${pct(R)}  F1 ${pct(2 * P * R / Math.max(1e-9, P + R))}   (${b.tp + b.fn} words with the shoresh)`);
  }
};
if (QUICK && !TUNE) {
  const a = crossVal(errs, true); line("new + vowels, unseen books", a); split(a);
  line('new, unpointed, unseen', crossVal(null, false));
}
else if (TUNE) { /* tuning only */ }
else {
  if (before) { const a = fresh(); score(before, all, a); line('before (git HEAD)', a); }
  now.setFormRoots(null);
  { const a = fresh(); score(now, all, a); line('guess only', a); }
  line('new, letters only, unseen', crossVal(null, false));
  { const a = crossVal(errs, true); line('new + vowels, unseen books', a); split(a); }
  now.setFormRoots(indexJSON(all));
  { const a = fresh(); score(now, all, a, null, true); line('new + vowels, full index', a); }
}

if (TUNE && now.tune) {
  console.log('\nTuning (5-fold):');
  for (const share of [0.05, 0.1, 0.2]) for (const seen of [1, 2]) {
    now.tune(share, seen); line(`FORM_SHARE ${share} FORM_SEEN ${seen}`, crossVal(null, true));
  }
  console.log('Unpointed words (Rashi, Tosafot):');
  for (const bare of [0.1, 0.2, 0.3, 0.4, 0.5]) {
    now.tune(SHIPPED[0], SHIPPED[1], bare); line(`FORM_SHARE_BARE ${bare}`, crossVal(null, false));
  }
  now.tune(...SHIPPED);
}
if (errs) {
  const top = (l, n) => l.sort((a, b) => b[0] - a[0]).slice(0, n).map(([c, q, f]) => `${q}×${f}(${c})`).join('  ');
  console.log('\nWrongly lit (shoresh × spelling (occurrences)):\n  ' + top(errs.fp, 60));
  console.log('\nMissed:\n  ' + top(errs.fn, 60));
}

// ── Fixtures, on the app as shipped (full index) ──
now.setFormRoots(indexJSON(all));
if (SHIPPED) now.tune(...SHIPPED);
const MUST_NOT = [['אמר', 'ארץ'], ['אמר', 'אור'], ['אמר', 'אחר'], ['אמר', 'אדר'], ['בנה', 'אבן'], ['בנה', 'בינה'],
  ['כתב', 'כתר'], ['נפל', 'פלא'], ['נפל', 'פלט'], ['נפל', 'תפלה'], ['שמר', 'מר'], ['שמר', 'שמאל'], ['קום', 'קמח'],
  ['ישב', 'שבע'], ['צחק', 'יצחק'], ['שמע', 'שמעון'], ['שרה', 'ישראל'], ['מור', 'מזמור'], ['הלך', 'המלכה'],
  ['ירא', 'בּוֹרֵא'], ['ראה', 'יְרֵאָיו'], ['עלה', 'עִם'], ['אות', 'אַתָּה'], ['שים', 'שְׁמוֹ'], ['אלה', 'אֶל'],
  // later Hebrew and Aramaic (Mishnah, Gemara, Rashi, Tosafot), unpointed unless pointed here
  ['שוב', 'שבין'], ['שוב', 'שיבא'], ['שוב', 'מושבה'], ['שנה', 'לישנא'], ['קום', 'מדליקין'], ['קום', 'התקין'],
  ['מלך', 'מוליכין'], ['נשא', 'כשאתה'], ['נשא', 'בישא'], ['שבת', 'ישיבת'], ['היה', 'אההיא'], ['ראה', 'בירא'],
  ['ראה', 'בוראו'], ['דבר', 'דברייתא'], ['בוא', 'דליבא'], ['בוא', 'כובא'], ['נתן', 'מאתן'], ['נפל', 'באנפיליא'],
  ['סבר', 'כוסברתא'], ['הלך', 'בשבילך'], ['ישב', 'וּבְשַׁבָּת'],
  // Tanach look-alikes and the word's own vowels (Dec 2026)
  ['בוא', 'כַּלְבָּא'], ['שוב', 'שׁוֹבָךְ'], ['גבה', 'גַּבָּהּ'], ['חול', 'מָחוּל'], ['מין', 'מוּמִין'], ['ישן', 'שְׁנָא'],
  ['שנא', 'שְׁנָא'], ['שנא', 'שנא'], ['אלה', 'אִוֶּלֶת'], ['קלל', 'מִשְׁקָלָהּ'], ['עממ', 'נָעֳמִי'], ['איש', 'יְהוֹאָשׁ'],
  ['קרא', 'שִׁיקְרָא'], ['סבר', 'כֻּסְבָּר'], ['ברך', 'בַּיָּרֵךְ'], ['מות', 'לְמִיתַּן'], ['בעה', 'שִׁבְעָה'], ['שבת', 'מְיוּשֶּׁבֶת'], ['יצא', 'מוֹצְאָן'],
  // common later words the guess misread (Dec 2026): small words, names, a worn-down or rare shoresh beside a whole one
  ['אפל', 'אֲפִילוּ'], ['מאה', 'מַאי'], ['מאה', 'בְּמַאי'], ['דלה', 'דְּלָא'], ['מאן', 'לְמַאן'], ['שתה', 'הַשְׁתָּא'], ['עקב', 'עֲקִיבָא'], ['נחם', 'נַחְמָן'],
  ['רום', 'אוֹמְרִים'], ['כול', 'אֲכִילָה'], ['שרר', 'שְׁרֵי'], ['צרר', 'צָרִיךְ'], ['צרר', 'צריך'], ['נתן', 'תָּנוּ'], ['נשל', 'שֶׁל'], ['משל', 'מִשֶּׁל'], ['בתר', 'שֶׁבַּתּוֹרָה'],
  ['בעל', 'בָּעוֹלָם'], ['ראש', 'דָּרֵישׁ'], ['שום', 'שֶׁמֵּת'], ['דאה', 'דְּאִי'], ['תפל', 'תְּפִילִּין']];
// Pointed words are looked up with their vowels, as the app does in pointed texts
const MUST_MATCH = [['בנה', 'ויבן'], ['בנה', 'בָּנוּ'], ['בנה', 'בָּנִיתִי'], ['ילד', 'הוֹלִיד'], ['בוא', 'הֵבִיא'],
  ['אמר', 'דאמר'], ['אמר', 'אוֹמְרִים'], ['קום', 'הֵקִים'], ['שמר', 'הִשְׁתַּמֵּר'], ['צדק', 'הִצְטַדֵּק'], ['נפל', 'יפל'], ['נפל', 'ויפל'], ['ישב', 'לשבת'], ['ישב', 'וישב'],
  ['קום', 'קם'], ['קום', 'יקום'], ['קום', 'מקום'], ['סבב', 'סב'], ['סבב', 'יסב'], ['היה', 'ויהי'], ['היה', 'להיות'],
  ['ראה', 'וירא'], ['ראה', 'ראו'], ['אמר', 'ויאמר'], ['אמר', 'לאמר'], ['שמע', 'וישמע'], ['ישב', 'ישבו'], ['עשה', 'ויעש'],
  ['נשא', 'לישא'], ['נגע', 'ליגע'], ['הלך', 'לילך'], ['לקח', 'ליקח'], ['בוא', 'הבאין'], ['בוא', 'מביאין'], ['אמר', 'אומרין'],
  ['אמר', 'קאמר'], ['אמר', 'שנאמר'], ['ישב', 'יושבין'], ['קדש', 'קידושין'], ['יצא', 'משיצא'], ['עשה', 'עשאה'], ['שבת', 'בשבת'],
  ['ישב', 'מושבה'],
  ['שנה', 'שְׁנָא'], ['שנה', 'שנא'], ['כלב', 'כַּלְבָּא'], ['מחל', 'מָחוּל'], ['מום', 'מוּמִין'], ['שבך', 'שׁוֹבָךְ'], ['גבב', 'גַּבָּהּ'],
  ['קום', 'לְמֵיקַם'], ['קום', 'מוֹקֵים'], ['ראה', 'רְאָיָה'], ['ראה', 'הָרְאִיָּיה'], ['חוב', 'שֶׁמְּחוּיָּיב'], ['ישב', 'נִתְיַישְּׁבָה'],
  ['עשה', 'בַּעֲשִׂיַּית'], ['שבע', 'שְׁבִיעִית'], ['שבע', 'בִשְׁבוּעָה'], ['שמע', 'מַשְׁמָע'], ['שמע', 'מַשְׁמַע'], ['ידע', 'וְיָדוּעַ'],
  ['דמה', 'דָּמֵי'], ['תנה', 'אַתְנְיֵיהּ'], ['הוה', 'הָוְיָא'], ['נתן', 'לְמִיתַּן'], ['ישב', 'מְיוּשֶּׁבֶת'],
  ['עבד', 'שִׁעְבּוּד'], ['עבד', 'מִשְׁתַּעְבֵּד'], ['עבד', 'מִמְּשַׁעְבְּדֵי'], ['כלל', 'שִׁכְלֵל'], ['קום', 'לְאוֹקוֹמֵי'], ['קום', 'כְּבִמְקוֹם'],
  ['עבד', 'שִׁיעְבּוּד'], ['מצא', 'מוֹצְאָן'], ['יצא', 'מוֹצָא'],
  ['אמר', 'אָמֵינָא'], ['אמר', 'לְמֵימַר'], ['אמר', 'וְאִיתֵּימָא'], ['אמר', 'אִתְּמַר'], ['תנה', 'תְּנַן'], ['תנה', 'דְּקָתָנֵי'], ['תנה', 'תָּנוּ'], ['אחד', 'חֲדָא'], ['אחד', 'וְחַד'],
  ['כלל', 'כּוּלָּן'], ['כלל', 'דְּכוּלֵּי'], ['היה', 'שֶׁיְּהֵא'], ['ראש', 'רֵישָׁא'], ['סוף', 'סֵיפָא'], ['רבב', 'רַבָּנַן'], ['אסר', 'אִיסּוּר'], ['נתר', 'מוּתֶּרֶת'], ['צרך', 'צָרִיךְ'],
  ['כשר', 'כְּשֵׁרָה'], ['חוב', 'חַיָּיב'], ['ידה', 'מוֹדֶה'], ['יצא', 'מוֹצָאֵי'], ['נוח', 'מַנִּיחַ'], ['בעה', 'בָּעֵינַן'], ['נצל', 'מַצִּילִין'], ['קדש', 'קִידּוּשׁ'], ['ערב', 'עֵירוּב'], ['שער', 'שִׁיעוּר'],
  ['שוב', 'תְּשׁוּבָה'], ['דרש', 'דָּרֵישׁ'], ['עלם', 'בָּעוֹלָם'], ['ירה', 'שֶׁבַּתּוֹרָה'], ['פלל', 'תְּפִילִּין'], ['כפר', 'כַּפָּרָה'], ['אתה', 'אָתֵי']];
let bad = 0;
const vkOf = w => /[\u05B0-\u05BC]/.test(w) ? now.vowelKey(w) : undefined;
for (const [r, w] of MUST_NOT) if (now.rootHits(consOf(w), now.normRoot(r), vkOf(w))) { console.log(`  FAIL must-not: ${r} × ${w}`); bad++; }
for (const [r, w] of MUST_MATCH) if (!now.rootHits(consOf(w), now.normRoot(r), vkOf(w))) { console.log(`  FAIL must-match: ${r} × ${w}`); bad++; }
console.log(`\nFixtures: ${MUST_NOT.length + MUST_MATCH.length - bad} pass, ${bad} fail`);
process.exitCode = bad ? 1 : 0;
