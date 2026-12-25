/* mechanics.html. Waits for mech-art.js, which the page loads after this file. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const T = window.T, { $, $$ } = T, ART = window.MECH_ART;

  /* ---------- 1. One crowd that becomes the mechanic you point at ---------- */
  const top = $('#mc-top'), stage = $('#mc-stage'), list = $('#mc-list'), rows = $$('.mc-row'), panel = $('#mc-panel');
  const point = matchMedia('(hover: hover) and (min-width: 1001px)');
  let goal = 'all', now = null, crowd = null, cells = [];
  const inGoal = (r, g = goal) => g === 'all' || r.dataset.goals.split(' ').includes(g);
  const words = { all: 'Each dot is a player. Point at a name, and they join it.', first: 'Four for the first visits.', regular: 'Eight for regular play.', back: 'Four for players who come back.' };
  const formOf = () => now || 'group-' + goal;
  const say = () => {
    const r = now && $('#mc-' + now);
    $('#mc-p-line').textContent = r ? $('.mc-line', r).textContent : words[goal];
    $('#mc-p-facts').innerHTML = r ? $$('dl > div', r).map((d) => `<dl>${d.innerHTML}</dl>`).join('') : '';
    $('#mc-p-link').innerHTML = r ? `<a class="quiet" tabindex="-1" href="mechanic-${now}.html">${$('.mc-more', r).textContent}</a>` : '';
  };
  const pick = (k) => {
    if (k === now) return;
    now = k; for (const r of rows) r.classList.toggle('on', r.dataset.k === k);
    list.classList.toggle('picked', !!k);
    say(); stage.style.cursor = k ? '' : 'pointer';
    crowd?.go(formOf(), { ms: 620, late: .45, arc: .12 });
  };
  /* room for the picture inside the stage */
  const room = (w, h) => {
    if (T.phone.matches) return { x: 20, y: 14, w: w - 40, h: h - 28 };
    const y = Math.max(96, h * .115), low = point.matches ? panel.offsetHeight + h * .07 : h * .08;
    const right = parseFloat(getComputedStyle(top).getPropertyValue('--right')) || innerWidth * .0445;
    return { x: 0, y, w: w - right, h: h - y - low };
  };
  const single = (k) => (w, h, n) => T.shape({ path: ART[k].d, view: [0, 0, 100, 100] }, n, { ...room(w, h), align: T.phone.matches ? .5 : .3 });
  const group = (g) => (w, h, n) => {
    const keys = rows.filter((r) => inGoal(r, g)).map((r) => r.dataset.k), b = room(w, h), m = keys.length;
    let cols = 1, side = 0;
    for (let c = 1; c <= m; c++) { const s = Math.min(b.w / c, b.h / Math.ceil(m / c)); if (s > side + .5) { side = s; cols = c; } }
    const lines = Math.ceil(m / cols), x0 = b.x + (b.w - side * cols) * (T.phone.matches ? .5 : .3), y0 = b.y + (b.h - side * lines) / 2, out = [];
    cells = keys.map((k, i) => ({ k, x: x0 + (i % cols) * side, y: y0 + Math.floor(i / cols) * side, side }));
    cells.forEach((c, i) => {
      const count = Math.floor(n * (i + 1) / m) - Math.floor(n * i / m), pad = side * .09;
      out.push(...T.shape({ path: ART[c.k].d, view: [0, 0, 100, 100] }, count, { x: c.x + pad, y: c.y + pad, w: side - pad * 2, h: side - pad * 2 }));
    });
    return out.sort((p, q) => p[0] - q[0]);
  };
  const forms = {};
  for (const k in ART) forms[k] = single(k);
  for (const g of ['all', 'first', 'regular', 'back']) forms['group-' + g] = group(g);
  say();
  /* with a mouse the details are read under the picture; in the list they stay for screen readers */
  const fold = () => { for (const r of rows) for (const e of $$('.mc-line, dl', r)) e.classList.toggle('sr', point.matches); };
  /* on a phone the details of each mechanic open on a tap, elsewhere they are always open */
  const tuck = () => { for (const d of $$('.mc-d', list)) d.open = !T.phone.matches; };
  fold(); tuck(); T.phone.addEventListener('change', tuck);
  T.ready(() => {
    crowd = T.crowd($('#mc-dots'), { box: stage, a: T.WHITE, start: formOf(), n: T.phone.matches ? 3000 : 6200, forms });
  });

  T.choice($('#mc-goal'), (v, byUser) => {
    goal = v; for (const r of rows) r.hidden = !inGoal(r);
    const n = rows.filter((r) => !r.hidden).length;
    if (!byUser) return;
    if (now) pick(null); else { say(); crowd?.go(formOf(), { ms: 620, late: .45, arc: .12 }); }
    T.say(`${n} mechanics shown.`);
  });

  /* a mouse or the Tab key: the name under it. A short wait, so that crossing a name on the way does nothing */
  let wait = 0;
  for (const r of rows) {
    const a = $('h3 a', r);
    a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || !point.matches) return; clearTimeout(wait); wait = setTimeout(() => pick(r.dataset.k), 70); });
    a.addEventListener('pointerleave', () => clearTimeout(wait));
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) pick(r.dataset.k); });
  }
  /* a small picture in the crowd can be chosen as well */
  stage.addEventListener('click', (e) => {
    if (now) { if (point.matches) pick(null); return; }
    const b = stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    const c = cells.find((q) => x >= q.x && x < q.x + q.side && y >= q.y && y < q.y + q.side);
    if (!c) return;
    if (point.matches) pick(c.k); else $('#mc-' + c.k).scrollIntoView({ block: 'start', behavior: T.reduced.matches ? 'auto' : 'smooth' });
  });
  /* touch and tablets: the name at the reading line */
  let asked = false;
  const read = () => {
    asked = false; if (point.matches) return;
    const b = stage.getBoundingClientRect(), from = T.phone.matches ? b.bottom : 0, line = from + (innerHeight - from) * (T.phone.matches ? .47 : .42);
    let k = null;
    for (const r of rows) if (!r.hidden && r.getBoundingClientRect().top <= line) k = r.dataset.k;
    if (top.getBoundingClientRect().bottom > 0) pick(k);
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(read); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); point.addEventListener('change', () => { fold(); pick(null); ask(); }); ask();

  /* ---------- 2. One mechanic in your brand ---------- */
  const promo = $('#mc-promo'), wheel = $('#mc-promo-pic').innerHTML; /* the wheel is in the page, a slice is as wide as its chance */
  const pic = (k, cls = '') => `<svg class="mech-pic ${cls}" viewBox="0 0 100 100"><path d="${ART[k].d}"/></svg>`;
  const lines = (a) => `<ul>${a.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  const KIND = {
    wheel: { title: { bold: 'Your spin is ready', classic: 'A spin is waiting for you', light: 'One spin for you', soft: 'Here is your daily spin' }, sub: 'One spin a day until Sunday.', pic: () => wheel, rules: $('#mc-rules-body').innerHTML },
    missions: { title: { bold: 'Play on three days', classic: 'A mission of three days', light: 'Three days, one reward', soft: 'Three days at your own pace' }, sub: 'Reward: 10 free spins.',
      pic: () => '<div class="mc-days"><p>Day 1 <small>Done</small></p><p>Day 2 <small>Today</small></p><p>Day 3</p></div>', rules: lines(['Any real-money round counts.', 'One step a day.', 'The reward is 10 free spins with 1x wagering.', 'It is credited when the last step is done.']) },
    claimer: { title: { bold: 'Claim today', classic: 'Your reward for today', light: 'Today’s reward', soft: 'Good to see you again' }, sub: 'Day 3 of 5. No deposit needed.',
      pic: () => `<div class="mc-streak">${[['1 spin', 34], ['2 spins', 48], ['3 spins', 64], ['5 spins', 82], ['Box', 100]].map(([t, h], i) => `<p class="${i < 2 ? 'got' : i === 2 ? 'now' : ''}" style="height:${h}%">${t}</p>`).join('')}</div>`, rules: lines(['One claim a day.', 'Rewards: 1 spin, 2 spins, 3 spins, 5 spins, a box.', 'One missed day keeps the streak.', 'No deposit is needed.']) },
    lootboxes: { title: { bold: 'You earned a box', classic: 'A box has been earned', light: 'Your box is here', soft: 'This box is yours' }, sub: 'See what can be inside before you open it.',
      pic: () => `<div class="mc-chest">${pic('lootboxes')}</div>`, rules: lines(['All rewards and chances are listed before opening.', 'A box is earned or exchanged for gems.', 'It is never sold for money.', 'The reward is credited at once.']) },
    tournaments: { title: { bold: 'Weekend race', classic: 'The weekend race', light: 'This weekend’s race', soft: 'Join the weekend race' }, sub: 'Joining is optional.',
      pic: () => '<div class="mc-race"><p>1st</p><p>2nd</p><p class="you">3rd <span>You</span></p><p>4th</p><p>5th</p></div>', rules: lines(['The best win multiplier counts, whatever the stake.', 'The top 50 share the prizes.', 'Prizes are paid when the race ends.', 'Joining is optional.']) },
  };
  let kind = 'wheel', style = 'bold';
  const dress = () => {
    const k = KIND[kind];
    promo.dataset.style = style; promo.dataset.kind = kind;
    $('#mc-promo-title').textContent = k.title[style]; $('#mc-promo-sub').textContent = k.sub;
    $('#mc-promo-go').href = ART[kind].file;
  };
  T.choice($('#mc-kind'), (v, byUser) => {
    kind = v; dress(); $('#mc-promo-pic').innerHTML = KIND[v].pic(); $('#mc-rules-body').innerHTML = KIND[v].rules;
    if (byUser) T.say(`${ART[v].name}, ${style} style.`);
  });
  T.choice($('#mc-style'), (v, byUser) => { style = v; dress(); if (byUser) T.say(`${ART[kind].name}, ${v} style. The rules are the same.`); });

  /* ---------- 3. The chain ---------- */
  const steps = $$('#mc-steps li'), names = ['Mission', 'Wheel', 'Key', 'Chest', 'Reward'], act = ['Finish the mission', 'Spin the wheel', 'Use the key', 'Open the chest', 'Start again'];
  let at = 0;
  const walk = (byUser) => {
    steps.forEach((s, i) => { s.classList.toggle('done', i < at); s.classList.toggle('now', i === at); });
    const el = $('#mc-steps'), b = el.getBoundingClientRect(), p = $('.mc-stop', steps[at]).getBoundingClientRect(), flat = innerWidth > 1000;
    el.style.setProperty('--at', at === 4 ? 1 : (flat ? (p.left + p.width / 2 - b.left) / b.width : (p.top + p.height / 2 - b.top) / b.height).toFixed(4));
    $('#mc-chain-now').innerHTML = `<b>${names[at]}.</b> ${at < 4 ? 'Next: ' + names[at + 1] : 'The chain is complete.'}`;
    $('#mc-chain-go').textContent = act[at];
    if (byUser) T.say($('#mc-chain-now').textContent);
  };
  T.press($('#mc-chain-go'), () => { at = (at + 1) % 5; walk(true); });
  new ResizeObserver(() => walk(false)).observe($('#mc-steps'));

  /* ---------- 4. Where it appears ---------- */
  T.choice($('#mc-way'), (v) => { $('#mc-site').dataset.way = v; });

  /* ---------- 5. Did it work ---------- */
  /* one measure decides everywhere: net revenue per player after rewards. Here: who the players are, what else is watched, a second comparison */
  const JUDGE = {
    missions: ['new players', 'players who finish all three days'],
    wheel: ['new and returning players', 'active days in the next 14', 'a fixed reward of equal cost'],
    claimer: ['occasional players', 'active days in the next 30'],
    piggy: ['regular players', 'active days in the same period'],
    tournaments: ['slot players', 'players who choose to join'],
    lootboxes: ['players', 'missions completed per player', 'a fixed reward of equal cost'],
    banners: ['players', 'actions started per visit'],
    gives: ['quiet players', 'return visits within 7 days'],
    coinflip: ['players', 'stakes and time on site, as safety signals'],
    jackpots: ['active players', 'rounds per player, as a safety signal'],
    lock: ['players', 'players who reach the goal'],
    shop: ['regular and VIP players', 'exchanges per player in the shop', 'a fixed bonus'],
  };
  const which = $('#mc-which');
  which.innerHTML = Object.keys(JUDGE).map((k) => `<option value="${k}">${/s$/.test(ART[k].name) ? ART[k].name : 'The ' + ART[k].name.toLowerCase()}</option>`).join('');
  const judge = (byUser) => {
    const [who, also, second] = JUDGE[which.value];
    $('#mc-versus').textContent = `${who} who get no offer`;
    $('#mc-also').textContent = `${second ? `The mechanic is also compared with ${second}. ` : ''}Also watched, to explain the result: ${also}.`;
    if (byUser) T.say(`${which.selectedOptions[0].textContent} worked if net revenue per player, after rewards, is higher than for ${$('#mc-versus').textContent}. ${$('#mc-also').textContent}`);
  };
  which.addEventListener('change', () => judge(true)); judge(false);
});
