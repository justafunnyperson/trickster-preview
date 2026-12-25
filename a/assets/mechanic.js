/* The twelve mechanic pages: one small playable each, and the parts they share. HTML comes from src/mechanics.mjs. */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T, ART = window.MECH_ART;
  const open = $('.md-open'); if (!open) return;
  const still = () => T.reduced.matches, wait = (ms) => new Promise((r) => setTimeout(r, still() ? 0 : ms));
  /* a fair random number from 0 to 1 */
  const chance = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; };
  const go = $('#md-go'), now = $('#md-now'), again = $('#md-again');
  const tell = (text) => { now.textContent = text; T.say(text); };
  const off = (b, no) => b.setAttribute('aria-disabled', !!no);
  /* "Start again" can only be used when something has happened. Its place is kept, so nothing moves. If it hides itself, the focus goes to the main button. */
  const showAgain = (on) => { if (!again) return; const had = document.activeElement === again; if (!on && had) go?.focus(); again.style.visibility = on ? '' : 'hidden'; };
  /* a key held down is one press */
  addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('main button')) e.preventDefault(); });
  const path = (key) => ({ path: ART[key].d, view: [0, 0, 100, 100] });
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  showAgain(false);

  const PLAY = {
    /* ---------- three days fill, then join into the reward ---------- */
    missions() {
      const box = $('#md-days'), days = $$('.md-day', box);
      let done = 0;
      const draw = () => {
        box.dataset.done = done;
        days.forEach((d, i) => { d.classList.toggle('done', i < done); d.classList.toggle('next', i === done); $('span', d).textContent = i < done ? 'Done' : i === done ? 'Play one round' : 'Opens later'; });
        go.textContent = done < 3 ? `Play on day ${done + 1}` : 'Reward credited'; off(go, done === 3); showAgain(done);
      };
      const play = () => { done++; draw(); tell(done < 3 ? `Day ${done} is saved. Day ${done + 1} opens tomorrow.` : 'Done. The 10 free spins are credited.'); };
      T.press(go, play);
      /* the open day itself can be pressed as well; the button stays for the keyboard */
      days.forEach((d, i) => T.press(d, () => { if (i === done) play(); }));
      T.press(again, () => { done = 0; draw(); tell('Reward: 10 free spins after day 3.'); });
      draw();
    },

    /* ---------- the wheel stops at the middle of the prize it drew, never next to a line ---------- */
    wheel() {
      const slices = $$('.md-slice'), prize = slices.map((g) => ({ g, name: $('text', g).textContent, share: parseInt($('.md-share', g).textContent, 10) }));
      let at = 0; prize.forEach((p) => { p.mid = (at + p.share / 2) * 3.6; at += p.share; });
      const draw = () => { let r = chance() * 100; return prize.find((p) => (r -= p.share) < 0) || prize[0]; };
      const turn = $('#md-turn'), hub = $('#md-hub b');
      let angle = parseFloat(turn.style.transform.slice(7)) || 0;
      T.press(go, async () => {
        const p = draw(); off(go, true); hub.textContent = 'Turning'; slices.forEach((s) => s.classList.remove('won'));
        angle = Math.ceil(angle / 360) * 360 + 720 - p.mid; turn.style.transform = `rotate(${angle}deg)`;
        await wait(1900);
        p.g.classList.add('won'); hub.textContent = p.name; off(go, false); go.textContent = 'Spin the example again';
        tell(`${p.name === 'Box' ? 'A box' : p.name}. The chance was ${p.share}%. A real player gets one spin.`);
      });
      /* 1,000 players, one spin each */
      const list = $$('#md-odds li'), many = $('#md-many'), N = 1000;
      let count = list.map((li) => prize.find((p) => p.name === li.dataset.n).share * 10), runs = 0;
      const sorted = (w, h) => {
        const cw = w / 5, step = Math.min(cw * .78 / 14, h / 34), out = [];
        count.forEach((c, k) => { for (let i = 0; i < c; i++) out.push([k * cw + cw * .02 + (i % 14 + .5) * step, h - (Math.floor(i / 14) + .5) * step, step * .37]); });
        return out;
      };
      /* before the first run the players wait beside the lines, or above them where there is room */
      const waiting = (w, h, n) => {
        const cw = w / 5, step = Math.min(cw * .78 / 14, h / 34), room = h - 400 / 14 * step;
        return room > h * .35 ? T.rect(n, 0, 0, w, room * .8, { size: .3 }) : T.rect(n, cw * 2, 0, w - cw * 2, h - (150 / 14 + 3) * step, { size: .3 });
      };
      const forms = { all: waiting };
      T.ready(() => {
        const crowd = T.crowd($('#md-many-dots'), { a: T.WHITE, start: 'all', n: N, forms, layout: (w, h) => {
          const cw = w / 5, step = Math.min(cw * .78 / 14, h / 34);
          $('#md-columns').style.setProperty('--step', step + 'px');
          $$('.md-mark').forEach((m, k) => { m.style.cssText = `left:${k * cw}px;width:${14 * step + cw * .04}px;bottom:${+list[k].dataset.want / 14 * step}px`; });
        } });
        T.press(many, async () => {
          const c = list.map(() => 0);
          for (let i = 0; i < N; i++) { const p = draw(); c[list.findIndex((li) => li.dataset.n === p.name)]++; }
          count = c; const name = 's' + ++runs; forms[name] = sorted;
          $('#md-chart-t').textContent = 'The line is the stated chance. The dots are what this group drew.';
          list.forEach((li, k) => { $('.md-drawn', li).innerHTML = `${c[k]} <i>drawn</i>`; });
          many.textContent = 'Spin another 1,000';
          T.say('Out of 1,000 spins: ' + list.map((li, k) => `${li.dataset.n} ${c[k]}`).join(', ') + '.');
          crowd.go(name, { ms: 700 });
        });
      });
      list.forEach((li, k) => { li.dataset.want = count[k]; const m = document.createElement('i'); m.className = 'md-mark'; $('#md-columns').append(m); });
    },

    /* ---------- five steps, one forgiven day ---------- */
    claimer() {
      const steps = $$('#md-stairs li'), miss = $('#md-miss'), track = $('#md-track'), R = ['1 spin', '2 spins', '3 spins', '5 spins', 'a box'];
      let step, day, missed, log, from, starts;
      const draw = () => {
        steps.forEach((s, i) => { s.classList.toggle('done', i < step); s.classList.toggle('next', i === step); });
        track.innerHTML = log.map((l) => `<i class="${l}"></i>`).join('');
        go.textContent = step < 5 ? `Claim ${R[step]}` : 'Streak complete'; off(go, step === 5); off(miss, step === 5 || !step); showAgain(log.length);
      };
      /* from is the day on which the present streak began */
      const reset = () => { step = 0; day = 1; from = 1; starts = 0; missed = 0; log = []; draw(); };
      T.press(go, () => {
        const got = R[step++]; log.push('in'); day++; draw();
        tell(step < 5 ? `Claimed ${got}. Tomorrow, day ${day}: ${R[step]}.`
          : `Claimed ${got} after ${starts ? `${starts === 1 ? 'one restart' : plural(starts, 'restart')} and ` : ''}a streak of ${plural(day - from, 'day')}${missed ? ', one forgiven' : ''}.`);
      });
      T.press(miss, () => {
        log.push('out'); day++;
        if (!missed) { missed = 1; draw(); tell(`Day ${day - 1} missed and forgiven. ${R[step][0].toUpperCase() + R[step].slice(1)} ${step === 4 ? 'is' : 'are'} still next.`); }
        else { step = 0; missed = 0; from = day; starts++; draw(); tell('A second missed day. The streak starts again at 1 spin.'); }
      });
      T.press(again, () => { reset(); tell('Day 1. The first claim is 1 spin.'); });
      reset();
    },

    /* ---------- the pig fills by the casino's dollar a round ---------- */
    piggy() {
      const fill = $('#md-pig-fill'), sum = $('#md-sum'), drop = $('#md-drop'), pig = $('#md-pig');
      let v = 0, opened = false;
      const level = () => { const in$ = opened ? 0 : v; fill.style.transform = `translateY(${(1 - in$ / 5) * 72}px)`; sum.textContent = '$' + in$; };
      const draw = () => { level(); go.textContent = opened ? 'Paid out' : v < 5 ? 'Play a round' : 'Open the bank'; off(go, opened); showAgain(v || opened); pig.classList.toggle('open', opened); pig.classList.toggle('over', v > 2 && !opened); };
      T.press(go, async () => {
        if (v < 5) {
          off(go, true); drop.classList.remove('fall'); void drop.getBoundingClientRect(); drop.classList.add('fall');
          await wait(330); v++; draw(); if (!still()) off(go, true);
          tell(v < 5 ? `The casino added $1. $${v} of $5 saved.` : 'The target is reached. The player can open the bank.');
          await wait(350); off(go, false);
        } else { opened = true; draw(); tell('The $5 bonus is on the balance. The bank is empty.'); }
      });
      T.press(again, () => { v = 0; opened = false; draw(); tell('The bank opens at $5.'); });
      draw();
      let P = 2000, A = 5, B = 1;
      const total = (byUser) => {
        const all = T.usd(P * A * B);
        $('#md-total').textContent = all; $('#md-total-t').textContent = `${T.num(P)} players times ${T.usd(A)} times ${plural(B, 'bank')}, if every bank is opened.`;
        if (byUser) T.say(`At most ${all}.`);
      };
      T.range($('#md-pl'), { text: T.num, on: (x, u) => { P = x; total(u); } }); T.range($('#md-ta'), { text: (x) => T.usd(x), on: (x, u) => { A = x; total(u); } });
      T.range($('#md-ba'), { text: String, on: (x, u) => { B = x; total(u); } });
    },

    /* ---------- a race, ranked two ways ---------- */
    tournaments() {
      const rows = $$('#md-lanes li'), you = $('#md-lanes .you'), STAKES = [.2, .5, 1, 2, 5, 10, 20], DRAWN = [0, 3.2, 0, 41, 1.5];
      let by = 'mult', stake = .5, rounds = 5, rest; /* the five rounds are played, so the first move of the slider shows the point */
      const place = (n) => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || (n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
      const best = () => Math.max(0, ...DRAWN.slice(0, rounds));
      const score = (r, how) => { const s = r === you ? stake : +r.dataset.s, x = r === you ? best() : +r.dataset.x; return how === 'mult' ? x : s * (r === you ? rounds : 5); };
      const rank = (how) => rows.slice().sort((a, b) => score(b, how) - score(a, how) || (a === you) - (b === you));
      const draw = () => {
        const top = by === 'mult' ? 120 : 100, order = rank(by);
        order.forEach((r, i) => {
          const v = score(r, by); r.style.setProperty('--row', i);
          r.style.setProperty('--x', Math.min(1, v / top));
          $('.md-val', r).textContent = by === 'mult' ? 'x' + v : T.usd(v, true);
        });
        $('.md-stk', you).textContent = `${T.usd(stake, true)} a round`;
        go.textContent = rounds < 5 ? `Play round ${rounds + 1} of 5` : 'Replay your rounds';
        /* the reading order follows the ranking once the rows rest; moving them earlier would cut the movement */
        clearTimeout(rest); rest = setTimeout(() => order.forEach((r) => r.parentNode.append(r)), 700);
      };
      const here = (how) => place(rank(how).indexOf(you) + 1);
      const words = () => `With ${T.usd(stake, true)} a round you are ${here('mult')} by multiplier and ${here('turn')} by turnover.`;
      T.choice($('#md-by'), (v, u) => { by = v; draw(); if (u) tell(by === 'turn' ? `The $20 player leads by turnover with a best win of x2.5. You are ${here('turn')}.` : words()); });
      T.range($('#md-stake'), { text: (i) => T.usd(STAKES[i], true), on: (i, u) => { stake = STAKES[i]; draw(); if (u) tell(words()); } });
      T.press(go, () => {
        if (rounds === 5) rounds = 0;
        const x = DRAWN[rounds++]; draw(); tell(`Round ${rounds}: ${x ? `x${x}` : 'no win'}. ${words()}`);
      });
      T.ready(() => T.crowd($('#md-open-dots'), { a: T.WHITE, start: 'cup', players: 12400, area: (w, h) => (T.phone.matches ? w * h * .22 : w * h * .3), forms: {
        cup: (w, h, n) => T.phone.matches ? T.shape(path('tournaments'), n, { x: w * .1, y: h - w * .86, w: w * .8, h: w * .8 }) : T.shape(path('tournaments'), n, { x: w * .5, y: h * .15, w: w * .47, h: h * .8, align: 1 }),
      } }));
    },

    /* ---------- one hundred boxes, seen open before they are closed ---------- */
    lootboxes() {
      const wall = $('#md-wall'), cells = $$('button', wall), inside = $$('#md-inside li'), NAME = inside.map((l) => $('b', l).textContent), SHARE = [45, 35, 15, 5];
      let mode = 'open', at = 0, since = 0;
      const lock = (no) => cells.forEach((c, i) => { c.disabled = no; c.tabIndex = !no && i === at ? 0 : -1; });
      const pick = (c) => {
        if (mode !== 'closed') return;
        const k = +c.dataset.k; mode = 'picked'; since = performance.now(); lock(true); c.classList.add('mine'); wall.dataset.mode = 'picked';
        inside.forEach((l, i) => l.classList.toggle('on', i === k)); c.setAttribute('aria-label', `${c.getAttribute('aria-label')}, ${NAME[k]}`);
        go.textContent = 'Look inside again'; go.focus({ preventScroll: true });
        tell(`${NAME[k]}, credited at once. ${SHARE[k]} of the 100 boxes held it.`);
      };
      T.press(go, async () => {
        if (mode === 'open') {
          off(go, true); wall.dataset.mode = 'closed'; await wait(260);
          const kinds = cells.map((_, i) => (i < 45 ? 0 : i < 80 ? 1 : i < 95 ? 2 : 3));
          for (let i = 99; i > 0; i--) { const j = Math.floor(chance() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
          wall.classList.add('mix'); await wait(420); wall.classList.remove('mix');
          cells.forEach((c, i) => { c.dataset.k = kinds[i]; }); mode = 'closed'; lock(false); off(go, false); go.textContent = 'Open one for me';
          tell('Closed and shuffled. Open any box, or let us choose one.');
        } else if (mode === 'closed') pick(cells[Math.floor(chance() * 100)]);
        else {
          if (performance.now() - since < 700) return; /* the second half of a double Enter must not throw the prize away */
          mode = 'open'; wall.dataset.mode = 'open'; inside.forEach((l) => l.classList.remove('on'));
          cells.forEach((c, i) => { c.classList.remove('mine'); c.dataset.k = i < 45 ? 0 : i < 80 ? 1 : i < 95 ? 2 : 3; c.setAttribute('aria-label', `Box ${i + 1}`); });
          go.textContent = 'Close and shuffle'; tell('All 100 boxes are open again.');
        }
      });
      cells.forEach((c, i) => {
        T.press(c, () => pick(c));
        c.addEventListener('keydown', (e) => {
          const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10 }[e.key]; if (!d) return;
          e.preventDefault(); const to = i + d; if (to < 0 || to > 99) return;
          c.tabIndex = -1; at = to; cells[to].tabIndex = 0; cells[to].focus();
        });
      });
      wall.dataset.mode = 'open';
    },

    /* ---------- the banner follows the player ---------- */
    banners() {
      /* last seen, the banner, its button; then the same after the button: the player stays the same person */
      const S = {
        new: ['Last seen: opened the lobby for the first time today.', 'New here? See how the three-day mission works.', 'See the mission', 'Last seen: read the rules of the mission.', 'One round a day on three days, for 10 free spins.'],
        mission: ['Last seen: finished day 2 of a three-day mission.', 'Day 3 is open. Finish it for 10 free spins.', 'Play today', 'Last seen: played on day 3.', 'Mission finished. 10 free spins are credited.'],
        streak: ['Last seen: claimed on two days in a row.', 'Your third claim is ready: 3 spins.', 'Claim', 'Last seen: claimed today.', '3 spins are credited. Tomorrow: 5 spins.'],
        gems: ['Last seen: earned gems and has not used them.', 'You have 400 gems. Choose what to spend them on.', 'Open the shop', 'Last seen: opened the shop.', '10 free spins cost 200 gems in the shop.'],
        break: ['This player has set a break. Your casino’s own rules for a break apply.', 'No banner and no offer.'],
      };
      const box = $('#md-lobby'), read = $('#md-read'), line = $('#md-line'), banner = $('#md-banner');
      let cur = 'mission', done = false, turn = 0;
      const show = async () => {
        const t = ++turn, rest = cur === 'break'; banner.classList.add('swap'); await wait(170); if (t !== turn) return;
        const [a, b] = S[cur].slice(done ? 3 : 0); read.textContent = a; line.textContent = b; go.textContent = done ? 'Show the banner again' : S[cur][2] || 'No action';
        box.dataset.state = rest ? 'off' : 'on'; go.style.visibility = rest ? 'hidden' : ''; banner.classList.remove('swap');
        T.say(`${a} ${rest || done ? '' : 'The banner says: '}${b}`);
      };
      T.choice($('#md-people'), (v, u) => { if (u) { cur = v; done = false; show(); } });
      T.press(go, () => { if (cur === 'break') return; done = !done; show(); });
    },

    /* ---------- a gift placed on a chosen day ---------- */
    gives() {
      const LAST = 12, BACK = 24, line = $('#md-line30'), days = $$(':scope > i', line), gift = $('#md-gift'), box = $('#md-moment');
      const VISITS = days.map((d, i) => d.classList.contains('in') ? i + 1 : 0).filter(Boolean);
      const n = $('#md-quiet'), nt = $('#md-quiet-t');
      let day = 19, state = 'set';
      /* quiet days between the last visit and day d */
      const before = (d) => d - 1 - Math.max(0, ...VISITS.filter((v) => v < d));
      const count = (d) => { const q = before(d); n.textContent = q; nt.textContent = q === 1 ? 'quiet day' : 'quiet days'; };
      const text = () => day > BACK ? `This player comes back on day ${BACK}. A gift on day ${day} is too late for that visit.`
        : day <= LAST ? `On day ${day} this player still visits without a gift.`
          : day === LAST + 1 ? 'The player was here yesterday. It is too early for a gift.'
            : day - LAST < 4 ? `Only ${plural(before(day), 'quiet day')} so far. The player may come back without a gift.`
              : `The last visit was on day ${LAST}. The gift waits from day ${day}.`;
      const at = (d) => line.style.setProperty('--d', d - 1);
      const s = T.slider(gift, { min: 2, max: 30, value: day, page: 5, text: (v) => `Day ${v}`, field: line,
        from: (e) => { const b = line.getBoundingClientRect(); const cols = T.phone.matches ? 10 : 30, cell = (v, k) => Math.max(0, Math.min(k - 1, Math.floor(v * k)));
          return state === 'set' ? 1 + cell((e.clientX - b.left) / b.width, cols) + (cols === 10 ? 10 * cell((e.clientY - b.top) / b.height, 3) : 0) : day; },
        on: (v, u) => { if (state !== 'set') return; day = v; at(day); count(day); if (u) { now.textContent = text(); T.say(text()); } } });
      const reset = () => { state = 'set'; box.dataset.state = state; days.forEach((d) => d.classList.remove('hit')); days[BACK - 1].classList.remove('in'); gift.removeAttribute('aria-disabled'); go.textContent = 'Go to the next visit'; off(go, false); s.set(day); at(day); count(day); showAgain(false); };
      T.press(go, () => {
        if (state === 'set') {
          /* a gift that is there early is found on the next visit; after day 12 the next visit is day 24 */
          const visit = VISITS.find((v) => v >= day) || BACK, late = day > BACK, anyway = visit <= LAST;
          state = late ? 'late' : 'back'; box.dataset.state = state; days[BACK - 1].classList.toggle('in', !anyway); days[visit - 1].classList.add('hit'); if (!late) at(visit);
          count(visit); showAgain(true); gift.setAttribute('aria-disabled', 'true'); go.textContent = late ? 'Nothing to claim' : 'Claim 10 free spins'; off(go, late);
          tell(late ? `Day ${BACK}. The player came back without a gift.`
            : anyway ? `Day ${visit}. The gift goes to a player who was coming anyway.`
              : `Day ${visit}. The player is back. Only a test can show if the gift is the reason.`);
        } else { state = 'claimed'; box.dataset.state = state; go.textContent = 'On the balance'; off(go, true); tell('The 10 free spins are on the balance. No deposit, 1x wagering.'); }
      });
      T.press(again, () => { reset(); tell(text()); });
      count(day);
    },

    /* ---------- two players, one fair toss ---------- */
    coinflip() {
      const coin = $('#md-coin'), my = $('#md-my'), their = $('#md-their'), swap = $('#md-swap'), you = $('#md-you'), them = $('#md-them'), SIDE = ['Heads', 'Tails'];
      let mine = 0, half = 0;
      const seats = () => { my.textContent = SIDE[mine]; their.textContent = SIDE[1 - mine]; swap.textContent = `Take ${SIDE[1 - mine].toLowerCase()}`; };
      const clear = () => { you.classList.remove('lost'); them.classList.remove('lost'); };
      T.press(swap, () => { mine = 1 - mine; seats(); clear(); tell(`You have ${SIDE[mine].toLowerCase()}. The other player has ${SIDE[1 - mine].toLowerCase()}.`); });
      T.press(go, async () => {
        const side = chance() < .5 ? 0 : 1; off(go, true); off(swap, true); clear();
        half = half + 6 + ((half + 6) % 2 !== side ? 1 : 0); coin.style.setProperty('--half', half); coin.classList.remove('up'); void coin.offsetWidth; coin.classList.add('up');
        await wait(1100);
        const won = side === mine; (won ? them : you).classList.add('lost'); off(go, false); off(swap, false); go.textContent = 'Toss again';
        tell(`${SIDE[side]}. ${won ? 'You win this toss.' : 'The other player wins this toss.'}`);
      });
      seats();
    },

    /* ---------- a pot of dots; four hours, then the draw ---------- */
    jackpots() {
      const sum = $('#md-pot-sum'), HOURS = ['18:00', '19:00', '20:00', '21:00', '22:00'];
      let hour = 0, split = 'one', drawn = false;
      const pot = () => 1000 + hour * 200, N = 1800, key = () => `${split}${drawn ? 0 : hour}`;
      const forms = {};
      const make = (sp, h, dr) => (w, hh, n) => {
        const have = 1000 + h * 200, R = Math.min(w, hh) / 2 * .97, unit = R / Math.sqrt(N), out = Array(n), cx = w / 2, cy = hh / 2;
        const spot = (k, x, y) => { const r = unit * Math.sqrt(k + .5), a = k * 2.399963; return [x + r * Math.cos(a), y + r * Math.sin(a)]; };
        for (let i = 0; i < n; i++) {
          const on = i < have, tone = i < 1000 ? 1 : 0;
          let x, y;
          if (sp === 'one') [x, y] = spot(i, cx, cy);
          else { const g = i % 4, q = R * .5; [x, y] = spot(Math.floor(i / 4), cx + (g % 2 ? q : -q), cy + (g > 1 ? q : -q)); }
          if (!on) { const a = i * 2.399963; x = cx + Math.cos(a) * R; y = cy + Math.sin(a) * R; }
          out[i] = [x, y, on ? unit * .62 : 0, tone, on ? 1 : 0];
        }
        return out;
      };
      for (const sp of ['one', 'four']) for (let h = 0; h < 5; h++) forms[`${sp}${h}`] = make(sp, h);
      let crowd;
      const box = $('#md-split'), one = () => split === 'one';
      const draw = () => {
        /* after the draw the money has left, and the new pot stands at the start sum again */
        const v = drawn ? 1000 : pot(), word = drawn ? (one() ? 'in the new pot' : 'in the new pots') : `${one() ? 'in the pot' : 'in the pots'} at ${HOURS[hour]}`;
        sum.innerHTML = `<b class="t-big">${one() ? '' : '4 × '}${T.usd(one() ? v : v / 4)}</b><span>${word}</span>`;
        go.textContent = drawn ? 'Paid' : hour < 4 ? 'Let an hour pass' : 'Hold the draw'; off(go, drawn); showAgain(hour);
        $$('input', box).forEach((i) => { i.disabled = drawn; }); /* a finished draw cannot be changed */
        crowd?.go(key(), { ms: 700 });
      };
      const rounds = () => { const r = hour * 200; return !hour ? 'Draw at 22:00. The casino opens the pot with $1,000.'
        : hour < 4 ? `${r} rounds so far. At 22:00 ${one() ? 'one of all rounds wins' : 'four of all rounds win'}.`
          : one() ? '800 rounds in total. One of them wins, so each has a chance of 1 in 800.' : '800 rounds in total. Four of them win, so each has a chance of 4 in 800.'; };
      T.choice(box, (v, u) => { split = v; if (u) { draw(); tell(hour === 4 ? rounds() : one() ? 'One pot, one winner.' : 'The same money in four pots, so four rounds win.'); } });
      T.press(go, () => {
        if (hour < 4) { hour++; draw(); tell(rounds()); return; }
        const won = T.usd(one() ? pot() : pot() / 4);
        drawn = true; const pick = []; while (pick.length < (one() ? 1 : 4)) { const p = 1 + Math.floor(chance() * 800); if (!pick.includes(p)) pick.push(p); }
        draw(); tell(one() ? `Round ${pick[0]} of 800 was drawn and paid ${won}. A new pot opens.` : `Rounds ${pick.sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')} of 800 were drawn and paid ${won} each.`);
      });
      T.press(again, () => { hour = 0; drawn = false; draw(); tell(rounds()); });
      T.ready(() => { crowd = T.crowd($('#md-pot'), { a: T.WHITE, b: [.45, .55, 1], start: key(), n: N, forms }); });
      draw();
    },

    /* ---------- three rings turn until their gaps meet ---------- */
    lock() {
      const box = $('#md-rings'), rings = $$('.md-ring', box), rows = $$('#md-goals li'), hide = $('#md-hide');
      const got = [false, false, false];
      const count = () => got.filter(Boolean).length, GOAL = rows.map((r) => $('span', r).textContent);
      /* with the progress hidden, no row tells what is done, until the lock is open */
      const secret = () => hide.checked && count() < 3;
      const draw = () => {
        rings.forEach((r, i) => r.classList.toggle('got', got[i])); open.classList.toggle('hidden-progress', secret());
        rows.forEach((r, i) => { const b = $('button', r), shown = got[i] && !secret(); r.classList.toggle('got', shown); b.textContent = shown ? 'Reached' : 'Reach it'; b.setAttribute('aria-label', `${shown ? 'Reached' : 'Reach the goal'}: ${GOAL[i]}`); off(b, shown); });
        box.classList.toggle('open', count() === 3); showAgain(count());
      };
      const text = () => { const c = count(); return c === 3 ? 'The lock is open. The 10 free spins are credited.' : hide.checked ? (c ? 'Saved. The player is not told how many goals are left.' : 'The player knows the goals, and will not see the progress.') : c ? (c === 1 ? 'One key of three. Two goals left.' : 'Two keys of three. One goal left.') : 'No keys yet. The reward is already on show.'; };
      rows.forEach((r, i) => T.press($('button', r), () => { got[i] = true; draw(); tell(text()); }));
      hide.addEventListener('change', () => { draw(); tell(text()); });
      T.press(again, () => { got.fill(false); $('#md-goals button').focus({ preventScroll: true }); draw(); tell(text()); });
      draw();
    },

    /* ---------- gems and a shelf ---------- */
    shop() {
      const stones = $('#md-stones'), out = $('#md-gems'), items = $$('#md-shelf li'), earn = $('#md-earn'), purse = $('#md-purse');
      let gems = 400, bought = [];
      const draw = (from = gems) => {
        out.textContent = T.num(gems); purse.textContent = `${T.num(gems)} gems`; const last = items.find((li) => li.dataset.k === bought.at(-1)); $('#md-purse-t').textContent = last ? `left. ${$('h3', last).textContent} credited.` : 'to spend';
        const now = gems / 50, was = from / 50; stones.innerHTML = Array.from({ length: Math.max(now, was, 1) }, (_, i) => `<i class="${i < now ? (i >= was ? 'new' : '') : 'gone'}"></i>`).join('');
        items.forEach((li) => { const p = +li.dataset.p, b = $('button', li), n = bought.filter((x) => x === li.dataset.k).length, no = gems < p; off(b, no); b.textContent = no ? `Costs ${p}` : 'Get it'; li.classList.toggle('far', no); li.dataset.n = n || ''; });
        off(earn, gems > 650); /* the example stops at 800 gems */ showAgain(bought.length || gems !== 400);
      };
      const seen = () => { const c = items.map((li) => [$('h3', li).textContent, bought.filter((x) => x === li.dataset.k).length]).filter((x) => x[1]); return c.map(([t, n]) => `${t}${n > 1 ? ` ${n} times` : ''}`).join(', '); };
      items.forEach((li) => T.press($('button', li), () => { const was = gems; gems -= +li.dataset.p; bought.push(li.dataset.k); draw(was); tell(`Credited at once. This player chose: ${seen()}.`); }));
      T.press(earn, () => { const was = gems; gems += 150; draw(was); tell('Mission finished, 150 gems earned.'); });
      T.press(again, () => { gems = 400; bought = []; draw(); $('#md-shelf button').focus({ preventScroll: true }); tell('Choose what to spend them on.'); });
      draw();
    },
  };
  PLAY[open.dataset.play]();

  /* ---------- where it appears ---------- */
  const seat = $('#md-place'), screen = $('#md-screen');
  if (seat) T.choice(seat, (v, u) => {
    screen.dataset.place = v; $$('.md-place p[data-place]').forEach((p) => p.classList.toggle('on', p.dataset.place === v));
    if (u) T.say($('.md-place p.on').textContent);
  });

  /* ---------- the split: two versions in the shape of the mechanic and the control group ---------- */
  const g = $('#md-groups');
  if (g) T.ready(() => {
    const stage = $('.md-stage', g), key = g.dataset.key, part = g.dataset.split.split(',').map((s) => +s / 100), P = +g.dataset.players;
    const dark = /cobalt|ink/.test(g.closest('section').className), li = $$('li', g);
    /* three groups stand apart from the first moment, each above its name. When they are seen, the last one takes the colour of the control group */
    const groups = (mix) => (w, h, n) => {
      const nb = Math.round(n * part[1]), nc = Math.round(n * part[2]), na = n - nb - nc;
      const x = li.map((e) => e.offsetLeft - stage.offsetLeft), side = Math.min(h, x[1] - x[0] - w * .03);
      const at = (n0, x0) => T.shape(path(key), n0, { x: x0, y: h - side, w: side, h: side, valign: 1 });
      const A = at(na, x[0]), B = 'pair' in g.dataset ? T.rect(nb, x[1] + side * .06, h - side * .8, side * .76, side * .76).map(([a, b]) => [a, b, (A[0] || [0, 0, 2])[2]]) : at(nb, x[1]), r = (A.step || 6) * .5 * Math.sqrt(nc) * 1.08;
      return [...A, ...B, ...T.disc(nc, x[2] + r, h - r - side * .04, r, .82 * .5 * 1.55).map((p) => [...p, mix])];
    };
    const crowd = T.crowd($('#md-test-dots'), {
      a: dark ? T.WHITE : T.COBALT, b: dark ? T.CORAL_LIT : T.CORAL, start: 'drawn', players: P, area: (w, h) => w * h * .42, room: T.phone.matches ? 11 : 26,
      forms: { drawn: groups(0), split: groups(1) },
      layout: (w, h, n, unit) => { $('#md-unit').textContent = unit > 1 ? `One dot is ${unit} players.` : 'One dot is one player.'; },
    });
    T.onSeen(stage, () => crowd.go('split', { ms: 600, late: .8 }), .35);
  });
})();
