/* Proof: one question for all nine numbers. The filling of a number and the sentence beside it are the answer. */
(() => {
  'use strict';
  const T = window.T, wall = T.$('.pf-wall');
  const now = 'Counted at one live operator.';
  /* [answer, first words, reason] ; yes = solid, half = half-filled, no = outlined */
  const A = {
    play: { did: ['yes', 'Yes.', 'Measured in the first 24 hours after the pack, at one live operator.'], money: ['no', 'Not shown.', 'Play time is not net revenue. This test did not answer the money question.'] },
    reach: { did: ['yes', 'Yes.', 'Counted before and after the change, at one live operator.'], money: ['no', 'Not shown.', 'It shows how many depositors were reached. It does not show profit.'] },
    blind: { did: ['yes', 'Yes.', 'Counted at one live casino.'], money: ['no', 'Nobody can say.', 'Without a control group, the casino could not see what the bonuses earned.'] },
    low: { did: ['yes', 'Yes.', 'Compared with players who had similar play and deposits.'], money: ['no', 'It does not say.', 'No offer was tested here.'] },
    few: { did: ['yes', 'Yes.', 'Counted over one week at one live casino.'], money: ['no', 'It does not say.', 'It shows who places the bets. No offer was tested here.'] },
    race: { did: ['yes', 'Yes.', 'Counted at one live casino in November 2026.'], money: ['no', 'It does not say.', 'It shows interest in a button. It does not show revenue.'] },
    rank: { did: ['yes', 'Yes.', 'Checked against what players were worth at day 14.'], money: ['no', 'It does not say.', 'A good ranking helps to choose players. It earns nothing by itself.'] },
    fast: { did: ['yes', 'Yes.', 'Measured on live claims.'], money: ['no', 'It does not say.', 'Speed was measured. Its effect on revenue was not.'] },
    days: { did: ['yes', 'Yes.', now], money: ['no', 'It does not say.', 'It is the time to connect, before any test.'] },
  };
  const sum = {
    did: 'All nine did. Each was measured at one live operator.',
    cause: 'One of nine. Only the +43% compares players assigned at random.',
    money: 'None of nine, so far. No figure here shows net revenue after rewards.',
  };
  const items = T.$$('[data-n]', wall).map((el) => {
    const b = T.$('.pf-a b', el), s = T.$('.pf-a span', el), n = el.dataset.n;
    A[n].cause = [n === 'play' ? 'yes' : n === 'reach' ? 'half' : 'no', b.textContent, s.textContent];
    return { el, b, s, n };
  });
  T.choice(T.$('#pf-q'), (q, byUser) => {
    for (const { el, b, s, n } of items) { const [v, first, why] = A[n][q]; el.dataset.v = v; b.textContent = first; s.textContent = why; }
    for (const p of T.$$('.pf-sum')) p.textContent = sum[q];
    if (byUser) T.say(sum[q]);
  });
})();
