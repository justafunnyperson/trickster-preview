/* Trickster, variant A. One crowd of players, drawn as dots, tells the whole page.
   Every scene fills one Float32Array (x, y, radius, colour mix, alpha per dot) and hands it to Dots. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const nf = new Intl.NumberFormat('en-US');
  const money = (v) => (v < -.004 ? '\u2212$' : '+$') + Math.abs(v).toFixed(2);

  const WHITE = [1, 1, 1], COBALT = [31 / 255, 61 / 255, 1], CORAL = [1, 91 / 255, 58 / 255];
  const CORAL_LIT = [1, 107 / 255, 74 / 255]; /* for dots on cobalt, where they are also drawn larger */

  /* The example: 12,400 players, +$0.62 per player, likely +$0.20 to +$1.04 with a 90/10 split. */
  const PLAYERS = 12400, LIFT = .62, HALF_AT_10 = .42;
  const spread = (n0) => Math.sqrt(1 / n0 + 1 / (PLAYERS - n0));
  const K = HALF_AT_10 / spread(1240);
  const halfWidth = (share) => K * spread(Math.round(PLAYERS * share));

  /* repeatable random numbers, so the crowd looks the same on every visit */
  const seeded = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- drawing ---------- */
  const STRIDE = 5;
  class Dots {
    constructor(canvas, a, b) {
      this.canvas = canvas; this.a = a; this.b = b;
      const gl = this.gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
      if (gl) this.setup(); else this.ctx = canvas.getContext('2d');
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); this.onrestore?.(); });
    }
    setup() {
      const gl = this.gl;
      const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const p = gl.createProgram();
      gl.attachShader(p, make(gl.VERTEX_SHADER, `
        attribute vec3 p; attribute vec2 q; uniform vec2 size; uniform float dpr; uniform vec3 a; uniform vec3 b;
        varying vec4 c; varying float r;
        void main() {
          gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.);
          r = p.z * dpr; gl_PointSize = r * 2. + 2.;
          c = vec4(mix(a, b, q.x), q.y);
        }`));
      gl.attachShader(p, make(gl.FRAGMENT_SHADER, `
        precision mediump float; varying vec4 c; varying float r;
        void main() {
          float d = length(gl_PointCoord - .5) * (r * 2. + 2.);
          float k = clamp(r + .5 - d, 0., 1.) * c.a;
          gl_FragColor = vec4(c.rgb * k, k);
        }`));
      gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      const at = (name, n, off) => { const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, off * 4); };
      at('p', 3, 0); at('q', 2, 3);
      this.u = { size: gl.getUniformLocation(p, 'size'), dpr: gl.getUniformLocation(p, 'dpr') };
      gl.uniform3fv(gl.getUniformLocation(p, 'a'), this.a);
      gl.uniform3fv(gl.getUniformLocation(p, 'b'), this.b);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
    }
    fit() {
      const box = this.canvas.getBoundingClientRect();
      this.w = box.width; this.h = box.height;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, Math.round(this.w * this.dpr)), H = Math.max(1, Math.round(this.h * this.dpr));
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    }
    draw(data, n) {
      if (this.gl) {
        if (this.lost) return;
        const gl = this.gl;
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        gl.uniform2f(this.u.size, this.w, this.h); gl.uniform1f(this.u.dpr, this.dpr);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * STRIDE), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.POINTS, 0, n);
      } else if (this.ctx) {
        const c = this.ctx, d = this.dpr;
        c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h);
        for (let i = 0; i < n; i++) {
          const o = i * STRIDE, m = data[o + 3], r = data[o + 2];
          if (r <= 0 || data[o + 4] <= 0) continue;
          c.globalAlpha = data[o + 4];
          c.fillStyle = `rgb(${[0, 1, 2].map((k) => Math.round(255 * lerp(this.a[k], this.b[k], m))).join()})`;
          c.beginPath(); c.arc(data[o], data[o + 1], r, 0, 6.2832); c.fill();
        }
      }
    }
  }

  /* The font sheet does not block the page. This settles when the fonts are in, or could not be loaded. */
  const sheet = $('#webfonts');
  const fontsIn = new Promise((done) => {
    if (!sheet || sheet.media === 'all') return done();
    sheet.addEventListener('load', done); sheet.addEventListener('error', done);
  }).then(() => { void document.body.offsetWidth; return document.fonts.ready; });
  const redraw = [];

  /* Runs a scene only while it is on screen and still has something to move. */
  function run(el, scene) {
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
    if (scene.dots) scene.dots.onrestore = wake;
    reduced.addEventListener('change', () => { scene.layout(); wake(); });
  }

  /* How many players one dot stands for: one on a desktop, more on a phone. */
  const unitFor = (area) => [1, 2, 4, 5, 10].find((u) => area / (PLAYERS / u) >= 33) || 10;

  /* Fill a hill, whose height at x is hill(x), with exactly n dots on a hexagonal grid. Sorted left to right. */
  function fillHill(w, base, hill, n) {
    let lo = 2, hi = 40, best = [];
    const grid = (s) => {
      const out = [], col = s * .8660254;
      let c = 0;
      for (let x = col * .4; x < w + col * .5; x += col, c++) {
        const top = hill(x);
        for (let y = s * (c % 2 ? .25 : .75); y < top; y += s) out.push([x, base - y, y / top, (top - y) / s]);
      }
      return out;
    };
    for (let k = 0; k < 22; k++) {
      const s = (lo + hi) / 2, g = grid(s);
      if (g.length >= n) { lo = s; best = g; best.s = s; } else hi = s;
    }
    const s = best.s;
    best = best.sort((a, b) => b[3] - a[3]).slice(0, n).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    best.s = s;
    return best;
  }

  /* ---------- 1 and 11: the crowd with a seam ---------- */
  let share = .1;
  const shareListeners = [];

  function crowd(dots, hillOf, opts = {}) {
    const S = { dots, n: 0, seam: null, target: 0, mirrored: !!opts.mirrored };
    let pts = [], data, mix, x0 = 0, intro = opts.intro ? 0 : 1;
    S.layout = () => {
      dots.fit();
      const { w } = dots, g = hillOf(dots.w, dots.h);
      S.geo = g;
      let area = 0;
      for (let x = 0; x < w; x += 4) area += g.hill(x) * 4;
      S.unit = unitFor(area);
      S.n = PLAYERS / S.unit;
      pts = fillHill(w, g.base, g.hill, S.n);
      data = new Float32Array(S.n * STRIDE);
      const old = mix; mix = new Float32Array(S.n);
      S.aim();
      if (!old || S.n !== old.length || reduced.matches) S.seam = intro < 1 && !reduced.matches ? w + 40 : S.target;
      for (let i = 0; i < S.n; i++) mix[i] = S.isControl(i) ? 1 : 0;
      S.onlayout?.();
    };
    S.isControl = (i) => S.mirrored ? pts[i][0] < S.seam : pts[i][0] > S.seam;
    /* The text has the exact count. The picture is cut between two whole columns of dots, at the nearest one. */
    const edge = (p) => {
      const k = Math.round(S.n * p), i = S.mirrored ? k : S.n - k;
      let a = i, b = i;
      while (a > 1 && pts[a - 1][0] === pts[a][0]) a--;
      while (b < S.n - 1 && pts[b - 1][0] === pts[b][0]) b++;
      const c = i - a <= b - i ? a : b;
      return (pts[c - 1][0] + pts[c][0]) / 2;
    };
    S.aim = () => { S.target = edge(share); };
    S.shareAt = (x) => {
      let a = 0, b = S.n;
      while (a < b) { const m = (a + b) >> 1; if (pts[m][0] < x) a = m + 1; else b = m; }
      return (S.n - a) / S.n;
    };
    S.frame = (now, dt) => {
      const still = reduced.matches;
      if (intro < 1) { intro = still ? 1 : Math.min(1, intro + dt / 1100); }
      const f = still ? 1 : 1 - Math.pow(intro < 1 ? .9955 : .982, dt);
      S.seam += (S.target - S.seam) * f;
      if (Math.abs(S.target - S.seam) < .05) S.seam = S.target;
      const t = still ? 0 : now / 1000, s = pts.s, reach = s * 5, seam = S.seam;
      const fm = still ? 1 : 1 - Math.pow(.988, dt);
      for (let i = 0; i < S.n; i++) {
        const p = pts[i], o = i * STRIDE, x = p[0], y = p[1];
        const c = S.isControl(i); /* true for the control group */
        mix[i] += (c - mix[i]) * fm;
        const m = mix[i], hop = m * (1 - m) * 4;
        const d = x - seam, push = (c !== S.mirrored ? 1 : -1) * s * (phone.matches ? 1 : 1.5) * Math.exp(-Math.abs(d) / reach);
        /* a slow swell passes through the crowd; the top rows thin out */
        const wave = .5 + .5 * Math.sin(x * .0052 + y * .009 - t * .55 + 1.7 * Math.sin(y * .0061 + x * .0021 + t * .22));
        const rim = clamp(p[3] / 7);
        data[o] = x + push;
        data[o + 1] = y - hop * s * 1.6;
        data[o + 2] = s * lerp(.17 + .27 * wave, .42 + .1 * wave, m) * (.35 + .65 * rim) + hop * .8;
        data[o + 3] = m;
        data[o + 4] = 1;
      }
      dots.draw(data, S.n);
      S.onframe?.(seam);
      return !still;
    };
    shareListeners.push(() => { if (pts.length) { S.aim(); S.wake?.(); } });
    return S;
  }

  const phone = matchMedia('(max-width: 800px)');

  function hero() {
    const field = $('#hero-field'), seamEl = $('#seam'), readout = $('.readout'), hero = $('.hero');
    const dots = new Dots($('#hero-dots'), WHITE, CORAL_LIT);
    const S = crowd(dots, (w, h) => {
      const base = h - readout.offsetHeight + 1;
      const words = $('.hero-words .actions').getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
      if (phone.matches) {
        const room = base - words - 62;
        return { base, hill: (x) => room * (.9 + .1 * Math.sin(x / w * 5.2 - 2.4)) };
      }
      const low = Math.max(44, base - words - 34), high = base - Math.max(118, h * .15);
      return { base, hill: (x) => { const u = x / w; return low * (.94 + .06 * Math.sin(u * 11 + 1)) + (high - low) * Math.pow(smooth(.42, .93, u), 1.3) * (1 - .1 * smooth(.9, 1.06, u)); } };
    }, { intro: true });

    const out = { m: $('#n-mission'), c: $('#n-control'), a: $('#answer'), u: $('#unit'), r: $('#mini-range') };
    const tell = () => {
      const n0 = Math.round(PLAYERS * share), hw = halfWidth(share), lo = LIFT - hw, hi = LIFT + hw;
      out.c.textContent = nf.format(n0);
      out.m.textContent = nf.format(PLAYERS - n0);
      const range = `<b>${money(lo)} to ${money(hi)}</b>`;
      out.a.innerHTML = lo > .004
        ? `The mission is worth ${range} more per player. All of that range is above zero, so you can keep it.`
        : `The mission is worth ${range} per player. That range includes zero, so nobody can say yet if it paid.`;
      /* the small scale runs from -$1.00 to +$1.50, zero sits at 40% */
      out.r.style.transform = `translateX(${(lo + 1) / 2.5 * 100}%) scaleX(${(hi - lo) / 2.5})`;
      const pc = Math.round(share * 100);
      seamEl.setAttribute('aria-valuenow', pc);
      seamEl.setAttribute('aria-valuetext', `${pc}%, ${nf.format(n0)} players get no offer. Likely difference ${money(lo)} to ${money(hi)} per player.`);
    };
    const set = (v) => {
      v = Math.round(clamp(v, .02, .5) * 100) / 100;
      if (v === share) return;
      seamEl.classList.add('used');
      share = v; tell(); shareListeners.forEach((f) => f());
    };
    S.onlayout = () => {
      out.u.textContent = S.unit === 1 ? 'One dot is one player.' : `One dot is ${S.unit} players.`;
      place(S.seam);
    };
    const place = (x) => {
      const g = S.geo; if (!g) return;
      /* the line stands clear of the crowd, so its label never sits on dots */
      let top = 0;
      for (let q = 0; q <= 250; q += 25) top = Math.max(top, g.hill(clamp(x - q, 0, dots.w)));
      const hgt = top + 30;
      seamEl.style.transform = `translate(${x}px, ${g.base - hgt}px)`;
      seamEl.style.height = hgt + 'px';
      seamEl.style.setProperty('--nudge', Math.min(0, dots.w - 36 - x) + 'px');
      seamEl.style.setProperty('--grip', Math.max(56, hgt * .52) + 'px');
    };
    S.onframe = place;
    tell();
    run(hero, S);

    let held = false;
    const at = (e) => S.shareAt(e.clientX - field.getBoundingClientRect().left);
    field.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const y = e.clientY - field.getBoundingClientRect().top, x = e.clientX - field.getBoundingClientRect().left;
      if (!seamEl.contains(e.target) && y < S.geo.base - S.geo.hill(x) - 10) return;
      if (e.pointerType !== 'mouse' && !seamEl.contains(e.target)) return;
      held = true; seamEl.classList.add('held', 'by-hand');
      field.setPointerCapture(e.pointerId);
      seamEl.focus({ preventScroll: true });
      e.preventDefault();
      set(at(e));
    });
    field.addEventListener('pointermove', (e) => { if (held) set(at(e)); });
    const drop = () => { held = false; seamEl.classList.remove('held'); };
    field.addEventListener('pointerup', drop);
    field.addEventListener('pointercancel', drop);
    field.addEventListener('click', (e) => { if (e.pointerType === 'touch' && !seamEl.contains(e.target)) set(at(e)); });
    seamEl.addEventListener('keydown', (e) => {
      seamEl.classList.remove('by-hand');
      const step = { ArrowLeft: .01, ArrowUp: .01, ArrowRight: -.01, ArrowDown: -.01, PageUp: .05, PageDown: -.05 }[e.key];
      if (step) set(share + step); else if (e.key === 'Home') set(.02); else if (e.key === 'End') set(.5); else return;
      e.preventDefault();
    });
  }

  function closing() {
    const el = $('.end'), note = $('#end-note');
    const S = crowd(new Dots($('#end-dots'), WHITE, CORAL_LIT), (w, h) => {
      if (phone.matches) return { base: h + 2, hill: (x) => 330 * (.7 + .3 * smooth(1, .1, x / w)) };
      const words = $('.end-words .actions').getBoundingClientRect().bottom - el.getBoundingClientRect().top;
      const low = Math.max(80, h - words - 50), high = h * .86;
      return { base: h + 2, hill: (x) => low + (high - low) * Math.pow(smooth(.56, -.04, x / w), 1.2) };
    }, { mirrored: true });
    const tell = () => {
      const n0 = Math.round(PLAYERS * share);
      note.textContent = share === .1
        ? 'Example data. The same 12,400 players, with 1,240 in the control group.'
        : `Example data. The same 12,400 players, with your control group of ${nf.format(n0)}.`;
    };
    shareListeners.push(tell);
    run(el, S);
  }

  /* ---------- 2: 98.9% drawn with dots, the decimal point is the other 1.1% ---------- */
  function giant() {
    const box = $('#giant'), canvas = $('#giant-dots');
    const S = { dots: new Dots(canvas, COBALT, CORAL), threshold: .3 };
    let pts = [], data, t = 0;
    S.layout = () => {
      S.dots.fit();
      const { w, h } = S.dots;
      const k = 1, c = document.createElement('canvas');
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      const g = c.getContext('2d', { willReadFrequently: true });
      const font = (s) => `700 ${s}px "Familjen Grotesk", "Helvetica Neue", Arial, sans-serif`;
      g.font = font(100);
      const wa = g.measureText('98').width, wb = g.measureText('9%').width, gapEm = .2;
      const edge = w * .012;
      let size = Math.min((w - edge * 2) / ((wa + wb) / 100 + gapEm), h / .74);
      g.font = font(size); g.textBaseline = 'alphabetic';
      const m = g.measureText('98'), cap = m.actualBoundingBoxAscent, low = m.actualBoundingBoxDescent;
      const total = (wa + wb) / 100 * size + gapEm * size, x = (w - total) / 2, y = (h + cap - low) / 2;
      g.fillText('98', x, y);
      g.fillText('9%', x + wa / 100 * size + gapEm * size, y);
      const s = clamp(w / 270, 2.6, 11), row = s * .8660254;
      /* a soft edge lets the outer dots shrink, so the curves stay round */
      const soft = document.createElement('canvas'); soft.width = c.width; soft.height = c.height;
      const sg = soft.getContext('2d', { willReadFrequently: true });
      sg.filter = `blur(${(s * .42).toFixed(2)}px)`; sg.drawImage(c, 0, 0);
      const px = sg.getImageData(0, 0, c.width, c.height).data;
      pts = []; const size0 = [];
      for (let j = 0, yy = row / 2; yy < h; yy += row, j++)
        for (let xx = (j % 2 ? s * .5 : 0) + s / 4; xx < w; xx += s)
          {
            const ink = px[(Math.floor(yy) * c.width + Math.floor(xx)) * 4 + 3] / 255;
            if (ink > .3) { pts.push([xx, yy, 0]); size0.push(smooth(.1, .95, ink)); }
          }
      /* the point: as many dots as keep the ratio 98.9 to 1.1 */
      const n0 = Math.max(1, Math.round(pts.length * 1.1 / 98.9)), cx = x + wa / 100 * size + gapEm * size * .5;
      const cs = s * .565, R = cs * Math.sqrt(n0);
      for (let i = 0; i < n0; i++) {
        const r = cs * Math.sqrt(i + .5), a = i * 2.399963;
        pts.push([cx + r * Math.cos(a), y - R + r * Math.sin(a), 1]);
      }
      const rnd = seeded(7);
      pts.forEach((p, i) => {
        const a = rnd() * 6.2832, q = 40 + rnd() * w * .09;
        p.push(p[2] ? 0 : Math.cos(a) * q, p[2] ? -h * .7 : Math.sin(a) * q * .8, p[2] ? .45 : rnd() * .45, size0[i] ?? 1);
      });
      pts.s = s;
      data = new Float32Array(pts.length * STRIDE);
      box.classList.add('drawn');
    };
    S.frame = (now, dt) => {
      t = reduced.matches ? 1 : Math.min(1, t + dt / 1250);
      const s = pts.s;
      pts.forEach((p, i) => {
        const o = i * STRIDE, q = easeOut(clamp((t - p[5]) / .55));
        data[o] = p[0] + p[3] * (1 - q);
        data[o + 1] = p[1] + p[4] * (1 - q);
        data[o + 2] = s * (p[2] ? .46 : .43) * p[6] * lerp(.35, 1, q);
        data[o + 3] = p[2];
        data[o + 4] = lerp(p[2] ? 0 : .25, 1, q);
      });
      S.dots.draw(data, pts.length);
      return t < 1;
    };
    Promise.race([fontsIn, new Promise((r) => setTimeout(r, 3000))]).then(() => document.fonts.load('700 100px "Familjen Grotesk"')).catch(() => {}).then(() => run(box, S));
  }

  /* ---------- 3: one crowd, four states ---------- */
  function story() {
    const wrap = $('#stage-wrap'), stage = $('#stage'), steps = [...document.querySelectorAll('.steps li')];
    const S = { dots: new Dots($('#stage-dots'), WHITE, CORAL_LIT) };
    const tags = $('#tags');
    const tag = (state, title, sub, big) => {
      const e = document.createElement('p');
      e.className = 'tag' + (big ? ' big' : ''); e.innerHTML = `<b>${title}</b>${sub}`; e.state = state;
      tags.append(e); return e;
    };
    const T = {
      back: tag(1, 'Came back', 'for a second visit'),
      left: tag(1, 'Left', 'after the first visit'),
      a: tag(2, '5,580', 'Mission, version A'),
      b: tag(2, '5,580', 'Mission, version B'),
      c: tag(2, '1,240', 'Control group, no offer'),
      gain: tag(3, '+$0.62', 'more per player', true),
      with: tag(3, '$18.40', 'with the mission'),
      none: tag(3, '$17.78', 'control'),
    };
    const level = document.createElement('i'); level.className = 'level'; tags.append(level);
    let N = 0, F = [], delay, bend, data, shown = null;

    S.layout = () => {
      S.dots.fit();
      const { w, h } = S.dots, ph = phone.matches;
      const pad = parseFloat(getComputedStyle(steps[0]).paddingLeft);
      const R = ph ? { x: pad, y: 12, w: w - pad * 2, h: h - 24 } : { x: w * .395, y: h * .09, w: w * .605 - Math.max(24, w * .0445), h: h * .82 };
      const cx = R.x + R.w / 2, cy = R.y + R.h / 2;
      const Rmax = Math.min(R.w, R.h) / 2;
      const unit = unitFor(Math.PI * Rmax * Rmax * 1.02);
      N = PLAYERS / unit;
      const n0 = 1240 / unit, nA = 5580 / unit, rnd = seeded(21);
      const form = () => ({ x: new Float32Array(N), y: new Float32Array(N), r: new Float32Array(N), m: new Float32Array(N), a: new Float32Array(N).fill(1) });
      const put = (f, i, x, y, r, m = 0, a = 1) => { f.x[i] = x; f.y[i] = y; f.r[i] = r; f.m[i] = m; f.a[i] = a; };
      /* one broad band of light crosses every shape, as in the opening */
      const light = (x, y) => .74 + .52 * (.5 + .5 * Math.sin((x * .8 + y) / Rmax * 2.5 + 1.1 * Math.sin(y / Rmax * 1.7 + 1)));
      const disc = (f, ids, x, y, c, m, dot = .62) => ids.forEach((i, k) => {
        const r = c * Math.sqrt(k + .5), t = k * 2.399963;
        put(f, i, x + r * Math.cos(t), y + r * Math.sin(t), c * dot * light(x + r * Math.cos(t), y + r * Math.sin(t)), m);
      });
      const all = Array.from({ length: N }, (_, i) => i);
      const mixed = all.slice(); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; }

      /* a crowd */
      const f0 = form(), c0 = Rmax / Math.sqrt(N);
      disc(f0, all, cx, cy, c0, 0);

      /* those who leave fall to the floor */
      const f1 = form(), stay = [], gone = [];
      mixed.forEach((i, k) => (k < N * .36 ? stay : gone).push(i));
      stay.sort((a, b) => a - b);
      const floorX = ph ? 0 : w * .37, floorW = w - floorX, fs = Math.sqrt(floorW * h * (ph ? .26 : .2) / gone.length);
      const leftAt = { x: R.x, y: ph ? h * .74 - 62 : h * .78 - 90 };
      const c1 = c0 * (w < 360 ? .86 : 1.02), r1 = c1 * Math.sqrt(stay.length), y1 = ph ? r1 + 8 : R.y + r1;
      const bx1 = ph ? w - r1 - 14 : Math.min(cx, w - r1 - T.back.offsetWidth - 52);
      disc(f1, stay, bx1, y1, c1, 0);
      const cols = Math.ceil(floorW / fs), order = gone.slice().sort((a, b) => f0.x[a] - f0.x[b]);
      const heap = new Float32Array(cols);
      /* the pile rises like a dune, clear of the text on the left */
      const rise = [], sum = [0];
      for (let c = 0; c < cols; c++) { rise[c] = ph ? 1 : smooth(-.04, .5, c / cols); sum[c + 1] = sum[c] + rise[c]; }
      let col = 0;
      order.forEach((i, k) => {
        while (col < cols - 1 && sum[col + 1] / sum[cols] < (k + .5) / order.length) col++;
        const near = floorX + (col + .5) * fs - leftAt.x, stray = rnd() < .09 && near > 190, y = h - fs * (heap[col] + .4);
        if (!stray) heap[col]++;
        put(f1, i, floorX + (col + .5) * fs, stray ? lerp(y1 + r1 * .8, h * .84, Math.sqrt(rnd())) : y, fs * lerp(.42, .24, clamp((h - y) / (h * .2))) , 0, .62);
      });

      /* a random split */
      const f2 = form(), A = mixed.slice(0, nA), B = mixed.slice(nA, nA * 2), C = mixed.slice(nA * 2);
      const labelRoom = ph ? 46 : 74;
      const c2 = Math.min((R.w * .485) / 2 / Math.sqrt(nA), (R.h - labelRoom - 16) / (2 * Math.sqrt(nA) + 2 * Math.sqrt(n0) + 1));
      const rA = c2 * Math.sqrt(nA), rC = c2 * Math.sqrt(n0) * 1.04;
      const pairW = ph ? R.w : Math.min(R.w, rA * 4 + 60), ax = cx - pairW / 2 + rA, bx = cx + pairW / 2 - rA;
      const used = rA * 2 + labelRoom + 16 + rC * 2, y2 = R.y + (R.h - used) / 2 + rA;
      disc(f2, A, ax, y2, c2, 0); disc(f2, B, bx, y2, c2, 0);
      const cyC = y2 + rA + labelRoom + 16 + rC;
      const ccx = ph ? R.x + rC : cx;
      disc(f2, C, ccx, cyC, c2 * 1.04, 1, .75);

      /* two columns: width is players, height is net revenue per player */
      const f3 = form(), gapX = ph ? 10 : 18, wc = (R.w - gapX) * .1, wm = (R.w - gapX) * .9;
      const topPad = ph ? 74 : R.h * .24, hm = R.h - topPad - (ph ? 48 : 74), hc = hm * 17.78 / 18.40;
      const baseY = R.y + topPad + hm, lift = ph ? 9 : 16;
      const cell = Math.sqrt(wm * hm / (nA * 2));
      const column = (ids, x, width, height, m, split) => {
        const nc = Math.max(1, Math.round(width / cell)), nr = Math.round(ids.length / nc), sx = width / nc, sy = height / nr;
        ids.forEach((i, k) => {
          const row = Math.floor(k * nr / ids.length), first = Math.ceil(row * ids.length / nr), count = Math.ceil((row + 1) * ids.length / nr) - first;
          const up = (row + .5) * sy, above = split && up > hc;
          put(f3, i, x + (k - first + .5) * width / count, baseY - up - (above ? lift : 0), Math.min(sx, sy) * (m ? .48 : above ? .48 : .36), m);
        });
      };
      column(mixed.slice(0, nA * 2), R.x, wm, hm, 0, true);
      column(C, R.x + wm + gapX, wc, hc, 1, false);

      F = [f0, f1, f2, f3];
      S.line = { x: ph ? 0 : R.x, w: w - (ph ? 0 : R.x), y: baseY - hc - lift / 2 };

      const move = (e, x, y, anchor = 0) => { e.style.transform = `translate(${x}px, ${y}px) translate(${anchor}%, 0)`; };
      move(T.back, ph ? R.x : bx1 + r1 + 28, ph ? 12 : y1 - 30);
      move(T.left, leftAt.x, leftAt.y);
      move(T.a, ax, y2 + rA + (ph ? 6 : 14), -50); move(T.b, bx, y2 + rA + (ph ? 6 : 14), -50);
      move(T.c, ccx + rC + (ph ? 12 : 22), cyC - (ph ? 20 : 28));
      move(T.gain, R.x, S.line.y - lift * 2 - hm * .034 - T.gain.offsetHeight + (ph ? 6 : 0));
      move(T.with, R.x, baseY + (ph ? 6 : 14)); move(T.none, R.x + R.w, baseY + (ph ? 6 : 14), -100);
      T.none.style.textAlign = 'right'; T.a.style.textAlign = T.b.style.textAlign = 'center';

      level.style.width = S.line.w + 'px';
      data = new Float32Array(N * STRIDE);
      delay = new Float32Array(N); bend = new Float32Array(N);
      for (let i = 0; i < N; i++) { delay[i] = rnd(); bend[i] = (rnd() - .5) * 2; }
      $('#stage-unit').textContent = `One dot is ${unit === 1 ? 'one player' : unit + ' players'} in the first three.`;
      shown = null;
    };

    /* where the reader is, 0 to 3, with a pause on each state */
    const place = () => {
      const top = stage.getBoundingClientRect(), mid = phone.matches ? top.bottom + (innerHeight - top.bottom) * .5 : innerHeight * .5;
      let v = 0;
      for (let k = 1; k < steps.length; k++) {
        const y = steps[k].getBoundingClientRect().top, span = innerHeight * (phone.matches ? .24 : .34);
        v += clamp((mid + span - y) / (span * 1.25));
      }
      return clamp(v, 0, 3);
    };

    S.frame = (now, dt) => {
      const want = reduced.matches ? Math.round(place()) : place();
      if (shown === null || reduced.matches) shown = want;
      const diff = want - shown;
      shown = Math.abs(diff) < .0008 ? want : shown + diff * (1 - Math.pow(.9925, dt));
      const k = Math.min(2, Math.floor(shown)), t = shown - k, A = F[k], B = F[k + 1];
      for (let i = 0; i < N; i++) {
        const o = i * STRIDE, late = .42;
        const q = easeInOut(clamp((t * (1 + late) - delay[i] * late)));
        const x0 = A.x[i], y0 = A.y[i], x1 = B.x[i], y1 = B.y[i], arc = Math.sin(q * Math.PI) * bend[i] * .1;
        data[o] = lerp(x0, x1, q) - (y1 - y0) * arc;
        data[o + 1] = lerp(y0, y1, q) + (x1 - x0) * arc;
        data[o + 2] = lerp(A.r[i], B.r[i], q);
        data[o + 3] = lerp(A.m[i], B.m[i], smooth(.1, .5, q));
        data[o + 4] = lerp(A.a[i], B.a[i], q);
      }
      S.dots.draw(data, N);
      /* the line at the level of the control group */
      level.style.transform = `translate(${S.line.x}px, ${S.line.y - 1.5}px) scaleX(${smooth(2.72, 2.98, shown)})`;
      for (const e of Object.values(T)) e.classList.toggle('on', Math.abs(shown - e.state) < .14);
      return shown !== want;
    };
    run(wrap, S);
    addEventListener('scroll', () => S.wake?.(), { passive: true });
  }

  /* ---------- 6: one stream of players through seven hands ---------- */
  function stream() {
    const box = $('#stream');
    const S = { dots: new Dots($('#stream-dots'), COBALT, CORAL) };
    const LANES = 30, rnd = seeded(5);
    /* ten lanes leave at the Analyst, twenty go on, two of those become the control group */
    const lanes = []; let j = 0;
    for (let i = 0; i < LANES; i++) lanes.push({ i, gone: i % 3 === 2, j: i % 3 === 2 ? -1 : j++, phase: rnd() });
    const mix20 = Array.from({ length: 20 }, (_, i) => (i * 7 + 3) % 20);
    const state = (L, k) => {
      const q = L.j / 19 - .5, z = L.j < 0 ? 0 : mix20[L.j];
      switch (k) {
        case 0: return (L.i / (LANES - 1) - .5) * 1.8;
        case 1: return q * .5;
        case 2: return (L.j < 10 ? -.45 : .45) + ((L.j % 10) / 9 - .5) * .44;
        case 3: return (Math.floor(L.j / 4) / 4 - .5) * 1.5 + ((L.j % 4) / 3 - .5) * .17;
        case 4: return z < 18 ? -.95 + z * .068 + (z > 8 ? .16 : 0) : .74 + (z - 18) * .075;
        case 5: return z < 18 ? -.62 + z * .05 : .5 + (z - 18) * .075;
        default: return z < 18 ? -.86 + z * .068 : .5 + (z - 18) * .075;
      }
    };
    lanes.forEach((L) => { L.y = [0, 1, 2, 3, 4, 5, 6].map((k) => state(L, k)); L.control = L.j >= 0 && mix20[L.j] >= 18; });
    let along, half, mid, from, len, step, data, n, per, down, size;
    S.layout = () => {
      S.dots.fit();
      const { w, h } = S.dots;
      down = innerWidth <= 1080;
      const list = $('ol', box).getBoundingClientRect(), own = box.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle($('ol', box)).paddingLeft);
      if (down) { from = 0; len = h; along = h; half = w * .42; mid = w * .47; }
      else { from = pad; len = list.width - pad * 2; along = w; half = h * .42; mid = h * .48; }
      step = down ? 7 : clamp(w / 165, 7, 15);
      size = down ? clamp(w / 82, 1.35, 2.3) : clamp(w / 520, 2.1, 5);
      per = Math.ceil(along / step) + 2;
      n = LANES * per;
      S.rails = Math.ceil(len / 7 / 3) * 2;
      data = new Float32Array((n + S.rails) * STRIDE);
    };
    S.frame = (now) => {
      const shift = reduced.matches ? 0 : now / 1000 * 22;
      let o = 0;
      for (const L of lanes) {
        const off = (shift + L.phase * step * 3) % step;
        for (let k = 0; k < per; k++, o += STRIDE) {
          const p = (k - 1) * step + off, u = clamp((p - from) / len * 7, 0, 6.999);
          const s = Math.floor(u), f = u - s, next = Math.min(6, s + 1);
          let v, a = 1, m = 0;
          if (L.gone) {
            const fall = smooth(.25, 1.2, u);
            v = L.y[0] + fall * fall * (1.15 - L.y[0]); a = 1 - smooth(.45, .98, u);
          } else v = lerp(L.y[s], L.y[next], smooth(.62, 1.04, f) + (f > 1 ? 1 : 0));
          if (L.control) m = smooth(3.75, 3.95, u);
          const c = mid + v * half;
          data[o] = down ? c : p; data[o + 1] = down ? p : c;
          data[o + 2] = size * (1 + .25 * m) * (1 - .42 * smooth(.62, 1.04, u) * (1 - smooth(1.62, 2.04, u))); data[o + 3] = m; data[o + 4] = a;
        }
      }
      /* the Guardian's two limits */
      const start = from + len / 7 * 5.02, stop = from + len / 7 * 5.72, cnt = S.rails / 2;
      for (let k = 0; k < S.rails; k++, o += STRIDE) {
        const p = lerp(start, stop, (k % cnt) / (cnt - 1)), c = mid + (k < cnt ? -.86 : .86) * half;
        data[o] = down ? c : p; data[o + 1] = down ? p : c; data[o + 2] = size * .62; data[o + 3] = 0; data[o + 4] = 1;
      }
      S.dots.draw(data, n + S.rails);
      return !reduced.matches;
    };
    run(box, S);
  }

  /* ---------- header ---------- */
  function header() {
    const pinned = $('#stage-wrap'), bar = $('#bar'), button = $('#menu-button'), menu = $('#menu');
    const small = matchMedia('(max-width: 800px)');
    const toggle = (open, back) => {
      menu.classList.toggle('open', open); bar.classList.toggle('open', open);
      button.setAttribute('aria-expanded', open); button.textContent = open ? 'Close' : 'Menu';
      document.documentElement.style.overflow = open ? 'hidden' : '';
      for (const e of [$('main'), $('.foot')]) e.inert = open;
      if (back) button.focus();
    };
    button.addEventListener('click', () => toggle(button.getAttribute('aria-expanded') !== 'true'));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') toggle(false, true); });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
    small.addEventListener('change', () => toggle(false));
    /* it comes back when the reader scrolls up */
    let last = scrollY, floating = false;
    addEventListener('scroll', () => {
      const y = scrollY, far = y > innerHeight * .9;
      if (button.getAttribute('aria-expanded') === 'true') return;
      if (far !== floating) {
        if (far) { bar.classList.add('floating'); requestAnimationFrame(() => bar.classList.add('ready')); }
        else if (y < 8 || y < last - 0 && y < innerHeight * .9) { bar.classList.remove('floating', 'ready', 'shown'); }
        floating = far;
      }
      if (Math.abs(y - last) > 6) {
        /* on a phone the pinned picture needs the whole top of the screen */
        const b = pinned.getBoundingClientRect(), busy = small.matches && b.top < 60 && b.bottom > innerHeight * .56;
        bar.classList.toggle('shown', floating && y < last && !busy); last = y;
      }
    }, { passive: true });
  }

  header();
  /* The scenes measure real text, so they wait for the fonts, for one second at most. Late fonts redraw them. */
  let late = false;
  Promise.race([fontsIn, new Promise((r) => setTimeout(() => { late = true; r(); }, 1000))]).then(() => {
    hero(); giant(); story(); stream(); closing();
  });
  fontsIn.then(() => { if (late) redraw.forEach((f) => f()); });
})();
