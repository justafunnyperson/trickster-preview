/* Proof: one question to any of the nine figures. */
(() => {
  'use strict';
  const T = window.T, $ = T.$;
  /* [answer, word, reason]: yes, half, no */
  const none = 'No figure on this page shows net revenue after rewards.';
  const all = 'All nine figures were measured at one live operator.';
  const A = {
    play: { did: ['yes', 'Yes.', 'Measured in the first 24 hours after the pack.'], cause: ['yes', 'Yes.', 'A random draw decided who got a pack, so the difference comes from the pack. It is an early result.'], money: ['no', 'Not shown.', 'Play time is not net revenue. This test did not answer the money question.'] },
    reach: { did: ['yes', 'Yes.', 'Counted before and after the change.'], cause: ['half', 'Perhaps.', 'The two periods were not a random comparison. Other events in the same weeks can also explain it.'], money: ['no', 'Not shown.', 'It counts how many depositors were reached. It does not show profit.'] },
    low: { did: ['yes', 'Yes.', 'Compared with players who had similar play and deposits.'], cause: ['no', 'No.', 'It is a link, with no proof of a cause. It tells us what to test.'], money: ['no', 'No.', 'No offer was tested here.'] },
    blind: { did: ['yes', 'Yes.', 'Counted at one live casino.'], cause: ['no', 'Nobody can say.', 'There was no group to compare with.'], money: ['no', 'Nobody can say.', 'Without a control group, the casino could not see what the bonuses earned.'] },
    few: { did: ['yes', 'Yes.', 'Counted over one week in November 2026.'], cause: ['no', 'No.', 'It is a count. No offer was tested here.'], money: ['no', 'No.', 'It shows who places the bets. It does not show net revenue.'] },
    race: { did: ['yes', 'Yes.', 'Counted per session at one live casino.'], cause: ['no', 'No.', 'It counts taps. Being entered is not the same as being interested.'], money: ['no', 'No.', 'It counts taps on a button. It does not show revenue.'] },
    fast: { did: ['yes', 'Yes.', 'Measured on live claims, as a median. 99 of 100 arrive within 1.57 seconds.'], cause: ['no', 'No.', 'It is the speed of the system.'], money: ['no', 'No.', 'Speed was measured. Its effect on revenue was not.'] },
    days: { did: ['yes', 'Yes.', 'It took 7 days to connect our first operator.'], cause: ['no', 'No.', 'It is one connection. Your timing depends on the platform.'], money: ['no', 'No.', 'It is the time to connect, before any test.'] },
    rank: { did: ['yes', 'Yes.', 'Checked against what players were worth at day 14.'], cause: ['no', 'No.', 'It shows how well we rank players. It says nothing about an offer.'], money: ['no', 'No.', 'A good ranking helps to choose players. It earns nothing by itself.'] },
  };
  const sum = { did: () => all, cause: (f) => f === 'play' ? 'Of the nine figures, this is the only one that compares players assigned at random.' : 'Only the 43% compares players assigned at random.', money: () => none };
  const out = $('#pf-out'), word = $('#pf-word'), why = $('#pf-why'), last = $('#pf-sum');
  T.brief($('#pf-brief'), ({ fig, claim }, changed, byUser) => {
    if (!byUser) return;
    const [v, first, reason] = A[fig][claim], foot = sum[claim](fig);
    out.dataset.v = v; word.textContent = first; why.textContent = reason; last.textContent = foot;
    if (!T.reduced.matches) for (const [i, el] of [word, why, last].entries()) el.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 50, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
    T.say(`${first} ${reason}`);
  });
  T.press($('#pf-print'), () => window.print());

  /* The last sentence names the empty report, and the choice goes along to the form. */
  const name = $('#pf-blank-name');
  T.brief($('#pf-yours'), ({ promo }, changed, byUser) => {
    $('#pf-book').href = `book.html?promo=${promo}#bk-promotion`;
    if (!byUser) return;
    const own = $('#pf-yours select').selectedOptions[0].textContent;
    name.textContent = own[0].toUpperCase() + own.slice(1);
    if (!T.reduced.matches) name.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1)' });
    T.say(`The empty report is now for ${own}.`);
  });
})();
