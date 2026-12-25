/* The agents. One group of players becomes the thing each specialist hands over. */
T.ready(() => {
  'use strict';
  const { $, $$, phone, rect, shape, disc, shuffled, COBALT, CORAL, WHITE, say, press } = T;

  /* ---------- opening: the question is a speech bubble made of the players it is about ---------- */
  const askBox = $('#ag-ask'), askText = $('#ag-ask-text');
  const bubble = (w, h, n) => {
    const box = askBox.getBoundingClientRect(), range = document.createRange(), holes = [];
    range.selectNodeContents(askText.lastChild);
    const f = parseFloat(getComputedStyle(askText).fontSize);
    for (const r of range.getClientRects()) if (r.width > 4) holes.push([r.left - box.left - f * .3, r.top - box.top - f * .02, r.width + f * .6, r.height + f * .08]);
    const tail = h * .2, R = Math.min(h * .2, 70);
    return shape({ view: [0, 0, w, h], draw: (g) => {
      g.beginPath(); g.roundRect(0, 0, w + R * 2, h - tail, R); g.fill();
      g.beginPath(); g.moveTo(w * .1, h - tail - 2); g.lineTo(w * .1, h); g.lineTo(w * .1 + tail * 1.25, h - tail - 2); g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (const [x, y, a, b] of holes) { g.beginPath(); g.roundRect(x, y, a, b, f * .16); g.fill(); }
    } }, n, { x: 0, y: 0, w, h, fit: 'fill' });
  };
  const ask = T.crowd($('#ag-ask-dots'), {
    a: WHITE, b: WHITE, start: 'away', players: 12400, room: 42, area: (w, h) => w * h * .62, box: askBox,
    forms: { away: (w, h, n) => rect(n, 0, 0, w, h).map(([x, y, r]) => [x + w * .25, y, r * .5, 0, 0]), bubble },
  });
  ask.go('bubble', { ms: 850, arc: .03 });

  /* ---------- the seven ---------- */
  const seven = $('#seven'), stage = $('#ag-stage'), tagBox = $('#ag-tags'), names = $$('#ag-names li'), buttons = $$('#ag-names button'), panels = $$('#ag-panels li');
  const KEYS = ['gap', 'line', 'versions', 'campaign', 'test', 'limit', 'verdict'];
  let at = 0;

  const tag = (of, html, cls = '') => { const e = document.createElement('p'); e.className = 'ag-tag ' + cls; e.innerHTML = html; e.of = of; tagBox.append(e); return e; };
  const put = (e, x, y, ax = 0, ay = 0) => { e.style.transform = `translate(${x}px, ${y}px) translate(${ax}%, ${ay}%)`; };
  const size = (e, w, h) => { e.style.width = w + 'px'; if (h) e.style.height = h + 'px'; };
  const NOTE = { gap: 'The size of the gap is drawn to show the idea.', line: 'The curve is drawn to show the idea.', limit: 'The left-out group is an illustration.' };
  const G = {
    first: tag('gap', '<b>First visit</b>'), second: tag('gap', '<b>Second visit</b>'), gap: tag('gap', '', 'span'), gapT: tag('gap', 'the gap', 'mid'),
    line: tag('line', '', 'rule'), even: tag('line', '<b>Break-even</b>'), over: tag('line', 'Earns more than<br>its rewards cost', 'right'),
    va: tag('versions', '<b>Version A</b>'), vb: tag('versions', '<b>Version B</b>'),
    aud: tag('campaign', 'Audience', 'mid'), rul: tag('campaign', 'Rules', 'mid'), scr: tag('campaign', 'Screens', 'mid'), ema: tag('campaign', 'Emails', 'mid'), ban: tag('campaign', 'Banners', 'mid'),
    mis: tag('test', '<b>11,160</b>get the mission'), con: tag('test', '<b>1,240</b>control group,<br>no offer'),
    ring: tag('limit', '', 'ring'), cap: tag('limit', '<b>$5,000 cap</b>$4,310 used'), out: tag('limit', '<b>Left out</b>players<br>on a break'),
    sum: tag('verdict', '<b>+$0.62 per player</b>likely +$0.20 to +$1.04'), ctl: tag('verdict', 'against the<br>control group'),
  };
  const all = Object.values(G);

  const pad = () => phone.matches ? parseFloat(getComputedStyle($('#ag-h2')).paddingLeft) : 0;
  const edge = () => phone.matches ? pad() : parseFloat(getComputedStyle(seven).getPropertyValue('--ag-pad')) || $('#ag-h2').offsetLeft;
  const groups = (n) => { const m = shuffled(n, 21), k = Math.round(n * .1); return { C: m.slice(0, k), M: m.slice(k) }; };

  /* every shape's place is computed once here and used by the dots and by the labels */
  const place = {
    gap(w, h) { const ph = phone.matches; return { x1: w * (ph ? .36 : .37), x2: w * (ph ? .68 : .68), y1: h * (ph ? .3 : .24), y2: h * (ph ? .5 : .5) }; },
    line(w, h) { return { y: h * .52, top: h * (phone.matches ? .12 : .1) }; },
    versions(w, h) {
      const ph = phone.matches, foot = ph ? 34 : 54, top = ph ? 4 : 34, H = h - foot - top, W = Math.min(H * .64, (w - edge() * (ph ? 2 : 1)) * .44), gap = ph ? w * .08 : w * .07, x = ph ? (w - W * 2 - gap) / 2 : 0, real = W / .64;
      return { W, H: real, top: top + (H - real) / 2, a: x, b: x + W + gap };
    },
    campaign(w, h) { const ph = phone.matches, p = edge(), top = ph ? 2 : 34, W = w - p * (ph ? 2 : 1), H = h - top - 6, s = Math.min(W / 640, H / 420), sx = Math.min(W / 640, s * 1.25); return { x: ph ? (w - 640 * sx) / 2 : 0, y: top + (H - 420 * s) / 2, s, sx }; },
    test(w, h) { const ph = phone.matches, top = ph ? 10 : 0, foot = ph ? 66 : 82; return { top, H: h - foot - top, L: w * (ph ? .72 : .74), C: w * (ph ? .8 : .82) }; },
    limit(w, h) { const ph = phone.matches, R = Math.min(h * (ph ? .46 : .45), w * (ph ? .28 : .3)), x = ph ? pad() + R : R + 4; return { R, x, y: ph ? h * .5 : h * .5 + 8 }; },
    verdict(w, h) { const ph = phone.matches, p = edge(), foot = ph ? 62 : 84; return { x: ph ? p : 0, w: w - (ph ? p * 2 : p), foot, h: h - foot - (ph ? 4 : 40) }; },
  };

  const forms = {
    gap(w, h, n) {
      const p = place.gap(w, h), fall = Math.round(n * .3), rest = n - fall, a1 = p.x1 * (h - p.y1), a2 = (w - p.x2) * (h - p.y2), n1 = Math.round(rest * a1 / (a1 + a2));
      const heap = shape({ view: [0, 0, 100, 100], draw: (g) => { g.beginPath(); g.moveTo(0, 100); g.lineTo(0, 22); g.quadraticCurveTo(46, 78, 100, 60); g.lineTo(100, 100); g.fill(); } }, fall, { x: p.x1 + 6, y: h * .52, w: p.x2 - p.x1 - 12, h: h * .48, fit: 'fill' });
      return [...rect(n1, 0, p.y1, p.x1, h - p.y1), ...heap.map(([x, y, r]) => [x, y, r * .74, 0, .6]), ...rect(rest - n1, p.x2, p.y2, w - p.x2, h - p.y2)];
    },
    line(w, h, n) {
      const p = place.line(w, h);
      return shape({ view: [0, 0, w, h], draw: (g) => { g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .93); g.bezierCurveTo(w * .4, h * .86, w * .5, p.top + h * .16, w, p.top); g.lineTo(w, h); g.fill(); g.clearRect(0, p.y - 6, w, 12); } }, n, { x: 0, y: 0, w, h, fit: 'fill' })
        .map(([x, y, r]) => y < p.y ? [x, y, r * 1.08] : [x, y, r * .72, 0, .62]);
    },
    versions(w, h, n) {
      const p = place.versions(w, h), k = Math.floor(n / 2), body = 'M26 0H214A26 26 0 0 1 240 26V349A26 26 0 0 1 214 375H26A26 26 0 0 1 0 349V26A26 26 0 0 1 26 0Z', hole = (x, y, a, b) => `M${x} ${y}h${a}v${b}h${-a}Z`, round = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
      /* A: three steps one under another. B: one large ring, three marks and a button */
      const A = body + hole(28, 34, 130, 26) + [[88, 0], [170, 0], [252, 0]].map(([y]) => round(58, y + 28, 30) + hole(108, y + 16, 104, 24)).join('') + hole(28, 326, 184, 24);
      const B = body + round(120, 128, 88) + round(120, 128, 46) + [52, 120, 188].map((x) => round(x, 268, 24)).join('') + hole(28, 316, 184, 30);
      const one = (path, x, m) => shape({ path, view: [0, 0, 240, 375] }, m, { x, y: p.top, w: p.W, h: p.H });
      return [...one(A, p.a, k), ...one(B, p.b, n - k)];
    },
    campaign(w, h, n) {
      const p = place.campaign(w, h);
      return shape({ view: [0, 0, 640, 420], draw: (g) => {
        const box = (x, y, a, b, r = 8) => { g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); }, cut = (f) => { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); }, ball = (x, y, r) => { g.beginPath(); g.ellipse(x, y, r * p.s / p.sx, r, 0, 0, 7); g.fill(); };
        box(236, 0, 168, 376, 20); cut(() => { box(256, 24, 128, 30, 4); [116, 206, 296].forEach((y) => ball(320, y, 34)); });       /* the screen */
        ball(92, 82, 80);                                                                                                         /* audience */
        [226, 276, 326].forEach((y) => { box(0, y, 184, 36, 6); cut(() => ball(162, y + 18, 11)); });                             /* rules */
        box(462, 12, 178, 134, 8); cut(() => { g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(462, 24); g.lineTo(551, 92); g.lineTo(640, 24); g.stroke(); }); /* email */
        box(462, 246, 178, 96, 8); cut(() => { box(478, 264, 84, 20, 3); box(478, 304, 56, 22, 3); ball(602, 294, 24); });                             /* banner */
        [[172, 82, 64, 9], [184, 294, 52, 9], [404, 82, 58, 9], [404, 294, 58, 9]].forEach(([x, y, a, b]) => g.fillRect(x, y - b / 2, a, b));
      } }, n, { x: p.x, y: p.y, w: 640 * p.sx, h: 420 * p.s, fit: 'fill' });
    },
    /* one block of players; the control group is taken out of it at random and leaves its places empty */
    test(w, h, n) {
      const p = place.test(w, h), { C } = groups(n), out = rect(n, 0, p.top, p.L, p.H), W = w - p.C, area = p.L * p.H / n * C.length, H = Math.min(p.H, area / W);
      const own = rect(C.length, p.C, p.top + p.H - H, W, H); C.forEach((i, k) => { out[i] = [own[k][0], own[k][1], own[k][2] * 1.12, 1]; });
      return out;
    },
    limit(w, h, n) {
      const p = place.limit(w, h), k = Math.round(n * .05), rnd = T.seeded(5), ids = shuffled(n, 9), out = [], r = p.R - (phone.matches ? 6 : 10), inner = r * Math.sqrt(.862), d = disc(n - k, p.x, p.y, inner, .6);
      ids.slice(k).forEach((i, j) => { out[i] = d[j]; });
      const x0 = p.x + p.R + (phone.matches ? 16 : 34), bw = Math.min(w - x0 - edge(), phone.matches ? 110 : 250), bh = bw * .34, o = rect(k, x0, p.y + (phone.matches ? 6 : 18), bw, bh, { size: .3 });
      ids.slice(0, k).forEach((i, j) => { out[i] = [o[j][0], o[j][1], Math.min(o[j][2], d[0][2]), 0, .5]; });
      return out;
    },
    verdict(w, h, n) {
      const p = place.verdict(w, h), { C, M } = groups(n), out = [], asc = (x) => [...x].sort((a, b) => a - b);
      const word = shape({ text: 'Keep' }, M.length, { x: p.x, y: h - p.foot - p.h, w: p.w * .84, h: p.h, align: 0, valign: 1 }), b = word.box, base = b.y + b.h * .765, R = word.step * Math.sqrt(C.length * .8660254 / Math.PI) * 1.02;
      asc(M).forEach((i, k) => { out[i] = word[k]; });
      const dot = disc(C.length, b.x + b.w + R + word.step * 2, base - R, R, .72);
      asc(C).forEach((i, k) => { out[i] = [...dot[k], 1]; });
      forms.dotAt = { x: b.x + b.w + word.step * 2, y: base, R, foot: b.y + b.h };
      return out;
    },
  };

  const crowd = T.crowd($('#ag-dots'), {
    a: COBALT, b: CORAL, start: 'gap', players: 12400, room: phone.matches ? 26 : 20, area: (w, h) => w * h * .58, box: stage, forms,
    layout(w, h, n, unit) {
      const ph = phone.matches, e = edge();
      $('#ag-unit').textContent = unit === 1 ? 'One dot is one player.' : `One dot is ${unit} players.`;
      { const p = place.gap(w, h), x = ph ? e : 0; put(G.first, x, p.y1 - 10, 0, -100); put(G.second, p.x2, p.y2 - 10, 0, -100); size(G.gap, p.x2 - p.x1 - 16); put(G.gap, p.x1 + 8, p.y1 + 8); put(G.gapT, (p.x1 + p.x2) / 2, p.y1 + 28, -50); }
      { const p = place.line(w, h), x = ph ? e : 0; size(G.line, w); put(G.line, 0, p.y - 2); put(G.even, x, p.y - 12, 0, -100); put(G.over, w - e - w * (ph ? .36 : .4), p.top + 4, -100); if (ph) put(G.over, x, p.top - 10, 0, 0); G.over.classList.toggle('right', !ph); }
      { const p = place.versions(w, h); put(G.va, p.a, p.top + p.H + (ph ? 6 : 12)); put(G.vb, p.b, p.top + p.H + (ph ? 6 : 12)); }
      { const p = place.campaign(w, h), t = (el, x, y) => put(el, p.x + x * p.sx, p.y + y * p.s + 5, -50); t(G.aud, 92, 162); t(G.rul, 92, 362); t(G.scr, 320, 376); t(G.ema, 551, 146); t(G.ban, 551, 342); }
      { const p = place.test(w, h), tight = ph || w - p.C < 150; put(G.mis, ph ? e : 0, p.top + p.H + 12); put(G.con, tight ? w - e : p.C, p.top + p.H + 12, tight ? -100 : 0); G.con.classList.toggle('right', tight); }
      { const p = place.limit(w, h), x = p.x + p.R + (ph ? 16 : 34); size(G.ring, p.R * 2, p.R * 2); put(G.ring, p.x - p.R, p.y - p.R); put(G.cap, x, p.y - p.R * .62, 0, -50); const bw = Math.min(w - x - e, ph ? 110 : 250); put(G.out, x, p.y + (ph ? 14 : 30) + bw * .34); }
      { forms.verdict(w, h, n); const p = place.verdict(w, h), d = forms.dotAt; put(G.sum, p.x, d.foot + (ph ? 10 : 16)); put(G.ctl, ph ? w - e : d.x, ph ? d.foot + 10 : d.y + 12, ph ? -100 : 0); G.ctl.classList.toggle('right', ph); }
    },
  });

  const showTags = () => { all.forEach((e) => e.classList.toggle('on', e.of === KEYS[at])); $('#ag-note').textContent = NOTE[KEYS[at]] || ''; };
  /* the list: the current name takes a taller row, the others make room */
  const layNames = () => {
    const box = $('#ag-names'); if (phone.matches) { names.forEach((li) => { li.style.transform = li.style.height = ''; }); return; }
    const H = box.clientHeight, big = Math.min(H * .2, parseFloat(getComputedStyle($('span', buttons[0])).fontSize) * 1.3), row = (H - big) / 6;
    let y = 0; names.forEach((li, i) => { const k = i === at ? big : row; li.style.height = k + 'px'; li.style.transform = `translateY(${y}px)`; y += k; });
  };
  const show = (i, byHand) => {
    if (i === at) return;
    at = i;
    buttons.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    panels.forEach((p, k) => p.classList.toggle('on', k === i));
    layNames(); showTags(); crowd.go(KEYS[i], { ms: 700, arc: .05 });
    if (byHand) say(`${$('h3', panels[i]).textContent}: ${$('.ag-gives', panels[i]).textContent}.`);
  };

  /* scrolling moves through the seven if the screen is tall enough to hold the whole scene */
  const tall = matchMedia('(min-height: 700px)');
  const pinned = () => seven.classList.contains('pinned');
  const travel = () => seven.offsetHeight - innerHeight;
  const top = () => seven.getBoundingClientRect().top + scrollY;
  const fit = () => { seven.classList.toggle('pinned', tall.matches); layNames(); };
  fit(); showTags(); tall.addEventListener('change', fit); T.onRedraw(layNames);
  new ResizeObserver(layNames).observe($('#ag-names'));
  const byScroll = () => { if (!pinned()) return; const q = (scrollY - top()) / travel(); if (q > -.3 && q < 1.3) show(Math.round(T.clamp(q) * 6)); };
  addEventListener('scroll', byScroll, { passive: true }); byScroll();

  const to = (i) => {
    show(i, true);
    if (pinned()) scrollTo({ top: Math.round(top() + travel() * i / 6), behavior: 'instant' });
  };
  buttons.forEach((b, i) => press(b, () => to(i), 200));
  $('#ag-names').addEventListener('keydown', (e) => {
    const i = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: 6 }[e.key];
    if (i === undefined) return;
    e.preventDefault(); const k = T.clamp(i, 0, 6); to(k); buttons[k].focus({ preventScroll: true });
  });
});
