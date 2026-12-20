// Vilna-Shas-style daf layout — coordinate-accurate renderer for shas_json data
// (from shas.org / OtiyotPress pipeline) with fallback path for classic Sefaria JSON.
//
// New data shape (shas_json/Berakhot.json etc.):
//   { masechta, source, missing, amudim: { "2a": {
//       page: {w,h}, block: {x0,x1}, rashi_side: "left"|"right",
//       gemara_box, rashi: [{t,x0,x1,y,sz}, ...], tosafos: [...], gemara: [...],
//       catchwords
//   }}}
//
// Patched: per-amud Rashi side, LS mapped to real headroom, measure==paint justify,
// scale-from-right (no column bleed), fitToWidth fixed. Layout model unchanged.
//
// Public API (compatible with app.js):
//   VilnaGemara.listDafim(bookTitle)
//   VilnaGemara.buildVilnaDaf(ref, options)
//   VilnaGemara.buildVilnaRange(bookTitle, dafLabels, options)
//   VilnaGemara.fitToWidth(el)
//   VilnaGemara.LocalData
//
// Design width is scaled from page.w (~643.6), NOT meta.page_width (~420).
// Each line is placed at its own PDF box (x0,x1,y,sz). Spacing adjusts tracking
// only; font size stays on the discrete steps from the JSON.

