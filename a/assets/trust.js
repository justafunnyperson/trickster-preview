/* Trust: 1 the checks, 2 the budget cap. */
(() => {
  'use strict';
  const T = window.T, $ = T.$;

  /* ---------- 1 Two offers on their way to one player ----------
     Each check has a gate in both lanes. A shut gate stops the dot above its line. */
  const box = $('#tr-gates'), labels = T.$$('label', box);
  const ids = ['break', 'list', 'paid', 'cap', 'mail'], start = [false, true, false, false, true];
  const input = ids.map((id) => $('#tr-' + id));
  const gates = labels.map((l) => ['site', 'email'].map((k) => { const g = document.createElement('i'); g.className = 'tr-gate ' + k; g.setAttribute('aria-hidden', 'true'); l.append(g); return g; }));
  const balls = [$('#tr-site'), $('#tr-email')];
  let at = [-1, -1];                                     /* the row that stops each dot; 5 = arrived */

  const read = () => {
    const [brk, list, paid, cap, mail] = input.map((i) => i.checked);
    const all = [brk, !list, paid, cap, false], email = [brk, !list, paid, cap, !mail];
    return { brk, list, paid, cap, mail, shut: [all, email] };
  };
  const answer = (s) => {
    if (s.brk) return ['No offer', 'The player is on a break or self-excluded. No offer, no message and no promotional banner, whatever the other answers are.'];
    const why = [];
    if (!s.list) why.push('The player is not on the approved list for this campaign.');
    if (s.paid) why.push('One decision pays one reward. A second request is refused.');
    if (s.cap) why.push('The campaign stopped at its cap. Only a person can raise it.');
    if (why.length) return ['No offer', why.join(' ')];
    if (!s.mail) return ['On the site only', 'The player has not agreed to messages. The offer can appear on the site, but no email is sent.'];
    return ['Can receive the offer', 'On the site and by email, with the terms shown first.'];
  };
  const yOf = (row) => {
    const b = balls[0].offsetHeight, top = box.getBoundingClientRect().top;
    if (row > 4) return box.offsetHeight - b;
    return labels[row].getBoundingClientRect().bottom - top - b - 7;
  };
  /* a dot falls from where it is; if its new stop is higher, it starts again from the top */
  const place = (move) => balls.forEach((ball, k) => {
    const row = read().shut[k].indexOf(true), to = row < 0 ? 5 : row, y = yOf(to);
    const from = to < at[k] || at[k] < 0 ? 0 : parseFloat(ball.style.getPropertyValue('--y')) || 0;
    const same = to === at[k];
    at[k] = to; ball.style.setProperty('--y', y + 'px');
    ball.getAnimations().forEach((a) => a.cancel());
    if (move && !same && !T.reduced.matches) ball.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${y}px)` }], { duration: 220 + Math.sqrt(Math.max(0, y - from)) * 18, easing: 'cubic-bezier(.5, 0, .9, .7)', delay: k * 60, fill: 'backwards' });
  });
  const update = (byUser) => {
    const s = read(), [big, why] = answer(s);
    gates.forEach((pair, r) => pair.forEach((g, k) => g.classList.toggle('shut', s.shut[k][r])));
    $('#tr-verdict').textContent = big; $('#tr-why').textContent = why;
    $('#tr-reset').hidden = input.every((i, n) => i.checked === start[n]);
    place(byUser);
    if (byUser) T.say(`${big}. ${why}`);
  };
  box.addEventListener('change', () => update(true));
  T.press($('#tr-reset'), () => { input.forEach((i, n) => { i.checked = start[n]; }); input[0].focus({ preventScroll: true }); update(true); });
  input.forEach((i, n) => { i.checked = start[n]; });
  update(false);
  new ResizeObserver(() => place(false)).observe(box);
  T.onSeen(box, () => { at = [-1, -1]; place(true); }, .5);

  /* ---------- 2 The cap ---------- */
  const CAP = 5000, coins = $('#tr-coins');
  coins.innerHTML = '<i></i>'.repeat(160);
  const dot = [...coins.children], out = $('#tr-cap-state');
  T.range($('#tr-ask'), { text: (v) => T.usd(v), on: (v, byUser) => {
    const n = v / 50, cap = CAP / 50;
    dot.forEach((d, i) => { d.className = i < n ? (i < cap ? 'paid' : 'refused') : ''; });
    const text = v < CAP ? `${T.usd(v)} paid. ${T.usd(CAP - v)} left before the campaign stops.`
      : v === CAP ? `${T.usd(CAP)} paid. The campaign has stopped.`
      : `${T.usd(CAP)} paid, ${T.usd(v - CAP)} refused. The campaign has stopped.`;
    out.textContent = text;
    if (byUser) T.say(text);
  } });
})();
