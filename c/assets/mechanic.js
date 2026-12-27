/* The twelve mechanic pages: one playable each, and the parts they share. HTML comes from src/mechanics.mjs. */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T;
  const open = $('.md-open'); if (!open) return;
  const still = () => T.reduced.matches, wait = (ms) => new Promise((r) => setTimeout(r, still() ? 0 : ms));
  /* a fair random number from 0 to 1 */
  const chance = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; };
  const go = $('#md-go'), now = $('#md-now'), again = $('#md-again');
  const tell = (text) => { now.textContent = text; T.say(text); };
  const off = (b, no) => b.setAttribute('aria-disabled', !!no);
  /* "Start again" is only there when something has happened. If it hides itself, the focus goes to the main button. */
  const showAgain = (on) => { const had = document.activeElement === again; again.hidden = !on; if (!on && had) (go || $('.md-press', open)).focus({ preventScroll: true }); };
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const say = $('.md-say', open);
  const ticket = (value, text, item = 'coin') => T.piece.ticket({ value, text, item, label: '' });

  const PLAY = {
    /* ---------- three days, one round each ---------- */
    missions() {
      const days = $$('#md-days li');
      let done = 0;
      const draw = () => {
        days.forEach((d, i) => { d.classList.toggle('done', i < done); d.classList.toggle('next', i === done); $('.md-col span', d).textContent = i < done ? 'Done' : i === done ? 'Today' : 'Next'; });
        go.textContent = done < 3 ? `Play on day ${done + 1}` : 'On your balance'; off(go, done === 3); showAgain(done);
      };
      T.press(go, () => { done++; draw(); tell(done < 3 ? `Day ${done} is saved. ${done === 2 ? 'One day' : 'Two days'} to go.` : 'All three days are done. The 10 free spins are credited.'); });
      T.press(again, () => { done = 0; draw(); tell('Play one round a day on three days.'); });
      draw();
    },

    /* ---------- the wheel stops at the middle of the prize it drew, never next to a line ---------- */
    wheel() {
      const slices = $$('.md-slice', open), prize = slices.map((g) => ({ g, name: g.dataset.name, share: +g.dataset.share }));
      let at = 0; prize.forEach((p) => { p.mid = (at + p.share / 2) * 3.6; at += p.share; });
      const draw = () => { let r = chance() * 100; return prize.find((p) => (r -= p.share) < 0) || prize[0]; };
      const turn = $('#md-turn');
      let angle = 36;   /* START in src/mechanics.mjs */
      T.press(go, async () => {
        if (turn.classList.contains('has-won')) {      /* a new player, a new spin */
          turn.classList.remove('has-won'); slices.forEach((s) => s.classList.remove('won')); angle = Math.floor(angle / 360) * 360 + 36; turn.style.transform = `rotate(${angle}deg)`;
          go.textContent = 'Spin'; return tell('One spin, one prize. The odds are on the wheel.');
        }
        const p = draw(); off(go, true); go.textContent = 'Turning';
        angle = Math.ceil(angle / 360) * 360 + 720 - p.mid; turn.style.transform = `rotate(${angle}deg)`;
        await wait(1850);
        p.g.classList.add('won'); turn.classList.add('has-won'); off(go, false); go.textContent = 'Start again';
        tell(`${p.name}. The chance was ${p.share}%. A real player gets one spin.`);
      });
      /* 1,000 players, one spin each: what they drew, next to what was expected, and what it cost */
      const rows = $$('#md-bars li'), many = $('#md-many'), sum = $('#md-spin'), text = $('#md-spin-t'), money = (v) => T.usd(Math.round(v * 100 + 1e-6) / 100, true), stated = sum.textContent;
      T.press(many, () => {
        const c = rows.map(() => 0);
        for (let i = 0; i < 1000; i++) { const p = draw(); c[rows.findIndex((r) => r.dataset.n === p.name)]++; }
        rows.forEach((r, k) => { r.style.setProperty('--v', Math.min(1, c[k] / 450)); $('.md-drawn', r).innerHTML = `<b>${c[k]} drawn</b> ${prize.find((p) => p.name === r.dataset.n).share * 10} expected`; });
        const all = rows.reduce((a, r, k) => a + c[k] * r.dataset.c, 0);
        sum.textContent = money(all / 1000); text.textContent = `is what a spin cost in this group. ${stated} was expected.`;
        many.textContent = 'Spin another 1,000';
        T.say(`Out of 1,000 spins: ${rows.map((r, k) => `${r.dataset.n} ${c[k]}`).join(', ')}. A spin cost ${money(all / 1000)}, ${stated} was expected.`);
      });
    },

    /* ---------- five claims; the sentence decides what a missed day does ---------- */
    claimer() {
      const steps = $$('#md-rise li'), week = $('#md-week'), miss = $('#md-miss'), why = $('#md-why'), title = $('#md-title'), R = ['1 spin', '2 spins', '3 spins', '5 spins', 'a box'];
      let step, day, from, missed, log, rule = 'forgive';      /* from: the day on which this streak started */
      const cap = (s) => s[0].toUpperCase() + s.slice(1);
      const draw = () => {
        steps.forEach((s, i) => { s.classList.toggle('done', i < step); s.classList.toggle('next', i === step); });
        const first = Math.max(0, log.length - 6);
        week.innerHTML = Array.from({ length: 7 }, (_, i) => { const d = first + i, l = log[d]; return `<li class="${l || (d === log.length && step < 5 ? 'next' : '')}"><b>${d + 1}</b><i></i></li>`; }).join('');
        title.textContent = step < 5 ? 'Your gift for today' : 'Five claims, all yours';
        go.textContent = step < 5 ? `Claim ${R[step]}` : 'Streak complete'; off(go, step === 5); off(miss, step === 5 || !step);
        why.textContent = step === 5 ? 'The streak is complete.' : step ? '' : 'Claim once first.'; showAgain(log.length);
      };
      const reset = () => { step = 0; day = from = 1; missed = 0; log = []; draw(); };
      T.press(go, () => {
        const got = R[step++]; log.push('in'); day++; draw();
        tell(step < 5 ? `${cap(got)} claimed. Tomorrow: ${R[step]}.` : `${cap(got)} claimed. The streak took ${plural(day - from, 'day')}${missed ? ', one of them forgiven' : ''}.`);
      });
      T.press(miss, () => {
        log.push('out'); day++;
        if (rule === 'forgive' && !missed) { missed = 1; draw(); tell(`Day ${day - 1} was missed and forgiven. Next: ${R[step]}.`); }
        else { const second = rule === 'forgive'; step = 0; missed = 0; from = day; draw(); tell(`${second ? 'A second missed day.' : `Day ${day - 1} was missed.`} The streak starts again at 1 spin.`); }
      });
      T.press(again, () => { reset(); tell('Day 1. Your first claim is 1 spin.'); });
      T.brief(say, (w, _, u) => { rule = w.rule; if (!u) return; reset(); tell(rule === 'forgive' ? 'Day 1. One missed day keeps the streak.' : 'Day 1. A missed day starts the streak again.'); });
      reset();
    },

    /* ---------- the casino puts in a dollar on a day with play; one bank per player ---------- */
    piggy() {
      const sum = $('#md-sum'), drop = $('#md-drop'), pig = $('#md-pig'), coins = $$('.md-coin-in', pig), meter = $('#md-meter');
      let goal = 5, v = 2, opened = false;
      const first = () => goal === 5 ? 2 : 1, start = () => `The bank opens at $${goal}.`;
      const draw = () => {
        sum.innerHTML = `$${v} <span>of $${goal}</span>`; coins.forEach((c, i) => c.classList.toggle('in', i < v)); pig.classList.toggle('open', opened);
        meter.style.setProperty('--n', goal); meter.innerHTML = Array.from({ length: goal }, (_, i) => `<i${i < v ? ' class="in"' : ''}></i>`).join('');
        go.textContent = opened ? 'On your balance' : v < goal ? 'Play on a new day' : 'Open the bank'; off(go, opened); showAgain(v !== first() || opened);
      };
      T.press(go, async () => {
        if (v < goal) {
          off(go, true); drop.classList.remove('fall'); void drop.getBoundingClientRect(); drop.classList.add('fall');
          await wait(330); v++; draw(); if (!still()) off(go, true);
          tell(v < goal ? 'The casino added $1 for this day.' : `The bank holds $${goal}. You can open it.`);
          await wait(350); off(go, false);
        } else { opened = true; draw(); tell('The bank is open. One bank per player.'); }
      });
      const reset = () => { v = first(); opened = false; draw(); tell(start()); };
      T.press(again, reset);
      T.brief(say, (w, _, u) => { goal = +w.goal; if (u) reset(); });
      draw();
      T.brief($('#md-cost'), (w, _, u) => {
        const n = +w.n, sumUp = n * +w.t; $('#md-total').textContent = T.usd(sumUp);
        $('#md-total-t').textContent = `if every one of the ${T.num(n)} banks fills and opens. Each player gets one bank in a campaign. The budget cap you set is the ceiling: when it is reached, the campaign stops.`;
        if (u) T.say(`${T.usd(sumUp)} if every bank opens.`);
      });
    },

    /* ---------- a race, ranked two ways. Turnover is what was really staked, round by round ---------- */
    tournaments() {
      const rows = $$('#md-lanes li'), you = $('#md-lanes .you'), STAKES = [.2, .5, 1, 2, 5, 10, 20], DRAWN = [0, 3.2, 0, 21, 1.5];
      let by = 'mult', stake = .5, rounds = 0, staked = 0, rest;
      const place = (n) => n + (['th', 'st', 'nd', 'rd'][n] || 'th');
      const best = () => Math.max(0, ...DRAWN.slice(0, rounds));
      const score = (r, how) => how === 'mult' ? (r === you ? best() : +r.dataset.x) : r === you ? staked : r.dataset.s * 5;
      const rank = (how) => rows.slice().sort((a, b) => score(b, how) - score(a, how) || (a === you) - (b === you));
      const draw = () => {
        const topValue = by === 'mult' ? 120 : 100, order = rank(by), at = order.indexOf(you);
        /* a phone shows five rows: the first, the last, and the ones around you */
        const show = new Set([0, 7, at]); for (const d of [-1, 1, -2, 2, -3, 3, -4, 4]) if (show.size < 5 && order[at + d]) show.add(at + d);
        let near = 0;
        order.forEach((r, i) => {
          const v = score(r, by); r.style.setProperty('--row', i); $('.md-place', r).textContent = i + 1;
          r.classList.toggle('far', !show.has(i)); r.style.setProperty('--near', show.has(i) ? near++ : near);
          r.style.setProperty('--x', Math.min(1, Math.log1p(v) / Math.log1p(topValue)));
          $('.md-val', r).textContent = by === 'mult' ? 'x' + v : T.usd(v, true);
        });
        $('.md-stk', you).textContent = `${T.usd(rounds ? staked / rounds : stake, true)} a round`;
        go.textContent = rounds < 5 ? `Play round ${rounds + 1} of 5` : 'Start again';
        /* the reading order follows the ranking once the rows rest; moving them earlier would cut the movement */
        clearTimeout(rest); rest = setTimeout(() => order.forEach((r) => r.parentNode.append(r)), 700);
      };
      const here = (how) => place(rank(how).indexOf(you) + 1);
      const words = () => !rounds ? 'You have not played yet. The other seven have finished their five rounds.'
        : `You staked ${T.usd(staked, true)} in all. That is ${here('turn')} by turnover. Your best win is ${here('mult')} by multiplier.`;
      T.brief(say, (w, _, u) => { by = w.by; draw(); if (u) tell(by === 'turn' ? `By turnover the $20 player leads, with a best win of x2.5. ${rounds ? `You are ${here('turn')}.` : ''}`.trim() : words()); });
      T.range($('#md-stake'), { text: (i) => T.usd(STAKES[i], true), on: (i, u) => { stake = STAKES[i]; draw(); if (u) tell(rounds === 5 ? 'The race is over. This stake counts in the next one.' : `The next round is at ${T.usd(stake, true)}.${rounds ? ' Rounds already played keep their stake.' : ''}`); } });
      T.press(go, () => {
        if (rounds === 5) { rounds = staked = 0; draw(); return tell(words()); }
        const x = DRAWN[rounds++]; staked = Math.round((staked + stake) * 100) / 100; draw(); tell(`${x ? `This round won x${x}.` : 'No win in this round.'} ${words()}`);
      });
    },

    /* ---------- one box, four listed rewards ---------- */
    lootboxes() {
      const box = $('#md-box'), win = $('#md-win'), odds = $('#md-odds'), li = $$('li', odds);
      const GOT = [['5', 'free spins', 45], ['$2', 'bonus', 35], ['10', 'free spins', 15], ['$5', 'bonus', 5]];
      let mode = 'closed';
      T.press(go, async () => {
        if (mode === 'closed') {
          let r = chance() * 100; const k = Math.max(0, GOT.findIndex((g) => (r -= g[2]) < 0)), [v, t, n] = GOT[k];
          win.innerHTML = ticket(v, t); mode = 'open'; box.classList.add('open'); off(go, true); await wait(520);
          odds.classList.add('picked'); li.forEach((l, i) => l.classList.toggle('on', i === k)); off(go, false); go.textContent = 'Start again';
          tell(`${v} ${t}, credited at once. ${n} of 100 boxes hold this reward.`);
        } else {
          mode = 'closed'; box.classList.remove('open'); odds.classList.remove('picked'); li.forEach((l) => l.classList.remove('on')); go.textContent = 'Open the box'; tell('One of these four rewards is inside.');
        }
      });
    },

    /* ---------- the banner follows the player: a finished step closes it ---------- */
    banners() {
      const S = {      /* title, text, button, picture, and the same after the step is taken */
        mission: ['Day 3 is open', 'Finish the mission for 10 free spins.', 'Play today', 'ticket', 'Mission finished', '10 free spins are on your balance.'],
        streak: ['Claim 3 spins', 'Your third claim is ready. No deposit needed.', 'Claim', 'gift', '3 spins claimed', 'Tomorrow’s gift is 5 spins.'],
        gems: ['You have 400 gems', 'Choose what to spend them on.', 'Open the shop', 'chest', 'The shop is open', 'The price and the terms are on each item.'],
      };
      const box = $('#md-lobby'), hint = $('#md-hint'), line = $('#md-line'), art = $('#md-hint-a'), none = $('#md-none'), head = $('#md-none-h'), why = $('#md-none-t');
      let who = 'mission', at = 0;      /* 0 open, 1 the step is done, 2 nothing is open */
      const draw = () => {
        const s = S[who], calm = !s || at === 2; box.classList.toggle('calm', calm); hint.hidden = calm; none.hidden = !calm; again.hidden = !s;
        if (calm) { why.textContent = s ? 'Nothing is left open, so there is no banner.' : 'This player is on a break, so there is no banner.'; return `The lobby shows games only. ${why.textContent}`; }
        line.textContent = s[at * 4]; now.textContent = s[at * 4 + 1]; go.textContent = at ? 'Close' : s[2];
        if (art.dataset.now !== s[3]) { art.innerHTML = T.scene(s[3], 420, 420); art.dataset.now = s[3]; T.pop(art); }
        return `The banner says: ${line.textContent}. ${now.textContent}`;
      };
      art.dataset.now = 'ticket';
      T.brief(say, (w, _, u) => { who = w.who; at = 0; const text = draw(); if (u) T.say(text); });
      T.press(go, () => { at++; T.say(draw()); if (at === 2) head.focus({ preventScroll: true }); });
      T.press(again, () => { at = 0; T.say(draw()); go.focus({ preventScroll: true }); });
    },

    /* ---------- a gift placed on a chosen day; the first visit from that day on finds it ---------- */
    gives() {
      const LAST = 12, BACK = 24, days = $$('#md-grid button'), n = $('#md-quiet'), note = $('#md-moment'), box = $('#md-gift'), title = $('#md-title');
      const icon = days[18].querySelector('.ico'), visited = (d) => days[d - 1].classList.contains('in');
      let day = 19, claimed = false;
      const quiet = () => { let d = 0; for (let i = day - 1; i > 0 && !visited(i); i--) d++; return d; };
      const found = () => { let d = day; while (d <= LAST && !visited(d)) d++; return d <= LAST ? d : BACK; };
      const text = () => { const f = found(), q = quiet();
        return f === day ? `The player visits on day ${day} anyway. The gift would pay for a visit that needs no gift.`
          : f <= LAST ? `Day ${day} is quiet, but the player returns on day ${f} without a gift.`
            : q < 3 ? `${q ? `Only ${plural(q, 'quiet day')} so far.` : 'The player was here yesterday.'} They may come back without a gift.` : `The last visit was on day ${LAST}. The gift waits from day ${day}.`; };
      const result = () => { const f = found(); return f === day ? `Found on day ${f}, on a visit that happens anyway.` : f <= LAST ? `Found on day ${f}, on the next visit. It was coming without a gift.` : `Found on day ${f}, on the first visit since day ${LAST}.`; };
      const draw = () => {
        days.forEach((d, i) => { const on = i + 1 === day; d.classList.toggle('gift', on); d.setAttribute('aria-pressed', on); d.tabIndex = on ? 0 : -1; if (on) d.append(icon); d.classList.toggle('back', claimed && i + 1 === found()); });
        n.textContent = plural(quiet(), 'quiet day');
        box.classList.toggle('open', claimed); title.textContent = claimed ? '10 free spins' : 'A gift for you'; now.textContent = claimed ? `Found on day ${found()}, credited at once.` : `10 free spins, here since day ${day}.`;
        go.textContent = claimed ? 'On your balance' : 'Claim the gift'; off(go, claimed); note.textContent = claimed ? result() : text(); showAgain(claimed);
      };
      const put = (d) => { claimed = false; day = d; draw(); T.say(text()); };
      days.forEach((b) => {
        b.addEventListener('click', () => put(+b.dataset.d));
        b.addEventListener('keydown', (e) => {
          const cols = getComputedStyle(b.parentNode).gridTemplateColumns.split(' ').length, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]; if (!d) return;
          e.preventDefault(); const to = +b.dataset.d + d; if (to < 2 || to > 23) return; put(to); days[to - 1].focus();
        });
      });
      T.press(go, () => { claimed = true; draw(); T.say(`10 free spins are credited. ${result()}`); });
      T.press(again, () => { claimed = false; draw(); T.say(text()); });
      draw();
    },

    /* ---------- two players, one fair toss, seen on both screens. Before it, each coin shows its player's side ---------- */
    coinflip() {
      const stage = $('.md-stage', open), pick = $('select', say), SIDE = ['heads', 'tails'], cap = (s) => s[0].toUpperCase() + s.slice(1);
      const seat = ['my', 'their'].map((k) => ({ big: $(`#md-${k}`), small: $(`#md-${k}-now`), rows: $$(`#md-${k}-sides div`), coin: $('.md-turn', $(`#md-${k}`).closest('.phone')), half: 0 }));
      let mine = 0, done = false, busy = false;
      const turn = (s) => s.coin.style.setProperty('--half', s.half);
      const ready = () => {
        done = false; stage.classList.remove('up'); go.textContent = 'Toss the coin';
        seat.forEach((s, k) => { const side = k ? 1 - mine : mine; s.half = side; turn(s); s.big.textContent = `You have ${SIDE[side]}`; s.small.textContent = 'One chance in two.';
          s.rows.forEach((r, i) => { r.className = ''; $('dd', r).textContent = cap(SIDE[i ? 1 - side : side]); }); });
      };
      T.brief(say, (w, _, u) => { mine = +w.side; ready(); if (u) T.say(`You have ${SIDE[mine]}. The other player has ${SIDE[1 - mine]}.`); });
      T.press(go, async () => {
        if (done) { ready(); return T.say(`You have ${SIDE[mine]}. The other player has ${SIDE[1 - mine]}.`); }
        const side = chance() < .5 ? 0 : 1; off(go, true); pick.disabled = busy = true; void stage.offsetWidth; stage.classList.add('up');
        seat.forEach((s) => { s.small.textContent = 'The coin is in the air.'; s.half += 6; if (s.half % 2 !== side) s.half++; turn(s); });
        await wait(1100);
        busy = pick.disabled = false; done = true; off(go, false); go.textContent = 'Start again';
        seat.forEach((s, k) => { const won = side === (k ? 1 - mine : mine); s.big.textContent = `${cap(SIDE[side])}. ${won ? 'You\u00a0win' : 'You\u00a0lose'}`; s.small.textContent = `You had ${SIDE[k ? 1 - mine : mine]}.`; s.rows.forEach((r, i) => { r.className = (i ? !won : won) ? 'won' : ''; }); });
        T.say(`${cap(SIDE[side])}. ${side === mine ? 'You win this toss.' : 'The other player wins this toss.'}`);
      });
    },

    /* ---------- a heap of coins; four hours, then the draw ---------- */
    jackpots() {
      const sum = $('#md-pot-sum'), pile = $('#md-heap'), HOURS = ['18:00', '19:00', '20:00', '21:00', '22:00'], NS = 'http://www.w3.org/2000/svg';
      let hour = 0, split = 'one', drawn = false;
      const pot = () => 1000 + hour * 200;
      const lot = $('#md-coins'), coins = $$('use', lot), names = $$('.md-pile-t', pile);
      while (coins.length < 36) { const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#s-coin'); u.setAttribute('width', 104); u.setAttribute('height', 104); u.style.opacity = 0; lot.append(u); coins.push(u); }
      /* the same rule as heap() in src/mechanics.mjs: row by row from the ground */
      const heap = (count, base, d, cx, ground) => { const out = []; for (let row = 0, left = count; left > 0 && row < base; row++) { const w = base - row, n = Math.min(w, left); for (let i = 0; i < n; i++) out.push([cx + (i - (w - 1) / 2) * d * .93, ground - d / 2 - row * d * .64]); left -= n; } return out; };
      const SPOT = [[200, 250], [600, 250], [200, 548], [600, 548]];      /* four piles stand apart, each with its sum */
      const lay = () => {
        const n = pot() / 50, one = split === 'one', d = one ? 104 : 78, at = one ? [heap(n, 8, d, 400, 560)] : SPOT.map(([x, y]) => heap(n / 4, 4, d, x, y));
        coins.forEach((c, i) => {
          const p = i >= n ? null : one ? at[0][i] : at[i % 4][Math.floor(i / 4)];
          if (!p) { c.style.opacity = 0; c.style.transform = 'translate(350px,-120px)'; return; }
          c.style.opacity = 1; c.style.transform = `translate(${(p[0] - d / 2).toFixed(1)}px,${(p[1] - d / 2).toFixed(1)}px) scale(${d / 104})`;
        });
        names.forEach((t) => { t.textContent = one ? '' : T.usd(pot() / 4); });
      };
      const draw = () => {
        const one = split === 'one';
        sum.innerHTML = `<b class="num">${one ? T.usd(pot()) : `4 × ${T.usd(pot() / 4)}`}</b> <span>${drawn ? (one ? 'paid to one player' : 'paid to four players') : `in the pot${one ? '' : 's'} at ${HOURS[hour]}`}</span>`;
        go.textContent = drawn ? 'Drawn' : hour < 4 ? 'Let an hour pass' : one ? 'Draw the round' : 'Draw four rounds'; off(go, drawn); showAgain(hour); lay();
      };
      T.brief(say, (w, _, u) => { split = w.split; if (!u) return; drawn = false; draw(); tell(split === 'one' ? 'One pot, one winner.' : 'The same money in four pots, for four players.'); });
      T.press(go, () => {
        if (hour < 4) { hour++; draw(); const r = hour * 200; tell(`${r} rounds played. One round has a chance of 1 in ${r}${split === 'four' ? ' for each pot' : ''}, whatever the stake.`); return; }
        drawn = true; const pick = []; while (pick.length < (split === 'one' ? 1 : 4)) { const p = 1 + Math.floor(chance() * 800); if (!pick.includes(p)) pick.push(p); }
        const paid = 'The casino paid $1,000 at the start and $1 a round, $1,800 in total.';
        draw(); tell(`${pick.length === 1 ? `Round ${pick[0]} of 800 was drawn.` : `Rounds ${pick.sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')} of 800 were drawn.`} ${paid}`);
      });
      T.press(again, () => { hour = 0; drawn = false; draw(); tell('The casino opens the pot with $1,000. The draw is at 22:00.'); });
      draw();
    },

    /* ---------- three goals slide three bolts away ---------- */
    lock() {
      const door = $('#md-door'), bolt = $$('.md-bolt', door), rows = $$('#md-goals li'), got = [false, false, false];
      let shown = true;
      const count = () => got.filter(Boolean).length;
      const draw = () => {
        const all = count() === 3, see = shown || all;
        bolt.forEach((b, i) => b.classList.toggle('got', got[i] && see)); door.classList.toggle('all', all);
        /* with the progress hidden a press still gets an answer: this goal is done, but not how many are left */
        rows.forEach((r, i) => { const b = $('button', r); r.classList.toggle('got', got[i]); b.textContent = got[i] ? 'Done' : 'Reach it'; off(b, got[i]); }); showAgain(count());
      };
      const text = () => { const c = count(); return c === 3 ? 'The lock is open. The 10 free spins are credited.' : !shown ? (c ? 'This goal is done. The player is not told how many keys are still missing.' : 'The goals are known. The player will not see how many keys are missing.') : c ? (c === 1 ? 'One key of three. Two goals left.' : 'Two keys of three. One goal left.') : 'No keys yet. The reward is already on show.'; };
      rows.forEach((r, i) => T.press($('button', r), () => { got[i] = true; draw(); tell(text()); }));
      T.brief(say, (w, _, u) => { shown = w.show === 'shown'; if (u) { draw(); tell(text()); } });
      T.press(again, () => { got.fill(false); draw(); tell(text()); });
      draw();
    },

    /* ---------- gems and a shelf ---------- */
    shop() {
      const out = $('#md-gems'), items = $$('#md-shelf li'), earn = $('#md-earn'), hello = now.textContent, label = earn.textContent;
      let gems = 400, bought = [];
      const name = (li) => $('h2', li).textContent, had = (li) => bought.filter((x) => x === li.dataset.k).length;
      const draw = () => {
        out.textContent = T.num(gems);
        items.forEach((li) => {
          const p = +li.dataset.p, b = $('button', li), n = had(li), full = li.dataset.k === 'race' && n, no = full || gems < p, note = $('.md-had', li);
          note.classList.toggle('off', !n); note.textContent = n ? `Credited${n > 1 ? `, ${n} times` : ''}` : '';
          off(b, no); b.textContent = full ? 'One per player' : no ? `${p} needed` : `${p} gems`;
          b.setAttribute('aria-label', full ? `${name(li)}: credited, one per player` : no ? `${name(li)}, ${p} gems, you have ${gems}` : `Get ${name(li)} for ${p} gems`);
        });
        const enough = gems >= 1000; off(earn, enough); earn.textContent = enough ? 'Enough for this example' : label; showAgain(bought.length || gems !== 400);
      };
      items.forEach((li) => T.press($('button', li), () => { gems -= +li.dataset.p; bought.push(li.dataset.k); draw(); li.classList.remove('new'); void li.offsetWidth; li.classList.add('new'); tell(`${name(li)} credited. You see this choice in your data.`); }));
      T.press(earn, () => { gems += 150; draw(); tell(`A mission is finished: 150 gems more, ${T.num(gems)} in all.`); });
      T.press(again, () => { gems = 400; bought = []; draw(); tell(hello); });
      draw();
      /* the choice of the group in, the next banner out */
      const NEXT = { spins: ['Play on three days', '10 free spins after Day 3', 'ticket'], bonus: ['Finish a mission', 'Reward: a $5 bonus, 1x wagering', 'coin'], box: ['Finish a mission', 'Reward: a box with listed chances', 'chest'], race: ['Join the weekend race', 'Best multiplier counts. Joining is optional', 'cup'] };
      const strip = $('#md-next-out');
      T.brief($('#md-next'), (w, _, u) => { if (!u) return; const [title, text, art] = NEXT[w.k]; strip.innerHTML = T.piece.strip({ title, text, art }); T.pop(strip); T.say(`The next banner says: ${title}. ${text}.`); });
    },
  };
  PLAY[open.dataset.play]();

  /* ---------- under the screen: one player, state by state ---------- */
  (() => {
    const box = $('.md-u'); if (!box) return;
    const layers = $$('.md-u-s', box), trays = $$('#md-u-trays li'), M = JSON.parse($('#md-u-trays').dataset.m), radios = $$('#md-u-pick input');
    const cash = (v) => '$' + v.toLocaleString('en-US', v >= 100 || !v ? {} : { minimumFractionDigits: 2 });
    let at = 0;
    const show = (i, byUser) => {
      const was = M[at], now = M[i], from = was.findIndex((v, k) => v > now[k] + .001); at = i;
      layers.forEach((l) => l.classList.toggle('on', +l.dataset.s === i));
      trays.forEach((t, k) => {
        const chip = $('i', t); chip.textContent = cash(now[k]); t.classList.toggle('has', now[k] > 0);
        /* the money comes from the box it was in */
        if (byUser && !still() && from >= 0 && now[k] > was[k] + .001) chip.animate([{ transform: `translateX(${(from - k) * 104}%)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2, .9, .25, 1)' });
      });
      if (!byUser) return;
      const text = (s) => $(`${s} .md-u-s.on`, box).textContent.replace(/\s+/g, ' ').trim();
      T.say(`${$('.md-u-ev .on .t-mid', box).textContent}. ${$('.md-u-ct .on .md-u-n', box).textContent}. ${text('.md-u-bd')}`);
    };
    T.choice($('#md-u-pick'), (v, byUser) => show(+v, byUser));
    /* the button on the phone is what the player presses. The next state has its own: the focus goes there */
    $$('[data-go]', box).forEach((b) => T.press(b, () => {
      const to = +b.dataset.go; radios[to].checked = true; show(to, true);
      ($('.md-u-ph .on [data-go]', box) || radios[to]).focus({ preventScroll: true });
    }));

    /* the sentence for the agent and the places its budget gives. All sums in cents */
    const D = JSON.parse(box.dataset.sum), line = $('#md-say2'), n = $('#md-n'), unit = $('#md-n-t'), why = $('#md-n-w'), copy = $('#md-copy');
    T.brief(line, (w, _, byUser) => {
      const b = +w.b * 100, c = Math.round(D.r[w.r] * 100), pot = D.sum === 'pot';
      if (!c) { n.textContent = D.none[0]; unit.textContent = D.none[1]; why.textContent = D.none[2]; }
      else {
        const k = pot ? (b - c) / 100 : Math.floor(b / c), left = pot ? 0 : b - k * c;
        n.textContent = T.num(k); unit.textContent = k === 1 && D.one || D.many;
        why.textContent = D.why.replace('{B}', cash(b / 100)).replace('{C}', cash(c / 100)) + (left ? ` ${cash(left / 100)} is left over.` : '');
      }
      if (byUser) { copy.textContent = 'Copy the sentence'; T.say(`${n.textContent} ${unit.textContent}. ${why.textContent}`); }
    });
    const sentence = () => { const c = line.cloneNode(true); $$('select', c).forEach((s) => s.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
    T.press(copy, async () => {
      const text = sentence(); let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {
        const a = document.createElement('textarea'); a.value = text; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select();
        try { ok = document.execCommand('copy'); } catch {} a.remove(); copy.focus({ preventScroll: true });
      }
      if (!ok) getSelection().selectAllChildren(line);
      copy.textContent = ok ? 'Copied' : 'Selected, now copy it'; T.say(ok ? 'The sentence is copied.' : 'The sentence is selected. Copy it with your keyboard.');
      setTimeout(() => { copy.textContent = 'Copy the sentence'; }, 2600);
    });
  })();

  /* ---------- where it appears, and the casino style of every screen of this mechanic ---------- */
  const place = $('#md-place'), screen = $('#md-screen'), lines = $$('#md-place-t span');
  T.brief(place, (w, _, u) => { if (!u) return; screen.dataset.place = w.place; lines.forEach((l) => { l.hidden = l.dataset.place !== w.place; }); T.pop(screen); T.say(lines.find((l) => !l.hidden).textContent); });
  T.skins((name) => { document.documentElement.removeAttribute('data-skin'); $$('.md-skin').forEach((el) => { if (!el.closest('.md-near')) el.dataset.skin = name; }); });
})();
