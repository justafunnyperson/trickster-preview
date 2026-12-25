/* Predictions page */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T;

  /* ---------- three answers ---------- */
  const answers = $$('#pd-answers > article');
  T.brief($('#pd-tell'), ({ q }, _, byUser) => {
    if (!byUser) return;
    answers.forEach((a) => a.classList.toggle('on', a.dataset.q === q));
    const a = answers.find((x) => x.dataset.q === q);
    if (!T.reduced.matches) $$('.pd-fig,.pd-say,.pd-bars li,tr,dl div', a).forEach((el, i) => el.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: i * 35, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }));
    T.say(`${$('h3', a).textContent} ${$('header p', a).textContent}. ${$('.pd-fig', a).textContent} ${$('.pd-fig + .pd-say', a).textContent}`);
  });

  /* ---------- with and without the offer ---------- */
  const players = {
    loyal: [91, 92, 'No offer needed', 'Almost all of these players deposit anyway. An offer would change about 1 in 100.'],
    undecided: [30, 45, 'Worth testing', 'The offer is expected to change 15 in 100 of these players. A test shows whether it also pays for itself.'],
    leaving: [5, 6, 'Test another idea', 'This offer would change about 1 in 100. Another game or a call from your team may do more.'],
  };
  const levels = $('#pd-levels');
  T.brief($('#pd-who'), ({ who }, _, byUser) => {
    if (!byUser) return;
    const [a, b, head, text] = players[who], d = b - a;
    levels.style.setProperty('--without', a); levels.style.setProperty('--with', b);
    $('#pd-without').textContent = a + '%'; $('#pd-with').textContent = b + '%';
    $('#pd-diff').textContent = `+${d} ${d === 1 ? 'point' : 'points'}`;
    $('#pd-head').textContent = head; $('#pd-text').textContent = text;
    T.say(`Without the offer ${a}%, with it ${b}%. ${head}. ${text}`);
  });

  /* ---------- budget: 1,000 example players in each group ---------- */
  const effect = [.15, .07, .01], rows = $$('#pd-plan tbody tr').slice(0, 3);
  const share = (n, to) => to === 'even' ? effect.map(() => n / 3) : effect.map((_, i) => T.clamp(n - i * 1000, 0, 1000));
  const won = (list) => Math.round(list.reduce((s, v, i) => s + v * effect[i], 0));
  T.brief($('#pd-give'), (w, _, byUser) => {
    if (!byUser) return;
    const n = +w.n, list = share(n, w.to), first = won(share(n, 'first')), even = won(share(n, 'even')), now = won(list);
    rows.forEach((r, i) => {
      r.style.setProperty('--r', list[i] / 1000);
      r.children[1].textContent = list[i] ? T.num(list[i]) : 'None';
      r.children[2].textContent = list[i] ? '+' + Math.round(list[i] * effect[i]) : '0';
    });
    $('#pd-extra').textContent = T.num(now);
    $('#pd-next').textContent = first === even ? 'Every player in the three groups gets a reward now, so the order no longer matters.'
      : w.to === 'even' ? `Given first where they change the most, the same rewards would add ${first}.` : `Shared equally over the three groups, the same rewards would add ${even}.`;
    T.say(`${T.num(n)} rewards are expected to add ${now} deposits. ${$('#pd-next').textContent}`);
  });

  /* ---------- what a rank correlation looks like. Place by actual value, in predicted order; computed to give 0.77 and 0 ---------- */
  const N = 20, orders = {
    ours: [0, 5, 3, 4, 6, 2, 1, 10, 11, 12, 16, 9, 15, 8, 14, 17, 19, 7, 18, 13],
    chance: [18, 7, 9, 19, 8, 10, 1, 16, 2, 3, 11, 6, 13, 4, 0, 5, 12, 14, 17, 15],
    perfect: Array.from({ length: N }, (_, i) => i),
  };
  const line = $('#pd-line');
  line.innerHTML = Array.from({ length: N }, (_, r) => `<i style="height:${(100 - r * 4.7).toFixed(1)}%"></i>`).join('');
  const place = (o) => orders[o].forEach((r, i) => { line.children[r].style.transform = `translateX(${(i * (100 - 4.35) / (N - 1) / 4.35 * 100).toFixed(2)}%)`; });
  T.brief($('#pd-order'), ({ o }, _, byUser) => {
    place(o);
    if (byUser) T.say({ chance: 'Correlation 0. High and low bars stand anywhere.', ours: 'Correlation 0.77. Most bars stand near their place.', perfect: 'Correlation 1. Every bar stands in its place.' }[o]);
  });
})();
