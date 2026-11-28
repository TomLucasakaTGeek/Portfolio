/* ==========================================================================
   Tanmay Khanna — portfolio behaviour
   Vanilla JavaScript, no dependencies, works from file:// (classic script).

   Modules
     Utils          small helpers
     Nav            mobile menu, active-section indicator, scroll progress
     Tabs           accessible tab lists for [data-tabs], and data-open-tab links
     Spotlight      cursor-following highlight on .spot elements
     Diagram        SVG diagram engine and the DIAGRAMS specs (image + video pipelines)
     Reveal         one-time scroll-in for bars and figures
     Resume         shows the resume link only if the PDF exists
   Everything animated pauses off-screen and respects prefers-reduced-motion.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------------------------------------------------------------- Utils */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motionQuery.matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const onMotionChange = (fn) => {
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', fn);
    else if (motionQuery.addListener) motionQuery.addListener(fn);
  };

  document.documentElement.classList.add('js');

  /* ------------------------------------------------------------------ Nav */
  const Nav = {
    init() {
      const header = $('.site-header');
      const toggle = $('.nav-toggle');
      const nav = $('#site-nav');
      if (!header || !toggle || !nav) return;

      const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
      };
      toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
      nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
      });
      document.addEventListener('click', (e) => {
        if (nav.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
      });

      // Active section: the one crossing a thin band near the middle of the viewport.
      const links = $$('a[data-nav]', nav);
      const setCurrent = (name) => {
        links.forEach((a) => {
          if (a.dataset.nav === name) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => { if (entry.isIntersecting) setCurrent(entry.target.dataset.nav || ''); });
        }, { rootMargin: '-50% 0px -49% 0px', threshold: 0 });
        $$('main > section[data-nav]').forEach((s) => io.observe(s));
      }

      // Scroll progress bar
      const bar = $('.progress span', header);
      let ticking = false;
      const update = () => {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
        if (bar) bar.style.setProperty('--p', p.toFixed(4));
      };
      window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update);
      update();
    },
  };

  /* ----------------------------------------------------------------- Tabs */
  const Tabs = {
    init() {
      $$('[data-tabs]').forEach((root) => {
        const tabs = $$('[role="tab"]', root);
        const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
        const select = (index, focus) => {
          tabs.forEach((tab, i) => {
            const on = i === index;
            tab.setAttribute('aria-selected', String(on));
            tab.tabIndex = on ? 0 : -1;
            if (panels[i]) panels[i].hidden = !on;
          });
          if (focus) tabs[index].focus();
          if (panels[index]) panels[index].dispatchEvent(new CustomEvent('tabshown'));
        };
        tabs.forEach((tab, i) => {
          tab.addEventListener('click', () => select(i));
          tab.addEventListener('keydown', (e) => {
            const last = tabs.length - 1;
            const moves = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: last };
            if (!(e.key in moves)) return;
            e.preventDefault();
            select((moves[e.key] + tabs.length) % tabs.length, true);
          });
        });
        select(0);
      });
    },
  };

  // Links like <a data-open-tab="tab-cs-pii"> select that tab, then the normal #anchor scroll applies.
  document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[data-open-tab]');
    if (!link) return;
    const tab = document.getElementById(link.dataset.openTab);
    if (tab) tab.click();
  });

  /* ------------------------------------------------------------ Spotlight */
  const Spotlight = {
    init() {
      if (!window.matchMedia('(hover: hover)').matches) return;
      document.addEventListener('pointermove', (e) => {
        const target = e.target.closest ? e.target.closest('.spot') : null;
        if (!target) return;
        const r = target.getBoundingClientRect();
        target.style.setProperty('--mx', e.clientX - r.left + 'px');
        target.style.setProperty('--my', e.clientY - r.top + 'px');
      }, { passive: true });
    },
  };

  /* -------------------------------------------------------------- Diagram */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (name, attrs = {}, parent) => {
    const node = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    if (parent) parent.appendChild(node);
    return node;
  };

  // Node helper: N(id, label, wide[x,y,w?,h?], narrow[x,y,w?,h?], options)
  const N = (id, label, wide, narrow, opts = {}) => ({ id, label, pos: { wide, narrow: narrow || wide }, ...opts });
  const E = (from, to, opts = {}) => ({ from, to, ...opts });

  const DIAGRAMS = {
    /* ---- Universal Visual Identity & PII Sanitization: image pipeline (2 rows x 5) ---- */
    'uvi-image': {
      title: 'Image sanitization pipeline',
      breakpoint: 640,
      layouts: { wide: { box: [840, 250], size: [140, 54] }, narrow: { box: [340, 544], size: [220, 40] } },
      nodes: [
        N('ingest', 'INGESTION AND|INTEGRITY', [84, 56], [170, 28], { tag: 'I1', kind: 'io', info: 'Entry point. Each screenshot is ingested and checked for integrity before any processing.' }),
        N('decode', 'IMAGE|DECODING', [252, 56], [170, 82], { tag: 'I2', info: 'Decodes the image into pixel data for the detection stages.' }),
        N('ocr', 'OCR / TEXT|DETECTION', [420, 56], [170, 136], { tag: 'I3', shared: true, info: 'PaddleOCR / RapidOCR text detection. Custom reading-line reconstruction and substring localisation tighten the coarse OCR boxes.' }),
        N('pii', 'PII ENTITY|RECOGNITION', [588, 56], [170, 190], { tag: 'I4', shared: true, info: 'Finds sensitive text such as emails, domains, names and configured identifiers, using Presidio, spaCy, regular expressions and fuzzy (Levenshtein) matching.' }),
        N('logo', 'BRAND LOGO|MATCHING', [756, 56], [170, 244], { tag: 'I5', shared: true, info: 'Multiscale normalised cross-correlation against enrolled logo variants, with contrast inversion, coarse-to-fine candidate rejection and text-box exclusion.' }),
        N('ui', 'UI GEOMETRY|PROTECTION', [84, 190], [170, 298], { tag: 'I6', info: 'Connected-component and contour analysis identify real buttons, icons, inputs and layout so they are kept out of the redaction mask.' }),
        N('mask', 'REDACTION MASK|GENERATION', [252, 190], [170, 352], { tag: 'I7', shared: true, info: 'OpenCV masks around the detected items, with a strict 2px halo and morphological processing.' }),
        N('inpaint', 'RECONSTRUCTION /|INPAINTING', [420, 190], [170, 406], { tag: 'I8', info: 'Telea and Navier-Stokes inpainting rebuild the background from surrounding pixels instead of leaving grey rectangles.' }),
        N('out', 'SANITIZED|OUTPUT', [588, 190], [170, 460], { tag: 'I9', kind: 'io', info: 'The sanitized image, with the original interface geometry and appearance preserved.' }),
        N('manifest', 'MANIFEST AND|FAILURE LOGS', [756, 190], [170, 514], { tag: 'I10', kind: 'io', info: 'Records what was processed and what failed. Completed outputs are skipped on re-runs, and failures are tracked in CSV.' }),
      ],
      edges: [
        E('ingest', 'decode'), E('decode', 'ocr'), E('ocr', 'pii'), E('pii', 'logo'),
        E('logo', 'ui', { route: 'return' }),
        E('ui', 'mask'), E('mask', 'inpaint'), E('inpaint', 'out'), E('out', 'manifest'),
      ],
      steps: [['ingest'], ['decode'], ['ocr'], ['pii'], ['logo'], ['ui'], ['mask'], ['inpaint'], ['out'], ['manifest']],
    },

    /* ---- video pipeline (3 rows x 3) ---- */
    'uvi-video': {
      title: 'Video sanitization pipeline',
      breakpoint: 640,
      layouts: { wide: { box: [840, 360], size: [190, 54] }, narrow: { box: [340, 480], size: [220, 40] } },
      nodes: [
        N('ingest', 'VIDEO|INGESTION', [150, 56], [170, 28], { tag: 'V1', kind: 'io', info: 'Entry point for each video.' }),
        N('scene', 'SCENE-CHANGE|DETECTION', [420, 56], [170, 82], { tag: 'V2', info: 'Inter-frame differences and histogram comparisons find where the interface meaningfully changes.' }),
        N('keyframe', 'KEYFRAME|EXTRACTION', [690, 56], [170, 136], { tag: 'V3', info: 'Keeps frames that represent distinct UI states, so OCR and detection do not run on every frame.' }),
        N('detect', 'OCR / LOGO /|PII DETECTION', [150, 180], [170, 190], { tag: 'V4', shared: true, info: 'The same detection concepts as the image pipeline, applied to the keyframes.' }),
        N('bbox', 'BOUNDING BOX PERSISTENCE|AND INTERPOLATION', [420, 180], [170, 244], { tag: 'V5', info: 'Boxes found on keyframes are carried across stable sequences and interpolated, instead of re-detecting every frame.' }),
        N('redact', 'FRAME|REDACTION', [690, 180], [170, 298], { tag: 'V6', shared: true, info: 'Frames are redacted using the persisted boxes.' }),
        N('encode', 'H.264|ENCODING', [150, 304], [170, 352], { tag: 'V7', info: 'Frames are re-encoded with libx264 at the video\'s native frame rate.' }),
        N('sync', 'AUDIO / VIDEO|SYNCHRONIZATION', [420, 304], [170, 406], { tag: 'V8', info: 'Audio and video stay synchronized in the rebuilt file.' }),
        N('out', 'SANITIZED VIDEO|OUTPUT', [690, 304], [170, 460], { tag: 'V9', kind: 'io', info: 'The sanitized video.' }),
      ],
      edges: [
        E('ingest', 'scene'), E('scene', 'keyframe'),
        E('keyframe', 'detect', { route: 'return' }),
        E('detect', 'bbox'), E('bbox', 'redact'),
        E('redact', 'encode', { route: 'return' }),
        E('encode', 'sync'), E('sync', 'out'),
      ],
      steps: [['ingest'], ['scene'], ['keyframe'], ['detect'], ['bbox'], ['redact'], ['encode'], ['sync'], ['out']],
    },
  };

  const TRAVEL = 650, DWELL = 520, HOLD = 1700;
  let diagramUid = 0;

  class Diagram {
    constructor(root, spec) {
      this.root = root; this.spec = spec; this.uid = ++diagramUid;
      this.stage = $('[data-dg-stage]', root);
      this.readout = $('[data-readout]', root);
      this.toggleBtn = $('[data-action="toggle"]', root);
      this.stepBtn = $('[data-action="step"]', root);
      this.scenarioBtns = $$('[data-scenario]', root);
      this.hint = this.readout ? this.readout.textContent : '';
      this.layout = null; this.visible = false; this.raf = 0; this.pausedAt = 0;
      this.userPlaying = !reduced();
      this.hovered = null; this.selected = null; this.related = null; this.pinned = null;
      this.activeIds = [];
      this.scenario = spec.scenarios ? Object.keys(spec.scenarios)[0] : null;
      this.onActive = null;
      this.run = { step: -1, phase: 'idle', t0: 0, cycle: 0, parts: [] };
      this.frame = this.frame.bind(this);

      this.bind();
      this.applyLayout();
      if ('ResizeObserver' in window) new ResizeObserver(() => this.applyLayout()).observe(this.stage);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.sync(); }, { threshold: 0.25 }).observe(root);
      } else { this.visible = true; }
      document.addEventListener('visibilitychange', () => this.sync());
      onMotionChange(() => { if (reduced()) { this.userPlaying = false; this.updateToggle(); this.sync(); } });
      this.updateToggle();
      this.sync();
    }

    steps() { return this.spec.scenarios ? this.spec.scenarios[this.scenario] : this.spec.steps || []; }
    get isFlow() { return this.spec.mode === 'flow'; }

    /* ---------- controls ---------- */
    bind() {
      if (this.toggleBtn) {
        this.toggleBtn.removeAttribute('aria-pressed');
        this.toggleBtn.addEventListener('click', () => { this.userPlaying = !this.userPlaying; this.updateToggle(); this.sync(); });
      }
      if (this.stepBtn) this.stepBtn.addEventListener('click', () => this.stepOnce());
      this.scenarioBtns.forEach((btn) => btn.addEventListener('click', () => this.setScenario(btn.dataset.scenario)));

      this.stage.addEventListener('pointerover', (e) => { const g = e.target.closest('.dg-node'); if (g) this.hover(g.dataset.id); });
      this.stage.addEventListener('pointerout', (e) => { if (e.target.closest('.dg-node')) this.hover(null); });
      this.stage.addEventListener('focusin', (e) => { const g = e.target.closest('.dg-node'); if (g) this.hover(g.dataset.id); });
      this.stage.addEventListener('focusout', (e) => { if (e.target.closest('.dg-node')) this.hover(null); });
      this.stage.addEventListener('click', (e) => { const g = e.target.closest('.dg-node'); if (g) this.select(g.dataset.id); });
      this.stage.addEventListener('keydown', (e) => {
        const g = e.target.closest('.dg-node');
        if (!g) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.select(g.dataset.id); return; }
        const order = this.spec.nodes.map((n) => n.id);
        const i = order.indexOf(g.dataset.id);
        const moves = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: order.length - 1 };
        if (!(e.key in moves)) return;
        e.preventDefault();
        const next = order[(moves[e.key] + order.length) % order.length];
        Object.keys(this.nodeEls).forEach((id) => { this.nodeEls[id].setAttribute('tabindex', id === next ? '0' : '-1'); });
        this.nodeEls[next].focus();
      });
    }

    updateToggle() {
      if (!this.toggleBtn) return;
      this.toggleBtn.textContent = this.userPlaying ? 'Pause' : 'Play';
      this.toggleBtn.setAttribute('aria-label', this.userPlaying ? 'Pause animation' : 'Play animation');
    }

    setScenario(name) {
      if (!this.spec.scenarios || !this.spec.scenarios[name]) return;
      this.scenario = name;
      this.scenarioBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scenario === name)));
      this.resetRun();
      this.sync();
    }

    /* ---------- layout & build ---------- */
    applyLayout() {
      const width = this.stage.clientWidth || 0;
      const narrow = this.spec.layouts.narrow && width > 0 && width < (this.spec.breakpoint || 0);
      const key = narrow ? 'narrow' : 'wide';
      if (key === this.layout) return;
      this.layout = key;
      this.build();
    }

    rectOf(node) {
      const L = this.spec.layouts[this.layout];
      const p = node.pos[this.layout] || node.pos.wide;
      return { x: p[0], y: p[1], w: p[2] || L.size[0], h: p[3] || L.size[1] };
    }

    pathFor(edge, A, B) {
      if (edge.route === 'return') {
        const sx = A.x, sy = A.y + A.h / 2, ex = B.x, ey = B.y - B.h / 2, my = (sy + ey) / 2;
        return `M${sx} ${sy} V${my} H${ex} V${ey}`;
      }
      if (edge.route === 'loop') {
        const sx = A.x + A.w / 2, ex = B.x + B.w / 2, X = Math.max(sx, ex) + 46;
        return `M${sx} ${A.y} H${X} V${B.y} H${ex}`;
      }
      const dx = B.x - A.x, dy = B.y - A.y;
      const gapX = Math.abs(dx) - (A.w + B.w) / 2, gapY = Math.abs(dy) - (A.h + B.h) / 2;
      if (gapX > gapY) {
        const s = Math.sign(dx) || 1;
        const sx = A.x + s * A.w / 2, ex = B.x - s * B.w / 2, o = Math.max(12, Math.abs(ex - sx) / 2);
        return `M${sx} ${A.y} C${sx + s * o} ${A.y} ${ex - s * o} ${B.y} ${ex} ${B.y}`;
      }
      const s = Math.sign(dy) || 1;
      const sy = A.y + s * A.h / 2, ey = B.y - s * B.h / 2, o = Math.max(12, Math.abs(ey - sy) / 2);
      return `M${A.x} ${sy} C${A.x} ${sy + s * o} ${B.x} ${ey - s * o} ${B.x} ${ey}`;
    }

    build() {
      this.cancelFrame();
      const L = this.spec.layouts[this.layout];
      const [W, H] = L.box;
      this.stage.textContent = '';
      const svg = svgEl('svg', { class: `dg dg--${this.layout}`, viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': this.spec.title });
      svg.style.maxWidth = Math.round(W * 1.3) + 'px';
      this.stage.appendChild(svg);
      this.svg = svg;

      const defs = svgEl('defs', {}, svg);
      ['base', 'lit', 'active'].forEach((state) => {
        const m = svgEl('marker', { id: `dg-${this.uid}-${state}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
        svgEl('path', { d: 'M0 0L10 5L0 10z', class: state === 'base' ? 'dg-arrow' : `dg-arrow dg-arrow--${state}` }, m);
      });
      const edgeLayer = svgEl('g', {}, svg);
      const nodeLayer = svgEl('g', {}, svg);
      this.particleLayer = svgEl('g', {}, svg);

      this.rects = {};
      this.spec.nodes.forEach((n) => { this.rects[n.id] = this.rectOf(n); });

      this.edgeEls = this.spec.edges.map((e) => {
        const d = this.pathFor(e, this.rects[e.from], this.rects[e.to]);
        const path = svgEl('path', { d, class: 'dg-edge' + (e.dashed ? ' is-dashed' : ''), 'marker-end': `url(#dg-${this.uid}-base)` }, edgeLayer);
        const len = path.getTotalLength();
        if (e.label) {
          const mid = path.getPointAtLength(len / 2);
          const t = svgEl('text', { class: 'dg-elabel', x: mid.x, y: mid.y + 3 }, edgeLayer);
          t.textContent = e.label;
        }
        return { e, path, len };
      });

      this.nodeEls = {};
      this.spec.nodes.forEach((n, index) => {
        const r = this.rects[n.id];
        const kind = [n.kind ? `dg-node--${n.kind}` : '', n.status ? `dg-node--${n.status}` : ''].join(' ');
        const g = svgEl('g', { class: `dg-node ${kind}`.trim(), 'data-id': n.id, role: 'button', tabindex: index === 0 ? '0' : '-1', 'aria-label': n.label.replace('|', ' ') }, nodeLayer);
        svgEl('rect', { class: 'dg-box', x: r.x - r.w / 2, y: r.y - r.h / 2, width: r.w, height: r.h, rx: 2 }, g);
        const lines = n.label.split('|');
        const lh = 12.5, block = lines.length * lh, total = block + (n.sub ? 12 : 0), top = r.y - total / 2;
        lines.forEach((text, i) => {
          const t = svgEl('text', { class: 'dg-label', x: r.x, y: top + lh * i + 9.5 }, g);
          t.textContent = text;
        });
        if (n.sub) { const t = svgEl('text', { class: 'dg-sub', x: r.x, y: top + block + 9.5 }, g); t.textContent = n.sub; }
        if (n.tag) { const t = svgEl('text', { class: 'dg-tag', x: r.x - r.w / 2 + 6, y: r.y - r.h / 2 + 11 }, g); t.textContent = n.tag; }
        if (n.shared) svgEl('rect', { class: 'dg-shared', x: r.x + r.w / 2 - 12, y: r.y - r.h / 2 + 6, width: 6, height: 6 }, g);
        if (n.status) svgEl('rect', { class: `dg-status dg-status--${n.status}`, x: r.x + r.w / 2 - 11, y: r.y - r.h / 2 + 6, width: 5, height: 5 }, g);
        this.nodeEls[n.id] = g;
      });

      this.resetRun();
      this.applySelection();
      this.applyRelated();
      this.sync();
    }

    /* ---------- selection, hover, highlight ---------- */
    nodeSpec(id) { return this.spec.nodes.find((n) => n.id === id); }
    hover(id) { this.hovered = id; this.updateReadout(); }
    select(id) { this.selected = this.selected === id ? null : id; this.applySelection(); this.updateReadout(); }
    applySelection() {
      Object.keys(this.nodeEls || {}).forEach((id) => this.nodeEls[id].classList.toggle('is-selected', id === this.selected));
    }
    setRelated(ids) { this.related = ids && ids.length ? ids : null; this.applyRelated(); }
    applyRelated() {
      if (!this.svg) return;
      this.svg.classList.toggle('has-related', !!this.related);
      Object.keys(this.nodeEls).forEach((id) => this.nodeEls[id].classList.toggle('is-related', !!this.related && this.related.includes(id)));
    }
    updateReadout() {
      if (!this.readout) return;
      const id = this.hovered || this.selected;
      let title = '', text = '';
      if (id) { const n = this.nodeSpec(id); title = n.label.replace('|', ' '); text = n.info; }
      else if (this.activeIds.length) {
        const ns = this.activeIds.map((a) => this.nodeSpec(a));
        title = ns.map((n) => n.label.replace('|', ' ')).join(' + ');
        text = ns.map((n) => n.info).join(' ');
      } else { this.readout.textContent = this.hint; return; }
      const strong = document.createElement('strong');
      strong.textContent = title;
      this.readout.replaceChildren(strong, document.createTextNode(text));
    }

    /* ---------- run control ---------- */
    shouldRun() { return this.userPlaying && this.visible && !document.hidden && !reduced(); }
    cancelFrame() { if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; } }
    sync() {
      if (!this.svg) return;
      if (this.shouldRun()) {
        if (!this.raf) {
          const now = performance.now();
          if (this.pausedAt) { this.run.t0 += now - this.pausedAt; if (this.isFlow) this.flowLast = now; this.pausedAt = 0; }
          this.raf = requestAnimationFrame(this.frame);
        }
      } else if (this.raf) {
        this.cancelFrame();
        this.pausedAt = performance.now();
      }
    }
    frame(now) {
      this.raf = 0;
      if (!this.shouldRun()) { this.pausedAt = performance.now(); return; }
      if (this.isFlow) this.flowTick(now); else this.tick(now);
      this.raf = requestAnimationFrame(this.frame);
    }

    /* ---------- sequence mode ---------- */
    marker(E, state) { E.path.setAttribute('marker-end', `url(#dg-${this.uid}-${state})`); }
    prevIds(i) {
      const S = this.steps();
      if (i > 0) return S[i - 1];
      return this.run.cycle > 0 ? S[S.length - 1] : [];
    }
    edgesFor(i) {
      const ids = this.steps()[i], prev = this.prevIds(i);
      return this.edgeEls.filter((E) => ids.includes(E.e.to) && (prev.includes(E.e.from) || ids.includes(E.e.from)));
    }
    resetRun() {
      if (this.run && this.run.parts) this.run.parts.forEach((p) => p.el.remove());
      if (this.particleLayer) this.particleLayer.textContent = '';
      this.run = { step: -1, phase: 'idle', t0: 0, cycle: 0, parts: [] };
      this.flow = null;
      this.clearLit();
    }
    clearLit() {
      Object.keys(this.nodeEls || {}).forEach((id) => this.nodeEls[id].classList.remove('is-lit', 'is-active', 'is-pulse'));
      (this.edgeEls || []).forEach((E) => { E.path.classList.remove('is-lit', 'is-active'); this.marker(E, 'base'); });
      this.activeIds = [];
      if (this.onActive) this.onActive([]);
      this.updateReadout();
    }
    beginStep(i, now) {
      const r = this.run;
      r.step = i; r.t0 = now;
      const edges = this.edgesFor(i);
      if (!edges.length) { this.arrive(i); r.phase = 'dwell'; return; }
      r.parts = edges.map((E) => {
        E.path.classList.add('is-active'); this.marker(E, 'active');
        const el = svgEl('circle', { class: 'dg-particle', r: 3.2, cx: -20, cy: -20 }, this.particleLayer);
        return { E, el };
      });
      r.phase = 'travel';
    }
    arrive(i) {
      const ids = this.steps()[i], prev = this.prevIds(i);
      this.activeIds.forEach((id) => { this.nodeEls[id].classList.remove('is-active'); this.nodeEls[id].classList.add('is-lit'); });
      this.edgeEls.forEach((E) => {
        if (ids.includes(E.e.to) && (prev.includes(E.e.from) || ids.includes(E.e.from))) {
          E.path.classList.remove('is-active'); E.path.classList.add('is-lit'); this.marker(E, 'lit');
        }
      });
      ids.forEach((id) => { this.nodeEls[id].classList.remove('is-lit'); this.nodeEls[id].classList.add('is-active'); });
      this.activeIds = ids;
      if (this.onActive) this.onActive(ids);
      this.updateReadout();
    }
    tick(now) {
      const r = this.run, S = this.steps();
      if (!S.length) return;
      if (r.phase === 'idle') { this.beginStep(0, now); return; }
      if (r.phase === 'travel') {
        const p = clamp((now - r.t0) / TRAVEL, 0, 1), e = easeInOut(p);
        r.parts.forEach((part) => { const pt = part.E.path.getPointAtLength(part.E.len * e); part.el.setAttribute('cx', pt.x); part.el.setAttribute('cy', pt.y); });
        if (p >= 1) { r.parts.forEach((part) => part.el.remove()); r.parts = []; this.arrive(r.step); r.phase = 'dwell'; r.t0 = now; }
      } else if (r.phase === 'dwell') {
        if (now - r.t0 >= DWELL) { if (r.step + 1 < S.length) this.beginStep(r.step + 1, now); else { r.phase = 'hold'; r.t0 = now; } }
      } else if (r.phase === 'hold') {
        if (now - r.t0 >= HOLD) { this.clearLit(); r.cycle++; this.beginStep(0, now); }
      }
    }
    stepOnce() {
      this.userPlaying = false; this.updateToggle(); this.cancelFrame();
      const S = this.steps(), r = this.run;
      r.parts.forEach((p) => p.el.remove()); r.parts = [];
      let next = r.step + 1;
      if (next >= S.length) { this.clearLit(); next = 0; r.cycle = 0; }
      r.step = next; r.phase = 'dwell';
      this.arrive(next);
    }

    /* ---------- flow mode (data pipeline) ---------- */
    flowTick(now) {
      const spec = this.spec.flow;
      if (!this.flow) {
        const edges = [];
        for (let i = 0; i < spec.order.length - 1; i++) edges.push(this.edgeEls.find((E) => E.e.from === spec.order[i] && E.e.to === spec.order[i + 1]));
        this.flow = { edges, parts: [], next: now, pulses: {} };
        this.flowLast = now;
      }
      const f = this.flow;
      const dt = Math.min(0.05, (now - this.flowLast) / 1000);
      this.flowLast = now;
      if (now >= f.next && f.parts.length < 26) {
        const el = svgEl('circle', { class: 'dg-particle', r: 2.8, cx: -20, cy: -20 }, this.particleLayer);
        f.parts.push({ i: 0, d: 0, el, state: 'run', age: 0 });
        f.next = now + spec.every;
        this.pulse('source', now);
      }
      for (let k = f.parts.length - 1; k >= 0; k--) {
        const p = f.parts[k];
        if (p.state === 'fall') {
          p.age += dt;
          p.el.setAttribute('cy', p.y0 + p.age * 46);
          p.el.setAttribute('opacity', String(clamp(1 - p.age / 0.75, 0, 1)));
          if (p.age > 0.75) { p.el.remove(); f.parts.splice(k, 1); }
          continue;
        }
        const edge = f.edges[p.i];
        p.d += spec.speed * dt;
        if (p.d >= edge.len) {
          const nodeId = spec.order[p.i + 1];
          this.pulse(nodeId, now);
          if (p.i + 1 >= f.edges.length) { p.el.remove(); f.parts.splice(k, 1); continue; }
          if (spec.drop[nodeId] && Math.random() < spec.drop[nodeId]) {
            const r = this.rects[nodeId];
            p.state = 'fall'; p.age = 0; p.y0 = r.y + r.h / 2 + 2;
            p.el.setAttribute('cx', r.x + (Math.random() * 30 - 15)); p.el.setAttribute('cy', p.y0);
            p.el.setAttribute('class', 'dg-particle dg-particle--drop');
            continue;
          }
          if (nodeId === spec.recolorAfter) p.el.setAttribute('class', 'dg-particle dg-particle--ice');
          p.i++; p.d = 0;
        }
        const pt = f.edges[p.i].path.getPointAtLength(clamp(p.d, 0, f.edges[p.i].len));
        p.el.setAttribute('cx', pt.x); p.el.setAttribute('cy', pt.y);
      }
      Object.keys(f.pulses).forEach((id) => {
        if (now - f.pulses[id] > 320) { this.nodeEls[id].classList.remove('is-pulse'); delete f.pulses[id]; }
      });
    }
    pulse(id, now) { this.nodeEls[id].classList.add('is-pulse'); this.flow.pulses[id] = now; }
  }

  /* ----------------------------------------------------- Diagram wiring */
  const diagrams = {};
  function initDiagrams() {
    $$('[data-diagram]').forEach((root) => {
      const key = root.dataset.diagram;
      if (!DIAGRAMS[key]) return;
      const create = () => { if (!diagrams[key]) diagrams[key] = new Diagram(root, DIAGRAMS[key]); };
      // SVG geometry can't be measured inside display:none, so build when a hidden tab is first shown.
      const panel = root.closest('[role="tabpanel"]');
      if (panel && panel.hidden) panel.addEventListener('tabshown', create, { once: true });
      else create();
    });
  }

  /* --------------------------------------------------------------- Reveal */
  // Bars and figures animate in once when scrolled into view. Without JS or with reduced motion they render complete.
  const Reveal = {
    init() {
      const els = $$('[data-reveal]');
      if (!els.length) return;
      if (reduced() || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); } });
      }, { threshold: 0.35 });
      els.forEach((el) => io.observe(el));
    },
  };

  /* --------------------------------------------------------------- Resume */
  // The resume link stays hidden until the PDF actually exists, so the page never shows a broken download.
  const Resume = {
    init() {
      // fetch() is blocked on file://, so the link simply stays hidden when the page is opened from disk.
      if (!window.fetch || location.protocol === 'file:') return;
      $$('[data-resume]').forEach((el) => {
        fetch(el.dataset.resume, { method: 'HEAD' }).then((res) => { if (res.ok) el.hidden = false; }).catch(() => {});
      });
    },
  };

  /* ----------------------------------------------------------------- Boot */
  const boot = () => {
    [Nav, Tabs, Spotlight, { init: initDiagrams }, Reveal, Resume].forEach((mod) => {
      try { mod.init(); } catch (err) { console.error('[portfolio] module failed:', err); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
