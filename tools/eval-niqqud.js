// How right are kamatz katan and shva na / nach?     node tools/eval-niqqud.js
//   1. Kamatz: Tanach and the Gemara mark kamatz katan themselves (ׇ). The rule and the word list are tried on
//      masechtos that were left out of the list, with the signs taken away.
//   2. Shva: no text marks it, so it is checked against a list of words, one for each rule and each known exception.
// Each shva of a word, in order: n = na, x = nach. A word marked * is as in Tanach (its meteg is a ga'ya).
const fs = require('fs'), path = require('path'), { load, readWords, exceptions } = require('./niqqud-lib.js');
const ROOT = path.join(__dirname, '..'), M = load();
const listAll = JSON.parse(fs.readFileSync(path.join(ROOT, 'rootcvs/kamatz-katan.json'), 'utf8')).words.split(' ');
let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('WRONG  ' + what); } };

const SHVA = `
 בְּרֵאשִׁית n  שְׁמַע n  וְאָהַבְתָּ nx  לְבָבְךָ nn  נַפְשְׁךָ xn  מְאֹדֶךָ n  מְצַוְּךָ nn  וְשִׁנַּנְתָּם nx  וְדִבַּרְתָּ nx  בְּשִׁבְתְּךָ nxn  בְּבֵיתֶךָ n  וּבְלֶכְתְּךָ xxn  וּבְשָׁכְבְּךָ xxn  וּבְקוּמֶךָ x
 וּקְשַׁרְתָּם xx  לְאוֹת n  וְהָיוּ n  לְטֹטָפֹת n  וּכְתַבְתָּם xx  וּבִשְׁעָרֶיךָ x  מִשְׁמֶרֶת x  יִשְׁמְרוּ xn  יִלְמְדוּ xn  מִשְׁפְּטֵי xn  תִּזְכְּרוּ xn
 הַמְּלָכִים n  הַבְּרָכָה n  שֶׁבְּכָל n  דִּבְּרוּ n  סַפְּרוּ n  הַנְּשָׁמָה n  מִפְּנֵי n  עִמְּךָ n  וַתְּדַבֵּר n  הַשְּׁבִיעִי n  הַכְּנֶסֶת n  מִמְּצָרִים n
 הִנְנִי n  הַלְלוּ n  יְהַלְלוּ nn  רִבְבוֹת n  קִלְלַת n  יְבָרֶכְךָ nn  חַנְנֵנוּ n
 שָׁמְרוּ n  אָמְרוּ n  יָשְׁבוּ n  הָיְתָה n  עָשְׂתָה n  שׁוֹמְרִים n  אוֹמְרִים n  יוֹדְעֵי n  יֹשְׁבֵי n  הוֹלְכִים n  יֵשְׁבוּ n  יֵלְכוּ n  בֵּיתְךָ n  יָדְךָ n  דְּבָרְךָ nn  נָתְנוּ n  שָׁכְנוּ n  נָתְנָה n  יְדִידְךָ nn  קְדוּשְׁתְךָ nxn  רֹאשְׁךָ n  יִירְאוּ n  שְׁלֹמְךָ nn
 חָכְמָה x  קָדְשׁוֹ x  אָזְנֵי x  קָרְבָּן x  קָרְבַּן x  אָכְלָה n  עָרְלָה x  בְּחָכְמָה nx  אָמְנָם x  קָדְשְׁךָ xn  אָזְנַיִם x  חָפְשִׁי x  נָכְרִי x
 מַלְכָּהּ x  יִשְׂרָאֵל x  אַבְרָהָם x  יִצְחָק x  מִצְרַיִם x  אַרְצֵנוּ x  תַּלְמִיד x  מִזְבֵּחַ x  מִצְוֹת x  מַלְכֵי x  בִּרְכַּת x  בִּזְרוֹעַ x  לִשְׁמֹר x  אֶשְׁמֹר x  קָטֹנְתִּי x  שָׁמָרְתִּי x  לָבָשְׁתָּ x  מַחֲשַׁבְתָּ x
 יִהְיֶה x  תִּהְיֶה x  לִהְיוֹת x  יָדַעְנוּ x  אֲנַחְנוּ x  שָׁמַעְתִּי x  לְמַעְלָה nx  יְשַׁעְיָהוּ nx  מַעְשְׂרוֹת xn  נֶעְלָם x  רַחְמָנָא x  בָּטָחְנוּ x
 וַיְהִי n  וַיְדַבֵּר n  וַיְכֻלּוּ n  וַיְבָרֶךְ nx  הַמְדַבֵּר n  לַמְנַצֵּחַ n  הַמְבֹרָךְ nx  הַמְהֻלָּל n  וְהַמְרַחֵם nn  שֶׁהַמְּקוֹמוֹת n  הַיְאֹר n  הַיְהוּדִים n  לַיְשָׁרִים n  הַלְוִיִּם n  מֵהַמְקַדֵּשׁ n  כְּשֶׁהַמְּלָכִים nn
 לַיְלָה x  הַלַּיְלָה x  לָיְלָה x  בַּלַּיְלָה x  הַבַּיְתָה x  הַבָּיְתָה x  לְהַמְלִיךְ nxx  הַמְצָאָה x  אַרְצָה x  אָרְצָה x  קֵדְמָה x  וָהָלְאָה x  מִצְרָיְמָה xx  הַמָּוְתָה x
 מְבַקְשִׁים nn  יְבַקְשׁוּ nn  וַיִּסְעוּ n  וַיִּקְחוּ n  יִשְׂאוּ n  כִּסְאוֹ n  מִלְמַעְלָה nx
 תִּשְׁמֹרְנָה xx  לֵכְנָה x  תָּשֹׁבְנָה x  תְּדַבֵּרְנָה nx  שָׁמָרְנוּ x  זָכָרְנוּ x  שָׁמַרְנוּ x
 אַתְּ x  יָלַדְתְּ xx  וַיַּשְׁקְ xx  וַיֵּבְךְּ xx  נֵרְדְּ xx  מֶלֶךְ x  לָךְ x  שָׁוְא x  וַיַּרְא x  חֵטְא x
 וּבְנֵי x  וּלְכָל x  וּשְׁמוֹ x  וּמְנַחֵם x  וּשְׁתַּיִם x  אוּשְׁפִּיזִין x  מָרְדֳּכַי x
 טוּמְאָה x  מוּמְחֶה x  שׁוּלְחָן x  קוּשְׁיָא x  דִילְמָא x  טוּבְךָ n  מַלְכוּתְךָ xn  סְעוּדְתָא nn  יוּכְלוּ n  וְיִירְאוּ nn  יִירְשׁוּ n  יְמִינְךָ nn  לוּלְבֵי n
 הַֽמְדַבֵּר* n  וַֽיְדַבְּרוּ* nn  הַֽצְפַרְדְּעִים* nxn  יִֽרְאוּ* n  וַיִּֽרְאוּ* n  יִרְאוּ x  יִֽהְיֶה* x  דִּבַּֽרְתִּי* x  וּֽזְהַב* n  בַּֽנְחֻשְׁתַּיִם* nx  תִּשָּׁאַֽרְנָה* x
`.trim().split(/\s+/);
const KATAN = `כׇּל בְּכׇל וּלְכׇל שֶׁבְּכׇל חׇכְמָה חׇכְמוֹת קׇדְשׁוֹ בְּקׇדְשׁוֹ אׇזְנֵי אׇזְנַיִם קׇרְבָּן קׇרְבָּנוֹת הַקׇּרְבָּן עׇרְלָה זׇכְרֵנוּ חׇנֵּנוּ צׇהֳרַיִם נׇעֳמִי לְעׇבְדְּךָ אׇמְנָם וַיָּקׇם וַיָּשׇׁב גׇּדְלוֹ בְּשׇׁכְבְּךָ חׇפְשִׁי קׇדָשִׁים קׇדְשֵׁי יׇפְיָפִית
 שָׁלוֹם אָדָם דָּבָר גָּדוֹל עוֹלָם הָעוֹלָם תּוֹרָה שָׁמַיִם הָאָרֶץ שָׁמְרוּ אָמְרוּ לָמָּה שָׁמָּה בָּתִּים לָנוּ מָשָׁל לָקַח כָּתוּב הֵיכָל מַאֲכָל נֶאֱכָל אָכְלוּ הָיְתָה יָדְךָ נָתַן מִצְוָה חָכָם חָכָמִים קָטָן יִשְׂרָאֵל בָּרוּךְ אָבִינוּ רַבָּן זָקֵן הָעֳנִי כָּתְבוּ שָׁמָרְתָּ`.trim().split(/\s+/);

