/* Welcome pack guide: the break-even sum, the list of checks, the result bars. */
(() => {
  'use strict';
  const { $, $$, say, usd, reduced } = T;

  /* ---------- break-even: reward cost x share who take it / usual revenue ---------- */
  const pct = $('#gw-pct'), usual = $('#gw-usual'), more = $('#gw-more');
  const v = {};
  const draw = (byUser) => {
    if (!v.cost || !v.take || !v.rev) return;
    const add = v.cost * v.take / 100, need = add / v.rev, p = need * 100;
    /* under 1% one digit after the point says too little, or even 0.0% */
    const text = (p >= 100 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : +p.toPrecision(2)) + '%';
    /* both parts share one scale; the usual revenue takes 80% of the width until there is no room left */
    const w = Math.min(.8, 1 / (1 + need));
    usual.style.transform = `scaleX(${w})`; more.style.transform = `translateX(${w * 100}%) scaleX(${w * need})`;
    pct.textContent = text; pct.classList.toggle('long', text.length > 4);
    $('#gw-base').textContent = usd(v.rev, true); $('#gw-add').textContent = '+' + usd(add, true);
    $('#gw-sum').textContent = `${usd(v.cost)} × ${v.take}% ÷ ${usd(v.rev)} = ${text}`;
    if (byUser) say(`Revenue per player must rise by at least ${text}. That is ${usd(add, true)} for every player who is offered the pack.`);
  };
  const set = (id, key, text) => T.range($(id), { text, on: (x, byUser) => { v[key] = x; draw(byUser); } });
  set('#gw-cost', 'cost', usd); set('#gw-take', 'take', (x) => x + '%'); set('#gw-rev', 'rev', usd);

  /* ---------- checks ---------- */
  const boxes = $$('#gw-list input'), count = $('#gw-count b'), word = $('#gw-count span');
  const tally = (byUser) => {
    const n = boxes.filter((b) => b.checked).length, end = n === boxes.length;
    count.textContent = `${n} of ${boxes.length}`;
    word.textContent = end ? 'All done. A named person can sign the launch.' : 'done';
    if (byUser) say(end ? 'All five checks done. A named person can sign the launch.' : `${n} of ${boxes.length} done.`);
  };
  boxes.forEach((b) => b.addEventListener('change', () => tally(true)));
  tally(false);

  /* ---------- result ---------- */
  const chart = $('#gw-chart');
  if (!reduced.matches) { chart.classList.add('wait'); T.onSeen(chart, () => chart.classList.remove('wait'), .3); }
})();
