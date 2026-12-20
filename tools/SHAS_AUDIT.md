# shas_json audit — all 37 masechtot (5,350 amudim)

Run: `node --max-old-space-size=12288 tools/validate-shas.js [Masechta ...]`
Full per-amud findings: `tools/shas-report.json` · table: `tools/shas-table.txt`

Compared against the local Sefaria files (`texts/03_Gemara`, `texts/05_Commentaries`).
Text checks are fuzzy (letter trigrams, ±1 amud) so normal gersa differences are not flagged.

## Looks good
- **Coverage:** every amud Sefaria has is present; no extra or missing dafim
  (except Yevamot 122b, below).
- **Gemara text:** median similarity to Sefaria is 0.94–0.99 in every masechta.
  No amud carries another amud's Gemara (no off-by-one), and only one amud
  (Nazir 33b) has low similarity.
- **Geometry:** all line boxes are inside the page and the sizes are sane. The
  one flag (Sukkah 2a) is the big "סוכה" title, so it's fine.
- **Nun placeholders:** no C0 control characters are left in the text.

## Problems (largest first)

| # | Problem | Scale | Visible on the daf? |
|---|---------|-------|---------------------|
| 1 | **Lines filed under the wrong section.** Gemara lines sit in `rashi`/`tosafot` where the Gemara column widens into commentary space; Rashi and Tosafot lines are mixed | ~10,000 Gemara lines and ~62,000 commentary lines; 2,875 amudim | Styling only (role, dibbur bolding); positions come from x/y |
| 2 | **`rashi_side` wrong → Rashi and Tosafot fully swapped** | 541 amudim (e.g. Berakhot 5a–8a marked `left`; on amud a Rashi is on the right) | Styling, and any Rashi/Tosafot toggle |
| 3 | **Reversed words in `t`.** Short words are stored backwards (רב↔בר, לא↔אל); some lines are entirely backwards (Berakhot 4a Rashi line 11). `chars` (PDF glyph order) is correct | 14,329 lines | No: the glyph renderer uses `chars`. Yes for anything that reads `t` (search, line-level path) |
| 4 | **Lost nun.** The נ glyph is missing from both `t` and `chars`, leaving a gap: "ליש א" = לישנא, "מפ י" = מפני, "הו א" = הונא | 4,463 spots; worst in Sanhedrin 749, Berakhot 516, Ketubot 516 | **Yes:** a letter is missing on screen |
| 5 | **Other `chars` ≠ `t` mismatches** (doubled glyphs like ומאי/וממאי, mis-split lines) | 5,465 lines | Rarely |
| 6 | **Missing page:** Yevamot 122b has `status: "error"` and no text at all | 1 amud | Yes: blank |
| 7 | Nazir 33b: Gemara text looks garbled ("…דינר אמר אמר…"); Sefaria has no 33b to compare against | 1 amud | Possibly |
| 8 | Duplicated line (same line twice in a row) | 22 | Minor |
| 9 | Gemara line-order inversions (possibly real; needs a look) | 21 amudim | Minor |

Masechtot without Sefaria Rashi/Tosafot for some amudim (Bava Batra 29a+ = Rashbam,
Nedarim = Ran, Tamid) are skipped for the section checks rather than counted.

## Fixes applied (Dec 14 2026, `tools/fix-shas.js`)

Run: `node --max-old-space-size=12288 tools/fix-shas.js [--dry] [--out=DIR] [Masechta ...]`
then re-gzip. The pre-fix data is commit 58f7b3f (`git show 58f7b3f:shas_json/<M>.json.gz`).

| Fix | Count | Before → after (validator) |
|-----|-------|----------------------------|
| `t` rebuilt from `chars` (reversed words / backwards lines) | 14,341 + 2,168 lines | 14,329 → 142 lines flagged |
| Lost נ/ן restored in `t` + a glyph in the gap in `chars` (only when Sefaria has the joined word) | 4,435 | 4,463 → 57 |
| Lines re-filed Gemara / Rashi / Tosafot (size separates Gemara from commentary; text vs Sefaria separates Rashi from Tosafot; neighbours smooth unclear lines) | ~169,000 moves | misfiled ≈ 72,000 → 335; Gemara-in-commentary ≈ 10,000 → 276 |
| `rashi_side` set from where Rashi actually sits | 716 amudim | swapped 541 → 0 |

