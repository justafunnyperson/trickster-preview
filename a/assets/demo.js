/* Demo casino: two players, each with an own session. An action on the left writes a line on the right. */
(() => {
  'use strict';
  const { $, $$, usd, reduced } = T;
  const money = (v) => '$' + v.toFixed(2);
  const NAMES = { promo: 'Promotion', control: 'Control' };
  const open = (g) => ({ n: 0, bal: 50, spins: 0, paid: false, twice: false, brk: false, rested: false, log: [[g === 'promo' ? 'Lobby opened. Assigned at random to the promotion' : 'Lobby opened. Assigned at random to the control group']] });
  const all = { promo: open('promo'), control: open('control') };
  let group = 'promo', seen = 0;
  const S = () => all[group];
  const write = (...rows) => { S().log.unshift(...rows); seen = rows.length; };

  const promo = $('#dm-promo'), claim = $('#dm-claim'), twice = $('#dm-twice'), rest = $('#dm-break'), go = $('#dm-go'), log = $('#dm-log'), games = $$('.dm-game');
  const set = (sel, t) => { const e = $(sel); if (e.textContent !== t) e.textContent = t; };
  const empty = (s) => s.bal < 1 && !s.spins;
  const free = (s, g) => g.dataset.game === 'Slots' && s.spins > 0;

  /* what to try next: the sentence, the button of the guide, and what that button does */
  function next(s, ready) {
    if (s.brk) return ['In a real casino the break runs until its set end.', 'Skip to the end', skip];
    if (ready) return ['Claim the reward.', 'To the reward', () => lead(promo, claim)];
    if (empty(s)) return ['The play money is used up. Start again.', 'Start again', reset];
    if (group === 'control') return s.n ? ['The games are the same. Only the promotion is missing.', 'See both groups', () => lead($('.dm-one'), $('#dm-h2'))] : ['Play here too, and compare the two lobbies.', 'To the games', () => lead($('.dm-games'), games[0])];
    if (s.n < 3) return [['Play any three games.', 'Two more rounds.', 'One more round.'][s.n], 'To the games', () => lead($('.dm-games'), games[0])];
    if (!s.twice) return ['Now send the same claim again.', 'To the claim', () => lead(promo, twice)];
    if (!s.rested) return ['Take a break, and watch the promotion.', 'To the break', () => lead(promo, rest)];
    return ['Now switch to the control group.', 'Switch', () => { side.set('control'); told('You are the player in the control group. The lobby shows no promotion.'); lead($('#dm-lobby')); }];
  }
  /* brings a place to the top of the screen and puts the focus on its control */
  const lead = (place, control) => { scrollBy({ top: place.getBoundingClientRect().top - 20, behavior: reduced.matches ? 'instant' : 'smooth' }); control?.focus({ preventScroll: true }); };
  let step;

  function draw() {
    const s = S(), test = group === 'promo', done = Math.min(s.n, 3), ready = test && done === 3 && !s.paid;
    const is = s.brk ? 'break' : !test ? 'usual' : ready ? 'ready' : 'mission';
    promo.dataset.is = is;
    set('#dm-pt', { break: 'You are on a break', usual: 'Friday games', ready: 'All three rounds are done', mission: s.paid ? 'Mission complete' : 'Three rounds to 10 free spins' }[is]);
    set('#dm-pp', { break: 'Games and promotions are paused until the set end of the break.', usual: 'Pick a game to play.', ready: 'Your reward is ready.', mission: s.paid ? s.spins === 10 ? '10 free spins are in your balance. Slots uses them first.' : s.spins ? `${s.spins} free ${s.spins === 1 ? 'spin' : 'spins'} left. Slots uses them first.` : 'All 10 free spins are used.' : 'Any game counts. 1x wagering. 18+.' }[is]);
    $$('#dm-steps li').forEach((li, i) => li.classList.toggle('on', i < done));
    claim.hidden = is !== 'ready'; twice.hidden = !(test && s.paid && !s.brk); promo.classList.toggle('paid', !twice.hidden);
    set('#dm-bal', money(s.bal)); $('#dm-spins').hidden = !s.spins; set('#dm-spins', `+ ${s.spins} ${s.spins === 1 ? 'spin' : 'spins'}`);
    games.forEach((g) => { g.setAttribute('aria-disabled', s.brk || s.bal < 1 && !free(s, g)); if (!g.classList.contains('just')) name(g); });
    rest.hidden = s.brk;

    $('#dm-rec').classList.toggle('control', !test);
    set('#dm-g', NAMES[group]); set('#dm-r', String(s.n)); set('#dm-c', money(s.paid ? 1 : 0));
    set('#dm-why', s.brk ? 'The player is on a break. Every promotion is hidden, and no message is sent until the break reaches its set end.'
      : !test ? 'This player was assigned to the control group at random and gets no offer until the test ends. The games are the same.'
        : s.twice ? 'One decision pays one reward. The second request was recorded, and it cost nothing.'
          : s.paid ? 'The reward was paid once. From here the player is compared with the control group.'
            : 'A new player in the first week. A short mission suits this group, and the player was assigned at random.');
    log.innerHTML = s.log.slice(0, 7).map(([t, v]) => `<li><span>${t}</span>${v ? `<b class="num">${v}</b>` : ''}</li>`).join('');
    set('#dm-last', s.log[0][0].split('. ')[0]);
    const [say, label, does] = next(s, ready); step = does;
    set('#dm-next', say); set('#dm-go', label); $('#dm-guide').classList.toggle('brk', s.brk); $('#dm-reset').hidden = s.brk;
    $('#dm-dots').dataset.group = group;
    /* new lines come in from the side of the lobby */
    if (seen && !reduced.matches) [...log.children].slice(0, seen).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateX(-28px)', background: '#e6ebff' }, { opacity: 1, transform: 'none', background: '#e6ebff', offset: .45 }, { background: 'transparent' }], { duration: 800, delay: i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    if (seen && !reduced.matches) $('#dm-last').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    seen = 0;
  }
  const told = (t) => T.say(t);

  const name = (g) => { const s = S(); $('.dm-name', g).textContent = g.dataset.game + (free(s, g) ? `, ${s.spins} free` : ''); };

  let last = 0;
  games.forEach((g) => g.addEventListener('click', (e) => {
    const s = S(); if (g.getAttribute('aria-disabled') === 'true' || e.timeStamp - last < 350) return;
    last = e.timeStamp;
    const game = g.dataset.game, gift = free(s, g); s.n++; if (gift) s.spins--; else s.bal -= 1;
    const rows = [gift ? [`Free spin used: ${game}`, '$0.00 stake'] : [`Round finished: ${game}`, '$1.00 stake']], step = group === 'promo' && s.n <= 3;
    if (step) rows.unshift([`Round ${s.n} of 3 done`]);
    g.classList.add('just'); $('.dm-name', g).textContent = gift ? 'Free spin used' : 'Round finished';
    write(...rows); draw();
    clearTimeout(g.t); g.t = setTimeout(() => { g.classList.remove('just'); name(g); }, 900);
    told(`${game}: ${gift ? `free spin used, ${s.spins} left` : 'round finished'}. Balance ${money(s.bal)}.` + (empty(s) ? ' The play money is used up. You can start again.' : '') + (step ? s.n === 3 ? ' All three rounds are done. You can claim 10 free spins.' : ` Round ${s.n} of 3 done.` : ''));
  }));
  T.press(claim, () => {
    const s = S(); if (s.paid || s.n < 3 || s.brk) return;
    s.paid = true; s.spins = 10; write(['Reward paid once: 10 free spins', '$1.00 cost'], ['Checked: no break, no self-exclusion']); draw();
    $('#dm-pt').focus({ preventScroll: true }); told('10 free spins are in the balance. The record shows one payment of $1.00.');
  });
  T.press(twice, () => { const s = S(); s.twice = true; write(['Same claim again. Already paid, nothing added', '$0.00']); draw(); told('The same claim was refused. It is already paid. Cost: $0.00.'); });
  T.press(rest, () => {
    const s = S(); s.brk = true; write(['Break started. Promotions hidden, no messages']);
    draw(); $('#dm-pt').focus({ preventScroll: true }); told('You are on a break. Games and promotions are paused until its set end.');
  });
  function skip() {
    const s = S(); s.brk = false; s.rested = true; write([group === 'promo' ? 'Break reached its set end. Promotions may appear again' : 'Break reached its set end']);
    draw(); if (!go.offsetWidth) rest.focus({ preventScroll: true }); told('The example has moved to the end of the break.');
  }
  function reset() { all.promo = open('promo'); all.control = open('control'); seen = 1; draw(); told('Both players start again.'); }
  T.press($('#dm-reset'), reset); T.press(go, () => step());
  const side = T.choice($('#dm-group'), (v, byUser) => { group = v; draw(); if (byUser) told(v === 'promo' ? 'You are the player with the promotion.' : 'You are the player in the control group. The lobby shows no promotion.'); });
})();
