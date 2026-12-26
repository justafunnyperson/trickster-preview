/* Home page: six mechanics to play, and the goal that opens the agent. Waits for screens.js. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const T = window.T, { $, $$ } = T, S = window.SCREENS;
  const BANNER = ['mission', 'claim', 'gems', 'break'], NAME = { mission: 'a player on Day 3 of a mission', claim: 'a player with a gift to claim', gems: 'a player with gems to spend', break: 'a player on a break, who sees no banner' };
  /* go(state) returns the next state of the screen; act is the button for the state on the screen */
  const M = {
    missions: { player: 'does a few clear tasks and gets one reward at the end.', you: 'the days, the tasks and the reward.', test: 'three short steps against one long step, and both against no offer.',
      from: { done: 1 }, go: (s) => ({ done: s.done === 3 ? 0 : s.done + 1 }), act: (s) => (s.done === 3 ? 'Start again' : 'Play the next day'), say: (s) => (s.done === 3 ? 'All three days are done. The free spins are ready.' : `${s.done} of 3 days done.`) },
    wheel: { player: 'spins once and wins one prize. The odds are on the wheel.', you: 'the prizes and their odds. The average cost is known before launch.', test: 'a daily spin against a spin after a mission, and both against no offer.',
      from: {}, go: (s) => { if (s.won !== undefined) return {}; let r = Math.random() * 100, i = 0; for (const p of [40, 30, 15, 10, 5]) { if (r < p) break; r -= p; i++; } return { won: Math.min(i, 4) }; }, act: (s) => (s.won === undefined ? 'Spin the wheel' : 'Start again'), say: (s) => (s.won === undefined ? 'The wheel is ready.' : `The wheel stopped at ${['5 spins', '$2', 'a box', '10 spins', '$5'][s.won]}.`) },
    claimer: { player: 'claims a small gift on each visit. It grows with a streak.', you: 'the gifts, and if one missed day is forgiven.', test: 'a forgiven day against a strict streak, and both against no offer.',
      from: { day: 3 }, go: (s) => (!s.claimed ? { ...s, claimed: true } : { day: s.day === 5 ? 1 : s.day + 1 }), act: (s) => (s.claimed ? (s.day === 5 ? 'Start again' : 'Go to the next day') : 'Claim the gift'), say: (s) => (s.claimed ? `The gift of day ${s.day} is claimed.` : `Day ${s.day}.`) },
    tournaments: { player: 'reads the rules, joins the race and sees a place in it.', you: 'the ranking, the dates and the prizes.', test: 'joining by choice against automatic entry, and both against no offer.',
      from: { joined: false }, go: (s) => ({ joined: !s.joined }), act: (s) => (s.joined ? 'Leave the race' : 'Join the race'), say: (s) => (s.joined ? 'You are in the race, in fourth place.' : 'You are not in the race.') },
    piggy: { player: 'gets one coin on a day with play. The bank opens when it is full.', you: 'the coin and the amount at which the bank opens.', test: 'a $5 bank against a $2 bank, and both against no offer.',
      from: { saved: 3 }, go: (s) => ({ saved: s.saved === 5 ? 0 : s.saved + 1 }), act: (s) => (s.saved === 5 ? 'Start again' : 'Play one more day'), say: (s) => (s.saved === 5 ? 'The bank is full.' : `$${s.saved} in the bank.`) },
    banners: { player: 'sees the one thing that is left open, in place of a carousel.', you: 'which steps it may show.', test: 'a personal banner against one general banner, and both against no offer.',
      from: { who: 'mission' }, go: (s) => ({ who: BANNER[(BANNER.indexOf(s.who) + 1) % 4] }), act: () => 'Change the player', say: (s) => `The lobby of ${NAME[s.who]}.` },
  };
  const box = $('#hm-screen'), act = $('#hm-act'), list = $$('#hm-list button');
  let key = 'missions', state = M[key].from;
  const draw = () => { box.innerHTML = S[key].html(undefined, state); act.textContent = M[key].act(state); T.pop(box); };
  const choose = (k) => {
    key = k; state = M[k].from; const m = M[k], name = S[k].name;
    list.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
    $('#hm-stage').dataset.skin = S[k].skin;
    $('#hm-state').textContent = S[k].status === 'Live' ? 'Live at one operator' : 'Built, not live yet';
    $('#hm-name').textContent = name; $('#hm-player').textContent = m.player; $('#hm-you').textContent = m.you; $('#hm-test').textContent = m.test;
    $('#hm-more').href = S[k].file;
    draw(); T.say(`${name}. ${m.say(state)}`);
  };
  list.forEach((b) => b.addEventListener('click', () => choose(b.dataset.k)));
  act.addEventListener('click', () => { state = M[key].go(state); draw(); T.say(M[key].say(state)); });

  /* The goal goes with the link: the agent starts with it */
  T.brief($('#hm-brief'), ({ goal }) => { $('#hm-go').href = `studio.html#${goal}`; });
});
