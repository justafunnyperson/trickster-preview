/* Predictions page */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T;

  /* ---------- with and without the offer ---------- */
  const players = {
    loyal: [91, 92, 'Do not pay', 'Almost all of these players deposit anyway. The bonus would change about 1 in 100.'],
    undecided: [30, 45, 'Make the offer', 'With the offer, 15 more players in 100 deposit.'],
    leaving: [5, 6, 'Try something else', 'The bonus would change about 1 in 100. Test a different idea, such as another game or a call from your team.'],
  };
  const bars = $('#pd-bars'), points = (v) => `+${v} ${v === 1 ? 'point' : 'points'}`;
  T.choice($('#pd-who'), (key, byUser) => {
    const [without, withOffer, head, text] = players[key];
    bars.style.setProperty('--without', without); bars.style.setProperty('--with', withOffer);
    bars.classList.toggle('small', withOffer < 20);
    $('#pd-without').textContent = without + '%'; $('#pd-with').textContent = withOffer + '%';
    $('#pd-diff').textContent = points(withOffer - without);
    $('#pd-head').textContent = head; $('#pd-text').textContent = text;
    if (byUser) T.say(`Without the offer ${without}%, with it ${withOffer}%. ${head}. ${text}`);
  });

  /* ---------- budget: 1,000 example players in each group, the largest effect is paid first ---------- */
  const effect = [15, 7, 1], rows = $$('#pd-groups li');
  rows.forEach((r, g) => {
    const box = $('.pd-dots', r); box.innerHTML = '<i></i>'.repeat(100);
    /* players the offer changes, spread evenly through the group */
    r.dots = [...box.children]; r.won = new Set(Array.from({ length: effect[g] || 0 }, (_, i) => Math.floor((i + .5 + ((i * 7) % 5 - 2) * .12) * 100 / effect[g])));
  });
  T.range($('#pd-rewards'), { text: T.num, on: (total, byUser) => {
    let left = total, extra = 0, next = 0;
    rows.slice(0, 3).forEach((r, g) => {
      const paid = Math.min(1000, left); left -= paid; extra += paid * effect[g] / 100;
      if (!next && paid < 1000) next = effect[g];
      r.dots.forEach((d, i) => { d.className = i >= paid / 10 ? '' : r.won.has(i) ? 'won' : 'paid'; });
      r.lastElementChild.lastElementChild.textContent = paid ? T.num(paid) + ' rewards' : 'No rewards';
    });
    const even = Math.round(total * 23 / 300);
    $('#pd-extra').textContent = T.num(extra);
    $('#pd-next').textContent = !total ? 'The first 100 rewards go to undecided players and add 15 deposits.'
      : next ? `The next 100 rewards add ${next} ${next === 1 ? 'deposit' : 'deposits'}. Spread evenly over the three groups, ${T.num(total)} rewards would add ${even}.`
        : 'Every group is paid now. The last 1,000 rewards added 10 deposits.';
    if (byUser) T.say(`${T.num(total)} rewards add ${extra} deposits.`);
  } });

  /* ---------- what a rank correlation looks like. Both orders were computed to give 0.77 and 0 ---------- */
  const orders = {
    ours: [2, 5, 4, 11, 27, 0, 7, 1, 35, 6, 12, 13, 18, 19, 9, 32, 3, 28, 15, 10, 8, 14, 23, 24, 37, 16, 17, 40, 38, 33, 25, 22, 34, 26, 21, 39, 20, 47, 29, 42, 31, 43, 44, 41, 36, 45, 46, 30],
    chance: [45, 32, 31, 24, 16, 47, 27, 34, 4, 1, 37, 11, 3, 9, 0, 29, 2, 39, 43, 23, 25, 18, 21, 30, 19, 41, 38, 28, 26, 36, 10, 6, 14, 22, 5, 7, 46, 12, 20, 17, 44, 33, 15, 35, 13, 8, 42, 40],
    perfect: Array.from({ length: 48 }, (_, i) => i),
  };
  const svg = $('#pd-slope'), n = 48, y = (r) => 1 + r * 98 / (n - 1);
  svg.innerHTML = '<path/>'.repeat(n);
  let at = orders.ours.slice(), from = at, to = at, t = 1;
  const draw = () => [...svg.children].forEach((p, i) => { const a = y(i).toFixed(2), b = y(at[i]).toFixed(2); p.setAttribute('d', `M0 ${a}H6C45 ${a} 55 ${b} 94 ${b}H100`); });
  const scene = T.run(svg.parentElement, { layout: draw, frame: (now, dt) => {
    t = T.reduced.matches ? 1 : Math.min(1, t + dt / 600);
    at = to.map((v, i) => T.lerp(from[i], v, T.easeInOut(t))); draw(); return t < 1;
  } });
  T.choice($('#pd-order'), (key, byUser) => {
    if (!byUser) return;
    from = at.slice(); to = orders[key]; t = 0; scene.wake();
    T.say({ chance: 'Correlation 0. The lines cross everywhere.', ours: 'Correlation 0.77. Most players keep a place near the predicted one.', perfect: 'Correlation 1. No line crosses another.' }[key]);
  });
})();
