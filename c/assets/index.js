/* Home page. First: twelve mechanics to play, and the goal that opens the agent. Waits for screens.js. */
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
    lootboxes: { player: 'opens an earned box and gets one reward. The contents and odds are listed.', you: 'the rewards in the box and their odds.', test: 'a box against a fixed reward of equal cost, and both against no offer.',
      from: {}, go: (s) => { if (s.open) return {}; let r = Math.random() * 100; for (const [p, n] of [[45, '5 free spins'], [35, '$2 bonus'], [15, '10 free spins'], [5, '$5 bonus']]) { if (r < p) return { open: n }; r -= p; } return { open: '$5 bonus' }; }, act: (s) => (s.open ? 'Start again' : 'Open the box'), say: (s) => (s.open ? `The box holds: ${s.open}.` : 'The box is closed.') },
    gives: { player: 'comes back and finds a gift that is ready to use.', you: 'the gift and the number of quiet days before it.', test: 'a gift with no deposit against a deposit bonus, and both against no offer.',
      from: {}, go: (s) => ({ claimed: !s.claimed }), act: (s) => (s.claimed ? 'Start again' : 'Claim the gift'), say: (s) => (s.claimed ? 'The free spins are on the balance.' : 'The gift is waiting.') },
    coinflip: { player: 'takes one side of the coin and sees the result at once.', you: 'the stakes and where the game appears.', test: 'a toss after a game against one that is always in the lobby, and both against no offer.',
      from: {}, go: (s) => (s.result ? {} : { result: Math.random() < .5 ? 'heads' : 'tails' }), act: (s) => (s.result ? 'Start again' : 'Toss the coin'), say: (s) => (s.result ? `The coin shows ${s.result}. You had heads.` : 'You have heads.') },
    jackpots: { player: 'sees the pot, the rules and the hour of the draw.', you: 'one pot or several, and how much is paid out.', test: 'one large pot against four small pots, and both against no offer.',
      from: { pots: 1 }, go: (s) => ({ pots: s.pots === 4 ? 1 : 4 }), act: (s) => (s.pots === 4 ? 'Make it one pot' : 'Split it into four'), say: (s) => (s.pots === 4 ? 'Four pots of $400.' : 'One pot of $1,600.') },
    lock: { player: 'sees the reward from the start and what is left to do.', you: 'the goals and what opens behind them.', test: 'the progress shown against the progress hidden, and both against no offer.',
      from: { keys: 2 }, go: (s) => ({ keys: s.keys >= 3 ? 0 : s.keys + 1 }), act: (s) => (s.keys >= 3 ? 'Start again' : 'Reach the next goal'), say: (s) => (s.keys >= 3 ? 'The lock is open.' : `${s.keys} of three keys.`) },
    shop: { player: 'spends gems from promotions on a reward of their choice.', you: 'the rewards and their prices.', test: 'a choice of rewards against one fixed bonus, and both against no offer.',
      from: { gems: 400 }, go: (s) => (s.got ? { gems: 400 } : { gems: 200, got: '10 free spins' }), act: (s) => (s.got ? 'Start again' : 'Take 10 free spins'), say: (s) => (s.got ? 'The free spins are yours. 200 gems are left.' : '400 gems to spend.') },
  };
  const box = $('#hm-screen'), act = $('#hm-act'), list = $$('#hm-list button');
  let key = 'missions', state = M[key].from;
  const draw = () => { box.innerHTML = S[key].html(undefined, state); act.textContent = M[key].act(state); T.pop(box); };
  const choose = (k) => {
    key = k; state = M[k].from; const m = M[k], name = S[k].name;
    list.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
    $('#hm-stage').dataset.skin = S[k].skin;
    $('#hm-state').textContent = S[k].status === 'Live' ? 'Live at one operator' : 'Built';
    $('#hm-name').textContent = name; $('#hm-player').textContent = m.player; $('#hm-you').textContent = m.you; $('#hm-test').textContent = m.test;
    $('#hm-more').href = S[k].file;
    draw(); T.say(`${name}. ${m.say(state)}`);
  };
  list.forEach((b) => b.addEventListener('click', () => choose(b.dataset.k)));
  act.addEventListener('click', () => { state = M[key].go(state); draw(); T.say(M[key].say(state)); });

  /* The goal goes with the link: the agent starts with it */
  T.brief($('#hm-brief'), ({ goal }) => { $('#hm-go').href = `studio.html#${goal}`; });
});

