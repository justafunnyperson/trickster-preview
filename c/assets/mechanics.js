/* mechanics.html. Waits for screens.js, which the page loads after this file. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const T = window.T, { $, $$ } = T, S = window.SCREENS;
  const swap = (box, html) => { box.innerHTML = html; T.pop(box); };
  const words = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][n];
  const lower = (k) => (/s$/.test(S[k].name) ? '' : 'the ') + S[k].name.toLowerCase();
  /* the browser must not bring back an old choice after its Back button: the page starts from its first state */
  $$('main select').forEach((e) => { e.autocomplete = 'off'; });

  /* ---------- 1. The sentence chooses, the screens answer ---------- */
  const FIT = { new: ['missions', 'wheel', 'lootboxes', 'banners'], regular: ['tournaments', 'piggy', 'lock', 'jackpots', 'shop', 'coinflip', 'lootboxes', 'banners'], quiet: ['wheel', 'claimer', 'gives', 'banners'] };
  const main = $('.me-main'), one = $('#me-one'), two = $('#me-two'), row = $('#me-fit-row'), line = $('#me-fit-line'), about = $('#me-about'), state = $('#me-now'), end = $('#me-end-pic');
  let list = ['missions', 'wheel'];
  const put = (f, t) => { $(`[data-f="${f}"]`, about).textContent = t; };
  const status = (k) => S[k].status === 'Live' ? 'Live at one operator' : 'Built, not live yet';
  const show = (k, byUser) => {
    const from = $(`.me-item[data-k="${k}"]`), next = list[(list.indexOf(k) + 1) % list.length];
    if (byUser) { swap(one, S[k].html()); end.innerHTML = S[k].html(undefined, { label: '' }); }
    main.classList.toggle('one', next === k); two.hidden = next === k;
    if (byUser && next !== k) swap(two, S[next].html(undefined, { label: '' }));
    $('b', state).textContent = `${S[k].name}.`; $('span', state).textContent = status(k);
    put('line', S[k].line); put('who', from.dataset.who); put('test', from.dataset.test);
    const a = $('[data-f="link"]', about); a.href = S[k].file; a.textContent = `See how ${lower(k)} ${/s$/.test(S[k].name) ? 'work' : 'works'}`;
  };
  const fill = (w, byUser, note) => {
    list = FIT[w.goal].filter((k) => S[k].status.toLowerCase() === w.status);
    const n = list.length;
    line.textContent = note || `${words(n)} ${n === 1 ? 'is' : 'are'} ${w.status} and ${n === 1 ? 'fits' : 'fit'} this goal`;
    line.classList.toggle('me-why', !!note);
    row.innerHTML = list.map((k, i) => `<label><input type="radio" name="me-fit" value="${k}"${i ? '' : ' checked'} autocomplete="off"><span>${S[k].name}</span></label>`).join('');
    row.scrollLeft = 0; show(list[0], byUser);
    if (byUser) T.say(`${line.textContent.replace(/\.$/, '')}. ${list.map((k) => S[k].name).join(', ')}. The screen shows ${lower(list[0])}.`);
  };
  const brief = T.brief($('#me-brief'), (w, changed, byUser) => {
    if (!changed) return fill(w, false);
    if (!byUser) return;
    if (FIT[w.goal].some((k) => S[k].status.toLowerCase() === w.status)) return fill(w, true);
    /* nothing is live for this goal: the sentence says so itself */
    brief.set('status', 'built');
    fill({ ...w, status: 'built' }, true, `No mechanic is live for this goal yet, so the sentence now says “built”. ${words(FIT[w.goal].length)} fit.`);
  });
  row.addEventListener('change', (e) => { show(e.target.value, true); e.target.parentNode.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: T.reduced.matches ? 'auto' : 'smooth' }); T.say(`The screen shows ${lower(e.target.value)}. ${status(e.target.value)}.`); });

  /* ---------- 2. One picture across three casinos ---------- */
  T.brief($('#me-dress'), (w, changed, byUser) => {
    if (!byUser) return;
    swap($('#me-cuts'), window.SCREENS_MORE.trio.html('', { k: w.k }));
    T.say(`The three styles show ${lower(w.k)}.`);
  });

  /* ---------- 3. Did it work ---------- */
  const ALSO = { missions: 'How many players finish all three days', wheel: 'Active days in the 14 days of the test', claimer: 'Active days during the test', piggy: 'Active days until the bank opens', tournaments: 'How many players open the race', lootboxes: 'Missions completed per player', banners: 'Actions started per visit', gives: 'Return visits within 7 days', coinflip: 'Stakes and time on site, as safety signals', jackpots: 'Rounds per player, as a safety signal', lock: 'How many players reach the goal', shop: 'Repeat redemptions per player' };
  T.brief($('#me-verdict'), (w, changed, byUser) => {
    if (!byUser) return;
    $('#me-also').textContent = ALSO[w.k]; swap($('#me-with'), S[w.k].html());
    T.say(`Also watched: ${ALSO[w.k].toLowerCase()}.`);
  });
});
