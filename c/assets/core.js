/* Trickster site: shared script, on every page. Header, helpers and controls in window.T.
   The finished pieces are in pieces.js, which the builder adds only to pages that use it. Manual: KIT.md. */
(() => {
  'use strict';
  const T = window.T = window.T || {};

  /* ---------- small helpers ---------- */
  const $ = T.$ = (s, r = document) => r.querySelector(s);
  T.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = T.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  T.lerp = (a, b, t) => a + (b - a) * t;
  T.smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  T.easeOut = (t) => 1 - Math.pow(1 - t, 3);
  T.easeInOut = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const nf = new Intl.NumberFormat('en-US');
  T.num = (v) => nf.format(v);                                        /* 12,400 */
  T.usd = (v, cents = false) => (v < 0 ? '\u2212$' : '$') + Math.abs(v).toLocaleString('en-US', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  T.diff = (v) => (v < -.004 ? '\u2212$' : '+$') + Math.abs(v).toFixed(2); /* +$0.62 */
  /* repeatable random numbers, so a picture looks the same on every visit */
  T.seeded = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  T.reduced = matchMedia('(prefers-reduced-motion: reduce)'); /* T.reduced.matches */
  T.phone = matchMedia('(max-width: 800px)');                 /* T.phone.matches */

  /* ---------- fonts ---------- */
  /* The fonts do not block the page (base.css). fontsIn settles when they are in, or could not be loaded. */
  T.fontsIn = Promise.allSettled(['700 20px "Funnel Display"', '400 20px "Instrument Sans"'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready);
  /* T.ready(fn): runs fn when the fonts are in, after one second at most. Scenes started with T.run
     are laid out again by themselves if the fonts come later. */
  const redraw = [];
  let late = false;
  const go = Promise.race([T.fontsIn, new Promise((r) => setTimeout(() => { late = true; r(); }, 1000))]);
  T.ready = (fn) => go.then(fn);
  T.onRedraw = (fn) => { redraw.push(fn); };
  T.fontsIn.then(() => { if (late) redraw.forEach((f) => f()); });

  /* ---------- run a scene only while it is on screen and has something to move ----------
     scene = { layout(), frame(now, dt) -> true while it still moves, seen?(), threshold? }
     Afterwards scene.wake() asks for new frames. */
  T.run = (el, scene) => {
    let visible = false, id = 0, last = 0;
    const tick = (now) => {
      const dt = clamp(now - last, 1, 50); last = now;
      id = scene.frame(now, dt) && visible ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (visible && !id) { last = performance.now(); id = requestAnimationFrame(tick); } };
    scene.wake = wake;
    redraw.push(() => { scene.layout(); wake(); });
    let { width: w, height: h } = el.getBoundingClientRect();
    scene.layout();
    new ResizeObserver(() => {
      const b = el.getBoundingClientRect();
      if (Math.abs(b.width - w) < 1 && Math.abs(b.height - h) < 1) return;
      w = b.width; h = b.height; scene.layout(); wake();
    }).observe(el);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { scene.seen?.(); wake(); } else if (id) { cancelAnimationFrame(id); id = 0; }
    }, { threshold: scene.threshold || 0 }).observe(el);
    T.reduced.addEventListener('change', () => { scene.layout(); wake(); });
    return scene;
  };

  /* T.onSeen(el, fn, part): calls fn once, when that part of el has been on screen */
  T.onSeen = (el, fn, part = .35) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold: part });
    io.observe(el);
  };

  /* ---------- status for screen readers ----------
     T.say('Control group 20%.') waits until the value rests, then speaks once. */
  let voice, sayTimer;
  T.say = (text, wait = 450) => {
    if (!voice) { voice = document.createElement('p'); voice.className = 'sr'; voice.setAttribute('role', 'status'); document.body.append(voice); }
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { voice.textContent = voice.textContent === text ? text + '\u00a0' : text; }, wait);
  };

  /* T.press(button, fn): a click that ignores the second half of a double click, also when
     the first click has put a different button under the pointer. */
  let lastPress = -1e4;
  T.press = (button, fn, quiet = 450) => button.addEventListener('click', (e) => {
    if (e.timeStamp - lastPress < quiet && e.detail > 0 || button.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    lastPress = e.timeStamp; fn(e);
  });
  /* if the pressed button is gone, the second half of a double click must not select the text that took its place */
  addEventListener('mousedown', (e) => { if (e.detail > 1 && e.timeStamp - lastPress < 1500 && !e.target.closest?.('input, textarea, select')) e.preventDefault(); });

  /* ---------- controls ---------- */
  /* T.range(input, { text: (v) => '20%', on: (v, byUser) => {} }) for <input type="range" class="range">.
     Fills the track, writes the text to <output for="id"> and to aria-valuetext. Returns { set(v), value }. */
  T.range = (input, { text = String, on } = {}) => {
    const out = input.id && $(`output[for="${input.id}"]`);
    input.autocomplete = 'off';
    const show = (byUser) => {
      const v = +input.value, lo = +input.min || 0, hi = input.max === '' ? 100 : +input.max, at = (v - lo) / (hi - lo);
      input.style.setProperty('--at', `calc(16px + ${at} * (100% - 32px))`);
      const t = text(v);
      input.setAttribute('aria-valuetext', t);
      if (out) out.textContent = t;
      on?.(v, byUser);
    };
    input.addEventListener('input', () => show(true));
    if (out) out.setAttribute('aria-live', 'off');
    show(false);
    return { set(v) { input.value = v; show(false); }, get value() { return +input.value; } };
  };

  /* T.choice(fieldset, (value, byUser) => {}) for the segmented choice, or any group of radio buttons.
     Arrow keys come from the browser. Returns { set(value), value }. */
  T.choice = (box, on) => {
    const all = [...box.querySelectorAll('input[type=radio]')], cur = () => all.find((r) => r.checked)?.value;
    box.addEventListener('change', (e) => { if (e.target.type === 'radio') on(cur(), true); });
    on(cur(), false);
    return { set(v) { const r = all.find((x) => x.value === v); if (r) { r.checked = true; on(v, false); } }, get value() { return cur(); } };
  };

  /* T.stepper(el, { min, max, step, value, text, on }) for .stepper */
  T.stepper = (el, { min = 0, max = 10, step = 1, value = min, text = String, on } = {}) => {
    const out = $('output', el), down = $('[data-step="down"]', el), up = $('[data-step="up"]', el);
    const set = (v, byUser) => {
      value = clamp(v, min, max); out.textContent = text(value);
      down.disabled = value <= min; up.disabled = value >= max; on?.(value, byUser);
    };
    down.addEventListener('click', () => set(value - step, true));
    up.addEventListener('click', () => set(value + step, true));
    set(value, false);
    return { set: (v) => set(v, false), get value() { return value; } };
  };

  /* T.slider(handle, { min, max, step, page, value, text, on, from, field }) for a handle that is part of a picture
     (role="slider", tabindex="0", aria-label in the HTML). from(event) turns a pointer event into a value;
     field is the area that catches the drag, the handle itself if left out. Up and down swipes still scroll the page. */
  T.slider = (el, { min = 0, max = 100, step = 1, page = step * 10, value = min, text = String, on, from, field = el } = {}) => {
    el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
    const places = (String(step).split('.')[1] || '').length;
    const set = (v, byUser, force) => {
      v = +clamp(Math.round(v / step) * step, min, max).toFixed(places);
      if (v === value && !force) return;
      value = v; el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', text(v)); on?.(v, byUser);
    };
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: page, PageDown: -page }[e.key];
      if (d) set(value + d, true); else if (e.key === 'Home') set(min, true); else if (e.key === 'End') set(max, true); else return;
      el.classList.remove('by-hand'); e.preventDefault();
    });
    if (from) {
      let held = false;
      field.style.touchAction = 'pan-y';
      field.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        held = true; el.classList.add('held', 'by-hand'); field.setPointerCapture(e.pointerId); el.focus({ preventScroll: true });
        if (e.pointerType === 'mouse') e.preventDefault();
        if (e.pointerType === 'mouse' || el.contains(e.target)) set(from(e), true);
      });
      field.addEventListener('pointermove', (e) => { if (held) set(from(e), true); });
      const drop = () => { held = false; el.classList.remove('held'); };
      field.addEventListener('pointerup', (e) => { if (held) set(from(e), true); drop(); });
      field.addEventListener('pointercancel', drop);
    }
    set(value, false, true);
    return { set: (v) => set(v, false), get value() { return value; } };
  };

  /* ---------- header ---------- */
  (() => {
    const bar = $('#bar'), button = $('#menu-button'), menu = $('#menu');
    if (!bar) return;
    const small = matchMedia('(max-width: 1000px)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    /* the entries with a panel: one is open at a time. On a wide screen it opens under the pointer, too. */
    const tops = T.$$('button.mn-top', menu), panelOf = (b) => document.getElementById(b.getAttribute('aria-controls'));
    let shownTop = null, timer = 0, byHover = false;
    const show = (b) => {
      clearTimeout(timer);
      if (b === shownTop) return;
      bar.classList.toggle('first', !shownTop && !!b);
      if (shownTop) { shownTop.setAttribute('aria-expanded', 'false'); panelOf(shownTop).classList.remove('open'); }
      shownTop = b;
      if (b) {
        b.setAttribute('aria-expanded', 'true'); const p = panelOf(b); p.classList.add('open'); p.scrollTop = 0;
        /* a wide panel moves to the left until it is inside the window */
        if (!small.matches) { p.style.setProperty('--shift', '0px'); p.style.setProperty('--shift', Math.min(0, document.documentElement.clientWidth - 20 - b.getBoundingClientRect().left - p.offsetWidth) + 'px'); }
      }
    };
    const later = (b, ms) => { clearTimeout(timer); timer = setTimeout(() => show(b), ms); };
    for (const b of tops) {
      b.addEventListener('click', (e) => {
        /* the pointer opened it: the first click on it does not close it again */
        if (b === shownTop && byHover && !small.matches && e.detail) { byHover = false; return; }
        byHover = false;
        show(b === shownTop ? null : b);
        if (small.matches && shownTop) b.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
      b.parentElement.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || !fine.matches || small.matches) return;
        clearTimeout(timer);
        if (b !== shownTop) timer = setTimeout(() => { byHover = true; show(b); }, shownTop ? 130 : 90);
      });
    }
    bar.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !small.matches && !(shownTop && panelOf(shownTop).querySelector(':focus-visible'))) later(null, 260); });
    /* a plain entry next to them closes the panel, as the logo does */
    for (const e of T.$$('a.mn-top, .mn-act, .logo', bar)) e.addEventListener('pointerenter', (x) => { if (x.pointerType === 'mouse' && shownTop && !small.matches) later(null, 160); });
    bar.addEventListener('focusout', (e) => { if (shownTop && !small.matches && e.relatedTarget && !bar.contains(e.relatedTarget)) show(null); });
    document.addEventListener('pointerdown', (e) => { if (shownTop && !small.matches && !bar.contains(e.target)) show(null); });
    const toggle = (open, back) => {
      show(null);
      menu.classList.toggle('open', open); bar.classList.toggle('open', open);
      button.setAttribute('aria-expanded', open); button.textContent = open ? 'Close' : 'Menu';
      document.documentElement.style.overflow = open ? 'hidden' : '';
      for (const e of [$('main'), $('.foot')]) if (e) e.inert = open;
      if (back) button.focus();
    };
    button.addEventListener('click', () => toggle(!isOpen()));
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (shownTop) { const b = shownTop, inside = bar.contains(document.activeElement); show(null); if (inside) b.focus(); } else if (isOpen()) toggle(false, true);
    });
    menu.addEventListener('click', (e) => { if (!e.target.closest('a')) return; if (isOpen()) toggle(false); else show(null); });
    small.addEventListener('change', () => { if (isOpen()) toggle(false); else show(null); });
    /* it comes back when the reader scrolls up; [data-hold-header] marks a picture that needs the top of a phone screen */
    const holds = T.$$('[data-hold-header]');
    let last = scrollY, floating = false, jump = 0;
    /* a link or a script that scrolls after a click does not bring the header back over the place it leads to */
    addEventListener('click', (e) => { if (!bar.contains(e.target)) jump = e.timeStamp + 1200; }, true);
    for (const type of ['wheel', 'touchmove']) addEventListener(type, () => { jump = 0; }, { passive: true });
    /* a page pulled down past its top shows the colour of the first section */
    const top = $('main > section'), topColour = top && getComputedStyle(top).backgroundColor;
    let atTop = null;
    const edge = (y) => { const t = y < innerHeight; if (t === atTop) return; atTop = t; document.documentElement.style.backgroundColor = t && topColour && !/, 0\)$/.test(topColour) ? topColour : getComputedStyle($('.foot')).backgroundColor; };
    edge(scrollY);
    /* the floating header wears the colour of the ground under it, so it never lies on the page as a strip of its own */
    const wear = () => {
      let c = '';
      for (const el of document.elementsFromPoint(3, bar.offsetHeight * .6)) {
        if (bar.contains(el) || el.offsetWidth < innerWidth * .9) continue;
        const b = getComputedStyle(el).backgroundColor;
        if (!/, 0\)$|transparent/.test(b)) { c = b; break; }
      }
      if (!/^rgb\(/.test(c)) c = 'rgb(255, 255, 255)';
      const [r, g, b] = c.match(/[\d.]+/g).map(Number);
      bar.style.setProperty('--under', c); bar.classList.toggle('dark', r * .3 + g * .59 + b * .11 < 120);
    };
    addEventListener('scroll', (e) => {
      const y = scrollY, far = y > innerHeight * .9;
      edge(y);
      if (isOpen()) return;
      if (shownTop && Math.abs(y - last) > 6) show(null);
      if (far && !floating) { floating = true; bar.classList.add('floating'); wear(); requestAnimationFrame(() => bar.classList.add('ready')); }
      else if (floating && y < 8) { floating = false; bar.classList.remove('floating', 'ready', 'shown', 'dark'); }
      if (Math.abs(y - last) > 6) {
        const busy = T.phone.matches && holds.some((h) => { const b = h.getBoundingClientRect(); return b.top < 60 && b.bottom > innerHeight * .56; });
        if (floating) bar.classList.toggle('shown', y < last && !busy && e.timeStamp > jump);
        last = y;
      }
      if (floating) wear();
    }, { passive: true });
  })();
})();
