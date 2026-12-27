/* Demo casino: two players, each with an own session. An action on the phone writes a line in the record. */
(() => {
  'use strict';
  const { $, $$, reduced } = T;
  const money = (v) => '$' + v.toFixed(2);
  const fresh = (g) => ({ n: 0, bal: 50, spins: 0, paid: false, twice: false, brk: false, rested: false, log: [[g === 'promo' ? 'The draw gave this player the mission' : 'The draw gave this player no offer', '', '', 'Measurement engine']] });
  const all = { promo: fresh('promo'), control: fresh('control') };
  let group = 'promo', seen = 0, step, last = 0, compared = false;
  const S = () => all[group];
  /* a line of the record: what happened, the money, its look, and the part of the platform that did it */
  const write = (...rows) => { S().log.unshift(...rows); seen = rows.length; };

  const screen = $('#dm-phone'), promo = $('#dm-promo'), claim = $('#dm-claim'), twice = $('#dm-twice'), rest = $('#dm-break'), go = $('#dm-go'), again = $('#dm-again'), log = $('#dm-log'), games = $$('.dm-game');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; };
  const empty = (s) => s.bal < 1 && !s.spins;
  const free = (s, g) => g.dataset.game === 'Slots' && s.spins > 0;

  /* what to try next: the sentence, the words on the button, and what that button does */
  function next(s, ready) {
    if (s.brk) return ['In a real casino the break runs until its set end.', 'Skip to the end', skip];
    if (ready) return ['All three days are done. Claim the reward.', 'Show me', () => lead(promo, claim)];
    if (empty(s)) return ['The play money is used up.', 'Start again', reset];
    if (group === 'control') return s.n ? compared ? ['You have seen both players.', 'Start again', reset] : ['The games are the same. Only the offer is missing.', 'See both groups', () => { compared = true; draw(); lead($('.dm-one'), $('#dm-h2')); }] : ['Play here too, and compare the two lobbies.', 'Show me', () => lead($('#dm-games'), games[0])];
    if (s.n < 3) return [['Play any game. Each one counts as a day.', 'Now it is Day 2. Play any game.', 'Day 3 is the last day. Play any game.'][s.n], 'Show me', () => lead($('#dm-games'), games[s.n])];
    if (!s.twice) return ['Now send the same claim again.', 'Show me', () => lead(promo, twice)];
    if (!s.rested) return ['Take a break, and watch the mission.', 'Show me', () => lead(rest, rest)];
    return ['Now be a player with no offer.', 'Change the player', () => { who.set('who', 'control'); turn('control'); lead($('.dm-side')); }];
  }
  /* brings a place into view and puts the focus on its control, which blinks once and keeps a ring for a moment */
  const lead = (place, control) => {
    drawn = performance.now();
    const b = place.getBoundingClientRect(), room = innerHeight - (T.phone.matches ? 190 : 20);
    if (b.top < 10 || b.bottom > room) scrollBy({ top: b.height > room ? b.top - 16 : b.top - Math.max(16, (room - b.height) / 2), behavior: reduced.matches ? 'instant' : 'smooth' });
    if (!control) return;
    control.focus({ preventScroll: true });
    control.classList.add('dm-ring'); clearTimeout(control.w); control.w = setTimeout(() => control.classList.remove('dm-ring'), 2400);
    if (!reduced.matches) control.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 420, delay: 250 });
  };

  let drawn = -1e4;
  function draw() {
    drawn = performance.now();
    const s = S(), test = group === 'promo', done = Math.min(s.n, 3), ready = test && done === 3 && !s.paid;
    const is = s.brk ? 'break' : !test ? 'usual' : ready ? 'ready' : 'mission';
    screen.dataset.is = is; screen.classList.toggle('dm-grey', !test);
    set('#dm-pt', { break: 'You are on a break', usual: 'Lobby', ready: 'All three days are done', mission: s.paid ? 'Mission complete' : 'Play on three days' }[is]);
    set('#dm-pp', { break: 'Games and promotions are paused until the set end of the break.', usual: 'Pick a game to play.', ready: 'Your reward is ready.', mission: s.paid ? s.spins === 10 ? '10 free spins are in your balance. Slots uses them first.' : s.spins ? `${s.spins} free ${s.spins === 1 ? 'spin' : 'spins'} left. Slots uses them first.` : 'All 10 free spins are used.' : 'Get 10 free spins. Any game counts. 1x wagering.' }[is]);
    $$('#dm-steps li').forEach((li, i) => li.classList.toggle('on', i < done));
    claim.hidden = is !== 'ready'; twice.hidden = !(test && s.paid && !s.brk);
    set('#dm-bal', money(s.bal)); $('#dm-spins').hidden = !s.spins || s.brk; set('#dm-spins', ` + ${s.spins} ${s.spins === 1 ? 'spin' : 'spins'}`);
    games.forEach((g) => { g.setAttribute('aria-disabled', s.brk || s.bal < 1 && !free(s, g)); if (!g.classList.contains('just')) name(g); });
    rest.hidden = s.brk; again.hidden = !(all.promo.log.length > 1 || all.control.log.length > 1);

    $('#dm-sum').innerHTML = `A player ${test ? '<b>with the mission</b>' : '<b>with no offer</b>'} played <b>${s.n} ${s.n === 1 ? 'round' : 'rounds'}</b> and cost <b>${money(s.paid ? 1 : 0)}</b> in rewards.`;
    set('#dm-why', s.brk ? 'The player is on a break. Every promotion is hidden, and no message is sent until the break reaches its set end.'
      : !test ? 'The draw put this player in the group with no offer until the test ends. The games are the same.'
        : s.twice ? 'One decision, one reward. The bonus orchestrator found the receipt of the first claim, so the second cost nothing.'
          : s.paid ? 'The reward was credited once. The measurement engine takes its cost off the net revenue of the group with the mission.'
            : 'A new player in the first week. A short mission suits this group, and the player was drawn at random.');
    /* six lines: the draw always stays at the bottom, and what does not fit is counted */
    const over = s.log.length > 6, rows = over ? [...s.log.slice(0, 4), [`${s.log.length - 5} earlier ${s.log.length === 6 ? 'entry' : 'entries'}`, '', 'more'], s.log.at(-1)] : s.log;
    log.innerHTML = rows.map(([t, v, c, by]) => `<li${c ? ` class="${c}"` : ''}><span>${t}${by ? `<small>${by}</small>` : ''}</span>${v ? `<b class="num">${v}</b>` : ''}</li>`).join('') + '<li class="dm-void" aria-hidden="true"><span>&nbsp;<small>&nbsp;</small></span></li>'.repeat(Math.max(0, 6 - s.log.length));
    set('#dm-last', s.log[0][0].replace(': 10 free spins', '').replace('The draw gave this player ', 'Drawn: ').split(/[.,] /)[0]);
    const [say, label, does] = next(s, ready); step = does; set('#dm-next', say); set('#dm-go', label);
    $('#dm-field').dataset.group = group;
    if (seen && !reduced.matches) {
      [...log.children].slice(0, seen).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateX(-40px)', background: '#c5d6e8' }, { opacity: 1, transform: 'none', background: '#c5d6e8', offset: .45 }, { background: '#c5d6e800' }], { duration: 900, delay: i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
      $('#dm-last').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
      $$('#dm-sum b').slice(1).forEach((b) => b.animate([{ background: '#0f2036', color: '#fff' }, {}], { duration: 700 }));
    }
    seen = 0;
  }
  const name = (g) => { const s = S(); $('.dm-name', g).textContent = !s.brk && free(s, g) ? `${s.spins} ${s.spins === 1 ? 'spin' : 'spins'}` : g.dataset.game; };

  games.forEach((g) => g.addEventListener('click', (e) => {
    const s = S(); if (g.getAttribute('aria-disabled') === 'true' || e.timeStamp - last < 350 || e.detail > 0 && e.timeStamp - drawn < 350) return; /* the second half of a double tap must not land on a game that has moved under it */
    last = e.timeStamp;
    const game = g.dataset.game, gift = free(s, g), counts = group === 'promo' && s.n < 3; s.n++; if (gift) s.spins--; else s.bal -= 1;
    g.classList.add('just'); $('.dm-name', g).textContent = gift ? 'Spin used' : 'Finished';
    if (!reduced.matches) $('.dm-art svg', g).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)', offset: .3, easing: 'steps(1)' }, { transform: 'translateY(110%)', offset: .31, easing: 'cubic-bezier(.2,.9,.25,1.1)' }, { transform: 'none' }], { duration: 480 });
    write(gift ? [`Free spin used: ${game}`, '$0.00 stake', '', 'Event from your platform'] : [`${counts ? `Day ${s.n} of 3 counted` : 'Round finished'}: ${game}`, '$1.00 stake', '', counts ? 'Gamification engine, one signed event' : 'Event from your platform']); draw();
    clearTimeout(g.t); g.t = setTimeout(() => { g.classList.remove('just'); name(g); }, 900);
    T.say(`${game}: ${gift ? `free spin used, ${s.spins} left` : 'round finished'}. Balance ${money(s.bal)}.` + (counts ? s.n === 3 ? ' All three days are done. You can claim 10 free spins.' : ` Day ${s.n} of 3 is done.` : empty(s) ? group === 'promo' && !s.paid ? ' The play money is used up. Claim the reward: 10 free spins.' : ' The play money is used up. You can start again.' : ''));
  }));
  T.press(claim, () => {
    const s = S(); if (s.paid || s.n < 3 || s.brk) return;
    s.paid = true; s.spins = 10; write(['Credited once: 10 free spins', '$1.00 cost', 'paid', 'Bonus orchestrator, receipt checked'], ['No break, no self-exclusion, inside the cap', '', '', 'Bonus orchestrator, before the reward']); draw();
    $('#dm-pt').focus({ preventScroll: true }); T.say('10 free spins are in the balance. The bonus orchestrator credited them once, at a cost of $1.00.');
  });
  T.press(twice, () => { const s = S(); s.twice = true; write(['Same claim again, nothing added', '$0.00 cost', 'again', 'Bonus orchestrator, first receipt found']); draw(); T.say('The same claim was refused. The bonus orchestrator found the first receipt. Cost: $0.00.'); });
  T.press(rest, () => { const s = S(); s.brk = true; write(['Break started. Promotions hidden', '', '', 'Event from your platform']); draw(); lead(promo); $('#dm-pt').focus({ preventScroll: true }); T.say('You are on a break. Games and promotions are paused until its set end.'); });
  function skip() { const s = S(); s.brk = false; s.rested = true; write(['Break reached its set end', '', '', 'Event from your platform']); draw(); T.say('The example has moved to the end of the break.'); }
  function reset() {
    const held = document.activeElement === again; all.promo = fresh('promo'); all.control = fresh('control'); compared = false; seen = 1;
    if (group !== 'promo') { who.set('who', 'promo'); group = 'promo'; }
    draw(); lead($('.dm-side')); if (held) $('#dm-rec-t').focus({ preventScroll: true }); T.say('Both players start again. You are the player with the mission.');
  }
  T.press(again, reset);
  function turn(g) {
    group = g; draw();
    if (!reduced.matches) $('.screen', screen).animate([{ opacity: .2, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    T.say(g === 'promo' ? 'You are a player with the mission.' : 'You are a player with no offer. The lobby shows no promotion.');
  }
  T.press(go, () => step());
  const who = T.brief($('#dm-you'), (w, _, byUser) => { if (byUser) turn(w.who); });
  draw();
})();
