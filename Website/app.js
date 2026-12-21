// uaealhammadi.com: small enhancements. The page works fully without this file.
(() => {
  'use strict';
  const USER = 'Fahed-Alhammadi';
  const REPOS = ['Cloudy', 'PassAuth', 'RemoteSSH', 'SubGen', 'PDFoundry', 'BoxShip', 'Wabby', 'Remvanta'];
  const CACHE_KEY = 'gh-status-v5';
  const CACHE_MS = 60 * 60 * 1000; // GitHub allows 60 anonymous requests an hour per visitor.
  const RECENT_MS = 14 * 24 * 60 * 60 * 1000;

  // ---- Relative times ("3 days ago") ----
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const ago = (iso) => {
    const s = (new Date(iso).getTime() - Date.now()) / 1000;
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [u, n] of units) if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), u);
    return 'just now';
  };
  const paintTimes = () => {
    document.querySelectorAll('[data-time]').forEach((el) => {
      const iso = el.dataset.iso;
      if (!iso) return;
      el.textContent = 'Updated ' + ago(iso);
      el.title = new Date(iso).toLocaleString();
      // Status light: green when the project was updated in the last two weeks.
      const row = el.closest('li');
      if (row) row.classList.toggle('is-recent', Date.now() - new Date(iso).getTime() < RECENT_MS);
    });
  };

  const apply = (data) => {
    for (const [name, info] of Object.entries(data || {})) {
      const v = document.querySelector(`[data-ver="${name}"]`);
      const t = document.querySelector(`[data-time="${name}"]`);
      if (v && info.tag) v.textContent = info.tag;
      if (t && info.pushed) t.dataset.iso = info.pushed;
    }
    paintTimes();
  };

  const store = {
    get() { try { const c = JSON.parse(localStorage.getItem(CACHE_KEY)); return c && Date.now() - c.at < CACHE_MS ? c.data : null; } catch { return null; } },
    set(data) { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* storage off */ } },
  };

  const getJSON = (url) => fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

  // Cached data came from GitHub within the hour, so it is live too.
  const markLive = () => {
    const label = document.getElementById('live-label');
    if (label) label.textContent = 'Live from GitHub';
  };

  const refresh = async () => {
    const cached = store.get();
    if (cached) { apply(cached); markLive(); return; }
    try {
      const repos = await getJSON(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`);
      const releases = await Promise.all(REPOS.map((r) =>
        getJSON(`https://api.github.com/repos/${USER}/${r}/releases/latest`).catch(() => null)));
      const data = {};
      REPOS.forEach((name, i) => {
        const repo = repos.find((x) => x.name.toLowerCase() === name.toLowerCase());
        data[name] = { pushed: repo && repo.pushed_at, tag: releases[i] && releases[i].tag_name };
      });
      store.set(data);
      apply(data);
      markLive();
    } catch { /* keep the built-in values */ }
  };

  paintTimes();
  refresh();

  // ---- Clean URLs: in-page links scroll without putting "#section" in the address bar ----
  const smooth = matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto';
  const goTo = (id) => {
    const target = id === 'top' ? document.body : document.getElementById(id);
    if (!target) return false;
    if (id === 'top') window.scrollTo({ top: 0, behavior: smooth });
    else target.scrollIntoView({ behavior: smooth, block: 'start' });
    // Move keyboard focus too, so "Skip to content" still works for screen readers.
    if (id !== 'top') {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    return true;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (goTo(a.getAttribute('href').slice(1))) e.preventDefault();
  });
  // Someone arrived with an old link like /#projects: honour it, then tidy the URL.
  if (location.hash) {
    const id = decodeURIComponent(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    addEventListener('load', () => goTo(id), { once: true });
  }

  // ---- Light / dark: follows the device until the visitor picks one ----
  const root = document.documentElement;
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const themeBtn = document.querySelector('.theme-btn');
  const [metaLight, metaDark] = document.querySelectorAll('meta[name="theme-color"]');
  const isDark = () => (root.dataset.theme || (sysDark.matches ? 'dark' : 'light')) === 'dark';
  const syncTheme = () => {
    const dark = isDark();
    if (themeBtn) themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    // Browser chrome colour: forced theme wins on both, otherwise each matches its own media query.
    const forced = root.dataset.theme && (dark ? '#000000' : '#F5F5F7');
    if (metaLight) metaLight.content = forced || '#F5F5F7';
    if (metaDark) metaDark.content = forced || '#000000';
  };
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    const apply = () => {
      // Choosing what the device already uses means "follow the device" again.
      if (next === (sysDark.matches ? 'dark' : 'light')) {
        delete root.dataset.theme;
        try { localStorage.removeItem('theme'); } catch { /* storage off */ }
      } else {
        root.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch { /* storage off */ }
      }
      syncTheme();
    };
    // One composited crossfade of the whole page instead of an abrupt brightness jump.
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  });
  sysDark.addEventListener('change', syncTheme);
  syncTheme();

  // ---- Header material: the edge only appears once content scrolls under it ----
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('is-scrolled', scrollY > 4);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  // iOS Safari only applies :active (press feedback) when a touch listener exists.
  document.addEventListener('touchstart', () => {}, { passive: true });

  // ---- Springs, in Apple's terms: damping ratio (1 = no overshoot) and response (s) ----
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  const dirty = new Set();
  let rafId = 0;
  let lastT = 0;
  const loop = (t) => {
    const dt = Math.min((t - lastT) / 1000 || 1 / 60, 1 / 30);
    lastT = t;
    const rested = [];
    for (const s of running) { if (s.step(dt)) rested.push(s); dirty.add(s.render); }
    for (const render of dirty) render();
    dirty.clear();
    for (const s of rested) { running.delete(s); if (s.onRest) s.onRest(); }
    rafId = running.size ? requestAnimationFrame(loop) : 0;
  };
  class Spring {
    constructor(value, render, { damping = 1, response = 0.4, eps = 0.01 } = {}) {
      this.value = this.target = value;
      this.velocity = 0;
      this.render = render;
      this.eps = eps;
      this.onRest = null;
      this.config(damping, response);
    }
    config(damping, response) {
      this.k = (2 * Math.PI / response) ** 2;      // stiffness, unit mass
      this.c = 4 * Math.PI * damping / response;   // damping coefficient
      return this;
    }
    // Retarget from the current (presentation) value, keeping velocity unless a new one is handed over.
    to(target, velocity) {
      this.target = target;
      if (velocity !== undefined) this.velocity = velocity;
      running.add(this);
      if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(loop); }
      return this;
    }
    // Follow the pointer 1:1: no animation, no stored velocity.
    jump(value) {
      this.value = this.target = value;
      this.velocity = 0;
      running.delete(this);
      dirty.add(this.render);
      if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(loop); }
      return this;
    }
    step(dt) {
      const h = 1 / 240;
      for (let n = Math.ceil(dt / h); n > 0; n--) {
        const a = -this.k * (this.value - this.target) - this.c * this.velocity;
        this.velocity += a * h;
        this.value += this.velocity * h;
      }
      if (Math.abs(this.value - this.target) < this.eps && Math.abs(this.velocity) < this.eps * 10) {
        this.value = this.target; this.velocity = 0;
        return true;
      }
      return false;
    }
  }
  // Apple's momentum projection (Designing Fluid Interfaces, WWDC 2018).
  const project = (v, rate = 0.99) => (v / 1000) * rate / (1 - rate);
  // Progressive resistance past an edge instead of a hard stop.
  const rubberband = (over, dim, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));

  // ---- Project grid: cards move to their new places on springs (FLIP) ----
  const grid = document.querySelector('.grid');
  const cards = [...document.querySelectorAll('.card')];
  const empty = document.querySelector('.empty');
  // When the grid changes height, everything below it jumps once in layout and then
  // slides into place with a transform, instead of re-laying out the page every frame.
  const below = [empty, ...document.querySelectorAll('.projects ~ *'), document.querySelector('body > footer')].filter(Boolean);
  const shift = new Spring(0, () => {
    const t = shift.value ? `translateY(${shift.value}px)` : '';
    for (const el of below) el.style.transform = t;
  }, { response: 0.45, eps: 0.3 });
  const motion = new Map(cards.map((card) => {
    const m = {};
    const render = () => {
      const still = m.x.value === 0 && m.y.value === 0 && m.s.value === 1 && m.o.value === 1;
      card.style.transform = still ? '' : `translate(${m.x.value}px, ${m.y.value}px) scale(${m.s.value})`;
      card.style.opacity = m.o.value === 1 ? '' : m.o.value;
    };
    // X and Y are separate springs so each keeps its own velocity.
    m.x = new Spring(0, render, { response: 0.45, eps: 0.3 });
    m.y = new Spring(0, render, { response: 0.45, eps: 0.3 });
    m.s = new Spring(1, render, { response: 0.4, eps: 0.0005 });
    m.o = new Spring(1, render, { response: 0.3, eps: 0.002 });
    m.o.onRest = () => {
      if (card.classList.contains('is-leaving') && m.o.value === 0) {
        card.classList.replace('is-leaving', 'is-hidden');
        card.style.left = card.style.top = card.style.width = '';
      }
    };
    return [card, m];
  }));

  const applyFilter = (f) => {
    const calm = reduced.matches;
    // First: where every visible card is in the layout right now (offsets ignore transforms).
    const before = new Map();
    for (const card of cards) {
      if (!card.classList.contains('is-hidden')) {
        before.set(card, { l: card.offsetLeft, t: card.offsetTop, w: card.offsetWidth });
      }
    }
    const h0 = grid.offsetHeight;

    let shown = 0;
    for (const card of cards) {
      const match = f === 'all' || card.dataset.tags.split(' ').includes(f);
      const m = motion.get(card);
      if (match) {
        shown++;
        card.classList.remove('is-hidden', 'is-leaving');
        card.style.left = card.style.top = card.style.width = '';
      } else if (before.has(card) && !calm) {
        if (!card.classList.contains('is-leaving')) {
          const b = before.get(card);
          card.classList.add('is-leaving');
          card.style.left = b.l + 'px'; card.style.top = b.t + 'px'; card.style.width = b.w + 'px';
        }
        m.o.to(0); m.s.to(0.96);
      } else {
        card.classList.remove('is-leaving');
        card.classList.add('is-hidden');
        card.style.left = card.style.top = card.style.width = '';
        m.x.jump(0); m.y.jump(0); m.s.jump(1); m.o.jump(1);
      }
    }
    if (empty) empty.hidden = shown > 0;

    // Last + Invert + Play: start each spring from where the card is on screen now.
    const h1 = grid.offsetHeight;
    for (const card of cards) {
      if (card.classList.contains('is-hidden') || card.classList.contains('is-leaving')) continue;
      const m = motion.get(card);
      const b = before.get(card);
      if (calm) {
        m.x.jump(0); m.y.jump(0); m.s.jump(1);
        if (!b) { m.o.jump(0); m.o.to(1); }
        continue;
      }
      if (b) {
        m.x.value += b.l - card.offsetLeft;
        m.y.value += b.t - card.offsetTop;
      } else {
        m.x.value = 0; m.y.value = 0; m.s.value = 0.96; m.o.value = 0;
      }
      m.x.to(0); m.y.to(0); m.s.to(1); m.o.to(1);
    }
    if (calm) shift.jump(0);
    else if (h0 !== h1) { shift.value += h0 - h1; shift.to(0); }   // += keeps an in-flight slide continuous
  };

  // ---- Segmented control: tap a segment, or grab the thumb and drag or flick it ----
  const seg = document.querySelector('.filters');
  const thumb = seg && seg.querySelector('.seg-thumb');
  const chips = seg ? [...seg.querySelectorAll('.chip')] : [];
  if (seg && thumb && chips.length) {
    thumb.innerHTML = '<span class="t-sh"></span><span class="t-l"></span><span class="t-m"></span><span class="t-r"></span>';
    const [tSh, , tM, tR] = thumb.children;
    let cap = 8;
    // Every write is a transform: no layout work while the thumb moves or resizes.
    const renderThumb = () => {
      const w = tw.value;
      const x = tx.value;
      thumb.style.transform = `translateX(${x + w / 2}px) scale(${ts.value}) translateX(${-w / 2}px)`;
      tSh.style.transform = `scaleX(${w / 100})`;
      tM.style.transform = `translateX(${cap - 1}px) scaleX(${Math.max(w - 2 * cap + 2, 0) / 100})`;   // 1px overlap hides seams
      tR.style.transform = `translateX(${w - cap}px)`;
    };
    const tx = new Spring(0, renderThumb, { response: 0.35, eps: 0.2 });
    const tw = new Spring(0, renderThumb, { response: 0.35, eps: 0.2 });
    const ts = new Spring(1, renderThumb, { response: 0.25, eps: 0.0005 });
    let current = Math.max(0, chips.findIndex((c) => c.classList.contains('is-on')));
    // Segment geometry is measured once and on resize, never inside the drag loop.
    let geo = [];
    const measure = () => {
      // Sub-pixel rects: offsetLeft/offsetWidth round to whole pixels and leave the thumb a hair off.
      const box = seg.getBoundingClientRect();
      geo = chips.map((c) => { const r = c.getBoundingClientRect(); return { l: r.left - box.left - seg.clientLeft + seg.scrollLeft, w: r.width }; });
      cap = thumb.querySelector('.t-l').offsetWidth || 8;
    };
    measure();
    const L = (i) => geo[i].l;
    const W = (i) => geo[i].w;
    // Thumb width blends between neighbouring segments while it travels.
    const widthAt = (x) => {
      if (x <= L(0)) return W(0);
      for (let i = 0; i < chips.length - 1; i++) {
        if (x <= L(i + 1)) { const f = (x - L(i)) / (L(i + 1) - L(i)); return W(i) + (W(i + 1) - W(i)) * f; }
      }
      return W(chips.length - 1);
    };
    const nearest = (x) => chips.reduce((best, _, i) => (Math.abs(L(i) - x) < Math.abs(L(best) - x) ? i : best), 0);
    const mark = (i) => chips.forEach((c, j) => { c.classList.toggle('is-on', j === i); c.setAttribute('aria-pressed', j === i); });

    const select = (i, velocity = 0) => {
      const moved = i !== current;
      current = i;
      mark(i);
      measure();   // the selected segment is bolder, so widths shift: one read per tap
      // Bounce only when a flick carried momentum into it.
      const flung = Math.abs(velocity) > 400 && !reduced.matches;
      tx.config(flung ? 0.8 : 1, 0.35);
      if (reduced.matches) { tx.jump(L(i)); tw.jump(W(i)); }
      else { tx.to(L(i), velocity); tw.to(W(i)); }
      if (moved) applyFilter(chips[i].dataset.filter);
    };
    tx.jump(L(current)); tw.jump(W(current));
    // Fonts, zoom or a rotation can change segment sizes: snap the thumb back into place.
    new ResizeObserver(() => { measure(); if (!drag) { tx.jump(L(current)); tw.jump(W(current)); } }).observe(seg);

    let drag = null;
    let swallowClick = false;
    seg.addEventListener('pointerdown', (e) => {
      swallowClick = false;
      const chip = e.target.closest('.chip');
      if (!chip || chips.indexOf(chip) !== current || e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, grab: e.clientX - tx.value, moved: false, hist: [{ x: e.clientX, t: e.timeStamp }] };
      seg.setPointerCapture(e.pointerId);
      if (!reduced.matches) ts.to(0.95);   // the thumb answers the press immediately
    });
    seg.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) < 6) return;   // hysteresis before committing to a drag
      drag.moved = true;
      seg.classList.add('is-dragging');
      const min = L(0);
      const max = L(chips.length - 1);
      let x = e.clientX - drag.grab;   // respect where the thumb was grabbed
      if (x < min) x = min - rubberband(min - x, seg.clientWidth);
      if (x > max) x = max + rubberband(x - max, seg.clientWidth);
      tx.jump(x); tw.jump(widthAt(Math.min(Math.max(x, min), max)));
      drag.hist.push({ x: e.clientX, t: e.timeStamp });
      while (drag.hist.length > 2 && e.timeStamp - drag.hist[0].t > 100) drag.hist.shift();
    });
    const release = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      seg.classList.remove('is-dragging');
      ts.to(1);
      if (!d.moved) return;   // a plain tap on the selected segment: nothing to do
      swallowClick = true;
      if (e.type === 'pointercancel') { select(current); return; }
      const a = d.hist[0];
      const b = d.hist[d.hist.length - 1];
      const v = b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;   // px/s
      select(nearest(tx.value + project(v)), v);   // land where the flick was heading
    };
    seg.addEventListener('pointerup', release);
    seg.addEventListener('pointercancel', release);
    seg.addEventListener('click', (e) => {
      if (swallowClick) { swallowClick = false; return; }
      const chip = e.target.closest('.chip');
      if (chip) select(chips.indexOf(chip));
    });
  }
})();
