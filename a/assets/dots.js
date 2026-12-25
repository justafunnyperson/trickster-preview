/* Trickster site: drawing with dots. One dot is a player. Adds to window.T; loaded only by pages that draw.
   A picture is one Float32Array with five numbers per dot: x, y, radius, colour mix (0 = a, 1 = b), alpha. */
(() => {
  'use strict';
  const T = window.T, { clamp, lerp, smooth, easeInOut } = T;

  T.WHITE = [1, 1, 1]; T.COBALT = [31 / 255, 61 / 255, 1]; T.INK = [10 / 255, 15 / 255, 44 / 255];
  T.CORAL = [1, 91 / 255, 58 / 255];          /* control group on white and tint */
  T.CORAL_LIT = [1, 107 / 255, 74 / 255];     /* control group on cobalt and ink, draw it about 15% larger */
  const STRIDE = T.STRIDE = 5;

  /* ---------- renderer: WebGL, with a 2D canvas as a fallback ---------- */
  T.Dots = class Dots {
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
      this.u = {}; for (const k of ['size', 'dpr', 'a', 'b']) this.u[k] = gl.getUniformLocation(p, k);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
    }
    /* call in layout(): reads the size of the canvas box into w and h */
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
        gl.uniform3fv(this.u.a, this.a); gl.uniform3fv(this.u.b, this.b);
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
  };

  /* ---------- how many players one dot stands for, so that dots stay visible: 1, 2, 4, 5 or 10 ----------
     Always tell the visitor: "One dot is 5 players." */
  T.unitFor = (area, players, room = 33) => [1, 2, 4, 5, 10, 20, 40].find((u) => area / (players / u) >= room) || 40;

  /* ---------- shapes: every one returns exactly n points [x, y, r] in pixels ---------- */
  const dotSize = .36;
  /* a filled circle of n dots around x, y */
  T.disc = (n, x, y, radius, size = .62) => {
    const c = radius / Math.sqrt(n);
    return Array.from({ length: n }, (_, k) => { const r = c * Math.sqrt(k + .5), t = k * 2.399963; return [x + r * Math.cos(t), y + r * Math.sin(t), c * size]; });
  };
  /* a rectangle of n dots in whole rows and columns. by: 'row' fills line by line; 'col' fills column by column */
  T.rect = (n, x, y, w, h, { size = dotSize, by = 'row' } = {}) => {
    const flip = by === 'col', W = flip ? h : w, H = flip ? w : h, ideal = Math.sqrt(n * W / H);
    /* whole columns and rows only: the pair closest to square cells that leaves the fewest empty places */
    let cols = 1, rows = n, best = 1e9;
    for (let c = Math.max(1, Math.floor(ideal * .87)); c <= Math.ceil(ideal * 1.15) + 1; c++) {
      const r = Math.ceil(n / c), score = (c * r - n) / n * 6 + Math.abs(Math.log((W / c) / (H / r))) * .12;
      if (score < best) { best = score; cols = c; rows = r; }
    }
    const r = Math.min(W / cols, H / rows) * size;
    return Array.from({ length: n }, (_, k) => {
      const row = Math.floor(k / cols), len = row === rows - 1 ? n - row * cols : cols; /* a short last row is spread out */
      const u = (k % cols + .5) * W / len, v = (row + .5) * H / rows;
      return flip ? [x + v, y + u, r] : [x + u, y + v, r];
    });
  };
  /* Any drawing or word made of n dots, inside the box x, y, w, h.
     source: { path: 'M0 0h100v40z', view: [0, 0, 100, 40] }  an SVG path and its viewBox, holes with fill rule evenodd
             { text: 'Keep', weight: 700 }                    a word in the display face (start it in T.ready)
             { draw: (ctx, w, h) => {} , view: [0, 0, 100, 40] }
     fit: 'contain' keeps the proportions (align 0 to 1 moves it left to right), 'fill' stretches.
     Points come sorted left to right. result.box is the drawn box in pixels. */
  T.shape = (source, n, { x = 0, y = 0, w, h, fit = 'contain', align = .5, valign = .5, size = .43 }) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
    let view = source.view, m;
    const font = `${source.weight || 700} 200px "Familjen Grotesk", "Familjen Fallback", "Helvetica Neue", Arial, sans-serif`;
    if (source.text) {
      g.font = font; if ('letterSpacing' in g) g.letterSpacing = '-8px';
      m = g.measureText(source.text);
      view = [-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent];
    }
    let sx = w / view[2], sy = h / view[3];
    if (fit === 'contain') sx = sy = Math.min(sx, sy);
    const bw = view[2] * sx, bh = view[3] * sy, bx = x + (w - bw) * align, by = y + (h - bh) * valign;
    /* measure on a small picture, about 700 px wide */
    const k = Math.min(1, 900 / Math.max(bw, bh)); /* keep it cheap */
    cv.width = Math.max(1, Math.ceil(bw * k)); cv.height = Math.max(1, Math.ceil(bh * k));
    g.setTransform(sx * k, 0, 0, sy * k, -view[0] * sx * k, -view[1] * sy * k);
    if (source.text) { g.font = font; if ('letterSpacing' in g) g.letterSpacing = '-8px'; g.fillText(source.text, 0, 0); }
    else if (source.path) g.fill(new Path2D(source.path), 'evenodd');
    else source.draw(g, view[2], view[3]);
    const px = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height;
    const ink = (u, v) => { const a = Math.floor(u * k), b = Math.floor(v * k); return a >= 0 && b >= 0 && a < W && b < H && px[(b * W + a) * 4 + 3] > 127; };
    let full = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 127) full++;
    /* a hexagonal grid whose step gives n dots or a few more; the extra ones go from the edge, never from inside */
    const area = full / (k * k), guess = Math.sqrt(area / n);
    const grid = (s, f) => {
      const out = [], row = s * .8660254 * f, rows = Math.max(1, Math.floor(bh / row)), v0 = (bh - (rows - 1) * row) / 2;
      for (let j = 0; j < rows; j++) for (let u = (j % 2 ? s * .75 : s * .25); u < bw; u += s) if (ink(u, v0 + j * row)) out.push([bx + u, by + v0 + j * row]);
      return out;
    };
    let best = null, s = guess;
    for (const f of [1, .97, 1.03, .94, 1.06]) {
      let lo = guess * .7, hi = guess * 1.5;
      for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2, t = grid(mid, f); if (t.length >= n) { lo = mid; if (!best || t.length < best.length) { best = t; s = mid; } } else hi = mid; }
      if (best && best.length - n <= n * .002) break;
    }
    best ||= [[bx + bw / 2, by + bh / 2]];
    if (best.length > n) {
      const inside = (p) => { let c = 0; for (let a = 0; a < 6.2; a += .785) for (const q of [.9, 1.8]) if (ink(p[0] - bx + Math.cos(a) * s * q, p[1] - by + Math.sin(a) * s * q)) c++; return c; };
      best = best.map((p) => [inside(p), p]).sort((a, b) => a[0] - b[0]).slice(best.length - n).map((q) => q[1]);
    }
    const pts = Array.from({ length: n }, (_, i) => { const p = best[i % best.length]; return [p[0], p[1], s * size]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    pts.box = { x: bx, y: by, w: bw, h: bh }; pts.step = s;
    return pts;
  };
  /* Fill a hill, whose height at x is hill(x), with n dots. Sorted left to right. Used by the home page. */
  T.fillHill = (w, base, hill, n) => {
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
  };

  /* ---------- T.crowd: one group of dots that moves between forms ----------
     const c = T.crowd($('#canvas'), {
       a: T.COBALT, b: T.CORAL, start: 'whole',
       players: 12400, area: (w, h) => w * h * .6,     (or n: 300 for a fixed number of dots)
       forms: { whole: (w, h, n, unit) => T.disc(n, w / 2, h / 2, h * .4), ... },
       layout: (w, h, n, unit) => {},                  (place HTML labels here)
     });
     c.go('split', { ms: 700 })  moves there and returns a promise;  c.unit  players per dot;  c.now  the current form.
     A form returns n points [x, y, r, mix = 0, alpha = 1]. Point i is always the same player; T.shuffled(n, seed) gives
     a random order, for a split at random. Changing size or reduced motion shows the end state at once.
     idle(data, n, seconds, dt) may move the dots of the resting form; return true to keep running. */
  T.crowd = (canvas, o) => {
    const S = { dots: new T.Dots(canvas, o.a || T.WHITE, o.b || T.CORAL_LIT), now: o.start, unit: 1, n: 0, threshold: o.threshold };
    let A, B, cache = {}, data, delay, bend, t = 1, ms = 700, late = .35, arc = .08, done, colour;
    const pack = (pts) => {
      const f = new Float32Array(S.n * STRIDE);
      for (let i = 0; i < S.n; i++) { const p = pts[i] || [0, 0, 0, 0, 0], k = i * STRIDE; f[k] = p[0]; f[k + 1] = p[1]; f[k + 2] = p[2]; f[k + 3] = p[3] || 0; f[k + 4] = p[4] ?? 1; }
      return f;
    };
    const form = (name) => cache[name] ||= pack(o.forms[name](S.dots.w, S.dots.h, S.n, S.unit));
    const finish = () => { t = 1; A = B; if (colour) { S.dots.a = colour.a1; S.dots.b = colour.b1; colour = null; } const d = done; done = null; d?.(); };
    S.layout = () => {
      S.dots.fit();
      const { w, h } = S.dots; if (!w || !h) return;
      const was = S.n;
      S.unit = o.players ? T.unitFor(o.area ? o.area(w, h) : w * h, o.players, o.room) : 1;
      S.n = o.players ? Math.round(o.players / S.unit) : o.n;
      if (S.n !== was) {
        const rnd = T.seeded(o.seed || 11); data = new Float32Array(S.n * STRIDE); delay = new Float32Array(S.n); bend = new Float32Array(S.n);
        for (let i = 0; i < S.n; i++) { delay[i] = rnd(); bend[i] = (rnd() - .5) * 2; }
      }
      cache = {}; A = B = form(S.now); finish();
      o.layout?.(w, h, S.n, S.unit);
    };
    S.go = (name, opt = {}) => new Promise((ok) => {
      if (!B) { S.now = name; if (opt.a) S.dots.a = opt.a; if (opt.b) S.dots.b = opt.b; return ok(); }
      if (t < 1) { A = data.slice(); const d = done; done = null; d?.(); } else if (o.idle) A = data.slice();
      S.now = name; B = form(name); ms = opt.ms ?? 700; late = opt.late ?? .35; arc = opt.arc ?? .08; done = ok; t = 0;
      if (opt.a || opt.b) colour = { a0: S.dots.a, b0: S.dots.b, a1: opt.a || S.dots.a, b1: opt.b || S.dots.b };
      if (T.reduced.matches) t = .999999;
      S.wake?.();
    });
    S.frame = (now, dt) => {
      if (!B) return false;
      let more = false;
      if (t < 1) {
        t = Math.min(1, t + dt / ms); if (T.reduced.matches) t = 1;
        for (let i = 0; i < S.n; i++) {
          const k = i * STRIDE, q = easeInOut(clamp(t * (1 + late) - delay[i] * late));
          const x0 = A[k], y0 = A[k + 1], x1 = B[k], y1 = B[k + 1], s = Math.sin(q * Math.PI) * bend[i] * arc;
          data[k] = lerp(x0, x1, q) - (y1 - y0) * s; data[k + 1] = lerp(y0, y1, q) + (x1 - x0) * s;
          data[k + 2] = lerp(A[k + 2], B[k + 2], q); data[k + 3] = lerp(A[k + 3], B[k + 3], smooth(.1, .6, q)); data[k + 4] = lerp(A[k + 4], B[k + 4], q);
        }
        if (colour) { const q = clamp(t * 2.2), mix = (p, r) => p.map((v, i) => lerp(v, r[i], q)); S.dots.a = mix(colour.a0, colour.a1); S.dots.b = mix(colour.b0, colour.b1); }
        more = t < 1; if (!more) finish();
      } else data.set(B);
      if (t >= 1 && o.idle && o.idle(data, S.n, now / 1000, dt, S)) more = !T.reduced.matches;
      S.dots.draw(data, S.n);
      return more;
    };
    T.run(o.box || canvas.parentElement, S);
    return S;
  };
  T.shuffled = (n, seed = 21) => { const rnd = T.seeded(seed), a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
})();