(function (global) {
  'use strict';

  // Target display width. Height is derived from each amud’s own page aspect ratio
  // so the daf keeps the original proportions (source is typically ~643.6 × 992.6).
  const TARGET_W = 720;
  const PRINT_W = 740;   // px; <= printable width of A4/Letter portrait with 6mm margins
  const PRINT_H = 995;   // px; <= printable height of Letter (1010) / A4 (1078) with 6mm margins
  const SRC_PAGE_W = 643.6;
  const SRC_PAGE_H = 992.6;

  // Mild size tweak only — positions stay true to the JSON (uniform scale).
  const SIZE_SCALE = 0.95;       // mild face correction; positions stay geometric
  const COMMENT_SCALE = 0.92;    // Rashi/Tosafot slightly tighter (Rubik is wide)
  const LINE_PAD = 2;            // tiny pad — avoid column bleed
  const PAGE_PAD = 6;
  const PAGE_MARGIN = 10;        // px around the text of an amud (the paper's own margin comes on top)
  const SCREEN_MAX = 1.6, PRINT_MAX = 1.5;   // the most an amud is enlarged to fill the window / the sheet
  const EDGE_INSET = 4;          // minimal canvas inset
  // PDF y is baseline; CSS top is box top. Shift up by this fraction of fontSize.
  const BASELINE_F = 0.78;

  const DEFAULTS = {
    pageWidth: TARGET_W,
    fonts: {
      gemara:  { family: '"Rubik","Arial Hebrew","Noto Sans Hebrew",sans-serif', weight: 400, boldWeight: 700 },
      comment: { family: '"Rubik","Arial Hebrew","Noto Sans Hebrew",sans-serif', weight: 400, boldWeight: 700 },
    },
    // Global letter-spacing bias from the app sidebar (px). Added on top of
    // per-line fit tracking. faceWiden already handles font-width differences.
    letterSpacing: 0,
    // Niqqud overlay (shas_niqqud/<M>.json.gz, built from Sefaria by tools/add-niqqud.js).
    // Vowels attach to the Gemara's own glyphs; only "." and "," are added.
    niqqud: false,
    niqqudLeading: 1.4,   // vertical line spacing factor when niqqud is on (vowels need room)
    debug: false,
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function mergeCfg(opts) {
    const c = clone(DEFAULTS);
    if (!opts) return c;
    Object.keys(opts).forEach((k) => {
      if (k === 'fonts' && opts.fonts) {
        ['gemara', 'comment'].forEach((r) => {
          if (opts.fonts[r]) Object.assign(c.fonts[r], opts.fonts[r]);
        });
      } else {
        c[k] = opts[k];
      }
    });
    return c;
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * shas_json encoding bug (many masechtot): the letter nun (נ / ן) was stored
   * as assorted C0 controls (U+0003..U+001A, especially U+000F) instead of
   * real Hebrew code points. Context shows they almost always stand for nun
   * (e.g. יוח\x0fן → יוחנן, שנ\x04אמר → שנאמר, רב\x06ן → רבנן).
   * Map every such placeholder to נ, or ן at end-of-word, so glyphs paint
   * and measureWidth is correct. Affects Shabbat, Bava Batra, Chullin, etc.
   */
  function fixNunPlaceholders(s) {
    s = String(s || '');
    // C0 controls used as nun placeholders (exclude TAB/LF/CR)
    const ph = '[\u0001-\u0008\u000B\u000C\u000E-\u001F]';
    // final nun at end-of-word
    s = s.replace(new RegExp(ph + '(?=[\\s.,;:!?)"\'\u05F4\u05F3]|$)', 'g'), '\u05DF');
    // regular nun everywhere else
    s = s.replace(new RegExp(ph, 'g'), '\u05E0');
    return s;
  }

  function px(n) { return (+n).toFixed(2) + 'px'; }

  /**
   * Tosafot / Rashi dibbur hamatchil: lemma before וכו' or a short head + period.
   * Returns { lemma, rest } or null.
   */
  function detectDibbur(text, role) {
    if (role !== 'tosafos' && role !== 'rashi') return null;
    const s = String(text || '').trim();
    if (!s) return null;
    // classic: "...וכו'" or "...וכו."
    let m = s.match(/^(.{1,40}?\s*וכו['\u05F3\u05F4'"]?)(?:\s*[.:·]?\s*)([\s\S]*)$/);
    if (m && m[1].length <= 36) {
      return { lemma: m[1].trim(), rest: (m[2] || '').trim() };
    }
    // short lemma ending with period then continuation
    m = s.match(/^(.{2,28}?[.])\s+([\s\S]+)$/);
    if (m && m[1].length <= 28) {
      const words = m[1].replace(/[.]$/, '').trim().split(/\s+/);
      if (words.length <= 5) return { lemma: m[1].trim(), rest: m[2].trim() };
    }
    return null;
  }

  /**
   * Line segments. The same list drives BOTH the painted HTML and the width
   * measurement used for fill-justify, so bold / enlarged spans (מתני׳/גמ׳
   * marks, dibbur hamatchil) are measured as they are painted. Without this the
   * natural width was underestimated and overflow:hidden clipped line ends.
   * Segment: { t, cls, bold, em }.
   */
  const DH_FIRST_EM = 1.12;   // enlarged first word of a dibbur (paint + measure)

  function lineSegments(raw, role) {
    const s = String(raw || '');
    if (role === 'gemara') {
      const re = /((?:מתני['\u05F3\u05F4']?|מתניתין|גמ['\u05F3\u05F4']?)(?:\s*[:\u05F4.]?)?)/g;
      const segs = [];
      let plain = '';
      let last = 0;
      let m;
      while ((m = re.exec(s)) !== null) {
        const at = m.index;
        const ok = at === 0 || /[:\u05F4.\s]/.test(s[at - 1]);
        plain += s.slice(last, at);
        if (ok) {
          if (plain) { segs.push({ t: plain }); plain = ''; }
          segs.push({ t: m[1], cls: 'gm-mark', bold: true });
        } else {
          plain += m[1];
        }
        last = at + m[1].length;
      }
      plain += s.slice(last);
      if (plain) segs.push({ t: plain });
      return segs.length ? segs : [{ t: s }];
    }

    const dh = detectDibbur(s, role);
    if (dh && dh.lemma) {
      const parts = dh.lemma.trim().split(/\s+/);
      const first = parts[0] || '';
      const restLemma = parts.slice(1).join(' ');
      const segs = [{ t: first, cls: 'dh-first', bold: true, em: DH_FIRST_EM }];
      if (restLemma) {
        segs.push({ t: ' ' });
        segs.push({ t: restLemma, cls: 'dh-rest', bold: true });
      }
      if (dh.rest) segs.push({ t: ' ' + dh.rest });
      return segs;
    }
    return [{ t: s }];
  }

  function segmentsToHtml(segs) {
    return segs.map(function (g) {
      if (!g.cls) return esc(g.t);
      const st = 'font-weight:700' + (g.em && g.em !== 1 ? ';font-size:' + g.em + 'em' : '');
      return '<span class="' + g.cls + '" style="' + st + '">' + esc(g.t) + '</span>';
    }).join('');
  }

  function formatLineHtml(raw, role) {
    return segmentsToHtml(lineSegments(raw, role));
  }


  /* ───────────────────────── Local data (shas_json first) ───────────────────────── */
  const LocalData = {
    _jsonCache: new Map(),
    _shasCache: new Map(),

    /** Prefer the new coordinate JSON; fall back to classic Sefaria paths. */
    shasUrl(book) {
      // Normalize common title variants
      const map = {
        'Berakhot': 'Berakhot', 'Berachot': 'Berakhot', 'Berakhos': 'Berakhot',
        'Shabbat': 'Shabbat', 'Shabbos': 'Shabbat',
        'Eruvin': 'Eruvin', 'Eiruvin': 'Eruvin',
        'Pesachim': 'Pesachim', 'Pesahim': 'Pesachim',
      };
      const key = map[book] || book;
      return './shas_json/' + encodeURIComponent(key) + '.json';
    },
    gemaraUrl(book) { return './texts/03_Gemara/' + encodeURIComponent(book + ' Gemara Hebrew.json'); },
    rashiUrl(book)  { return './texts/05_Commentaries/' + encodeURIComponent(book + ' Rashi Hebrew.json'); },
    tosafotUrl(book){ return './texts/05_Commentaries/' + encodeURIComponent(book + ' Tosafot Hebrew.json'); },

    dafIndex(label) {
      const m = String(label || '').trim().match(/^(\d+)([ab])?$/i);
      if (!m) return -1;
      return parseInt(m[1], 10) * 2 + ((m[2] || 'a').toLowerCase() === 'b' ? 1 : 0) - 2;
    },
    indexToDaf(i) {
      const x = i + 2;
      return Math.floor(x / 2) + (x % 2 === 0 ? 'a' : 'b');
    },

    async fetchJson(url) {
      if (this._jsonCache.has(url)) return this._jsonCache.get(url);
      const res = await fetch(url);
      if (!res.ok) {
        const err = new Error('Missing local data: ' + url + ' (' + res.status + ')');
        err.missing = true;
        throw err;
      }
      const j = await res.json();
      this._jsonCache.set(url, j);
      return j;
    },

    /** shas_json ships to GitHub as minified gzip (*.json.gz; raw files exceed the
     *  100 MB limit). Decompress with the browser's built-in DecompressionStream.
     *  Returns null when the .gz isn't there (local dev keeps the plain .json). */
    async fetchGzJson(url) {
      if (typeof DecompressionStream !== 'function') return null;
      let res;
      try { res = await fetch(url); } catch (_) { return null; }
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
      // gzip magic 1f 8b → decompress; otherwise the server already decoded it
      const isGz = b.length === 2 && b[0] === 0x1f && b[1] === 0x8b;
      const text = isGz
        ? await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
        : new TextDecoder().decode(buf);
      return JSON.parse(text);
    },

    async loadShas(book) {
      const url = this.shasUrl(book);
      if (this._shasCache.has(url)) return this._shasCache.get(url);
      try {
        const j = (await this.fetchGzJson(url + '.gz')) || await this.fetchJson(url);
        this._shasCache.set(url, j);
        return j;
      } catch (e) {
        if (e.missing) {
          this._shasCache.set(url, null);
          return null;
        }
        throw e;
      }
    },

    async hasShasLayout(book) {
      const j = await this.loadShas(book);
      return !!(j && j.amudim);
    },

    async listShasDafim(book) {
      const j = await this.loadShas(book);
      if (!j || !j.amudim) return [];
      return Object.keys(j.amudim).sort((a, b) => {
        const na = parseInt(a, 10), nb = parseInt(b, 10);
        if (na !== nb) return na - nb;
        return a.slice(-1).localeCompare(b.slice(-1));
      });
    },

    async getShasAmud(book, daf) {
      const j = await this.loadShas(book);
      if (!j || !j.amudim) return null;
      const key = String(daf).toLowerCase();
      const amud = j.amudim[key];
      if (!amud) return null;
      // Normalize new pipeline JSON → shape the renderer expects
      // (tosafot vs tosafos, meta.rashi_side, optional page size)
      if (!amud.tosafos && amud.tosafot) amud.tosafos = amud.tosafot;
      if (!amud.rashi_side && amud.meta && amud.meta.rashi_side) {
        amud.rashi_side = amud.meta.rashi_side;
      }
      // Full PDF page size (NOT meta.page_width — that is the text-block width ~420).
      // Using block width here over-scaled everything and clipped the daf.
      if (!amud.page) {
        amud.page = { w: 643.6, h: 992.6 };
      }
      // Skip failed downloads
      if (amud.status && amud.status !== 'ok' && !(amud.gemara && amud.gemara.length)) {
        return null;
      }
      return amud;
    },

    /** Niqqud/punctuation overlay for one masechta (null if not built). */
    _nqCache: new Map(),
    async loadNiqqud(book) {
      const url = this.shasUrl(book).replace('./shas_json/', './shas_niqqud/') + '.gz';
      if (this._nqCache.has(url)) return this._nqCache.get(url);
      let j = null;
      try { j = await this.fetchGzJson(url); } catch (_) { j = null; }
      this._nqCache.set(url, j);
      return j;
    },

    // Classic Sefaria path (kept for books that don't have shas_json yet)
    async loadBookText(book) {
      const d = await this.fetchJson(this.gemaraUrl(book));
      return d.text || d.he || [];
    },
    async loadRashi(book) {
      try {
        const d = await this.fetchJson(this.rashiUrl(book));
        return d.text || d.he || [];
      } catch (e) {
        if (e.missing) return null;
        throw e;
      }
    },
    async loadTosafot(book) {
      try {
        const d = await this.fetchJson(this.tosafotUrl(book));
        return d.text || d.he || [];
      } catch (e) {
        if (e.missing) return null;
        throw e;
      }
    },
  };

  /* ───────────────────────── Coordinate renderer ───────────────────────── */

  /**
   * Uniform scale from source page → design space.
   * X and Y use the same factor so the original aspect ratio is preserved.
   */
  function scaleX(x, sx) {
    return x * sx + EDGE_INSET;
  }
  function scaleY(y, sy) {
    return y * sy;
  }
  function scaleSz(sz, scale, role) {
    const roleScale = (role === 'rashi' || role === 'tosafos') ? COMMENT_SCALE : SIZE_SCALE;
    return Math.max(7.5, sz * scale * roleScale);
  }

  // Canvas measure for edge-to-edge justification
  let _measureCtx = null;
  function measureWidth(text, fontCss) {
    // Prefer optical/ink width (actualBoundingBox*) over advance width so
    // Hebrew finals and sidebearings don't skew the stretch math.
    if (typeof document === 'undefined') return 0;
    if (!_measureCtx) {
      const c = document.createElement('canvas');
      _measureCtx = c.getContext('2d');
    }
    const safe = /Rubik|Arial Hebrew|Noto Sans Hebrew/i.test(fontCss)
      ? fontCss
      : fontCss + ', Rubik, "Arial Hebrew", "Noto Sans Hebrew", sans-serif';
    _measureCtx.font = safe;
    const m = _measureCtx.measureText(text || '');
    if (m && m.actualBoundingBoxLeft != null && m.actualBoundingBoxRight != null) {
      const visual = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      if (visual > 0) return visual;
    }
    return m.width || 0;
  }

  function measureAdvance(text, fontCss) {
    if (typeof document === 'undefined') return 0;
    if (!_measureCtx) {
      const c = document.createElement('canvas');
      _measureCtx = c.getContext('2d');
    }
    _measureCtx.font = fontCss;
    return _measureCtx.measureText(text || '').width || 0;
  }

  /** Natural width of a segmented line, bold/enlarged spans included. */
  function measureSegments(segs, fontPx, family, weight, boldWeight) {
    if (segs.length === 1 && !segs[0].cls) {
      return measureWidth(segs[0].t, weight + ' ' + fontPx + 'px ' + family);
    }
    let total = 0;
    for (let i = 0; i < segs.length; i++) {
      const g = segs[i];
      const w = g.bold ? Math.max(weight, boldWeight || 700) : weight;
      const px_ = fontPx * (g.em || 1);
      total += measureAdvance(g.t, w + ' ' + px_ + 'px ' + family);
    }
    return total;
  }

  /**
   * Detect "big" / mishnah-style lines (large sz) and simple dibbur-ish first words.
   * The new jsons already carry the visual size; we just map it to CSS classes.
   */
  function lineClass(item, role) {
    const cls = ['vl'];
    if (role === 'gemara') {
      if (item.sz >= 28) cls.push('big', 'mish');
      else if (item.sz >= 16) cls.push('big');
    }
    return cls.join(' ');
  }

  /* ───────────────────────── Ink metrics (from the real font) ─────────────────────────
   * Canvas actualBoundingBox gives each letter's true ink extent in the loaded face,
   * so glyphs are placed by INK (not by advance box) and never touch. Works for any
   * font in the picker, not only the bundled ones. Units: em.
   */
  const HEB_LETTERS = '\u05D0\u05D1\u05D2\u05D3\u05D4\u05D5\u05D6\u05D7\u05D8\u05D9\u05DB\u05DA\u05DC\u05DE\u05DD\u05E0\u05DF\u05E1\u05E2\u05E4\u05E3\u05E6\u05E5\u05E7\u05E8\u05E9\u05EA';
  const INK_EXTRA = '.:,;\'"()[]-\u2013\u05BE\u05F3\u05F4!?0123456789';
  const GAP_MIN_EM = 0.025, GAP_MAX_EM = 0.08, GAP_FLOOR_EM = 0.012;
  const WORD_GAP_EM = 0.2;       // the narrowest gap between two words, while the line has room for it
  const SLIM_MIN = 0.92;         // how far they may narrow just to keep the words apart
  const THIN_MIN = 0.8;          // the narrowest a crowded line's letters may get
  const PUNCT_SPACE_EM = 0.26;   // a word space kept between an added "." / "," and the next word
  const _inkCache = new Map();
  function inkMetrics(family, weight) {
    const key = weight + '|' + family;
    const hit = _inkCache.get(key);
    if (hit) return hit;
    const m = { glyph: {}, gap: 0.04, avgAdv: 0.6, space: 0.25, ok: false };
    if (typeof document === 'undefined') return m;
    try {
      if (!_measureCtx) _measureCtx = document.createElement('canvas').getContext('2d');
      const SZ = 200;
      _measureCtx.font = weight + ' ' + SZ + 'px ' + family;
      let advSum = 0, n = 0;
      for (const ch of HEB_LETTERS) {
        const t = _measureCtx.measureText(ch);
        const l = -t.actualBoundingBoxLeft / SZ, r = t.actualBoundingBoxRight / SZ, adv = t.width / SZ;
        if (r > l && adv > 0) { m.glyph[ch] = { l: l, r: r, adv: adv }; advSum += adv; n++; }
      }
      // punctuation / digits (not part of the letter-gap statistics)
      for (const ch of INK_EXTRA) {
        const t = _measureCtx.measureText(ch);
        const l = -t.actualBoundingBoxLeft / SZ, r = t.actualBoundingBoxRight / SZ, adv = t.width / SZ;
        if (r > l && adv > 0) m.glyph[ch] = { l: l, r: r, adv: adv };
      }
      const sp = _measureCtx.measureText(' ').width / SZ;
      if (sp > 0.05 && sp < 0.6) m.space = sp;
      if (n >= 20) {
        m.ok = true; m.avgAdv = advSum / n;
        // Font's own tightest designed spacing: 10th percentile of (rsb of A + lsb of B)
        const gaps = [];
        const G = Object.keys(m.glyph);
        G.forEach(function (a) { G.forEach(function (b) {
          gaps.push((m.glyph[a].adv - m.glyph[a].r) + m.glyph[b].l);
        }); });
        gaps.sort(function (x, y) { return x - y; });
        m.gap = clampN(gaps[Math.floor(gaps.length * 0.10)], GAP_MIN_EM, GAP_MAX_EM);
      }
    } catch (_) { /* fall back to defaults */ }
    // Only cache once the face is really loaded (else we'd cache fallback-font numbers)
    // (check() also says yes to a face that isn't there at all: the app's own come a moment after the page)
    const own = (/UserFont_\w+/.exec(family) || [''])[0];
    const loaded = !document.fonts || !document.fonts.check ||
      (document.fonts.check(weight + ' 20px ' + family, '\u05D0') &&
        (!own || Array.from(document.fonts).some(function (f) { return f.family.replace(/["']/g, '') === own; })));
    if (m.ok && loaded) _inkCache.set(key, m);
    return m;
  }
  function inkOf(M, ch) {
    const g = M.glyph[ch];
    if (g) return g;
    // unknown non-letter (punctuation etc.): narrow; unknown Hebrew letter: average
    if (/[\u05D0-\u05EA]/.test(ch)) return { l: 0.05, r: Math.max(0.1, M.avgAdv - 0.05), adv: M.avgAdv };
    return { l: 0.04, r: 0.22, adv: 0.28 };
  }

  /**
   * Minimum-displacement collision solve (isotonic regression / PAV).
   * t[j] = desired ink centres, ascending x. w[j] = ink widths. g[j] = min gap between j-1 and j.
   * Returns centres p with p[j]-p[j-1] >= (w[j-1]+w[j])/2 + g[j], as close to t as possible, all the
   * ink inside [lo, hi] (the caller makes sure it fits): a crowded end pushes letters inward, into the
   * line's own loose gaps, and nothing else in the line moves.
   */
  function relaxInk(t, w, g, lo, hi) {
    const n = t.length;
    const D = new Array(n); D[0] = 0;
    for (let j = 1; j < n; j++) D[j] = D[j - 1] + (w[j - 1] + w[j]) / 2 + g[j];
    const qLo = lo + w[0] / 2, qHi = Math.max(qLo, hi - w[n - 1] / 2 - D[n - 1]);
    const blocks = [];
    for (let j = 0; j < n; j++) {
      blocks.push({ sum: t[j] - D[j], cnt: 1 });
      while (blocks.length > 1) {
        const b = blocks[blocks.length - 1], a = blocks[blocks.length - 2];
        if (a.sum / a.cnt <= b.sum / b.cnt) break;
        a.sum += b.sum; a.cnt += b.cnt; blocks.pop();
      }
    }
    const p = []; let j = 0;
    blocks.forEach(function (b) { const q = clampN(b.sum / b.cnt, qLo, qHi); for (let k = 0; k < b.cnt; k++, j++) p.push(q + D[j]); });
    return p;
  }

  /* ───────────────────────── Synthetic chars[] for line-only data ─────────────────────────
   * Masechtot extracted without per-glyph boxes (Keritot, Menachot, Horayot, …) only carry
   * {t, x0, x1, y, sz} per line. Rather than forcing three artificial columns, each line
   * stays at its TRUE box and gets chars[] built from the loaded font: letters at their
   * natural advance, extra room into the word gaps (real Vilna justification), short
   * paragraph-end lines left unjustified (right-aligned), too-wide lines compressed
   * uniformly (the ink solver + faceWiden then make room). Slots are ink boxes, so the
   * normal glyph path (mapX, placeInk) takes over unchanged. Source data is not mutated.
   */
  function synthLineChars(ln, role, cfg, raggedBelow) {
    const text = fixNunPlaceholders(ln.t || '').trim();
    if (!text) return null;
    const f = (role === 'gemara') ? cfg.fonts.gemara : cfg.fonts.comment;
    const weight = ((ln.sz || 0) >= 28) ? (f.boldWeight || 700) : (f.weight || 400);
    const M = inkMetrics(f.family, weight);
    if (!M.ok) return null;
    const fs = (ln.sz || 12) * ((role === 'gemara') ? SIZE_SCALE : COMMENT_SCALE);   // PDF units
    const words = text.split(/\s+/).filter(Boolean);
    const spaceW = M.space * fs;
    let natural = 0, nLetters = 0;
    words.forEach(function (w) { for (const c of w) { natural += inkOf(M, c).adv * fs; nLetters++; } });
    natural += (words.length - 1) * spaceW;
    if (nLetters < 2) return null;
    const W = ln.x1 - ln.x0;
    const gaps = words.length - 1;
    let k = 1, gapW = spaceW;
    if (natural > W) k = W / natural;                                  // font wider than the box
    else if (gaps > 0 && W >= raggedBelow) gapW = spaceW + (W - natural) / gaps;   // justify
    // else: ragged last line — natural width, right-aligned (RTL start edge = x1)
    const chars = [];
    let cur = ln.x1;                                                   // right edge, moving left
    words.forEach(function (w, wi) {
      for (const c of w) {
        const k0 = inkOf(M, c), adv = k0.adv * fs;
        const boxL = cur - adv;
        // ink box of this letter; positions compressed about x1 when k<1
        const a = ln.x1 - (ln.x1 - (boxL + k0.l * fs)) * k;
        const b = ln.x1 - (ln.x1 - (boxL + k0.r * fs)) * k;
        chars.push({ c: c, x0: Math.min(a, b), x1: Math.max(a, b) });
        cur = boxL;
      }
      if (wi < words.length - 1) cur -= gapW;
    });
    return chars;
  }

  /** For each line: PDF x of the nearest other line to its LEFT on the same text row (any
   *  stream). A fragment whose box is too narrow for its text may borrow the free space
   *  up to there, and never further. */
  function annotateFreeLeft(amud, out) {
    const all = [];
    ['gemara', 'rashi', 'tosafos'].forEach(function (r) {
      (amud[r] || []).forEach(function (l) { all.push(l); });
    });
    ['gemara', 'rashi', 'tosafos'].forEach(function (r) {
      if (!out[r]) out[r] = amud[r];
      out[r] = (out[r] || []).map(function (ln) {
        const tol = 0.55 * Math.max(ln.sz || 10, 8);
        let lim = -Infinity;
        for (let i = 0; i < all.length; i++) {
          const o = all[i];
          if (o === ln || Math.abs(o.y - ln.y) > tol) continue;
          if (o.x1 <= ln.x0 + 1 && o.x1 > lim) lim = o.x1;
        }
        const free = (lim === -Infinity) ? ln.x0 - 20 : lim + 0.25 * (ln.sz || 10);
        return Object.assign({}, ln, { freeL: Math.min(ln.x0, free) });
      });
    });
    return out;
  }

  function withSynthChars(amud, cfg) {
    const out = Object.assign({}, amud);
    ['gemara', 'rashi', 'tosafos'].forEach(function (role) {
      const lines = amud[role];
      if (!lines || !lines.length) return;
      if (lines.every(function (l) { return Array.isArray(l.chars) && l.chars.length; })) return;
      // "ragged" = clearly shorter than this stream's typical full line
      const ws = lines.map(function (l) { return l.x1 - l.x0; }).filter(function (w) { return w > 60; })
        .sort(function (a, b) { return a - b; });
      const med = ws.length ? ws[Math.floor(ws.length / 2)] : 0;
      const raggedBelow = med * 0.8;
      out[role] = lines.map(function (ln) {
        if (Array.isArray(ln.chars) && ln.chars.length) return ln;
        const ch = synthLineChars(ln, role, cfg, raggedBelow);
        return ch ? Object.assign({}, ln, { chars: ch, synth: true }) : ln;
      });
    });
    return annotateFreeLeft(amud, out);
  }

  /** Place one line's glyphs by ink; returns { items:[{c,left,width}], over }. */
  function placeInk(chars, fontSize, M, mapX, role, boxL, boxR, freeL, sz) {
    const g0 = M.gap * fontSize;
    const gl = chars.map(function (ch, gi) {
      const c = fixNunPlaceholders(ch.c || '');
      // added punctuation keeps a word space on its left (before the next word)
      // ('r' = opening quote: the space goes on its right, before the word it opens)
      const pad = (ch.punct === 'l' || ch.punct === 'r' || ch.punct === true) ? PUNCT_SPACE_EM * fontSize : 0;
      const padDir = ch.punct === 'r' ? -1 : 1;
      return { c: c, gi: ch.punct ? -1 : gi, punct: !!ch.punct, full: !!ch.full, pad: pad, padDir: padDir, ink: inkOf(M, c.charAt(0)), x0: mapX(ch.x0, role), x1: mapX(ch.x1, role), sx0: ch.x0, sx1: ch.x1 };
    }).filter(function (o) { return o.c && !/\s/.test(o.c); });
    if (!gl.length) return null;
    gl.sort(function (a, b) { return (a.x0 + a.x1) - (b.x0 + b.x1); });
    const t = gl.map(function (o) { return (o.x0 + o.x1) / 2; });
    let w = gl.map(function (o) { return (o.ink.r - o.ink.l) * fontSize + o.pad; });
    // The narrowest gap before each glyph: wider between two words (as in groupWords: a space in the
    // source) than between two letters, so when a line is tight its words still stand apart.
    const wordAt = Math.max(1, 0.1 * (sz || 0));
    let inkSum = w[0], gapSum = 0;
    const held = {};
    const g = gl.map(function (o, j) {
      if (!j) return 0;
      const before = gl[j - 1];
      inkSum += w[j];
      if (o.full) { const own = Math.max(0, o.x0 - before.x1); inkSum += own; held[j] = own; return 0; }   // another line's word stands here
      const word = !o.punct && !before.punct && o.sx0 - before.sx1 > wordAt;
      const need = word ? WORD_GAP_EM * fontSize : g0;
      gapSum += need;
      return need;
    });
    // Hard clamp: a line may NEVER leave its own box (abutting zones in the lower daf have ~0 gap).
    // Too tight for these gaps: all of them narrow together, down to the floor.
    const floor = GAP_FLOOR_EM / M.gap;
    const fit = function (room) { return gapSum > 0 ? Math.min(1, (room - inkSum) / gapSum) : (room >= inkSum ? 1 : -1); };
    let lo = boxL, hi = boxR, k = fit(hi - lo), p, over = false, thin = 1;
    if (k < 1) {
      // A little too long (the added ״ . , of the daf niqqud): the letters narrow a few percent
      // first, so the words keep their gaps.
      const fixed = gl.reduce(function (s, o, j) { return s + o.pad + (held[j] || 0); }, 0);
      thin = clampN((hi - lo - gapSum - fixed) / (inkSum - fixed), SLIM_MIN, 1);
      w = w.map(function (x, j) { return (x - gl[j].pad) * thin + gl[j].pad; });
      inkSum = fixed + (inkSum - fixed) * thin;
      k = fit(hi - lo);
    }
    if (k < floor && freeL != null && freeL < boxL) {
      // Not even at the gap floor: borrow FREE space to the left on this row (RTL: the line stays
      // anchored at its right edge), no more than it needs.
      lo = Math.max(freeL, hi - inkSum - gapSum * floor);
      k = fit(hi - lo);
    }
    if (k >= floor) p = relaxInk(t, w, g.map(function (x, j) { return held[j] || x * k; }), lo, hi);
    else {
      // Still too long: squeeze the spacing (never the glyphs) inside the room available.
      // The letters narrow with it (a little, never their height), so none sits on the next.
      over = true;
      const tight = relaxInk(t, w, g.map(function (x, j) { return held[j] || x * floor; }), -Infinity, Infinity);
      const left = tight[0] - w[0] / 2, right = tight[tight.length - 1] + w[w.length - 1] / 2;
      const mid = (left + right) / 2, f = (hi - lo) / (right - left), bm = (lo + hi) / 2;
      p = tight.map(function (x) { return bm + (x - mid) * f; });
      thin = clampN(thin * f, THIN_MIN, 1);
    }
    return {
      over: over, thin: thin,
      items: gl.map(function (o, j) {
        const cx = p[j];
        return { c: o.c, gi: o.gi, punct: o.punct, ink: o.ink, left: cx + o.padDir * o.pad / 2 - ((o.ink.l + o.ink.r) / 2) * fontSize, width: o.ink.adv * fontSize };
      })
    };
  }

  /** Lines on the same text row where the narrower one lies (mostly) inside the wider one's box:
   *  a large Tosafot opening word in its gap of the small-print row. Returns line -> host. */
  function rowHosts(lines) {
    const byW = lines.slice().sort(function (a, b) { return (b.ln.x1 - b.ln.x0) - (a.ln.x1 - a.ln.x0); });
    const host = new Map();
    byW.forEach(function (L, i) {
      const tol = 0.55 * Math.max(L.ln.sz || 10, 8), w = L.ln.x1 - L.ln.x0;
      for (let j = 0; j < i; j++) {   // wider lines only
        const O = byW[j];
        if (Math.abs(O.ln.y - L.ln.y) > tol) continue;
        if (Math.min(O.ln.x1, L.ln.x1) - Math.max(O.ln.x0, L.ln.x0) > 0.65 * w) { host.set(L, host.get(O) || O); break; }
      }
    });
    return host;
  }

  /**
   * Data repair: in a few amudim (about 1 in 120) a small-print fragment's letters sit ON a large
   * opening word of the same row (Berakhot 31a: "צבור" printed over Tosafot's "שכן"). Two
   * words cannot share one spot on the page, so the small print's clashing letters are left
   * out; the large word stays. Gemara lines are never changed (niqqud is matched to them by
   * letter number). The cached amud is not mutated.
   */
  function dropOverprint(amud) {
    const lines = [];
    ['gemara', 'rashi', 'tosafos'].forEach(function (role) {
      (amud[role] || []).forEach(function (ln) { if (Array.isArray(ln.chars) && ln.chars.length) lines.push({ ln: ln, role: role }); });
    });
    let out = null;
    lines.forEach(function (S) {
      if (S.role === 'gemara') return;
      const a = S.ln;
      const drop = new Set();
      lines.forEach(function (B) {
        const b = B.ln;
        if (B === S || !((b.sz || 0) > (a.sz || 0) + 2) || Math.abs(a.y - b.y) > 0.5 * (a.sz || 10)) return;
        if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) <= 0) return;
        a.chars.forEach(function (p, k) {
          const w = p.x1 - p.x0;
          if (b.chars.some(function (q) { return Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 0.5 * w; })) drop.add(k);
        });
      });
      if (!drop.size) return;
      if (!out) { out = Object.assign({}, amud); out.rashi = (amud.rashi || []).slice(); out.tosafos = (amud.tosafos || []).slice(); }
      const list = out[S.role], at = list.indexOf(a);
      const keep = a.chars.filter(function (_, k) { return !drop.has(k); });
      if (keep.length && !keep.every(function (c) { return /^\s*$/.test(c.c || ''); })) {
        list[at] = Object.assign({}, a, {
          chars: keep,
          t: keep.map(function (c) { return c.c; }).join(''),
          x0: Math.min.apply(null, keep.map(function (c) { return c.x0; })),
          x1: Math.max.apply(null, keep.map(function (c) { return c.x1; })),
        });
      } else {
        list.splice(at, 1);
      }
    });
    return out || amud;
  }

  /**
   * Holes in a line: the printed page has small note letters and stars between its words, which are not in
   * our data, so a gap there looks like something is missing. Such a gap comes down to about the line's
   * other gaps, and they share its room: the line keeps both its ends. A gap after a colon (where the next
   * dibbur starts) stays wider; a gap with another line's word in it, or one wide enough for a picture
   * (HOLE_MAX), stays as it is (`full` on the letter after a word's gap: placeInk keeps it open). Works on the PDF positions, so niqqud and Letter Spacing follow by themselves.
   */
  const HOLE_EM = 0.55, HOLE_COLON_EM = 0.9, HOLE_MAX = 3;
  function evenGaps(amud) {
    const roles = ['gemara', 'rashi', 'tosafos'], all = [], out = Object.assign({}, amud);
    roles.forEach(function (r) { (amud[r] || []).forEach(function (l) { all.push(l); }); });
    roles.forEach(function (r) {
      if (!amud[r]) return;
      out[r] = amud[r].map(function (ln) {
        const sz = ln.sz || 10;
        if (!Array.isArray(ln.chars) || ln.synth) return ln;
        const at = ln.chars.map(function (c, i) { return i; }).filter(function (i) { return /\S/.test(ln.chars[i].c || ''); })
          .sort(function (a, b) { return ln.chars[a].x0 - ln.chars[b].x0; });
        const gaps = [];
        for (let j = 1; j < at.length; j++) {
          const a = ln.chars[at[j - 1]], b = ln.chars[at[j]], g = b.x0 - a.x1;
          if (g <= Math.max(1, 0.1 * sz)) continue;
          const full = all.some(function (o) { return o !== ln && Math.abs(o.y - ln.y) < 0.7 * Math.max(sz, o.sz || 0) && Math.min(o.x1, b.x0) - Math.max(o.x0, a.x1) > 1; });
          gaps.push({ j: j, g: g, full: full, keep: full || g > HOLE_MAX * sz, colon: b.c === ':' || a.c === ':' });
        }
        const free = gaps.filter(function (o) { return !o.keep; }), move = {}, full = {};
        gaps.forEach(function (o) { if (o.full) full[o.j] = true; });
        const done = function () {
          if (!Object.keys(move).length && !Object.keys(full).length) return ln;
          const chars = ln.chars.slice(); let dx = 0;
          at.forEach(function (i, j) { dx += move[j] || 0; if (Math.abs(dx) > 0.001 || full[j]) chars[i] = Object.assign({}, chars[i], { x0: chars[i].x0 + dx, x1: chars[i].x1 + dx, full: full[j] }); });
          return Object.assign({}, ln, { chars: chars });
        };
        if (free.length < 2) return done();
        const mid = free.map(function (o) { return o.g; }).sort(function (x, y) { return x - y; })[Math.floor(free.length / 2)];
        free.forEach(function (o) { o.cap = Math.max(1.6 * mid, (o.colon ? HOLE_COLON_EM : HOLE_EM) * sz); o.n = Math.min(o.g, o.cap); });
        let spare = free.reduce(function (t, o) { return t + o.g - o.n; }, 0);
        if (spare < 0.1 * sz) return done();
        // the room goes to the other gaps, evenly, none past its own limit; what is left goes to all
        for (let round = 0; round < 6 && spare > 0.01; round++) {
          const open = free.filter(function (o) { return o.cap - o.n > 0.01; });
          const list = open.length ? open : free, each = spare / list.length;
          list.forEach(function (o) { const d = open.length ? Math.min(each, o.cap - o.n) : each; o.n += d; spare -= d; });
        }
        free.forEach(function (o) { move[o.j] = o.n - o.g; });
        return done();
      });
    });
    return out;
  }

  /** Solve A·x = b for a symmetric positive-definite A (n×n, row-major; overwritten). */
  function cholSolve(A, b, n) {
    for (let j = 0; j < n; j++) {
      let d = A[j * n + j];
      for (let k = 0; k < j; k++) d -= A[j * n + k] * A[j * n + k];
      if (!(d > 0)) return null;
      d = Math.sqrt(d);
      A[j * n + j] = d;
      for (let i = j + 1; i < n; i++) {
        let s = A[i * n + j];
        for (let k = 0; k < j; k++) s -= A[i * n + k] * A[j * n + k];
        A[i * n + j] = s / d;
      }
    }
    const y = new Float64Array(n), x = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let s = b[i];
      for (let k = 0; k < i; k++) s -= A[i * n + k] * y[k];
      y[i] = s / A[i * n + i];
    }
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i];
      for (let k = i + 1; k < n; k++) s -= A[k * n + i] * x[k];
      x[i] = s / A[i * n + i];
    }
    return x;
  }

  /**
   * Letter Spacing: where each line's two ends go.
   * Letter Spacing adds `ls` px to every letter, so every line's text grows by `widen`. The
   * white gutters between Gemara, Rashi and Tosafot should NOT grow with it (they already have
   * room), and one x-map for the whole page cannot do both: a gutter on one row is text on
   * another (the commentaries run above and below the Gemara, across its gutters). So the line
   * ends are placed together:
   *   - ends within EDGE_SNAP of each other are one column edge, with one position (edges stay
   *     straight);
   *   - each line asks for its LS-0 width × widen;
   *   - a gutter (a narrow gap between two column edges of different streams) asks for its LS-0
   *     width; a gap inside one stream (two pieces of the same text) grows like text; a wide gap
   *     (open page, e.g. above the Gemara) or one beside a short last line only follows the rows
   *     around it;
   *   - weighted least squares; a gap that comes out narrower than at LS 0 is pinned harder and
   *     solved again, so rows keep their order and nothing touches that did not touch before.
   * A line inside another line's box on its row (a large opening word in its gap) follows that
   * line. Each line's letters are then spread evenly between its two ends (renderLineAbs).
   * Font size is never touched. Only used when LS > 0; at LS 0 the plain x·sx map is used.
   */
  function solveLsEdges(amud, sx, widen) {
    const EDGE_SNAP = 1;        // pt
    const GUTTER_W = 20;        // a gutter keeps its width much harder than a line keeps its length
    const GAP_MAX = 30;         // pt; a wider gap between two streams is open page, not a gutter
    const PRIOR_W = 1e-6;       // only fixes where a free piece sits
    const all = [];
    ['gemara', 'rashi', 'tosafos'].forEach(function (role) {
      (amud[role] || []).forEach(function (ln) { if (ln && ln.x1 > ln.x0) all.push({ ln: ln, role: role }); });
    });
    if (all.length < 2) return null;
    const host = rowHosts(all);
    const lines = all.filter(function (L) { return !host.has(L); });

    // 1. Column edges
    const ends = [];
    lines.forEach(function (L) { ends.push({ x: L.ln.x0, L: L, k: 0 }, { x: L.ln.x1, L: L, k: 1 }); });
    ends.sort(function (p, q) { return p.x - q.x; });
    const cx = [];
    let start = -Infinity, sum = 0, cnt = 0;
    ends.forEach(function (e) {
      if (e.x - start > EDGE_SNAP) {
        if (cnt) cx[cx.length - 1] = sum / cnt;
        cx.push(e.x); start = e.x; sum = 0; cnt = 0;
      }
      sum += e.x; cnt++;
      if (e.k === 0) e.L.i0 = cx.length - 1; else e.L.i1 = cx.length - 1;
    });
    if (cnt) cx[cx.length - 1] = sum / cnt;
    const n = cx.length;
    // A real column edge is shared by several lines of one stream (a short last line's end is not)
    const endsAt = {};
    lines.forEach(function (L) {
      endsAt[L.i0 + L.role + '0'] = (endsAt[L.i0 + L.role + '0'] || 0) + 1;
      endsAt[L.i1 + L.role + '1'] = (endsAt[L.i1 + L.role + '1'] || 0) + 1;
    });
    const isEdge = function (i, role, side) { return (endsAt[i + role + side] || 0) >= 3; };

    // 2. What each line and each gap asks for: X[j] - X[i] = t (weight w, 0 = only "never below min")
    const eq = [];
    lines.forEach(function (L) {
      if (L.i1 !== L.i0) eq.push({ i: L.i0, j: L.i1, t: (cx[L.i1] - cx[L.i0]) * sx * widen, w: 1 });
    });
    lines.forEach(function (L) {
      const tol = 0.55 * Math.max(L.ln.sz || 10, 8), wL = L.ln.x1 - L.ln.x0;
      let nb = null;
      lines.forEach(function (O) {
        if (O === L || Math.abs(O.ln.y - L.ln.y) > tol || O.ln.x0 >= L.ln.x0) return;
        // to the left; boxes may overlap a little (never by half of either line)
        if (O.ln.x1 - L.ln.x0 > Math.max(1, 0.5 * Math.min(wL, O.ln.x1 - O.ln.x0))) return;
        if (!nb || O.ln.x1 > nb.ln.x1) nb = O;
      });
      if (!nb) return;
      L.nb = nb;
      if (nb.i1 === L.i0) return;
      const gap = Math.max(0, cx[L.i0] - cx[nb.i1]);
      const e = { i: nb.i1, j: L.i0, t: gap * sx, w: 0, min: gap * sx };   // never narrower than at LS 0
      if (gap <= GAP_MAX) {
        if (nb.role === L.role) { e.t = gap * sx * widen; e.w = 1; }      // a word gap in one stream grows like text
        else if (isEdge(nb.i1, nb.role, 1) && isEdge(L.i0, L.role, 0)) e.w = GUTTER_W;   // a gutter keeps its width
      }
      // wider gaps are open page (e.g. above the Gemara): their width follows the rows around them
      eq.push(e);
    });

    // 3. Weighted least squares (normal equations; n is a few hundred at most)
    const c0 = (cx[0] + cx[n - 1]) / 2;
    function solve() {
      const A = new Float64Array(n * n), b = new Float64Array(n);
      for (let i = 0; i < n; i++) { A[i * n + i] = PRIOR_W; b[i] = PRIOR_W * (cx[i] - c0) * sx * widen; }
      eq.forEach(function (e) {
        A[e.i * n + e.i] += e.w; A[e.j * n + e.j] += e.w;
        A[e.i * n + e.j] -= e.w; A[e.j * n + e.i] -= e.w;
        b[e.i] -= e.w * e.t; b[e.j] += e.w * e.t;
      });
      return cholSolve(A, b, n);
    }
    let X = solve();
    for (let round = 0; X && round < 4; round++) {
      let bad = false;
      eq.forEach(function (e) {
        if (e.min != null && X[e.j] - X[e.i] < e.min - 0.25) {
          e.w = e.w ? e.w * 10 : GUTTER_W; e.t = Math.max(e.t, e.min); bad = true;
        }
      });
      if (!bad) break;
      X = solve();
    }
    if (!X) return null;

    // 4. Each line: its two ends, and its letters spread evenly between them
    const map = new Map();
    let lo = Infinity, hi = -Infinity;
    lines.forEach(function (L) {
      const x0 = L.ln.x0, x1 = L.ln.x1;
      const a = X[L.i0] + (x0 - cx[L.i0]) * sx;
      let b = X[L.i1] + (x1 - cx[L.i1]) * sx;
      if (!(b > a)) b = a + (x1 - x0) * sx * widen;
      const nbR = L.nb ? X[L.nb.i1] + (L.nb.ln.x1 - cx[L.nb.i1]) * sx : null;
      map.set(L.ln, { a: a, b: b, k: (b - a) / (x1 - x0), x0: x0,
        freeL: Math.min(a, nbR != null ? nbR + 0.25 * (L.ln.sz || 10) * sx : a - 20 * sx * widen) });
      lo = Math.min(lo, a); hi = Math.max(hi, b);
    });
    host.forEach(function (H, L) {
      const m = map.get(H.ln);
      if (!m) return;
      const f = function (x) { return m.a + (x - m.x0) * m.k; };
      map.set(L.ln, { a: f(L.ln.x0), b: f(L.ln.x1), k: m.k, x0: L.ln.x0, freeL: f(L.ln.x0) });
    });
    return { map: map, lo: lo, hi: hi };
  }

  /**
   * Ink-aware widen: for every line, how wide must the box be for this font's real ink
   * plus its natural letter gap? Take a high percentile so nearly every line fits and
   * the per-line solver only has small nudges left. Uniform horizontal widen only
   * (monotone), so zones still cannot overlap. Font-size is never touched.
   */
  function estimateFaceWiden(amud, cfg, baseScale) {
    const fam = (cfg.fonts && cfg.fonts.gemara && cfg.fonts.gemara.family) || '"Rubik",sans-serif';
    const wgt = (cfg.fonts.gemara && cfg.fonts.gemara.weight) || 400;
    const M = inkMetrics(fam, wgt);
    if (!M.ok) return estimateFaceWidenLegacy(amud, cfg, baseScale);
    const ratios = [], withGaps = [];   // each line's width over its box: letters only, and with room between its words
    [['gemara', amud.gemara], ['rashi', amud.rashi], ['tosafos', amud.tosafos]].forEach(function (pr) {
      (pr[1] || []).forEach(function (ln) {
        const ch = Array.isArray(ln.chars) ? ln.chars : null;
        if (!ch || ch.length < 8) return;
        const boxW = (ln.x1 - ln.x0) * baseScale;
        if (boxW < 40) return;
        const fs = Math.max(7.5, (ln.sz || 12) * baseScale * ((pr[0] === 'gemara') ? SIZE_SCALE : COMMENT_SCALE));
        let inkSum = 0, n = 0;
        ch.forEach(function (c) {
          const t = fixNunPlaceholders(c.c || '');
          if (!t || /\s/.test(t)) return;
          const k = inkOf(M, t); inkSum += (k.r - k.l) * fs; n++;
        });
        if (n < 8) return;
        const tight = inkSum + (n - 1) * M.gap * fs;
        ratios.push(tight / boxW);
        withGaps.push((tight + (groupWords(ch).length - 1) * (WORD_GAP_EM - M.gap) * fs) / boxW);
      });
    });
    if (ratios.length < 5) return estimateFaceWidenLegacy(amud, cfg, baseScale);
    ratios.sort(function (a, b) { return a - b; });
    withGaps.sort(function (a, b) { return a - b; });
    const at = function (a, f) { return a[Math.min(a.length - 1, Math.floor(a.length * f))]; };
    // wide enough for the letters of nearly every line, and for the word gaps of 97 in 100
    return clampN(Math.max(at(ratios, 0.985), at(withGaps, 0.97)), 0.94, 1.6);
  }

  /**
   * Compare the active face to PDF box widths. If the font is wider than the
   * original Vilna metrics, return a horizontal expand factor so the whole daf
   * grows wider (aspect ratio changes) instead of crushing letters together.
   * Vertical scale stays 1:1 with the page so line spacing is preserved.
   */
  function estimateFaceWidenLegacy(amud, cfg, baseScale) {
    const family = (cfg.fonts && cfg.fonts.gemara && cfg.fonts.gemara.family)
      || '"Rubik",sans-serif';
    const weight = (cfg.fonts.gemara && cfg.fonts.gemara.weight) || 400;
    const lines = (amud.gemara || []).filter(function (ln) {
      const s = ln.sz || 0;
      const w = (ln.x1 - ln.x0);
      return s >= 12 && s < 15.5 && w > 90 && (ln.t || '').length >= 12;
    });
    if (lines.length < 3) return 1;
    // sample middle of the page (body), skip openers
    const sample = lines.slice(0, 16);
    const ratios = [];
    for (let i = 0; i < sample.length; i++) {
      const ln = sample[i];
      const fontSize = Math.max(7.5, ln.sz * baseScale * SIZE_SCALE);
      const fontCss = weight + ' ' + fontSize + 'px ' + family;
      const natural = measureWidth(fixNunPlaceholders(ln.t || ''), fontCss);
      const boxW = (ln.x1 - ln.x0) * baseScale;
      if (natural > 0 && boxW > 0) ratios.push(natural / boxW);
    }
    if (ratios.length < 3) return 1;
    ratios.sort(function (a, b) { return a - b; });
    const med = ratios[Math.floor(ratios.length / 2)];
    // Dampen: full expand would look exaggerated; mix toward 1
    let widen = 1 + (med - 1) * 0.9;
    if (widen < 0.94) widen = 0.94;
    if (widen > 1.32) widen = 1.32;
    return widen;
  }


  /** Group a line's glyphs into words (reading order, split at visible gaps) and ask the app
   *  for one coloured span per letter. Returns { glyphIndex: html } for letters with marks. */
  /** Group a line's letter glyphs into words (reading order, right→left): letters inside a
   *  word touch; word gaps are >= ~2pt. Returns [[{c,gi}...], ...]. */
  function groupWords(chars) {
    const g = chars.map(function (ch, gi) { return { c: ch.c || '', gi: gi, x0: ch.x0, x1: ch.x1, punct: ch.punct }; })
      .filter(function (o) { return !o.punct && o.c && !/\s/.test(o.c); })
      .sort(function (a, b) { return b.x0 - a.x0; });
    const isL = function (o) { return /^[\u05D0-\u05EA]/.test(o.c); };
    const words = []; let word = [];
    for (let i = 0; i < g.length; i++) {
      const o = g[i];
      if (word.length && (word[word.length - 1].x0 - o.x1 > 1.0 || !isL(o))) { words.push(word); word = []; }
      if (isL(o)) word.push(o);
    }
    if (word.length) words.push(word);
    return words;
  }

  function niqqudSpans(chars, sz, clusterSpans) {
    const out = {};
    groupWords(chars).forEach(function (letters) {
      if (!letters.some(function (o) { return o.c.length > 1; })) return;   // no niqqud in this word
      let spans;
      try { spans = clusterSpans(letters.map(function (o) { return o.c; }).join('')); } catch (_) { return; }
      if (!spans || spans.length !== letters.length) return;
      letters.forEach(function (o, i) { out[o.gi] = spans[i]; });
    });
    return out;
  }

  /** gi → ' data-w="word#" data-wi="letter#"' so the app can find words on the daf (Shoresh); data-in: not its last letter */
  let _wordSeq = 0;
  function wordAttrs(chars) {
    const out = {};
    groupWords(chars).forEach(function (letters) {
      const w = ++_wordSeq;
      letters.forEach(function (o, i) { out[o.gi] = ' data-w="' + w + '" data-wi="' + i + '"' + (i < letters.length - 1 ? ' data-in' : ''); });
    });
    return out;
  }

  function renderLineAbs(item, role, scales, cfg, colHints, nq) {
    const sx = scales.sx;
    const sy = scales.sy;
    let left = scaleX(item.x0, sx);
    let boxW = Math.max(4, (item.x1 - item.x0) * sx);
    const fontSize = scaleSz(item.sz, sy, role);
    // Positions may be spread vertically (niqqud leading); font size never changes.
    const top = scaleY(item.y, scales.syPos || sy) - fontSize * BASELINE_F;
    const font = role === 'gemara' ? cfg.fonts.gemara : cfg.fonts.comment;
    const family = font.family;
    const weight = (item.sz >= 28) ? (font.boldWeight || 700) : (font.weight || 400);
    const raw = fixNunPlaceholders(item.t || '');
    const isGemara = (role === 'gemara');
    const sz = item.sz || 0;
    let chars = Array.isArray(item.chars) ? item.chars : null;
    // Niqqud: append Sefaria's vowel marks to the matching glyphs (letters stay the Vilna's own)
    if (chars && nq && nq.m) {
      chars = chars.map(function (ch, gi) {
        const mk = nq.m[gi];
        return mk ? { c: fixNunPlaceholders(ch.c || '') + mk, x0: ch.x0, x1: ch.x1 } : ch;
      });
      // "." "," and closing ״ after a word: glyphs in the word gap, left of the word's last
      // letter (in order: ״ then the stop). An opening ״ (pp[2] === 'o') goes right of the
      // word's first letter. placeInk makes room by nudging letters; the line keeps its box.
      if (nq.p) {
        const step = 0.25 * (item.sz || 13), after = {};
        nq.p.forEach(function (pp) {
          const g = item.chars[pp[0]];
          if (!g) return;
          if (pp[2] === 'o') {
            chars.push({ c: pp[1], x0: g.x1 + 0.15, x1: g.x1 + 0.15 + step, punct: 'r' });
            return;
          }
          const n = after[pp[0]] = (after[pp[0]] || 0) + 1;
          const x1 = g.x0 - 0.15 - (n - 1) * step;
          chars.push({ c: pp[1], x0: x1 - step, x1: x1, punct: 'l', gi0: pp[0], n: n });
        });
        // only the outermost mark after a word keeps the word space
        chars.forEach(function (ch) { if (ch.punct === 'l' && after[ch.gi0] > ch.n) ch.punct = 'l0'; });
      }
    }

    // ── Per-letter placement when chars[] is present ──
    // Glyphs keep their true PDF geometry. At LS 0 they pass through ONE monotone x-map
    // (scales.mapX, built in renderShasAmud): x·sx about the block centre. With Letter
    // Spacing each line's two ends come from solveLsEdges (column edges shared, gutters
    // kept) and its letters are spread evenly between them (scales.lineMap).
    if (chars && chars.length >= 1) {
      const z = isGemara ? 3 : (role === 'rashi' ? 2 : 1);
      const lm = scales.lineMap ? scales.lineMap(item) : null;
      const M = inkMetrics(family, weight);
      let mapX = scales.mapX || function (x) { return scaleX(x, sx); };
      if (lm) {
        // Letters spread evenly between the line's ends, the first and last letter's ink on
        // the ends themselves, so the gutter beside the line stays as wide as at LS 0.
        let c0 = Infinity, c1 = -Infinity, g0 = null, g1 = null;
        chars.forEach(function (ch) {
          if (ch.punct || !/\S/.test(ch.c || '')) return;
          const c = (ch.x0 + ch.x1) / 2;
          if (c < c0) { c0 = c; g0 = ch; }
          if (c > c1) { c1 = c; g1 = ch; }
        });
        const half = function (ch) { const k = inkOf(M, fixNunPlaceholders(ch.c || '').charAt(0)); return (k.r - k.l) / 2 * fontSize; };
        // a space inside the box (a word gap at a split row) stays, and grows like text
        const A = g0 ? lm.a + Math.max(0, g0.x0 - item.x0) * lm.k + half(g0) : 0;
        const B = g1 ? lm.b - Math.max(0, item.x1 - g1.x1) * lm.k - half(g1) : 0;
        mapX = (g0 && c1 - c0 > 0.5 && B > A)
          ? function (x) { return A + (x - c0) * (B - A) / (c1 - c0); }
          : function (x) { return lm.a + (x - lm.x0) * lm.k; };
      }
      const placed = placeInk(chars, fontSize, M, mapX, role,
        lm ? lm.a : mapX(item.x0, role), lm ? lm.b : mapX(item.x1, role),
        lm ? lm.freeL : (item.freeL != null ? mapX(item.freeL, role) : null), item.sz);
      if (placed) {
        // Coloured niqqud: same per-letter spans/classes as the text view (app.js clusterSpans)
        const spanHtml = (nq && typeof cfg.clusterSpans === 'function') ? niqqudSpans(chars, item.sz, cfg.clusterSpans) : null;
        const wAttr = wordAttrs(chars);
        placed.items.forEach(function (it) { scales.grow(it.left + it.ink.l * fontSize, it.left + it.ink.r * fontSize, top, top + fontSize * (spanHtml ? 1.2 : 1)); });
        const parts = placed.items.map(function (it) {
          const st = [
            'position:absolute',
            'left:' + px(it.left),
            'top:' + px(top),
            'width:' + px(it.width),
            'font-size:' + px(fontSize),
            'font-family:' + family,
            'font-weight:' + weight,
            'line-height:1',
            'white-space:nowrap',
            'overflow:visible',
            'direction:rtl',
            'text-align:left',
            'z-index:' + z,
          ].concat(placed.thin < 0.9995 ? ['transform:scaleX(' + placed.thin.toFixed(4) + ')', 'transform-origin:' + px((it.ink.l + it.ink.r) / 2 * fontSize) + ' 50%'] : []).join(';');
          const inner = (spanHtml && spanHtml[it.gi]) || esc(it.c);
          return '<span class="vl-ch' + (it.punct ? ' vl-punct' : '') + '"' + (wAttr[it.gi] || '') + ' style="' + st + '">' + inner + '</span>';
        });
        return '<div class="' + lineClass(item, role) + ' role-' + role +
          ' has-chars" style="position:absolute;left:0;top:0;width:0;height:0;z-index:' + z +
          '" data-role="' + role + '" data-sz="' + sz + '"' + (placed.over ? ' data-ovf="1"' : '') + '>' +
          parts.join('') + '</div>';
      }
    }

    // ── Line-level fallback (no chars) ──
    // Force each stream into its touching column. Large Gemara openers
    // (mishnah words) keep a centered box inside the gemara column.
    const wordsProbe = raw.trim().split(/\s+/).filter(Boolean);
    const isOpener =
      wordsProbe.length <= 2 ||
      (isGemara && (/^\s*גמ['\u05F3\u05F4']/.test(raw) || raw.indexOf("גמ'") >= 0));

    let snapped = false;
    if (colHints) {
      if (role === 'gemara' && colHints.gLeft != null) {
        if (sz >= 22) {
          // Large mishnah word: center inside gemara column
          const naturalGuess = Math.min(colHints.gRight - colHints.gLeft, Math.max(40, (item.x1 - item.x0) * sx));
          left = colHints.gLeft + ((colHints.gRight - colHints.gLeft) - naturalGuess) / 2;
          boxW = naturalGuess;
          snapped = true;
        } else if (!isOpener || sz >= 12) {
          left = colHints.gLeft;
          boxW = Math.max(4, colHints.gRight - colHints.gLeft);
          snapped = true;
        } else {
          // short opener (גמ׳): center small box in gemara column
          const w = Math.max(24, (item.x1 - item.x0) * sx);
          left = colHints.gLeft + ((colHints.gRight - colHints.gLeft) - w) / 2;
          boxW = w;
          snapped = true;
        }
      } else if (role === 'rashi' && colHints.rLeft != null) {
        left = colHints.rLeft;
        boxW = Math.max(4, colHints.rRight - colHints.rLeft);
        snapped = true;
      } else if (role === 'tosafos' && colHints.tLeft != null) {
        left = colHints.tLeft;
        boxW = Math.max(4, colHints.tRight - colHints.tLeft);
        snapped = true;
      }
    }

    // Keep every line inside its OWN column (works for either Rashi side) and on the page.
    if (colHints) {
      let cl = null, cr = null;
      if (role === 'gemara') { cl = colHints.gLeft; cr = colHints.gRight; }
      else if (role === 'rashi') { cl = colHints.rLeft; cr = colHints.rRight; }
      else { cl = colHints.tLeft; cr = colHints.tRight; }
      if (cl != null && cr != null) {
        if (left < cl) { boxW = Math.max(4, boxW - (cl - left)); left = cl; }
        if (left + boxW > cr) boxW = Math.max(4, cr - left);
      }
      if (colHints.pageLeft != null && colHints.pageRight != null) {
        if (left < colHints.pageLeft) {
          boxW = Math.max(4, boxW - (colHints.pageLeft - left));
          left = colHints.pageLeft;
        }
        if (left + boxW > colHints.pageRight) {
          boxW = Math.max(4, colHints.pageRight - left);
        }
      }
    }

    const fontCss = weight + ' ' + fontSize + 'px ' + family;
    const segs = lineSegments(raw, role);
    const natural = measureSegments(segs, fontSize, family, weight, font.boldWeight);
    const words = wordsProbe;
    const wordGaps = Math.max(0, words.length - 1);
    // CSS letter-spacing is added after every character (spaces included); the
    // last one sits past the line end, so visible gaps = chars - 1.
    const charGaps = Math.max(1, raw.trim().replace(/[\u0591-\u05C7]/g, '').length - 1);
    let wordSp = 0;
    let letterSp = 0;
    let fitScale = 1;

    const isShort = isOpener || (natural > 0 && natural < boxW * 0.35);
    // Always fill-justify when appropriate. Letter Spacing widens the page
    // (trackWiden); normal fit packs text into those wider margins.
    const shouldJustify = !isShort && (snapped || natural >= boxW * 0.78 || natural > boxW * 1.01);

    // Mild caps — stay inside the strict box
    const tw = (scales && scales.trackWiden) || 1;
    const LS_MAX = (snapped ? 2.0 : (isGemara ? 0.8 : 0.5)) * tw;
    const LS_MIN = snapped ? -0.6 : (isGemara ? -0.4 : -0.3);
    const WS_MAX = (snapped ? 6.0 : (isGemara ? 3.0 : 2.2)) * tw;
    const WS_MIN = snapped ? -1.2 : (isGemara ? -0.8 : -0.6);

    if (natural > 0 && boxW > 0 && shouldJustify) {
      const delta = boxW - natural;
      letterSp = delta / charGaps;
      if (letterSp > LS_MAX) letterSp = LS_MAX;
      if (letterSp < LS_MIN) letterSp = LS_MIN;

      let projected = natural + letterSp * charGaps;
      let leftover = boxW - projected;

      if (wordGaps > 0 && Math.abs(leftover) > 0.2) {
        wordSp = leftover / wordGaps;
        if (wordSp > WS_MAX) wordSp = WS_MAX;
        if (wordSp < WS_MIN) wordSp = WS_MIN;
        projected = natural + letterSp * charGaps + wordSp * wordGaps;
        leftover = boxW - projected;
        if (Math.abs(leftover) > 0.15) {
          letterSp += leftover / charGaps;
          if (letterSp > LS_MAX + 0.2) letterSp = LS_MAX + 0.2;
          if (letterSp < LS_MIN - 0.1) letterSp = LS_MIN - 0.1;
          projected = natural + letterSp * charGaps + wordSp * wordGaps;
          leftover = boxW - projected;
        }
      }

      if (projected > 0 && Math.abs(leftover) > 0.3) {
        fitScale = boxW / projected;
        // Shrink-only: scaling UP pushes the line past its column edge into the
        // neighbouring column (or off the page). Spacing does the stretching.
        if (fitScale > 1) fitScale = 1;
        if (fitScale < (snapped ? 0.92 : 0.94)) fitScale = snapped ? 0.92 : 0.94;
      }
    }

    scales.grow(left, left + boxW, top, top + fontSize * 1.1);
    // Letter Spacing widens margins via trackWiden (page sx). Text is filled
    // with the same justify math as usual — no extra per-letter bias here.
    const htmlText = segmentsToHtml(segs);
    const lh = isGemara ? 1.12 : 1.08;
    const isDh = role === 'tosafos' && /class="dh-first"/.test(htmlText);
    const z = isGemara ? 3 : (role === 'rashi' ? 2 : 1);

    const style = [
      'position:absolute',
      'left:' + px(left),
      'top:' + px(top),
      'width:' + px(boxW),
      'font-size:' + px(fontSize),
      'font-family:' + family,
      'font-weight:' + weight,
      'line-height:' + lh,
      'white-space:nowrap',
      'overflow:hidden',
      'direction:rtl',
      'text-align:right',
      'letter-spacing:' + letterSp.toFixed(3) + 'px',
      'word-spacing:' + wordSp.toFixed(2) + 'px',
      'transform-origin:right center',
      'transform:scaleX(' + fitScale.toFixed(4) + ')',
      'z-index:' + z,
    ].join(';');

    return '<div class="' + lineClass(item, role) + (isDh ? ' dh' : '') + ' role-' + role +
      '" style="' + style + '" data-role="' + role + '" data-sz="' + sz +
      '" data-box="' + boxW.toFixed(2) + '" data-j="' + (shouldJustify ? 1 : 0) +
      '" data-cg="' + charGaps + '" data-wg="' + wordGaps +
      '" data-lsmin="' + LS_MIN.toFixed(3) + '" data-lsmax="' + LS_MAX.toFixed(3) +
      '" data-wsmin="' + WS_MIN.toFixed(3) + '" data-wsmax="' + WS_MAX.toFixed(3) + '">' +
      '<span class="vl-in" style="display:inline-block;white-space:nowrap">' +
      htmlText + '</span></div>';
  }

  function renderShasAmud(book, daf, amud, options, nqAmud) {
    const cfg = mergeCfg(options);
    const nqOn = !!(cfg.niqqud && nqAmud);
    amud = withSynthChars(amud, cfg);   // line-only masechtot get per-glyph slots (no-op if chars[] exist)
    amud = dropOverprint(amud);         // small print printed over a large word (data error, rare)
    amud = evenGaps(amud);              // no odd holes between the words of a line

    // Base scale. Letter Spacing only makes each column X% wider — same
    // layout rules as at 0, just larger boxes, then normal fill-justify.
    const pageW = (amud.page && amud.page.w) || SRC_PAGE_W;
    const pageH = (amud.page && amud.page.h) || SRC_PAGE_H;
    const baseScale = TARGET_W / pageW;
    const faceWiden = estimateFaceWiden(amud, cfg, baseScale);
    const lsBias = Math.min(40, Math.max(0, +cfg.letterSpacing || 0));   // px, same unit as the app's --ls
    const sx = baseScale * faceWiden;
    const sy = baseScale;
    // Letter Spacing = extra px per character, exactly like the rest of the app
    // (CSS letter-spacing: var(--ls)). Every line scales about the block centre by
    // widen = 1 + ls / (average character advance), so on average each character
    // slot grows by `ls` px and justified lines stay justified. The page grows with
    // it (nothing is squeezed), always centered.
    let bx0 = 1e9, bx1 = -1e9, advSum = 0, advN = 0;
    [].concat(amud.tosafos || [], amud.rashi || [], amud.gemara || []).forEach(function (ln) {
      if (ln.x0 < bx0) bx0 = ln.x0;
      if (ln.x1 > bx1) bx1 = ln.x1;
      const w = ln.x1 - ln.x0, n = (ln.t || '').length;
      if (n >= 10 && w > 50) { advSum += (w * sx) / n; advN++; }
    });
    const avgAdv = advN ? advSum / advN : 5;
    const baseBlockG = bx1 > bx0 ? (bx1 - bx0) * sx : pageW * sx * 0.7;
    const widen = Math.min(3.5, 1 + lsBias / Math.max(2, avgAdv));
    // LS > 0: line ends solved so the text grows but the gutters keep their LS-0 width
    const lsEdges = (widen > 1.0001 && bx1 > bx0) ? solveLsEdges(amud, sx, widen) : null;
    const grow = lsEdges ? Math.max(0, (lsEdges.hi - lsEdges.lo) - baseBlockG) : baseBlockG * (widen - 1);
    const designW = pageW * sx + grow;
    const lead = nqOn ? Math.max(1, Math.min(2.5, +cfg.niqqudLeading || 1.4)) : 1;
    const designH = pageH * sy * lead + 12;

    const rashiSideRaw = (amud.rashi_side || 'right').toLowerCase();
    const parts = [];

    parts.push(
      '<div class="vilna-daf-header">' +
        '<span class="vilna-masechet">' + esc(book) + '</span>' +
        '<span class="vilna-daf-ref">' + esc(daf) + '</span>' +
      '</div>'
    );

    // ── Column widths at LS 0 ──
    function medianBodyW(lines, lo, hi) {
      const ws = (lines || []).filter(function (ln) {
        const s = ln.sz || 0, w = ln.x1 - ln.x0;
        return s >= lo && s < hi && w > 50 && w < 250;
      }).map(function (ln) { return ln.x1 - ln.x0; }).sort(function (a, b) { return a - b; });
      if (ws.length < 3) return null;
      return ws[Math.floor(ws.length / 2)] * sx;
    }
    function meanX0(lines) {
      const xs = (lines || []).filter(function (ln) {
        const w = ln.x1 - ln.x0;
        return w > 50 && w < 250;
      }).map(function (ln) { return ln.x0; });
      if (xs.length < 3) return null;
      return xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
    }
    const pageInner = designW;
    let gemW = medianBodyW(amud.gemara, 12, 15.5) || pageInner * 0.34;
    let rasW = medianBodyW(amud.rashi, 9.5, 13) || pageInner * 0.28;
    let tosW = medianBodyW(amud.tosafos, 9.5, 13) || pageInner * 0.28;

    const maxBlock = Math.max(40, pageInner - EDGE_INSET * 2);
    const trackWiden = widen;
    let gutter = 0;
    const scales = { sx: sx, sy: sy, syPos: sy * lead, faceWiden: faceWiden, trackWiden: trackWiden };
    // Where the ink is. The printed page keeps wide margins for small commentaries we don't have: the page
    // here is the text with PAGE_MARGIN around it, so it fills the screen and the sheet (see the end).
    const ink = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
    scales.grow = function (l, r, t, b) { if (l < ink.l) ink.l = l; if (r > ink.r) ink.r = r; if (t < ink.t) ink.t = t; if (b > ink.b) ink.b = b; };
    gemW *= trackWiden;
    rasW *= trackWiden;
    tosW *= trackWiden;

    // Which side is Rashi on? Prefer the actual line positions; fall back to
    // the JSON's rashi_side. (Rashi flips sides between amudim.)
    const mR = meanX0(amud.rashi), mT = meanX0(amud.tosafos);
    const rashiLeft = (mR != null && mT != null && Math.abs(mR - mT) > 20)
      ? (mR < mT)
      : (rashiSideRaw === 'left');
    const rashiSide = rashiLeft ? 'left' : 'right';

    // Glyph-level anchor map (used for every line that carries chars[]).
    // ONE monotone map x' = centre + (x - centre) * sx * widen. Monotone, so zones
    // that don't overlap at LS 0 can't overlap at any LS; the centre is the page
    // centre, so the amud stays centered; the page grew by exactly the block's growth,
    // so nothing leaves the page.
    if (bx1 > bx0) {
      const cPdf = (bx0 + bx1) / 2;
      const cPage = (designW + EDGE_INSET * 2) / 2;
      scales.mapX = function (x) { return cPage + (x - cPdf) * sx * widen; };
      if (lsEdges) {
        const off = cPage - (lsEdges.lo + lsEdges.hi) / 2;   // solved block, centered like the old one
        scales.lineMap = function (ln) {
          const m = lsEdges.map.get(ln);
          return m ? { a: m.a + off, b: m.b + off, k: m.k, x0: m.x0, freeL: m.freeL + off } : null;
        };
      }
    }

    // Three columns (gutters open with LS), whole block centered on the page.
    // Safety net: shrink columns AND gutters together if they ever exceed the page.
    let blockW = tosW + gemW + rasW + 2 * gutter;
    if (blockW > maxBlock) {
      const shrink = maxBlock / blockW;
      gemW *= shrink;
      rasW *= shrink;
      tosW *= shrink;
      gutter *= shrink;
      blockW = maxBlock;
    }
    const blockLeft = EDGE_INSET + (pageInner - blockW) / 2;
    let tLeft, tRight, gLeft, gRight, rLeft, rRight;
    if (!rashiLeft) {
      // Tosafot | Gemara | Rashi
      tLeft = blockLeft;       tRight = tLeft + tosW;
      gLeft = tRight + gutter; gRight = gLeft + gemW;
      rLeft = gRight + gutter; rRight = rLeft + rasW;
    } else {
      // Rashi | Gemara | Tosafot
      rLeft = blockLeft;       rRight = rLeft + rasW;
      gLeft = rRight + gutter; gRight = gLeft + gemW;
      tLeft = gRight + gutter; tRight = tLeft + tosW;
    }
    const colHints = {
      gLeft: gLeft, gRight: gRight, gMedW: gemW / sx / Math.max(trackWiden, 1),
      rLeft: rLeft, rRight: rRight, rMedW: rasW / sx / Math.max(trackWiden, 1),
      tLeft: tLeft, tRight: tRight, tMedW: tosW / sx / Math.max(trackWiden, 1),
      gutter: gutter,
      pageLeft: blockLeft,
      pageRight: blockLeft + blockW,
    };
    const lines = [];
    if (amud.gemara_box && cfg.debug) {
      const gb = amud.gemara_box;
      lines.push(
        '<div class="vilna-gemara-box" style="position:absolute;left:' +
        px(scaleX(gb.x0, sx)) + ';top:' + px(scaleY(gb.y0, sy)) +
        ';width:' + px((gb.x1 - gb.x0) * sx) +
        ';height:' + px((gb.y1 - gb.y0) * sy) +
        ';border:1px dashed rgba(41,171,226,.35);pointer-events:none"></div>'
      );
    }

    // Streams in paint order (tosafos → rashi → gemara so gemara sits on top if overlap)
    (amud.tosafos || []).forEach((ln) => {
      lines.push(renderLineAbs(ln, 'tosafos', scales, cfg, colHints));
    });
    (amud.rashi || []).forEach((ln) => {
      lines.push(renderLineAbs(ln, 'rashi', scales, cfg, colHints));
    });
    (amud.gemara || []).forEach((ln, li) => {
      lines.push(renderLineAbs(ln, 'gemara', scales, cfg, colHints, nqOn ? nqAmud[li] : null));
    });

    // The page: as wide as the text (a page with little on it keeps about the usual width, so its letters
    // are not bigger than its neighbours'), the text in the middle.
    if (!(ink.r > ink.l)) { ink.l = 0; ink.r = designW; ink.t = 0; ink.b = designH; }
    const M2 = PAGE_MARGIN * 2, minW = pageW * sx * 0.6;
    const canvasW = Math.max(ink.r - ink.l, minW) + M2, canvasH = ink.b - ink.t + M2;
    const baseCanvasW = lsEdges ? Math.max(baseBlockG, minW) + M2 : canvasW;   // the width at LS 0
    parts.push(
      '<div class="vilna-body" style="position:relative;width:' + px(canvasW) + ';height:' + px(canvasH) + ';margin:0 auto;overflow:hidden">' +
      '<div class="vilna-sheet" style="position:absolute;width:0;height:0;left:' + px((canvasW - ink.r - ink.l) / 2) + ';top:' + px(PAGE_MARGIN - ink.t) + '">' +
      lines.join('') + '</div></div>'
    );

    // Catchword
    if (amud.catchwords) {
      const cw = amud.catchwords.tosafos || amud.catchwords.rashi || '';
      if (cw) {
        parts.push(
          '<div class="vilna-catchword" style="text-align:left;font:italic 12.5px/1.3 ' +
          cfg.fonts.comment.family + ';opacity:.7;margin-top:6px;padding-inline-start:6px">' +
          esc(cw) + '</div>'
        );
      }
    }

    const face = (cfg.fonts && cfg.fonts.gemara && cfg.fonts.gemara.family)
      ? cfg.fonts.gemara.family
      : '"Rubik","Arial Hebrew","Noto Sans Hebrew",sans-serif';
    const html =
      '<div class="vilna-daf" data-ref="' + esc(book + ' ' + daf) +
      '" data-source="shas_json" data-rashi-side="' + esc(rashiSide) +
      '" data-face-widen="' + faceWiden.toFixed(3) +
      '" data-base-w="' + baseCanvasW.toFixed(1) +
      '" data-track-widen="' + trackWiden.toFixed(3) +
      '" data-gutter="' + gutter.toFixed(2) +
      '" data-ls-bias="' + lsBias +
      '" data-niqqud="' + (nqOn ? '1' : '0') +
      '" style="--vilna-w:' + canvasW.toFixed(1) + 'px;--vilna-font:' + face.replace(/"/g, '\'') +
      ';--hf:' + face.replace(/"/g, '\'') +   // coloured-niqqud overlay layers use the daf's face
      ';width:' + px(canvasW) +
      ';position:relative;margin:0 auto ' + px(PAGE_PAD * 4) + '">' +
      parts.join('') +
      '</div>';

    return {
      html,
      book,
      daf,
      source: 'shas_json',
      page: amud.page,
      designW: canvasW,
      designH: canvasH,
      scale: sx,
      scaleY: sy,
      faceWiden: faceWiden,
      rashi_side: rashiSide,
      stats: {
        gemaraLines: (amud.gemara || []).length,
        rashiLines: (amud.rashi || []).length,
        tosafosLines: (amud.tosafos || []).length,
      },
    };
  }

  /* ───────────────────────── Simple text fallback (no layout engine) ───────────────────────── */
  // If a book has no shas_json we still try to show something useful instead of dying.
  // Full Knuth-Plass lives in the previous generation of this file; here we keep a
  // readable stacked view so the app never goes completely blank.

  function flatStrings(cell) {
    if (cell == null) return [];
    if (typeof cell === 'string') return [cell];
    if (Array.isArray(cell)) {
      return cell.reduce((acc, c) => acc.concat(flatStrings(c)), []);
    }
    if (typeof cell === 'object') {
      if (cell.text) return flatStrings(cell.text);
      if (cell.he) return flatStrings(cell.he);
    }
    return [];
  }

  function normalizeText(s) {
    return String(s || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function renderStackedFallback(book, daf, gemaraAmud, rashiAmud, tosafotAmud) {
    const gLines = flatStrings(gemaraAmud).map(normalizeText).filter(Boolean);
    const rLines = flatStrings(rashiAmud).map(normalizeText).filter(Boolean);
    const tLines = flatStrings(tosafotAmud).map(normalizeText).filter(Boolean);

    const block = (title, lines, cls) => {
      if (!lines.length) return '';
      return (
        '<div class="vilna-fallback-block ' + cls + '">' +
        '<div class="vilna-fallback-title">' + esc(title) + '</div>' +
        lines.map((t) => '<div class="vl">' + esc(t) + '</div>').join('') +
        '</div>'
      );
    };

    const html =
      '<div class="vilna-daf vilna-fallback" data-ref="' + esc(book + ' ' + daf) +
      '" data-source="fallback" style="--vilna-w:' + TARGET_W + 'px;width:' + px(TARGET_W) +
      ';margin:0 auto 2.5rem;padding:12px 16px">' +
      '<div class="vilna-daf-header"><span class="vilna-masechet">' + esc(book) +
      '</span><span class="vilna-daf-ref">' + esc(daf) + '</span></div>' +
      '<div class="vilna-fallback-note" style="font-size:12px;opacity:.7;margin-bottom:10px">' +
      'No coordinate layout yet for this masechta — showing stacked text.</div>' +
      block('תוספות', tLines, 'tosafos') +
      block('גמרא', gLines, 'gemara') +
      block('רש״י', rLines, 'rashi') +
      '</div>';

    return {
      html,
      book,
      daf,
      source: 'fallback',
      stats: { gemaraLines: gLines.length, rashiLines: rLines.length, tosafosLines: tLines.length },
    };
  }

  /* ───────────────────────── DOM settle pass ─────────────────────────
   * The canvas estimate in renderLineAbs can disagree with what the browser
   * really paints (font not loaded yet, face differences, dibbur spans). Once
   * the daf is in the DOM we measure each line's REAL width and re-solve the
   * spacing, then shrink-to-fit as a last resort, so a line can never run past
   * its column (overlap) or past the page edge. All scaling is from the right
   * edge, which is where RTL text is anchored.
   */
  function clampN(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function solveSpacing(W0, boxW, cg, wg, c) {
    let ls = clampN((boxW - W0) / cg, c.lsMin, c.lsMax);
    let left = boxW - (W0 + ls * cg);
    let ws = 0;
    if (wg > 0 && Math.abs(left) > 0.2) {
      ws = clampN(left / wg, c.wsMin, c.wsMax);
      left = boxW - (W0 + ls * cg + ws * wg);
      if (Math.abs(left) > 0.15) {
        ls = clampN(ls + left / cg, c.lsMin - 0.1, c.lsMax + 0.2);
      }
    }
    return { ls: ls, ws: ws };
  }

  function settle(daf, force) {
    if (!daf || !daf.querySelectorAll || !daf.classList.contains('vilna-daf')) return;
    if (daf.getAttribute('data-settled') && !force) return;
    const canvasW = parseFloat(daf.style.width) || 0;
    const rectW = daf.getBoundingClientRect().width;
    if (!canvasW || !rectW) return;             // hidden / not laid out yet
    const k = rectW / canvasW;                  // on-screen scale (fitToWidth)
    const lines = Array.prototype.slice.call(daf.querySelectorAll('.vl[data-box]'));
    const info = lines.map(function (ln) {
      return {
        ln: ln, inner: ln.firstElementChild,
        box: parseFloat(ln.getAttribute('data-box')),
        j: ln.getAttribute('data-j') === '1',
        cg: Math.max(1, parseFloat(ln.getAttribute('data-cg')) || 1),
        wg: parseFloat(ln.getAttribute('data-wg')) || 0,
        c: {
          lsMin: parseFloat(ln.getAttribute('data-lsmin')), lsMax: parseFloat(ln.getAttribute('data-lsmax')),
          wsMin: parseFloat(ln.getAttribute('data-wsmin')), wsMax: parseFloat(ln.getAttribute('data-wsmax')),
        },
      };
    }).filter(function (o) { return o.inner && o.box > 0; });

    // A: reset (writes)
    info.forEach(function (o) {
      o.ln.style.letterSpacing = '0px';
      o.ln.style.wordSpacing = '0px';
      o.ln.style.transform = 'none';
      o.inner.style.transform = 'none';
    });
    // B: read natural widths (reads)
    info.forEach(function (o) { o.W0 = o.inner.getBoundingClientRect().width / k; });
    // C: solve + apply (writes)
    info.forEach(function (o) {
      o.ls = 0; o.ws = 0;
      if (o.j && o.W0 > 0) {
        const r = solveSpacing(o.W0, o.box, o.cg, o.wg, o.c);
        o.ls = r.ls; o.ws = r.ws;
      }
      o.ln.style.letterSpacing = o.ls.toFixed(3) + 'px';
      o.ln.style.wordSpacing = o.ws.toFixed(2) + 'px';
    });
    // D: read final widths (reads). The trailing letter-spacing after the last
    // glyph is blank space on the line's far end, not ink.
    info.forEach(function (o) { o.W1 = o.inner.getBoundingClientRect().width / k - Math.max(0, o.ls); });
    // E: shrink-to-fit anything still too wide (writes)
    info.forEach(function (o) {
      let sc = 1;
      if (o.W1 > o.box + 0.4) sc = Math.max(0.5, o.box / o.W1);
      // Scale the INNER span, not the line: the line's overflow:hidden would
      // clip the overflowing glyphs before a line-level transform could shrink them.
      o.inner.style.transformOrigin = 'right center';
      o.inner.style.transform = sc < 0.9995 ? 'scaleX(' + sc.toFixed(4) + ')' : 'none';
    });
    daf.setAttribute('data-settled', '1');
  }

  // Auto-settle dafim as the app inserts them (the app only hands us HTML).
  function installObserver() {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    if (global.__vilnaObserver) return;
    const run = function (root) {
      const nodes = [];
      if (root.classList && root.classList.contains('vilna-daf')) nodes.push(root);
      else if (root.querySelectorAll) {
        Array.prototype.push.apply(nodes, root.querySelectorAll('.vilna-daf:not([data-settled])'));
      }
      if (!nodes.length) return;
      const go = function () { nodes.forEach(function (n) { settle(n); }); };
      (global.requestAnimationFrame || setTimeout)(go);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { nodes.forEach(function (n) { settle(n, true); }); });
      }
    };
    const start = function () {
      global.__vilnaObserver = new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) run(n); });
        });
      });
      global.__vilnaObserver.observe(document.body, { childList: true, subtree: true });
      run(document.body);
    };
    if (document.body) start();
    else document.addEventListener('DOMContentLoaded', start);
  }

  /* ───────────────────────── Public build API ───────────────────────── */

  function parseRef(ref) {
    const m = String(ref || '').trim().match(/^(.+?)\s+(\d+[ab]?)$/i);
    return m ? { book: m[1].trim(), daf: m[2].toLowerCase() } : null;
  }

  function missingCard(ref, detail) {
    return (
      '<div class="vilna-error" data-ref="' + esc(ref) + '">' +
      '<div class="vilna-error-title">Missing local data</div>' +
      '<div class="vilna-error-msg">' + esc(detail || ref) + '</div>' +
      '<button type="button" class="vilna-retry">Retry</button>' +
      '</div>'
    );
  }

  async function buildVilnaDaf(ref, options) {
    const parsed = parseRef(ref);
    if (!parsed) throw new Error('Bad daf ref: ' + ref);
    const { book, daf } = parsed;

    // Fonts must be ready before measureWidth runs (else Hebrew metrics are wrong)
    await ensureFonts(mergeCfg(options));

    // 1) Prefer the new coordinate JSON
    const shasAmud = await LocalData.getShasAmud(book, daf);
    if (shasAmud) {
      let nq = null;
      if (options && options.niqqud) {
        const all = await LocalData.loadNiqqud(book);
        nq = (all && all.amudim && all.amudim[String(daf).toLowerCase()]) || null;
      }
      return renderShasAmud(book, daf, shasAmud, options, nq);
    }

    // 2) Classic Sefaria-style local files → stacked fallback
    const idx = LocalData.dafIndex(daf);
    if (idx < 0) throw new Error('Bad daf label: ' + daf);

    let gemaraAll;
    try {
      gemaraAll = await LocalData.loadBookText(book);
    } catch (e) {
      const err = new Error('Missing local Gemara file for ' + book + ' (and no shas_json)');
      err.missing = true;
      throw err;
    }
    if (!Array.isArray(gemaraAll) || idx >= gemaraAll.length) {
      const err = new Error('Missing local data for ' + book + ' ' + daf);
      err.missing = true;
      throw err;
    }
    const [rashiAll, tosafotAll] = await Promise.all([
      LocalData.loadRashi(book),
      LocalData.loadTosafot(book),
    ]);
    const g = gemaraAll[idx];
    if (!g || (Array.isArray(g) && !g.length)) {
      const err = new Error('Empty amud for ' + book + ' ' + daf);
      err.missing = true;
      throw err;
    }
    return renderStackedFallback(
      book,
      daf,
      g,
      rashiAll && rashiAll[idx],
      tosafotAll && tosafotAll[idx]
    );
  }

  async function buildVilnaRange(bookTitle, dafLabels, options) {
    const parts = [];
    for (const label of dafLabels) {
      const ref = bookTitle + ' ' + label;
      try {
        parts.push((await buildVilnaDaf(ref, options)).html);
      } catch (e) {
        parts.push(missingCard(ref, e.message || String(e)));
      }
    }
    return parts.join('');
  }

  async function listDafim(bookTitle) {
    // Prefer the new shas_json keys when available
    const shasLabels = await LocalData.listShasDafim(bookTitle);
    if (shasLabels.length) return shasLabels;

    // Fallback to classic text array length
    try {
      const text = await LocalData.loadBookText(bookTitle);
      const labels = [];
      for (let i = 0; i < text.length; i++) {
        const a = text[i];
        if (!a || (Array.isArray(a) && !a.length)) continue;
        labels.push(LocalData.indexToDaf(i));
      }
      return labels;
    } catch (e) {
      return [];
    }
  }

  /**
   * Scale a rendered .vilna-daf to fit its container width.
   * Uses CSS transform so absolute coordinates stay consistent.
   */
  function fitToWidth(el) {
    if (!el || !el.classList || !el.classList.contains('vilna-daf')) return;
    settle(el);
    const parent = el.parentElement;
    if (!parent) return;
    const pcs = getComputedStyle(parent);
    const avail = (parent.clientWidth
      - (parseFloat(pcs.paddingLeft) || 0) - (parseFloat(pcs.paddingRight) || 0)) || TARGET_W;
    const design = parseFloat(getComputedStyle(el).getPropertyValue('--vilna-w')) || TARGET_W;
    // Fit against the LS-0 width, so Letter Spacing makes the daf bigger instead of
    // being scaled away again.
    const base = parseFloat(el.getAttribute('data-base-w')) || design;
    const s = Math.min(SCREEN_MAX, avail / base);
    const visW = design * s;
    el.style.transformOrigin = 'top left';
    const scaled = Math.abs(s - 1) > 0.0005;
    el.style.transform = scaled ? 'scale(' + s.toFixed(4) + ')' : '';
    // Horizontal placement. In an RTL viewer the START margin is margin-RIGHT (margin-left
    // is the end margin and is ignored for a fixed-width box), so centering must go through
    // margin-right, otherwise the daf stays glued to the right edge and only grows leftward.
    const rtl = getComputedStyle(el).direction === 'rtl';
    const spare = Math.max(0, (avail - visW) / 2);
    if (rtl) {
      // negative part collapses the unscaled layout width; spare pushes the box inward = centered
      el.style.marginRight = ((visW - design) + spare).toFixed(2) + 'px';
      el.style.marginLeft = '0px';
    } else {
      el.style.marginLeft = spare.toFixed(2) + 'px';
      el.style.marginRight = (visW - design).toFixed(2) + 'px';
    }
    // Wider than the viewer (Letter Spacing): overflow can only scroll one way, so start the
    // scroll in the middle. Both margins then extend equally and either side is reachable.
    const over = visW - avail;
    if (parent.scrollWidth > parent.clientWidth) {
      parent.scrollLeft = over > 1 ? (rtl ? -over / 2 : over / 2) : 0;
    }
    const h = el.scrollHeight;
    el.style.marginBottom = scaled ? (((h * (s - 1)) + 24).toFixed(2) + 'px') : '';
  }

  // Font loading helper. Web fonts are split by unicode-range, and
  // document.fonts.load(font) with no sample text only fetches the Latin subset,
  // so the HEBREW glyphs were still unloaded when we measured (canvas used a
  // fallback face, then the browser painted the real one: wrong widths ->
  // overflow / overlap). Always pass a Hebrew sample, and load every face the
  // font picker can set, not just Rubik.
  const HEB_SAMPLE = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ';
  async function ensureFonts(cfg) {
    if (typeof document === 'undefined' || !document.fonts) return;
    const c = cfg || DEFAULTS;
    const fams = ['Rubik'];
    ['gemara', 'comment'].forEach(function (r) {
      const f = c.fonts && c.fonts[r] && c.fonts[r].family;
      if (f && fams.indexOf(f) < 0) fams.push(f);
    });
    const jobs = [];
    fams.forEach(function (f) {
      [400, 500, 700].forEach(function (w) {
        jobs.push(document.fonts.load(w + ' 18px ' + f, HEB_SAMPLE).catch(function () {}));
      });
    });
    try { await Promise.all(jobs); await document.fonts.ready; } catch (_) { /* fall back to system faces */ }
  }
  async function waitForFonts(cfg) { return ensureFonts(cfg); }

  /* ───────────────────────── Export ───────────────────────── */
  global.VilnaGemara = {
    config: DEFAULTS,
    DEFAULTS,
    mergeCfg,
    LocalData,
    listDafim,
    buildVilnaDaf,
    buildVilnaRange,
    fitToWidth,
    ensureFonts,
    waitForFonts,
    settle,
    solveSpacing,
    relaxInk, placeInk, inkMetrics, withSynthChars,
    // handy for debugging / tests
    renderShasAmud,
    TARGET_W,
    PRINT_W,
    SRC_PAGE_W,
    SRC_PAGE_H,
  };
  /* ───────────────────────── Print: centered, never clipped ─────────────────────────
   * Print CSS forces transform:none / zoom:1 / max-width:100%, so a daf made wider by
   * Letter Spacing was cut off on the left (right-anchored in RTL). Fix: just before
   * printing, give each daf a --print-zoom that shrinks it to the printable width, and let
   * CSS `zoom` apply it. Unlike transform, zoom shrinks the LAYOUT box too, so
   * `margin: 0 auto` centers it exactly (equal left/right margins) on any paper size.
   * An amud smaller than the sheet is enlarged to fill it (up to PRINT_MAX).
   * Height counts too: one amud = one sheet. With Daf niqqud the lines are spread 1.4x, so a
   * width-only fit let every amud run onto a second page.
   * Orientation per amud: one that is wider than tall (big Letter Spacing) prints on a
   * landscape sheet (CSS named page), so it is shrunk less.
   */
  function installPrintFit() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    if (global.__vilnaPrintFit) return;
    global.__vilnaPrintFit = true;
    const st = document.createElement('style');
    st.id = 'vilna-print-fit';
    st.textContent = '@page vilna-wide{size:landscape;}' +
      '@media print{.vilna-daf{zoom:var(--print-zoom,1)!important;' +
      'max-width:none!important;margin-left:auto!important;margin-right:auto!important;}' +
      '.vilna-daf[data-print-wide]{page:vilna-wide;}}';
    document.head.appendChild(st);
    const dafs = function () { return document.querySelectorAll('.vilna-daf'); };
    const fit = function () {
      Array.prototype.forEach.call(dafs(), function (el) {
        const w = parseFloat(el.style.width) || parseFloat(el.style.getPropertyValue('--vilna-w')) || 0;
        const h = el.scrollHeight || 0;   // layout height: the screen fit is a transform, not counted
        const wide = w > 0 && h > 0 && w > h;
        // landscape: the printable width and height swap
        const maxW = wide ? PRINT_H : PRINT_W, maxH = wide ? PRINT_W : PRINT_H;
        const z = Math.min(PRINT_MAX, w ? maxW / w : 1, h ? maxH / h : 1);
        el.style.setProperty('--print-zoom', z.toFixed(4));
        if (wide) el.setAttribute('data-print-wide', ''); else el.removeAttribute('data-print-wide');
      });
    };
    window.addEventListener('beforeprint', fit);
    global.VilnaGemara.printFit = fit;   // again, after app.js adds a colour key or a name line to a daf
    window.addEventListener('afterprint', function () {
      Array.prototype.forEach.call(dafs(), function (el) { el.style.removeProperty('--print-zoom'); el.removeAttribute('data-print-wide'); });
    });
  }

  installObserver();
  installPrintFit();
})(typeof window !== 'undefined' ? window : globalThis);
