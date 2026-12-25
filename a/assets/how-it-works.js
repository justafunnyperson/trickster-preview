/* How it works: one goal walks through seven steps and the same players change state with it.
   Plan steps are on white. Only the visitor's signature turns the section cobalt and starts the flow. */
T.ready(() => {
  'use strict';
  const { $, $$, phone, reduced, rect, shape, shuffled, COBALT, CORAL, WHITE, CORAL_LIT, press, say } = T;
  const run = $('#run'), stage = $('#hw-stage'), tagBox = $('#hw-tags'), next = $('#hw-next'), stop = $('#hw-stop'), status = $('#hw-status');
  const pad = $('#hw-pad'), ink = $('#hw-ink'), path = $('path', ink), days = $('#hw-days');
  const STEPS = ['find', 'plan', 'design', 'split', 'sign', 'run', 'report'];
  const NEXT = { find: 'Next: the plan', plan: 'Next: the design', design: 'Next: the split', split: 'Next: your signature', sign: 'Sign the launch', run: 'Read the report', report: 'Start again' };
  let freed = 0; /* when the main button came back by itself */
  let step = 'find', signed = false, day = 0, stopped = false, timer = 0, flow = false, shift = 0;
  let strokes = [], drawn = 0; /* the signature: strokes as shares of the pad, so they survive a change of size */

  /* ---------- labels ---------- */
  const tag = (of, html, cls = '') => { const e = document.createElement('p'); e.className = 'hw-tag ' + cls; e.innerHTML = html; e.of = of; tagBox.append(e); return e; };
  const put = (e, x, y, ax = 0, ay = 0) => { e.style.transform = `translate(${x}px, ${y}px) translate(${ax}%, ${ay}%)`; };
  const G = {
    gone: tag('find', '<b>Left</b>after the first visit'), back: tag('find', '<b>Came back</b>second visit'),
    s1: tag('plan', '<b>Day 1</b>play'), s2: tag('plan', '<b>Day 2</b>play again'), s3: tag('plan', '<b>Day 3</b>10 free spins'),
    ta: tag('design', 'Play on three days', 'fit'), tb: tag('design', 'Play on three days', 'fit'),
    a: [1, 2, 3].map((d) => tag('design', 'Day ' + d, 'fit')), b: [1, 2, 3].map((d) => tag('design', 'Day ' + d, 'fit')),
    va: tag('design', 'Version A'), vb: tag('design', 'Version B'),
    pa: tag('split', '<b>5,580</b>version A'), pb: tag('split', '<b>5,580</b>version B'), pc: tag('split', '<b>1,240</b>control group, no offer'),
    ra: tag('run', 'Version A'), rb: tag('run', 'Version B'), rc: tag('run', 'Control group, no offer'),
    w: tag('report', '<b>$18.40</b>per player with the mission'), c: tag('report', '<b>$17.78</b>per player in the control group', 'right'),
  };
  for (let d = 1; d <= 14; d++) { const li = document.createElement('li'); li.textContent = d; days.append(li); }

  /* ---------- the group. Order is random once, so the split is a random split. ---------- */
  const groups = (n) => { const m = shuffled(n, 21), a = Math.round(n * .45), asc = (x) => x.sort((p, q) => p - q); return { A: asc(m.slice(0, a)), B: asc(m.slice(a, a * 2)), C: asc(m.slice(a * 2)) }; };
  const side = () => parseFloat(getComputedStyle($('.hw-top h2')).paddingLeft) || stage.offsetLeft + parseFloat(getComputedStyle($('.hw-panel')).paddingLeft);
  const fill = (out, ids, pts, mix = 0, alpha = 1, grow = 1) => ids.forEach((i, k) => { const p = pts[k]; out[i] = [p[0], p[1], p[2] * grow, mix, alpha]; });
  /* the two screens of the promotion, cut out of the crowd */
  const CARD = { view: [0, 0, 520, 300], slotA: [34, 30, 452, 62], a: [[112, 196, 66], [260, 196, 66], [408, 196, 66]], slotB: [34, 30, 300, 62], b: [[84, 218, 50], [218, 200, 66], [402, 178, 98]] };
  const cardPath = (slot, holes) => {
    const box = 'M14 0H506A14 14 0 0 1 520 14V286A14 14 0 0 1 506 300H14A14 14 0 0 1 0 286V14A14 14 0 0 1 14 0Z', [x, y, w, h] = slot;
    return box + `M${x} ${y}h${w}v${h}h${-w}Z` + holes.map(([cx, cy, r]) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');
  };
  const cards = (w, h, p) => {
    const ph = phone.matches, foot = ph ? 0 : 40, gap = ph ? 12 : w * .03;
    if (ph) { const ch = (h - gap - 4) / 2, cw = Math.min(w - p * 2 - 92, ch * 520 / 300), hh = cw * 300 / 520; return [{ x: p, y: 2, w: cw, h: hh }, { x: p, y: 2 + hh + gap, w: cw, h: hh }]; }
    const cw = Math.min((w - p * 2 - gap) / 2, (h - foot - 8) * 520 / 300), ch = cw * 300 / 520, x = p, y = (h - foot - ch) / 2;
    return [{ x, y, w: cw, h: ch }, { x: w - p - cw, y, w: cw, h: ch }];
  };
  const bars = (w, h) => { const ph = phone.matches, gap = ph ? 10 : 16, bh = (h - gap * 2 - (ph ? 6 : 18)) / 3; return { bh, gap, L: w * (ph ? .64 : .8), y: (k) => 2 + k * (bh + gap) }; };
  const lanes = (w, h) => { const ph = phone.matches, top = ph ? 74 : 104, lab = ph ? 30 : 40, H = h - top - lab * 2 - 8, a = H * .45; return { a, c: H * .1, yA: top, yB: top + a + lab, yC: top + a * 2 + lab * 2 }; };
  const result = (w, h, p) => { const ph = phone.matches, foot = ph ? 62 : 84, rail = ph ? 14 : 26; if (ph) { const H = (w - p * 2) * .33, y = (h + H - rail - foot) / 2 + 10; return { rail, y, top: y - H - 14, h: H }; }
    return { rail, y: h - foot - rail, top: 4, h: h - foot - rail - 20 }; };

  const forms = {
    find(w, h, n) {
      const out = [], m = shuffled(n, 4), k = Math.round(n * .64), asc = (x) => x.sort((p, q) => p - q), gap = w * (phone.matches ? .07 : .06), top = phone.matches ? 58 : 76;
      const wl = (w - gap) * .64;
      fill(out, asc(m.slice(0, k)), rect(k, 0, top, wl, h - top, { size: .25 }), 0, .7);
      fill(out, asc(m.slice(k)), rect(n - k, wl + gap, top, w - wl - gap, h - top, { size: .42 }));
      return out;
    },
    plan(w, h, n) {
      const hs = phone.matches ? [.3, .52, .76] : [.3, .55, .8], sum = hs[0] + hs[1] + hs[2], n1 = Math.round(n * hs[0] / sum), n2 = Math.round(n * hs[1] / sum), c = w / 3, ids = Array.from({ length: n }, (_, i) => i), out = [];
      [[0, n1, 0], [n1, n1 + n2, 1], [n1 + n2, n, 2]].forEach(([a, b, k]) => fill(out, ids.slice(a, b), rect(b - a, c * k, h * (1 - hs[k]), c, h * hs[k], { size: .3 + k * .06 })));
      return out;
    },
    design(w, h, n) {
      const out = [], [A, B] = cards(w, h, side()), k = Math.floor(n / 2), ids = Array.from({ length: n }, (_, i) => i);
      fill(out, ids.slice(0, k), shape({ path: cardPath(CARD.slotA, CARD.a), view: CARD.view }, k, A));
      fill(out, ids.slice(k), shape({ path: cardPath(CARD.slotB, CARD.b), view: CARD.view }, n - k, B));
      return out;
    },
    split(w, h, n) {
      const out = [], { A, B, C } = groups(n), b = bars(w, h);
      fill(out, A, rect(A.length, 0, b.y(0), b.L, b.bh)); fill(out, B, rect(B.length, 0, b.y(1), b.L, b.bh));
      fill(out, C, rect(C.length, 0, b.y(2), b.L * 1240 / 5580, b.bh), 1, 1, 1.12);
      return out;
    },
    sign(w, h, n) {
      const out = [], { A, B, C } = groups(n), ph = phone.matches, H = ph ? h * .4 : h * .92, W = ph ? w * .9 : w * .33, gap = ph ? 6 : 14, bh = (H - gap * 2) / 3;
      fill(out, A, rect(A.length, 0, 2, W, bh)); fill(out, B, rect(B.length, 0, 2 + bh + gap, W, bh));
      fill(out, C, rect(C.length, 0, 2 + (bh + gap) * 2, W * 1240 / 5580, bh), 1, 1, 1.12);
      return out;
    },
    run(w, h, n) {
      const out = [], { A, B, C } = groups(n), l = lanes(w, h);
      fill(out, A, rect(A.length, 0, l.yA, w, l.a)); fill(out, B, rect(B.length, 0, l.yB, w, l.a));
      fill(out, C, rect(C.length, 0, l.yC, w, l.c), 1, 1, 1.15);
      return out;
    },
    stopped(w, h, n, u) { const C = new Set(groups(n).C); return forms.run(w, h, n, u).map((p, i) => C.has(i) ? p : [p[0], p[1], p[2] * .6, 0, .75]); },
    report(w, h, n) {
      const out = [], { A, B, C } = groups(n), p = side(), r = result(w, h, p), ids = [...A, ...B].sort((a, b) => a - b);
      fill(out, ids, shape({ text: '+$0.62' }, ids.length, { x: p, y: r.top, w: w - p * 2, h: r.h, align: 0, valign: 1 }));
      fill(out, C, rect(C.length, 0, r.y, w, r.rail), 1, 1, 1.2);
      return out;
    },
  };

  const crowd = T.crowd($('#hw-dots'), {
    a: COBALT, b: CORAL, start: 'find', players: 12400, room: phone.matches ? 60 : 30, box: stage, forms,
    layout(w, h, n, unit) {
      const p = side(), ph = phone.matches;
      $('#hw-unit').textContent = unit === 1 ? 'One dot is one player.' : `One dot is ${unit} players.`;
      { const gap = w * (ph ? .07 : .06), wl = (w - gap) * .64; put(G.gone, p, 4); put(G.back, wl + gap, 4); }
      { const hs = ph ? [.3, .52, .76] : [.3, .55, .8], c = w / 3; [G.s1, G.s2, G.s3].forEach((e, k) => put(e, k ? c * k + (ph ? 4 : 8) : p, h * (1 - hs[k]) - 10, 0, -100)); }
      { const cs = cards(w, h, p); [[cs[0], G.ta, G.a, CARD.slotA, CARD.a, G.va], [cs[1], G.tb, G.b, CARD.slotB, CARD.b, G.vb]].forEach(([c, t, ds, slot, holes, v]) => {
        const s = c.w / 520, small = s < .345; t.textContent = small ? 'Three days' : 'Play on three days'; t.style.fontSize = Math.max(14, 34 * s) + 'px'; put(t, c.x + (slot[0] + 12) * s, c.y + (slot[1] + slot[3] / 2) * s, 0, -54);
        ds.forEach((e, k) => { e.textContent = small ? k + 1 : 'Day ' + (k + 1); e.style.fontSize = Math.max(14, (22 + (holes[k][2] - 50) * .32) * s) + 'px'; put(e, c.x + holes[k][0] * s, c.y + holes[k][1] * s, -50, -54); });
        if (ph) put(v, c.x + c.w + 12, c.y + c.h / 2, 0, -50); else put(v, c.x, c.y + c.h + 12);
      }); }
      { const b = bars(w, h), x = b.L + (ph ? 12 : 24); put(G.pa, x, b.y(0) + b.bh / 2, 0, -50); put(G.pb, x, b.y(1) + b.bh / 2, 0, -50); put(G.pc, b.L * 1240 / 5580 + (ph ? 12 : 24), b.y(2) + b.bh / 2, 0, -50); }
      { const l = lanes(w, h), up = ph ? 25 : 32; put(G.ra, p, l.yA - up); put(G.rb, p, l.yB - up); put(G.rc, p, l.yC - up); }
      { const r = result(w, h, p); put(G.w, p, r.y + r.rail + 8); put(G.c, w - p, r.y + r.rail + 8, -100); if (ph) { G.w.innerHTML = '<b>$18.40</b>with the mission'; G.c.innerHTML = '<b>$17.78</b>control group'; } }
      drawInk();
    },
    /* while the test is live the players move; a stop is a stop */
    idle(data, n, s, dt, S) {
      if (S.now !== 'run') return false;
      if (flow) shift += dt * .05;
      const w = S.dots.w; for (let i = 0; i < n; i++) { const k = i * T.STRIDE; data[k] = (data[k] + shift) % w; }
      return flow;
    },
  });

  /* ---------- signature ---------- */
  const SAMPLE = [[0, .80], [.10, .74], [.19, .34], [.215, .17], [.21, .42], [.17, .86], [.24, .60], [.275, .54], [.265, .80], [.30, .76], [.345, .58], [.35, .78], [.40, .66], [.475, .12], [.49, .20], [.43, .84], [.49, .62], [.525, .56], [.50, .80], [.56, .70], [.61, .57], [.60, .80], [.66, .60], [.665, .80], [.74, .68], [.86, .62], [1, .68]];
  function drawInk() {
    const b = pad.getBoundingClientRect(); if (!b.width) return;
    path.setAttribute('d', strokes.map((s) => {
      const q = s.map(([x, y]) => [x * b.width, y * b.height]); if (q.length < 3) return '';
      let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`;
      for (let i = 1; i < q.length - 1; i++) d += `Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)} ${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`;
      return d;
    }).join(''));
  }
  let hold = null;
  pad.addEventListener('pointerdown', (e) => {
    if (step !== 'sign' || signed || e.button) return;
    e.preventDefault(); pad.setPointerCapture(e.pointerId); pad.classList.add('used'); hold = []; strokes.push(hold); add(e);
  });
  const add = (e) => { const b = pad.getBoundingClientRect(), p = [T.clamp((e.clientX - b.left) / b.width), T.clamp((e.clientY - b.top) / b.height)], l = hold.at(-1); if (l) drawn += Math.hypot((p[0] - l[0]) * b.width, (p[1] - l[1]) * b.height); hold.push(p); drawInk(); };
  pad.addEventListener('pointermove', (e) => { if (hold) add(e); });
  const lift = () => { hold = null; };
  pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);

  let signing = false;
  function sign() {
    if (signing) return;
    if (signed) return show('run');
    signing = true; pad.classList.add('used', 'done');
    const launch = () => { signed = true; signing = false; day = 0; stopped = false; show('run'); };
    if (drawn > 60) return setTimeout(launch, 200);
    strokes = [SAMPLE]; drawInk();
    const len = path.getTotalLength();
    if (reduced.matches || !len) return launch();
    path.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.45,.05,.4,1)' }).finished.then(() => setTimeout(launch, 250), launch);
  }

  /* ---------- the fourteen days ---------- */
  const tick = () => {
    [...days.children].forEach((li, i) => li.classList.toggle('ok', i < day));
    status.textContent = stopped ? `Stopped on day ${day}` : day ? `Day ${day} of 14, checked` : 'The test starts';
    const over = day >= 14 && !stopped, held = document.activeElement === next || document.activeElement === stop;
    if (next.hidden && (over || stopped)) freed = performance.now();
    next.hidden = !(over || stopped); status.hidden = !next.hidden;
    next.textContent = stopped ? 'Back to the signature' : NEXT.run;
    stop.hidden = over || stopped;
    /* the focused button goes away: keep the keyboard in this step, on its title */
    if (held && document.activeElement !== next && document.activeElement !== stop || held && (document.activeElement.hidden)) $('#hw-run-h').focus({ preventScroll: true });
  };
  const beat = () => {
    clearInterval(timer);
    if (reduced.matches) day = 14;
    flow = day < 14 && !stopped; tick(); words();
    if (!flow) return;
    timer = setInterval(() => { day++; if (day >= 14) { clearInterval(timer); flow = false; words(); say('Day 14 of 14. The test is over. The report is ready.'); } tick(); }, 480);
  };
  const signText = [$('#hw-sign-h').textContent, $('#hw-sign-p').textContent, $('#hw-sign-you').innerHTML];
  const yours = $$('#hw-steps [data-signed]').map((e) => [e, e.innerHTML, e.dataset.signed]);
  const runText = [$('#hw-run-h').textContent, $('#hw-run-p').innerHTML, $('#hw-run-you').innerHTML];
  const words = () => {
    const over = day >= 14 && !stopped;
    $('#hw-run-h').textContent = stopped ? `You stopped it on day ${day}` : over ? 'Fourteen days, checked every day' : runText[0];
    $('#hw-run-you').innerHTML = stopped ? '<b>You</b> decide if and when it starts again.' : over ? 'The test is over. <b>You</b> read the report next.' : runText[2];
    /* after the signature the earlier steps say what was signed; they no longer invite a change */
    $('#hw-sign-h').textContent = signed ? 'You signed the launch' : signText[0];
    $('#hw-sign-p').textContent = !signed ? signText[1] : over ? 'The test ran for 14 days on the terms you signed. The report is ready.' : 'The test is running. The terms cannot change now.';
    $('#hw-sign-you').innerHTML = !signed ? signText[2] : over ? '<b>You</b> read the report next.' : '<b>You</b> can stop the test at any time in the next step.';
    yours.forEach(([e, before, after]) => { e.innerHTML = signed ? after : before; });
    $('#hw-run-p').innerHTML = stopped ? 'The campaign ended at once and nobody else gets the offer. A new start needs a new signature.' : runText[1];
  };
  press(stop, () => {
    if (step !== 'run' || stopped || day >= 14) return;
    clearInterval(timer); stopped = true; flow = false; day = Math.max(1, day); tick(); words(); crowd.go('stopped', { ms: 400, arc: 0, late: 0 });
    say(`You stopped the test on day ${day}. Nobody else gets the offer.`); next.focus({ preventScroll: true });
  });

  /* ---------- steps ---------- */
  const buttons = $$('#hw-nav button'), items = $$('#hw-steps > li');
  function show(to, quiet) {
    clearInterval(timer); flow = false;
    const was = step; step = to; const at = STEPS.indexOf(to), live = at > 4;
    run.dataset.step = to;
    run.classList.toggle('on-cobalt', live); run.classList.toggle('on-white', !live);
    items.forEach((li) => { const on = li.dataset.step === to; li.classList.toggle('on', on); li.inert = !on; });
    buttons.forEach((b, i) => {
      if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('past', i < at);
      if (i > 4) b.setAttribute('aria-disabled', !(signed && !stopped && (i === 5 || day >= 14)));
    });
    tagBox.childNodes.forEach((e) => e.classList.toggle('on', e.of === to));
    pad.classList.toggle('done', signed);
    next.hidden = false; status.hidden = true; stop.hidden = true; next.textContent = to === 'sign' && signed ? 'See it run' : NEXT[to];
    words(); if (to === 'run') shift = 0;
    crowd.go(to, { ms: was === 'sign' && to === 'run' ? 900 : 760, a: live ? WHITE : COBALT, b: live ? CORAL_LIT : CORAL, arc: to === 'run' ? .02 : .08 });
    if (to === 'run') { tick(); setTimeout(() => { if (step === 'run') beat(); }, reduced.matches ? 0 : 900); }
    if (!quiet) say(`Step ${at + 1} of 7. ${items[at].querySelector('h3').textContent}.` + (to === 'sign' && !signed ? ' Press Sign the launch, or draw your signature.' : ''));
  }
  const reset = () => { signed = false; stopped = false; day = 0; strokes = []; drawn = 0; drawInk(); pad.classList.remove('used', 'done'); };
  press(next, (e) => {
    /* a press meant for Stop does not open the report that has just taken its place */
    if (e.detail > 0 && performance.now() - freed < 500) return;
    if (step === 'sign') return sign();
    if (step === 'report') { reset(); return show('find'); }
    if (step === 'run' && stopped) { reset(); return show('sign'); }
    show(STEPS[STEPS.indexOf(step) + 1]);
  });
  buttons.forEach((b) => press(b, () => {
    if (signing || b.dataset.to === step) return;
    if (b.dataset.to === 'run' || b.dataset.to === 'report') { if (!signed) return; }
    else if (stopped) reset();
    show(b.dataset.to);
  }, 250));
  show('find', true);
  /* the days wait while the section is off screen */
  new IntersectionObserver(([e]) => { if (step !== 'run' || stopped) return; if (e.isIntersecting) beat(); else { clearInterval(timer); flow = false; } }).observe(run);
});