Unchanged: every line kept (995,208 before and after); the only added glyphs are the 4,435 nuns.
Gemara median similarity went up slightly in most masechtot (0.97 → 0.98).

Notes on how sizes work: the Gemara body size is measured per masechta (13.7 in most,
11.5 in Menachot, 12 in Keritot, 13 in Tamid). In Keritot/Menachot the dibbur hamatchil is
printed at Gemara size, so a Gemara-sized line outside the Gemara block only moves into
Gemara when its text clearly matches Sefaria's Gemara.

## Still open
- Yevamot 122b is blank (download failed): re-fetch with the Python pipeline.
- Nazir 33b looks garbled; Sefaria has no 33b to compare.
- ~335 lines still look misfiled, mostly where Sefaria has a different commentary
  (Nedarim = Ran, Pesachim 99b+ = Rashbam) or none (Berakhot 55a+ Tosafot).
- ~3,100 lines where `chars` and `t` differ in letter count (doubled glyphs etc.) were left alone.
- 15 duplicate lines are at different positions, so they were not removed automatically.

## Daf niqqud check (Dec 14 2026, `tools/check-niqqud.js`)

`node --max-old-space-size=8192 tools/check-niqqud.js [Masechta ...]` re-runs the matcher,
confirms the shipped overlay is current, and checks every Gemara word on the daf.
Details go to `tools/niqqud-report.json` (up to 300 samples per kind per masechta).

**Result (all 37, 1,764,478 words):** 94.9% identical to Sefaria and vocalized;
0.36% safe spelling variants (only א/ה/ו/י differ); 3.8% abbreviations (left bare on purpose);
1.0% left bare (no safe match). No marks on non-letters, no bad punctuation, no stale overlays.

Fixed this round:
- **Lost nuns at word start/end/middle** (`tools/fix-lost-nun.js`): 1,208 restored, only where
  the line has an empty nun-wide slot AND Sefaria has the word next to the same neighbour
  (e.g. תניא נמי, עלי נהר, תשבע נפשי, לשנות). 2,743 word-final נ in Menachot (mostly Rashi)
  that the extraction stored instead of ן/ם/ץ/ף were changed to the final form Sefaria has.
- **Words run together**: word splitting now uses the glyph gaps (letters inside a word
  touch; word gaps are ≥2pt), so lines like "ומאי דהאי ובא השמש…" are no longer one token.
  A Vilna token printed without spaces is matched against several Sefaria words.
- **Vowels copied across different spellings** (קְרִית ← קְרִיאַת, כְישְׁתָּא, ןַ): a near
  match is now used only if the last letters line up, Sefaria's extra letters are a prefix or
  silent unvowelled letters, and no final letter gets a full vowel. Otherwise the word is left bare.

**Punctuation (Dec 15 2026):** `.` `,` and quotation marks ״…״ from Sefaria. `? ! ;` → `.`;
`:` → `.`, or dropped when it introduces a quote (דִּכְתִיב ״…״). A quote is shown only as a
pair — both its first and last word must be matched on the same amud — so 39,675 quotes are
placed (78–96% per masechta) and none is unbalanced. A ״ between letters is an abbreviation.

Still open (checker flags, reviewed):
- ~100 words copied without a prefix Sefaria has (מִּזְבֵּחַ ← לַמִּזְבֵּחַ): letters and vowels
  are right, but a dagesh forte from the prefix can remain on the first letter.
- ~1,100 "bare letter" flags: Sefaria itself leaves the word unvocalized (הדרן עלך, some
  names), or the last letter of a word inside a run-together token. Not errors in the copy.
- 141 double-vowel letters are Sefaria's own (יְרוּשָׁלִַם, לַָאו).
- ~~Yevamot 122b had no lines (the shas.org download failed upstream).~~ Rebuilt Dec 15 2026 from
  the shas.org PDF with `tools/pdf-amud/` (`python dump.py <pdf> chars.json`, then
  `node build.js chars.json amud.json`): 29 Gemara, 47 Rashi, 20 Tosafot lines; every word
  matches Sefaria except the Vilna's own wording (עובדת כוכבים), abbreviations and the hadran.
  `build.js` has this amud's layout choices (Rashi on the left, block bounds) built in.