/* The engines: the request with two endings, the ledger, the comparison, the forecast, the conversation. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const T = window.T, { $, $$ } = T;
  const arrive = (el, delay = 0) => { if (!T.reduced.matches && el.animate) el.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); };

  /* 1. An agent alone, or an agent on Trickster */
  const desk = $('#al-desk');
  $$('.al-jobs li', desk).forEach((li, i) => li.style.setProperty('--i', i));
  T.choice($('#al-seg'), (v, byUser) => {
    desk.dataset.state = v;
    if (!byUser) return;
    const end = $(v === 'plat' ? '.al-two' : '.al-one', desk);
    T.pop(end, 120); arrive($('.al-v', end), 60);
    T.say(v === 'plat' ? 'It ends with a result. Every job is done by the four engines. 11,160 players saw the mission. It earned $6,919 more than no offer.' : 'It ends with a proposal. Every job is still open. No player has seen it.');
  });

  /* 2. The ledger. Each case: the answer in one line, then the entries: time, what happens, reserved, paid. */
  const DUE = ['14:02:10', 'The third day is done. The reward is due.', '$1.00', '$0'], OK = ['14:02:11', 'The receipt is checked. One reward, one credit.', '$0', '$1.00'], PAY = ['14:02:11', 'The wallet credits 10 free spins and returns a receipt.', '$0', '$1.00'];
  const CASES = {
    fine: ['Paid once.', [['14:02:09', 'The casino sends a game round. The sender is checked and the round is counted.', '$1.00', '$0'], DUE, ['14:02:10', 'Checked: you approved this campaign, the limits hold, the player is not on a break.', '$1.00', '$0'], PAY, OK]],
    wallet: ['Asked twice, paid once.', [DUE, ['14:02:11', 'The request goes to the wallet with a key that belongs to this one reward.', '$1.00', '$0'], ['14:02:14', 'No answer. The $1.00 counts as taken until we know.', '$1.00', '$0'], ['14:02:20', 'The same request goes again, with the same key.', '$1.00', '$0'], ['14:02:21', 'The wallet knows the key. It had already paid, so it returns the first receipt.', '$0', '$1.00']]],
    twice: ['Sent twice, counted and paid once.', [['14:02:10', 'The casino sends event 88,213: a round on the third day. The reward is due.', '$1.00', '$0'], ['14:02:10', 'Event 88,213 arrives again.', '$1.00', '$0'], ['14:02:10', 'This number is already on record, so the second one is not counted.', '$1.00', '$0'], PAY, OK]],
    yes: ['Only your approval counts.', [['10:15', 'The budget is reserved. An approval card for this one version waits for you.', '$5,000', '$0'], ['10:16', 'Someone types “yes, launch it” in the chat.', '$5,000', '$0'], ['10:16', 'Nothing changes. Nothing is published and nothing is paid.', '$5,000', '$0'], ['10:21', 'You open the card and approve. The mission goes live.', '$5,000', '$0'], ['Day 3', 'The first player finishes and is paid once.', '$4,999', '$1']]],
  };
  const book = $('#bo-book'), rows = $('#bo-rows'), word = $('#bo-v'), wallet = $('#bo-wallet'), note = $('#bo-w'), keys = $$('#bo-list button');
  let timers = [];
  const purse = (e, k) => { const w = e[3] !== '$0' ? 'paid' : e[2] !== '$1.00' ? 'none' : 'held'; wallet.dataset.w = w; note.textContent = { paid: 'In the player’s wallet', held: 'Held for the player', none: 'Nothing is paid yet' }[w]; };
  const play = (k) => {
    timers.forEach(clearTimeout); timers = [];
    const [end, list] = CASES[k];
    keys.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
    rows.innerHTML = list.map(([t, x, h, p]) => `<li class="wait"><time>${t}</time><span class="bo-x">${x}</span><span class="bo-h"><i>Reserved</i> ${h}</span><span class="bo-p"><i>Paid</i> ${p}</span></li>`).join('');
    const li = [...rows.children], finish = () => { word.textContent = end; arrive(word); T.say(`${end} ${list.map((e) => e[1]).join(' ')}`); };
    if (T.reduced.matches) { li.forEach((e) => e.classList.remove('wait')); purse(list.at(-1), k); finish(); return; }
    word.textContent = 'Watch the entries.';
    li.forEach((e, i) => timers.push(setTimeout(() => { e.classList.remove('wait'); purse(list[i], k); }, 60 + i * 720)));
    timers.push(setTimeout(finish, 200 + (li.length - 1) * 720));
  };
  keys.forEach((b) => b.addEventListener('click', () => play(b.dataset.k)));

  /* 3. With and without a group to compare with. $18.40 x 11,160 = $205,344 */
  const meas = $('.hm-meas'), sum = $('#ms-money'), big = $('#ms-big'), table = $('#ms-rows');
  const FAIR = { range: $('#ms-range').getAttribute('aria-label'), sum: sum.textContent, big: big.innerHTML, rows: table.innerHTML };
  const BLIND = { sum: '$205,344', big: 'This is all the net revenue from players who saw the mission. Much of it may have come anyway. Without a second group nobody can say how&nbsp;much.',
    rows: '<tr><th scope="row">Net revenue per player <span>nothing to compare it with</span></th><td>$18.40</td></tr><tr><th scope="row">Players with the mission</th><td>11,160</td></tr><tr><th scope="row">Spent on rewards, of $5,000</th><td>$4,310</td></tr>' };
  T.choice($('#ms-seg'), (v, byUser) => {
    const s = v === 'none' ? FAIR : BLIND;
    meas.classList.toggle('is-blind', v !== 'none');
    if (!byUser) return;
    const no = v !== 'none', range = $('#ms-range'); $('.ms-no', range).hidden = !no;
    range.setAttribute('aria-label', no ? 'No likely range. There is nothing to compare with.' : FAIR.range);
    sum.textContent = s.sum; big.innerHTML = s.big; table.innerHTML = s.rows;
    arrive(sum); arrive(big, 90);
    T.say(`${s.sum}. ${big.textContent}`);
  });

  /* 4. The forecast. Figures as on predictions.html */
  const CAST = { 0: [9, 'Few of these players deposit again. A reason to come back is worth a test.'], 1: [31, 'One more visit goes with a higher chance. Whether a mission causes it, a test has to show.'], 2: [58, 'Leave this player alone for now. An offer may not be needed.'] };
  const at = $('#ml-n'), meter = $('#ml-meter'), next = $('#ml-next');
  T.brief($('#ml-brief'), ({ v }, changed, byUser) => {
    const [p, text] = CAST[v];
    meter.style.setProperty('--p', p);
    if (!byUser) return;
    at.textContent = `${p}%`; next.textContent = text; arrive(at); arrive(next, 80);
    T.say(`The forecast is ${p}%. ${text}`);
  });

  /* 5. The assistant's three questions. The number of players: two-sided 5%, power 80%, as on experiments.html */
  const SAID = {
    result: [$('#mc-a').innerHTML, $('#mc-b').textContent, $('#mc-c').innerHTML],
    running: ['One test is running: a second test of the three-day mission, now on day 8 of 14. It is too early to name a winner. The first one has&nbsp;ended.', 'Then stop the test.', 'I can read, but I cannot stop a test. A named person on your team has to do that in&nbsp;Trickster.'],
    size: ['To see a rise from 20% to 21.5% you need about 11,500 players in each of two equal groups. A smaller rise needs more&nbsp;players.', 'We have them. Launch it.', 'I can work it out, but I cannot launch. A named person on your team has to sign that in&nbsp;Trickster.'],
  };
  T.brief($('#mc-ask'), ({ q }, changed, byUser) => {
    if (!byUser) return;
    const all = ['#mc-a', '#mc-b', '#mc-c'].map((s) => $(s));
    all.forEach((e, i) => { e.innerHTML = SAID[q][i]; arrive(e, 160 + i * 240); });
    T.say(all[0].textContent, 700);
  });
});

