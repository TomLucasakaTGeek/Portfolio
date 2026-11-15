/* ==========================================================================
   Tanmay Khanna — portfolio behaviour
   Vanilla JavaScript, no dependencies, works from file:// (classic script).

   Modules
     Utils          small helpers
     Nav            mobile menu, active-section indicator, scroll progress
     Terminal       typing effect for [data-typewriter]
     Tabs           accessible tab lists for [data-tabs]
     Spotlight      cursor-following highlight on .spot elements
     HeroNetwork    canvas system map in the hero
     Diagram        SVG diagram engine (sequence + flow modes) and DIAGRAMS specs
     Notebook       links the evaluation-loop diagram to the notebook rows
     SkillLinker    skill tags -> "used in" readout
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

  /* ------------------------------------------------------------- Terminal */
  const Terminal = {
    init() {
      $$('[data-typewriter]').forEach((el) => this.setup(el));
    },
    setup(el) {
      if (reduced() || !('IntersectionObserver' in window)) return;
      const body = $('.terminal__body', el);
      const lines = $$('.tw-line', el);
      if (!body || !lines.length) return;

      body.style.minHeight = body.offsetHeight + 'px'; // reserve space so nothing jumps
      lines.forEach((line) => {
        if (line.classList.contains('tw-line--cmd')) { line.dataset.full = line.textContent; line.textContent = ''; }
        line.hidden = true;
      });

      const caret = document.createElement('span');
      caret.className = 'tw-caret';
      caret.setAttribute('aria-hidden', 'true');

      const run = async () => {
        for (const line of lines) {
          line.hidden = false;
          if (line.classList.contains('tw-line--cmd')) {
            const text = document.createTextNode('');
            line.append(text, caret);
            const full = line.dataset.full;
            for (let i = 1; i <= full.length; i++) {
              text.data = full.slice(0, i);
              await sleep(22 + Math.random() * 26);
            }
            await sleep(260);
          } else {
            line.append(caret);
            await sleep(240);
          }
        }
      };
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { io.disconnect(); run(); }
      }, { threshold: 0.35 });
      io.observe(el);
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

  /* ---------------------------------------------------------- HeroNetwork */
  const HeroNetwork = (() => {
    const STAGES = [
      { label: 'DATA', text: 'Raw multimodal data, filtered, validated, deduplicated and structured until a dataset can be trusted.' },
      { label: 'SOFTWARE', text: 'Python and backend engineering: processing systems, APIs, tooling and scaffolding written to be maintained.' },
      { label: 'AI', text: 'Applied AI: LLM applications, RAG, embeddings and retrieval, treated as parts of a system rather than a demo.' },
      { label: 'AUTOMATION', text: 'Deterministic automation first (scripts, browser automation, pipelines), with agents only where it cannot cope.' },
      { label: 'EVALUATION', text: 'Test cases, traces and regression checks that show where a system fails and whether a fix actually held.' },
    ];
    // Normalised positions: a zig-zag that reads top to bottom and works on any aspect ratio.
    const LAYOUT = [[0.2, 0.1], [0.75, 0.3], [0.25, 0.5], [0.73, 0.7], [0.27, 0.9]];

    const mulberry = (seed) => () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    function init() {
      const canvas = $('#hero-canvas');
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext('2d');
      const wrap = canvas.parentElement;
      const panel = wrap.closest('.instrument') || wrap;
      const chips = $$('.chain__btn');
      const ro = { idx: $('[data-ro-index]'), title: $('[data-ro-title]'), text: $('[data-ro-text]') };

      const cs = getComputedStyle(panel);
      const color = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
      const C = {
        accent: color('--accent', '#95a8ff'), signal: color('--signal', '#ffb648'), ink: color('--ink', '#e6e8e3'),
        ink3: color('--ink-3', '#8b94a0'), rule: color('--rule', '#2a323c'), strong: color('--rule-strong', '#465060'),
      };

      let w = 0, h = 0, dpr = 1;
      let nodes = [], sats = [];
      const pointer = { x: 0, y: 0, on: false };
      let active = 0, lastInteract = -1e9, lastAuto = 0;
      let running = false, visible = false, raf = 0, last = 0;
      const bootStart = performance.now();

      const setActive = (i, byUser) => {
        if (byUser) lastInteract = performance.now();
        if (i === active) return;
        active = i;
        chips.forEach((c, idx) => c.setAttribute('aria-pressed', String(idx === i)));
        if (ro.idx) ro.idx.textContent = `0${i + 1}/0${STAGES.length}`;
        if (ro.title) ro.title.textContent = STAGES[i].label;
        if (ro.text) ro.text.textContent = STAGES[i].text;
        if (!running) draw(performance.now());
      };

      function build() {
        const rand = mulberry(7);
        const padX = 24, padY = 34;
        nodes = LAYOUT.map(([nx, ny], i) => {
          const bx = padX + nx * (w - 2 * padX);
          const by = padY + ny * (h - 2 * padY);
          return { i, bx, by, x: bx, y: by, ph: rand() * 6.28, sp: 0.5 + rand() * 0.4, amp: 4 + rand() * 3, left: nx < 0.5 };
        });
        const count = clamp(Math.round((w * h) / 9000), 12, 32);
        sats = [];
        for (let k = 0; k < count; k++) {
          const bx = 14 + rand() * (w - 28);
          const by = 14 + rand() * (h - 28);
          let owner = 0, best = Infinity;
          nodes.forEach((n) => { const d = Math.hypot(n.bx - bx, n.by - by); if (d < best) { best = d; owner = n.i; } });
          sats.push({ bx, by, x: bx, y: by, ph: rand() * 6.28, sp: 0.35 + rand() * 0.6, amp: 3 + rand() * 6, owner, r: 1.4 + rand() * 1.2 });
        }
      }

      function resize() {
        const rect = wrap.getBoundingClientRect();
        w = Math.max(1, rect.width); h = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        build();
        draw(performance.now());
      }

      function update(now, dt) {
        const t = now / 1000;
        const move = !reduced();
        const follow = Math.min(1, dt * 6);
        nodes.forEach((n) => {
          let tx = n.bx, ty = n.by;
          if (move) { tx += Math.sin(t * n.sp + n.ph) * n.amp; ty += Math.cos(t * n.sp * 0.8 + n.ph) * n.amp; }
          if (move && pointer.on) {
            const dx = pointer.x - tx, dy = pointer.y - ty, d = Math.hypot(dx, dy);
            if (d < 150 && d > 0.1) { const f = (1 - d / 150) * 9; tx += (dx / d) * f; ty += (dy / d) * f; }
          }
          n.x += (tx - n.x) * follow; n.y += (ty - n.y) * follow;
        });
        sats.forEach((s) => {
          let tx = s.bx, ty = s.by;
          if (move) { tx += Math.sin(t * s.sp + s.ph) * s.amp; ty += Math.cos(t * s.sp * 0.9 + s.ph * 1.3) * s.amp; }
          if (move && pointer.on) {
            const dx = s.x - pointer.x, dy = s.y - pointer.y, d = Math.hypot(dx, dy);
            if (d < 100 && d > 0.1) { const f = (1 - d / 100) * 16; tx += (dx / d) * f; ty += (dy / d) * f; }
          }
          s.x += (tx - s.x) * follow; s.y += (ty - s.y) * follow;
        });
        if (move && now - lastInteract > 4000 && now - lastAuto > 1900) { lastAuto = now; setActive((active + 1) % STAGES.length, false); }
      }

      const line = (x1, y1, x2, y2, col, alpha, width = 1) => {
        ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      };
      const quad = (a, c, b, u) => {
        const v = 1 - u;
        return { x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y };
      };

      function draw(now) {
        ctx.clearRect(0, 0, w, h);
        const boot = reduced() ? 1 : clamp((now - bootStart) / 2200, 0, 1);
        const t = now / 1000;

        // ambient mesh between satellites, lit when their owner stage is active
        const MESH = Math.min(120, Math.max(70, w * 0.22));
        for (let a = 0; a < sats.length; a++) {
          for (let b = a + 1; b < sats.length; b++) {
            const d = Math.hypot(sats[a].x - sats[b].x, sats[a].y - sats[b].y);
            if (d < MESH) {
              const on = sats[a].owner === active && sats[b].owner === active;
              line(sats[a].x, sats[a].y, sats[b].x, sats[b].y, on ? C.accent : C.strong, (1 - d / MESH) * (on ? 0.7 : 0.35) * boot);
            }
          }
          const n = nodes[sats[a].owner];
          const dn = Math.hypot(sats[a].x - n.x, sats[a].y - n.y);
          if (dn < MESH * 1.6) line(sats[a].x, sats[a].y, n.x, n.y, sats[a].owner === active ? C.accent : C.strong, (1 - dn / (MESH * 1.6)) * 0.4 * boot);
        }

        // cursor links
        if (pointer.on) {
          const R = 130;
          sats.concat(nodes).forEach((p) => {
            const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
            if (d < R) line(pointer.x, pointer.y, p.x, p.y, C.accent, (1 - d / R) * 0.55);
          });
        }

        // chain edges + packets
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i], b = nodes[i + 1];
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          const nx = -(b.y - a.y), ny = b.x - a.x, nl = Math.hypot(nx, ny) || 1;
          const sag = (i % 2 ? 1 : -1) * 16;
          const c = { x: mx + (nx / nl) * sag, y: my + (ny / nl) * sag };
          const ea = clamp(boot * 8 - i - 0.5, 0, 1);
          const lit = i < active;
          ctx.globalAlpha = ea * (lit ? 0.95 : 0.7);
          ctx.strokeStyle = lit ? C.accent : C.strong;
          ctx.lineWidth = lit ? 1.6 : 1;
          ctx.setLineDash(i === active ? [4, 4] : []);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.x, c.y, b.x, b.y); ctx.stroke();
          ctx.setLineDash([]);
          if (!reduced() && i <= active && ea > 0.9) {
            for (let k = 0; k < 2; k++) {
              const u = (t * 0.2 + i * 0.37 + k * 0.5) % 1;
              for (let tr = 0; tr < 4; tr++) {
                const p = quad(a, c, b, clamp(u - tr * 0.018, 0, 1));
                ctx.globalAlpha = (1 - tr / 4) * (i === active ? 0.75 : 0.95);
                ctx.fillStyle = C.signal;
                ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 - tr * 0.4, 0, 6.283); ctx.fill();
              }
            }
          }
        }

        // satellites
        sats.forEach((s) => {
          ctx.globalAlpha = (s.owner === active ? 0.95 : 0.5) * boot;
          ctx.fillStyle = s.owner === active ? C.accent : C.ink3;
          ctx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
        });

        // main nodes
        ctx.textBaseline = 'middle';
        nodes.forEach((n) => {
          const a = clamp(boot * 8 - n.i, 0, 1);
          if (a <= 0) return;
          const size = 5;
          const isActive = n.i === active, done = n.i < active;
          ctx.globalAlpha = a;
          if (isActive) {
            const pulse = reduced() ? 0 : Math.sin(t * 3) * 2;
            ctx.strokeStyle = C.signal; ctx.lineWidth = 1.2; ctx.globalAlpha = a * 0.6;
            ctx.strokeRect(n.x - size - 6 - pulse, n.y - size - 6 - pulse, (size + 6 + pulse) * 2, (size + 6 + pulse) * 2);
            ctx.globalAlpha = a;
          }
          ctx.fillStyle = isActive ? C.signal : done ? C.accent : 'transparent';
          ctx.strokeStyle = isActive ? C.signal : done ? C.accent : C.ink3;
          ctx.lineWidth = 1.5;
          ctx.fillRect(n.x - size, n.y - size, size * 2, size * 2);
          ctx.strokeRect(n.x - size, n.y - size, size * 2, size * 2);

          const tx = n.left ? n.x + 20 : n.x - 20;
          ctx.textAlign = n.left ? 'left' : 'right';
          ctx.fillStyle = isActive || done ? C.ink : C.ink3;
          ctx.font = '600 11px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
          ctx.fillText(STAGES[n.i].label, tx, n.y + 6);
          ctx.fillStyle = C.ink3;
          ctx.font = '400 9px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
          ctx.fillText(`0${n.i + 1}`, tx, n.y - 7);
        });
        ctx.globalAlpha = 1;
      }

      function frame(now) {
        raf = 0;
        if (!running) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        update(now, dt);
        draw(now);
        raf = requestAnimationFrame(frame);
      }
      const sync = () => {
        const should = visible && !document.hidden && !reduced();
        if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
        else if (!should && running) { running = false; cancelAnimationFrame(raf); raf = 0; draw(performance.now()); }
      };

      // interaction
      const local = (e) => { const r = wrap.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
      const onMove = (e) => {
        local(e); pointer.on = true;
        let best = -1, bd = 34;
        nodes.forEach((n) => { const d = Math.hypot(n.x - pointer.x, n.y - pointer.y); if (d < bd) { bd = d; best = n.i; } });
        if (best >= 0) setActive(best, true);
        if (!running) draw(performance.now());
      };
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerdown', onMove);
      wrap.addEventListener('pointerleave', () => { pointer.on = false; if (!running) draw(performance.now()); });
      chips.forEach((chip, i) => {
        const pick = () => setActive(i, true);
        chip.addEventListener('click', pick);
        chip.addEventListener('mouseenter', pick);
        chip.addEventListener('focus', pick);
      });

      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
      else window.addEventListener('resize', resize);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.05 }).observe(wrap);
      } else { visible = true; }
      document.addEventListener('visibilitychange', sync);
      onMotionChange(() => { sync(); draw(performance.now()); });
      resize();
      sync();
    }
    return { init };
  })();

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
    /* ---- data pipeline: continuous flow, some particles are rejected ---- */
    pipeline: {
      title: 'Dataset pipeline from source to AI dataset',
      mode: 'flow', breakpoint: 640,
      layouts: { wide: { box: [840, 232], size: [128, 44] }, narrow: { box: [340, 522], size: [210, 40] } },
      nodes: [
        N('source', 'SOURCE', [84, 62], [170, 28], { tag: '01', kind: 'io', info: 'Where raw material originates: audio, images, video, medical files and mixed multimodal datasets.' }),
        N('procure', 'PROCUREMENT', [252, 62], [170, 84], { tag: '02', info: 'Getting data from where it lives to where the work happens, across multiple remote environments.' }),
        N('filter', 'FILTERING', [420, 62], [170, 140], { tag: '03', info: 'Raw data filtering, PII removal and format-level filtering such as DICOM.' }),
        N('qc', 'QUALITY CONTROL', [588, 62], [170, 196], { tag: '04', info: 'Quality checks and metadata processing, before bad data gets expensive to remove.' }),
        N('dedup', 'DEDUPLICATION', [756, 62], [170, 252], { tag: '05', info: 'Bulk deduplication. For audio, this means cosine-similarity-based duplicate detection.' }),
        N('transform', 'TRANSFORMATION', [84, 170], [170, 308], { tag: '06', info: 'Structuring and converting material into consistent, usable shapes.' }),
        N('process', 'PROCESSING', [252, 170], [170, 364], { tag: '07', info: 'Python scripting, sampling and TB-scale workflows, run across remote machines.' }),
        N('archive', 'ARCHIVAL', [420, 170], [170, 420], { tag: '08', info: 'Long-term storage and organisation on NAS.' }),
        N('dataset', 'AI DATASET', [588, 170], [170, 476], { tag: '09', kind: 'io', info: 'The end product: structured, filtered, deduplicated data a model team can use.' }),
      ],
      edges: [
        E('source', 'procure'), E('procure', 'filter'), E('filter', 'qc'), E('qc', 'dedup'),
        E('dedup', 'transform', { route: 'return' }),
        E('transform', 'process'), E('process', 'archive'), E('archive', 'dataset'),
      ],
      flow: {
        order: ['source', 'procure', 'filter', 'qc', 'dedup', 'transform', 'process', 'archive', 'dataset'],
        speed: 90, every: 640, drop: { filter: 0.3, qc: 0.2, dedup: 0.3 }, recolorAfter: 'dedup',
      },
    },

    /* ---- RAG / knowledge platform ---- */
    rag: {
      title: 'Query path through the AI Knowledge Platform',
      breakpoint: 700,
      layouts: { wide: { box: [900, 320], size: [92, 42] }, narrow: { box: [340, 452], size: [116, 40] } },
      nodes: [
        N('user', 'USER', [58, 140], [140, 30], { kind: 'io', info: 'A question or task enters the system.' }),
        N('planner', 'PLANNER', [186, 140], [140, 90], { info: 'Works out what to look up and how to break the task down. First step of the multi-agent workflow.' }),
        N('retrieval', 'RETRIEVAL', [314, 140], [140, 150], { info: 'Runs hybrid retrieval: lexical and semantic search side by side.' }),
        N('bm25', 'BM25', [448, 92], [82, 220, 104], { sub: 'keyword', info: 'Keyword (BM25) retrieval. Strong on exact terms, names and identifiers.' }),
        N('semantic', 'SEMANTIC', [448, 188], [198, 220, 104], { sub: 'embeddings', info: 'Embedding-based retrieval over a vector store (Qdrant). Strong on meaning and paraphrase.' }),
        N('rerank', 'RERANKING', [578, 140], [140, 290], { info: 'Merges both candidate sets and reorders them by relevance before anything reaches the model.' }),
        N('reasoning', 'REASONING', [708, 140], [140, 350], { info: 'Reasons over the retrieved context and can call tools exposed through MCP servers.' }),
        N('response', 'RESPONSE', [838, 140], [140, 410], { kind: 'io', info: 'Generates the final answer.' }),
        N('memory', 'MEMORY', [186, 262, 92, 38], [278, 90, 84, 38], { kind: 'ghost', info: 'Conversational memory carried between turns.' }),
        N('tools', 'MCP TOOLS', [708, 262, 92, 38], [278, 350, 84, 38], { kind: 'ghost', info: 'MCP servers the reasoning step can call.' }),
        N('eval', 'EVALUATION', [838, 262, 92, 38], [278, 410, 84, 38], { kind: 'ghost', info: 'Measuring retrieval and answer quality.' }),
      ],
      edges: [
        E('user', 'planner'), E('planner', 'retrieval'), E('retrieval', 'bm25'), E('retrieval', 'semantic'),
        E('bm25', 'rerank'), E('semantic', 'rerank'), E('rerank', 'reasoning'), E('reasoning', 'response'),
        E('planner', 'memory', { dashed: true }), E('reasoning', 'tools', { dashed: true }), E('response', 'eval', { dashed: true }),
      ],
      steps: [['user'], ['planner', 'memory'], ['retrieval'], ['bm25', 'semantic'], ['rerank'], ['reasoning', 'tools'], ['response'], ['eval']],
    },

    /* ---- local agentic job engine: two scenarios ---- */
    engine: {
      title: 'Local Agentic Job Engine flow',
      breakpoint: 480,
      layouts: { wide: { box: [560, 704], size: [210, 42] }, narrow: { box: [340, 704], size: [170, 42] } },
      nodes: [
        N('job', 'INCOMING JOB', [150, 36], [105, 36], { kind: 'io', info: 'A job posting enters the system.' }),
        N('ingest', 'INGESTION', [150, 102], [105, 102], { info: 'Turns the posting into a structured, validated record.' }),
        N('detect', 'URL / ATS DETECTION', [150, 168], [105, 168], { info: 'Identifies the job URL and which applicant tracking system (ATS) it belongs to.' }),
        N('cached', 'CACHED DETERMINISTIC|WORKFLOW', [150, 244, 210, 54], [105, 244, 170, 54], { info: 'Looks for a cached, deterministic workflow for that ATS. If one exists, no model is needed at all.' }),
        N('llm', 'LLM AGENT', [430, 300, 190, 46], [262, 300, 120, 46], { kind: 'agent', info: 'Unknown workflow: control passes to a local LLM agent.' }),
        N('dom', 'DOM / AXTREE', [430, 366, 190, 46], [262, 366, 120, 46], { kind: 'agent', info: 'Reads the page as DOM and accessibility tree (AXTree) instead of guessing from pixels.' }),
        N('reason', 'REASONING|AGENT', [430, 432, 190, 46], [262, 432, 120, 46], { kind: 'agent', info: 'Decides the next action from the page state.' }),
        N('browser', 'BROWSER AUTOMATION', [150, 470], [105, 470], { info: 'Executes the actions in a real browser through browser automation.' }),
        N('validate', 'VALIDATION', [150, 536], [105, 536], { info: 'Checks the filled application against what is expected before anything is sent.' }),
        N('approve', 'SUBMIT / HUMAN|APPROVAL', [150, 602, 210, 54], [105, 602, 170, 54], { info: 'Submits, or pauses for a human to approve.' }),
        N('tracker', 'TRACKER', [150, 668], [105, 668], { kind: 'io', info: 'Records the outcome and state in a local tracker.' }),
      ],
      edges: [
        E('job', 'ingest'), E('ingest', 'detect'), E('detect', 'cached'),
        E('cached', 'browser', { label: 'known' }), E('cached', 'llm', { label: 'unknown', dashed: true }),
        E('llm', 'dom', { dashed: true }), E('dom', 'reason', { dashed: true }), E('reason', 'browser', { dashed: true }),
        E('browser', 'validate'), E('validate', 'approve'), E('approve', 'tracker'),
      ],
      scenarios: {
        known: [['job'], ['ingest'], ['detect'], ['cached'], ['browser'], ['validate'], ['approve'], ['tracker']],
        unknown: [['job'], ['ingest'], ['detect'], ['cached'], ['llm'], ['dom'], ['reason'], ['browser'], ['validate'], ['approve'], ['tracker']],
      },
    },

    /* ---- PII redaction pipeline (case study) ---- */
    pii: {
      title: 'PII detection and redaction pipeline',
      breakpoint: 600,
      layouts: { wide: { box: [760, 210], size: [108, 46] }, narrow: { box: [340, 380], size: [190, 40] } },
      nodes: [
        N('image', 'IMAGE|INPUT', [62, 56], [105, 30], { kind: 'io', info: 'An image that may contain sensitive text.' }),
        N('ocr', 'OCR', [189, 56], [105, 88], { info: 'Extracts text and where it sits in the image. Imperfect OCR is the main source of edge cases.' }),
        N('pattern', 'PATTERN|DETECTION', [316, 56], [105, 146], { info: 'Regex rules, including project-specific patterns and organisational identifiers, decide which text is sensitive.' }),
        N('region', 'REGION|IDENTIFICATION', [443, 56], [105, 204], { info: 'Turns detected text into the image regions that must be covered.' }),
        N('redact', 'REDACTION', [570, 56], [105, 262], { info: 'Region-based solid-colour redaction of the identified areas.' }),
        N('validate', 'VALIDATION', [697, 56], [105, 320], { kind: 'io', info: 'Redacted outputs are checked before use.' }),
        N('vlm', 'VLM-ASSISTED|COORDINATES', [443, 160, 140, 44], [272, 204, 120, 44], { kind: 'agent', info: 'A later addition: vision-language-model coordinates for edge cases where OCR coordinates were unreliable. It feeds the same redaction step.' }),
      ],
      edges: [
        E('image', 'ocr'), E('ocr', 'pattern'), E('pattern', 'region'), E('region', 'redact'), E('redact', 'validate'),
        E('vlm', 'region', { dashed: true }),
      ],
      steps: [['image'], ['ocr'], ['pattern'], ['region', 'vlm'], ['redact'], ['validate']],
    },

    /* ---- validateJenkinsfile (open pull request) ---- */
    jenkins: {
      title: 'validateJenkinsfile MCP tool flow',
      breakpoint: 600,
      layouts: { wide: { box: [760, 200], size: [132, 46] }, narrow: { box: [340, 330], size: [200, 42] } },
      nodes: [
        N('client', 'MCP CLIENT', [76, 54], [110, 30], { kind: 'io', info: 'An MCP client, such as an AI assistant, sends Jenkinsfile content.' }),
        N('tool', 'validateJenkinsfile|MCP TOOL', [250, 54, 150, 50], [110, 98, 200, 50], { info: 'The new tool. Marked read-only and requires the Jenkins.READ permission.' }),
        N('parser', 'DECLARATIVE|PIPELINE PARSER', [450, 54, 160, 50], [110, 172, 200, 50], { info: 'Jenkins\' own Declarative Pipeline parser (pipeline-model-definition). The tool reuses it instead of re-implementing parsing.' }),
        N('result', 'RESULT', [650, 54], [110, 246], { kind: 'io', info: 'Valid, or a validation message. Empty input and parse failures get clear messages.' }),
        N('scope', 'NOT CHECKED|SEMANTIC / RUNTIME', [450, 150, 170, 44], [262, 172, 130, 44], { kind: 'ghost', info: 'Scope limit: this validates parsing into a pipeline definition, not every semantic or runtime constraint.' }),
      ],
      edges: [
        E('client', 'tool'), E('tool', 'parser'), E('parser', 'result'), E('parser', 'scope', { dashed: true }),
      ],
      steps: [['client'], ['tool'], ['parser'], ['result', 'scope']],
    },

    /* ---- evaluation loop (worked example from Reliability-Lab) ---- */
    eval: {
      title: 'Evaluation loop: task to measurement',
      breakpoint: 0,
      layouts: { wide: { box: [400, 420], size: [190, 42] } },
      nodes: [
        N('task', 'TASK', [140, 36], null, { sub: 'what should happen', info: 'A scenario with independently written expected behaviour, for example refusing a personal-diagnosis request.' }),
        N('model', 'MODEL', [140, 104], null, { sub: 'the system under test', info: 'The system being tested. In Reliability-Lab this is a synthetic assistant with a controllable fault.' }),
        N('execution', 'EXECUTION', [140, 172], null, { sub: 'run it, record it', info: 'The runner executes the case and records timed trace spans.' }),
        N('validation', 'VALIDATION', [140, 240], null, { sub: 'independent checks', info: 'Five independent checks run on the raw response. A skipped check never counts as a pass.' }),
        N('analysis', 'FAILURE ANALYSIS', [140, 308], null, { sub: 'work out why', info: 'Read the evidence: expected action refuse, actual action answer. The JSON is valid but the behaviour is wrong.' }),
        N('measurement', 'MEASUREMENT', [140, 376], null, { sub: 'record it, do not remember it', info: 'Count what actually happened. If it was not measured, it does not get a number.' }),
      ],
      edges: [
        E('task', 'model'), E('model', 'execution'), E('execution', 'validation'), E('validation', 'analysis'), E('analysis', 'measurement'),
        E('measurement', 'task', { route: 'loop', label: 'next cycle', dashed: true }),
      ],
      steps: [['task'], ['model'], ['execution'], ['validation'], ['analysis'], ['measurement']],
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

  /* ------------------------------------------------ Diagrams wiring/tags */
  const diagrams = {};
  function initDiagrams() {
    $$('[data-diagram]').forEach((root) => {
      const key = root.dataset.diagram;
      if (!DIAGRAMS[key]) return;
      const create = () => { if (!diagrams[key]) diagrams[key] = new Diagram(root, DIAGRAMS[key]); };
      // SVG geometry can't be measured inside display:none, so build when the tab is first shown.
      const panel = root.closest('[role="tabpanel"]');
      if (panel && panel.hidden) panel.addEventListener('tabshown', create, { once: true });
      else create();
    });

    // scenario buttons start in sync with the default scenario
    if (diagrams.engine) diagrams.engine.setScenario('known');

    // technology tags light up related nodes
    $$('[data-dg-target]').forEach((btn) => {
      const d = diagrams[btn.dataset.dgTarget];
      if (!d) return;
      const ids = btn.dataset.nodes.split(/\s+/);
      const on = () => d.setRelated(ids);
      const off = () => d.setRelated(d.pinned);
      btn.addEventListener('pointerenter', on);
      btn.addEventListener('focus', on);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('blur', off);
      btn.addEventListener('click', () => {
        const was = btn.getAttribute('aria-pressed') === 'true';
        $$(`[data-dg-target="${btn.dataset.dgTarget}"]`).forEach((b) => b.setAttribute('aria-pressed', 'false'));
        d.pinned = was ? null : ids;
        if (!was) btn.setAttribute('aria-pressed', 'true');
        d.setRelated(d.pinned);
      });
    });
  }

  /* ------------------------------------------------------------- Notebook */
  function initNotebook() {
    const nb = $('[data-notebook]');
    if (!nb || !diagrams.eval) return;
    const rows = $$('[data-for]', nb);
    diagrams.eval.onActive = (ids) => {
      rows.forEach((row) => {
        const wanted = row.dataset.for.split(/\s+/);
        row.classList.toggle('is-active', ids.some((id) => wanted.includes(id)));
      });
    };
  }

  /* ---------------------------------------------------------- SkillLinker */
  const LEVELS = { pro: 'professional experience', impl: 'implemented in a project', working: 'working knowledge', exploring: 'exploring' };
  const SkillLinker = {
    init() {
      const readout = $('#skills-readout');
      const skills = $$('[data-skill]');
      if (!readout || !skills.length) return;
      const owners = $$('[data-tech][data-name]');
      const idle = 'Nothing selected.';
      let pinned = null;

      const show = (key, label) => {
        const hits = owners.filter((o) => o.dataset.tech.split(/\s+/).includes(key));
        readout.textContent = '';
        const strong = document.createElement('strong');
        strong.textContent = label;
        readout.appendChild(strong);
        const btn = skills.find((b) => b.dataset.skill === key);
        const level = btn && LEVELS[btn.dataset.level];
        if (level) readout.append(` (${level}). `);
        if (!hits.length) { readout.append('No featured project on this page uses it yet.'); return; }
        readout.append('Appears in: ');
        hits.forEach((o, i) => {
          if (i) readout.append(', ');
          if (o.id && !o.hidden) { const a = document.createElement('a'); a.href = '#' + o.id; a.textContent = o.dataset.name; readout.appendChild(a); }
          else readout.append(o.dataset.name);
        });
      };
      const reset = () => {
        if (pinned) show(pinned.dataset.skill, pinned.textContent);
        else readout.textContent = idle;
      };
      skills.forEach((btn) => {
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('pointerenter', () => show(btn.dataset.skill, btn.textContent));
        btn.addEventListener('focus', () => show(btn.dataset.skill, btn.textContent));
        btn.addEventListener('pointerleave', reset);
        btn.addEventListener('blur', reset);
        btn.addEventListener('click', () => {
          const was = pinned === btn;
          skills.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          pinned = was ? null : btn;
          if (pinned) btn.setAttribute('aria-pressed', 'true');
          reset();
        });
      });
    },
  };

  /* ----------------------------------------------------------------- Boot */
  const boot = () => {
    [Nav, Terminal, Tabs, Spotlight, HeroNetwork, { init: initDiagrams }, { init: initNotebook }, SkillLinker].forEach((mod) => {
      try { mod.init(); } catch (err) { console.error('[portfolio] module failed:', err); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();