M.setKatanWords(listAll);
for (let i = 0; i < SHVA.length; i += 2) {
  const tanach = SHVA[i].endsWith('*'), w = SHVA[i].replace('*', ''), cl = M.clusters(w); M.setTanachMarks(tanach);
  const got = cl.map((c, j) => c.marks.includes('\u05B0') ? (M.shvaKey(cl, j) === 'shva_na' ? 'n' : 'x') : '').join('');
  check(got === SHVA[i + 1], `shva ${w}: ${got}, should be ${SHVA[i + 1]}`);
}
M.setTanachMarks(false);
for (const w of KATAN) { const cl = M.clusters(M.allKamatz(w)), k = M.katanLetters(cl); const got = cl.map((c, i) => c.b + c.marks.map(m => m === '\u05B8' && k.has(i) ? '\u05C7' : m).join('')).join(''); check(got === M.clusters(w).map(c => c.b + c.marks.join('')).join(''), `kamatz ${got}, should be ${w}`); }
console.log(`${SHVA.length / 2} shva words, ${KATAN.length} kamatz words: ${failed ? failed + ' wrong' : 'all right'}`);

const T = fs.readdirSync(path.join(ROOT, 'texts/01_Tanakh')).map(f => readWords(M, path.join(ROOT, 'texts/01_Tanakh', f)));
const G = fs.readdirSync(path.join(ROOT, 'texts/03_Gemara')).map(f => readWords(M, path.join(ROOT, 'texts/03_Gemara', f)));
const n = { g: 0, gBad: 0, q: 0, qBad: 0 }, bad = new Map();
for (let k = 0; k < 5; k++) {
  M.setKatanWords(exceptions(M, [...T, ...G.filter((_, i) => i % 5 !== k)], i => i < T.length));
  for (const W of G.filter((_, i) => i % 5 === k)) for (const [w, c] of W) {
    if (!/[\u05B8\u05C7]/.test(w)) continue;
    const real = M.clusters(w), got = M.katanLetters(M.clusters(M.allKamatz(w)));
    if (M.isKol(M.clusters(M.allKamatz(w)))) continue;      // כל: always katan (the Gemara text forgets some)
    real.forEach((x, i) => { const q = x.marks.includes('\u05C7'), g = x.marks.includes('\u05B8'); if (!q && !g) return; n[q ? 'q' : 'g'] += c; if (got.has(i) !== q) { n[q ? 'qBad' : 'gBad'] += c; bad.set(w, (bad.get(w) || 0) + c); } });
  }
}
const pct = (a, b) => (100 - 100 * a / b).toFixed(2) + '%';
console.log(`Gemara, masechtos the list never saw (without כל): kamatz gadol ${pct(n.gBad, n.g)} right of ${n.g}, kamatz katan ${pct(n.qBad, n.q)} right of ${n.q}`);
if (process.argv.includes('--errors')) console.log([...bad].sort((a, b) => b[1] - a[1]).slice(0, 60).map(x => x.join(' ')).join(' · '));
process.exit(failed ? 1 : 0);