/* One example from the sentence to the report: the brief that remakes the campaign, the signature and the arrivals. Pieces come from pieces.js. */
(() => {
'use strict';
const { WHO, HOW, CAP } = T.use;

/* The pair the agent refuses. It says so as soon as the words are chosen. */
const refused = (s) => s.who === 'regular' && s.how === 'race';

/* The same plan in one line, next to the sentence. */
function outcome(s) {
  const w = WHO[s.who];
  if (refused(s)) return `${w.audience}. The agent stops this plan before launch, so no player sees it.`;
  return `${w.audience}. ${w.split ? `${w.split[0]}% see version A, ${w.split[1]}% version B and ${w.split[2]}% get no offer.` : 'Two versions and a group with no offer.'} Stops at <b>${CAP[s.cap]}</b>.`;
}

/* What the panel says after the signature. */
function verdict(s) {
  if (WHO[s.who].example !== s.how) return { word: 'No result yet.', fix: 'Use the example',
    text: `We only show a verdict where we have an example. ${s.who === 'new' ? 'For new players that is the three-day mission.' : s.who === 'quiet' ? 'For quiet players that is the five-day claim.' : 'For weekend regulars that is the race.'}` };
  if (s.who === 'new' && s.cap === '2000') return { word: 'Stopped at the cap.',
    text: 'This example spends $4,310 in 14 days. A cap of $2,000 ends it early, so there is no verdict on the money.' };
  if (s.who === 'new') return { word: 'Keep.', more: true,
    text: '+$6,919 after rewards, compared with the group that got no offer. Likely between $2,200 and $11,600.' };
  return { word: 'Not proven yet.', text: 'The likely range still includes zero, so nobody should call it a win.' };
}

/* ---------- 2. The page ---------- */

function start() {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { $, $$, pop } = T;

  /* The brief */
  const state = { who: 'new', how: 'mission', cap: '5000' };
  let signed = false;
  const picks = $$('.write .pick select');
  const slots = { phone: $('#made-phone'), email: $('#made-email'), banner: $('#made-banner'), plan: $('#made-plan') };
  const line = $('#outcome'), stage = $('.stage'), made = $('.made'), toSign = $('#to-sign'), planTitle = $('#plan-h');
  const signBtn = $('#sign'), paper = $('.paper'), vWord = $('#v-word'), vText = $('#v-text'), vFix = $('#v-fix'), vMore = $('#v-more');
  const READY = { word: vWord.textContent, text: vText.textContent };
  const REFUSED = { word: 'Stop before launch.', text: 'The race would not earn back its prizes, so there is nothing to sign.', fix: 'Back to the first example' };

  /* The panel shows one of three things: ready, refused, or the verdict after the signature. */
  const panel = (v) => {
    vWord.textContent = v.word; vText.textContent = v.text; vMore.hidden = !v.more; vFix.hidden = !v.fix; if (v.fix) vFix.textContent = v.fix;
  };
  const arrive = (wait) => {
    if (!calm.matches && vWord.animate) [vWord, vText].forEach((el, i) => el.animate(
      [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 420, delay: wait + i * 90, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }));
  };
  const unsign = () => {
    const no = refused(state);
    signed = false; paper.classList.remove('is-signed');
    stage.classList.toggle('is-refused', no); made.classList.toggle('proof', no);
    signBtn.textContent = 'Sign the launch'; signBtn.hidden = no;
    toSign.textContent = no ? 'Read why' : 'Go to the signature';
    planTitle.textContent = no ? 'The plan the agent refused' : 'The test plan';
    panel(no ? REFUSED : READY); if (no) arrive(200);
  };

  const make = (changed) => {
    const looks = changed !== 'cap';
    if (looks) {
      slots.phone.innerHTML = T.piece.phone({ ...state, day: state.how === 'claim' ? 2 : 1, label: '' });
      slots.email.innerHTML = T.piece.email({ ...state, label: '' });
      slots.banner.innerHTML = T.piece.banner({ ...state, label: '' });
      pop(slots.phone, 0); pop(slots.email, 90); pop(slots.banner, 180);
    }
    slots.plan.innerHTML = T.piece.planList(state);
    pop(slots.plan, looks ? 240 : 0);
    line.innerHTML = outcome(state);
    if (!calm.matches && line.animate) line.animate(
      [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
    unsign();
    picks.forEach((p) => { p.previousElementSibling.textContent = p.selectedOptions[0].textContent; });
    T.say(`New campaign: ${HOW[state.how].text} for ${WHO[state.who].text}, cap ${CAP[state.cap]}. ${line.textContent} ${refused(state) ? REFUSED.text : 'Phone screen, email, banner and plan are updated.'}`);
  };

  picks.forEach((p) => {
    p.value = state[p.name];
    p.addEventListener('change', () => { state[p.name] = p.value; make(p.name); });
  });

  T.press(signBtn, () => {
    if (signed) { unsign(); T.say('Signature removed.'); return; }
    const v = verdict(state);
    signed = true;
    paper.classList.add('is-signed');
    signBtn.textContent = 'Remove the signature';
    panel(v); arrive(520);
    T.say(`Signed. Example result: ${v.word} ${v.text}`);
  });

  $('#to-sign').addEventListener('click', (e) => {
    e.preventDefault();
    paper.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: narrow.matches ? 'end' : 'center' });
    (signBtn.hidden ? vWord : signBtn).focus({ preventScroll: true });
  });

  T.press(vFix, () => {
    if (refused(state)) Object.assign(state, { who: 'new', how: 'mission', cap: '5000' }); else state.how = WHO[state.who].example;
    picks.forEach((p) => { p.value = state[p.name]; });
    make('how');
    const to = signBtn.hidden ? vWord : signBtn; to.focus({ preventScroll: true });
    if (to.getBoundingClientRect().bottom > innerHeight - 16) to.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  });

  /* The casino style recolours every campaign piece on the page. */
  T.skins(() => ['phone', 'email', 'banner'].forEach((k, i) => pop(slots[k], i * 70)));

  /* The row of pieces scrolls sideways on phones, so the keyboard must reach it there. */
  const narrow = matchMedia('(max-width: 767px)'), row = $('.made');
  const reach = () => { if (narrow.matches) row.tabIndex = 0; else row.removeAttribute('tabindex'); };
  narrow.addEventListener('change', reach); reach();

  /* Quiet arrivals. The hidden start state exists only while this script runs. */
  const late = $$('[data-in]');
  if (!calm.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.remove('wait');
    }), { rootMargin: '0px 0px -12% 0px' });
    const po = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { po.unobserve(e.target); pop(e.target, 60); }
    }));
    $$('[data-pop]').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) po.observe(el); });
    late.forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); } });
  }

}

start();
})();
