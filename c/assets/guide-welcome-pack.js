/* Welcome pack guide: the sentence that calculates, the list of checks and the signature. */
(() => {
  'use strict';
  const { $, $$, say, usd } = T;

  /* ---------- break-even: reward cost x share who take it / usual revenue ----------
     The three choices stand in two sentences, so both are read together. */
  const calc = $('.gw-calc'), b1 = $('#gw-b1'), b2 = $('#gw-b2');
  T.brief(calc, (w, changed, byUser) => {
    const cost = +w.cost, take = +w.take, rev = +w.rev, add = cost * take / 100, need = add / rev;
    const text = (need * 100).toFixed(need < 1 ? 1 : 0) + '%';
    /* one scale for both parts; the usual revenue takes 80% of the width until there is no room left */
    const wide = Math.min(.8, 1 / (1 + need));
    b1.style.width = wide * 100 + '%'; b2.style.width = wide * need * 100 + '%';
    $('#gw-base').textContent = usd(rev, true); $('#gw-add').textContent = '+' + usd(add, true);
    $('#gw-pct').textContent = text; $('#gw-sum').textContent = `${usd(cost)} × ${take}% ÷ ${usd(rev)} = ${text}`;
    if (byUser) say(`Revenue per player must rise by at least ${text}. That is ${usd(add, true)} for every player who is offered the pack.`);
  });

  /* ---------- result: the two columns rise once ---------- */
  const cols = $('#gw-cols');
  if (!T.reduced.matches) { cols.classList.add('wait'); T.onSeen(cols, () => cols.classList.remove('wait'), .25); }

  /* ---------- five checks, then the signature ---------- */
  const boxes = $$('#gw-list input'), count = $('#gw-count'), ink = $('#gw-ink'), button = $('#gw-sign'), FIRST = $('.sig-by', ink).textContent;
  let signed = false;
  const tally = (byUser) => {
    const n = boxes.filter((b) => b.checked).length, all = n === boxes.length;
    if (!all && signed) { signed = false; T.sign(ink, false, FIRST); }
    button.setAttribute('aria-disabled', String(!all));
    button.textContent = signed ? 'Remove the signature' : 'Sign the example';
    count.textContent = signed ? 'Signed. In a real test, the launch can go ahead now and the terms cannot change.' : all ? 'All five checks are done. The plan is ready to sign.' : `Tick all five checks to sign. ${n} of ${boxes.length} done.`;
    if (byUser) say(count.textContent);
  };
  boxes.forEach((b) => { b.checked = false; b.addEventListener('change', () => tally(true)); });
  T.press(button, () => { signed = !signed; T.sign(ink, signed, signed ? 'Signed as an example. Nothing was sent.' : FIRST); tally(true); });
  /* pressed too early: lead to the first open check and say why */
  button.addEventListener('click', () => { if (button.getAttribute('aria-disabled') !== 'true') return; const b = boxes.find((x) => !x.checked); b.focus({ focusVisible: true }); say(count.textContent); });
  tally(false);
})();
