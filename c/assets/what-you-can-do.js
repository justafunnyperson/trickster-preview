/* What you can do: the word in the h1 changes the plan sheet and the finished piece beside it. The pieces wait in <template>s in the page. */
(() => {
  'use strict';
  const { $, $$ } = T, sheet = $('#wc-sheet'), phone = $('#wc-phone'), more = $('#wc-more'), cap = $('#wc-cap');
  /* the browser must not bring back an old choice after its Back button */
  $('#wc-h1 select').autocomplete = 'off';
  const STOP = 'The budget cap is reached, a player-safety rule fires, or net revenue falls below the limit you agreed.', SAFE = 'A player-safety rule fires, or net revenue falls below the limit you agreed.';
  const GETS = 'Who gets it', NONE = 'Who gets no offer', SEEN = 'What the player sees. Example screen.';
  const PLAN = {
    ads: { if: 'If the budget follows predicted player value, the same spend brings players who are worth more.', getsT: 'What changes', gets: 'Affiliates and campaigns with a higher predicted value get more of the budget.', noneT: 'What stays', none: 'Some channels keep the budget they have now. This plan compares channels, not groups of players.',
      earn: 'The players from a channel have to be worth more than the channel costs.', stop: 'The budget cap is reached, or the players from a channel fall below the value you agreed.', also: 'value per dollar spent', link: ['predictions.html', 'See the prediction'], cap: 'Players see no change. Only the budget moves. Example plan.' },
    race: { if: 'If players can read the rules and choose to join, more of those entered take part.', gets: 'Regular slot players picked at random. They see a page with the rules, dates and prizes, and join by choice.', none: 'Regular players picked at random. They see the casino without the race.',
      earn: 'The players who join have to bring more than the prizes cost.', stop: 'The prize budget reaches its cap, a player-safety rule fires, or net revenue falls below the limit you agreed.', also: 'how many players open the race', link: ['mechanic-tournaments.html', 'See tournaments'] },
    welcome: { if: 'If the pack gives new depositors a reason to return, more of them come back than in a group without it.', gets: 'New depositors picked at random. They see the pack and its terms, here as a three-day mission.', none: 'New depositors from the same weeks. They see the casino as usual.',
      earn: '$2.40 more from every player who is offered the pack. That covers a $6 reward taken by 40% of them. Example data.', stop: STOP, also: 'new depositors who come back', link: ['guide-welcome-pack.html', 'Set your own numbers'] },
    lobby: { if: 'If the games and promotions a player is likely to enjoy come first, the player returns on more days.', gets: 'Regular players picked at random. They see their own order, with their next step on top.', none: 'Regular players who see the usual lobby.',
      earn: 'There is no reward to earn back. Net revenue per player must stay above the limit you agreed.', stop: SAFE, also: 'active days', link: ['mechanic-banners.html', 'See smart banners'] },
    deposit: { if: 'If one calm message shows how to finish, more of the payments that players started are completed.', gets: 'Players with an unfinished payment see one message. Players on a break never do.', none: 'Players with an unfinished payment who get no reminder.',
      earn: 'There is no bonus to earn back. The reminder has to bring more than no reminder does.', stop: SAFE, also: 'completed payments', link: ['mechanic-banners.html', 'See smart banners'] },
    quiet: { if: 'If a small reward for returning, with no deposit condition, comes soon after players go quiet, more of them return.', gets: 'Players quiet for 14 to 30 days who agreed to messages. They can open one gift a day for five days.', none: 'Quiet players picked at random. They get no message and no reward.',
      earn: 'The reward also goes to players who would have returned anyway. The extra returns have to pay for both.', stop: STOP, also: 'returns within 14 days', link: ['campaigns.html', 'See this campaign finished'] },
  };
  const screen = (k) => $(`#wc-s-${k}`).innerHTML;
  const show = (k, quiet) => {
    const p = { getsT: GETS, noneT: NONE, ...PLAN[k] };
    $$('[data-f]', sheet).forEach((e) => { e.textContent = e.dataset.f === 'also' ? `Also watched: ${p.also}` : p[e.dataset.f]; });
    [more.href, more.textContent] = p.link; cap.textContent = p.cap || SEEN;
    phone.innerHTML = screen(k); sheet.classList.toggle('no-peek', k === 'ads');
    if (!quiet) { T.pop(phone); if (!T.reduced.matches) $$('.wc-if, .wc-groups p, .wc-terms dd', sheet).forEach((e, i) => e.animate([{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 40, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' })); }
  };
  const words = T.brief($('#wc-h1'), ({ job }, _, byUser) => {
    if (!byUser) return;
    show(job); T.say(`The plan is updated. ${PLAN[job].if}`);
  });
  $$('[data-open]').forEach((b) => T.press(b, () => {
    words.set('job', b.dataset.open); show(b.dataset.open);
    scrollTo({ top: 0, behavior: T.reduced.matches ? 'auto' : 'smooth' });
    $('#wc-h1 select').focus({ preventScroll: true });
    T.say(`The plan is open at the top of the page. ${PLAN[b.dataset.open].if}`);
  }));
})();
