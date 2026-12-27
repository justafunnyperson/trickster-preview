/* How it connects: the playable check, the site preview, events, the first mechanic, the wallet, the letter and the clock. */
(() => {
  'use strict';
  const { $, $$ } = T, usd = (v) => T.usd(v, true);
  /* shows a class for one animation only */
  const flash = (el) => { el.classList.remove('new'); void el.offsetWidth; el.classList.add('new'); };

  /* ---------- the check: what the visitor has done, and everything else follows from it ---------- */
  (() => {
    const desk = $('#cn-desk'), slip = $('#cn-slip'), nav = $$('#cn-nav button'), say = $('#cn-say'), why = $('#cn-why'), go = $('#cn-go'), skip = $('#cn-skip');
    const line = $('#cn-line'), code = $('#cn-code'), pro = $('#cn-pro'), dep = $('#cn-dep'), b1 = $('#cn-b1'), b2 = $('#cn-b2');
    const fresh = () => ({ site: false, dep: false, b1: false, b2: false, credit: false, again: false, log: [], left: { site: false, events: false, rewards: false } });
    let s = fresh(), step = 0, hint = '';
    const done = { site: () => s.site, events: () => s.dep && s.b1 && s.b2, rewards: () => s.credit && s.again };
    const names = ['site', 'events', 'rewards'];
    const all = () => names.every((n) => done[n]());
    /* the payments in the order they were made: the balance, the last line and the balance before the credit all come from it */
    const PAY = { dep: [25, 'Deposit, +$25.00'], b1: [-2, 'Bet, \u2212$2.00'], b2: [-3, 'Bet, \u2212$3.00'], credit: [.01, 'Credit, +$0.01'], again: [0, 'Still +$0.01'] };
    const sum = (list) => list.reduce((t, k) => t + PAY[k][0], 0), balance = () => sum(s.log), before = () => sum(s.log.slice(0, s.log.indexOf('credit')));
    const pay = (k) => { s[k] = true; s.log.push(k); };

    /* what is missing, in words: [what, next step] */
    const gap = {
      site: () => ['the line is not on the site', 'Your developer places it once, before the closing head tag.'],
      events: () => !s.dep ? ['no deposit and no bets arrived', 'Make one deposit and two bets as the test player.'] : !s.b1 && !s.b2 ? ['both bets are missing', 'Make two bets as the test player.'] : ['the second bet is missing', 'Make one more bet as the test player.'],
      rewards: () => !s.credit ? ['the test credit is not approved', 'The owner approves $0.01.'] : ['the request was not repeated', 'Send the same request once more.'],
    };
    const status = {
      site: () => s.site ? 'Confirmed' : '',
      events: () => { const n = s.dep + s.b1 + s.b2; return n === 3 ? 'Amounts match' : n ? `${n} of 3` : ''; },
      rewards: () => s.again ? 'Paid once' : s.credit ? 'Credited' : '',
    };
    const word = (n) => s.left[n] && !done[n]() ? 'Missing' : status[n]() || 'Waiting';

    const act = {
      site() { s.site = true; s.left.site = false; },
      dep() { pay('dep'); }, b1() { pay('b1'); }, b2() { pay('b2'); },
      credit() { pay('credit'); }, again() { pay('again'); s.left.rewards = false; },
    };
    /* one button that always does the next thing: [title, text, button, what it does, can it be left out] */
    const move = (to) => () => { step = to; };
    const missing = () => names.filter((n) => !done[n]());
    const view = () => {
      if (step === 0) return s.site ? ['The site is confirmed', 'Trickster found the line and drew the mission in an area of its own. The rest of the page is as it was.', 'Next: events', move(1)]
        : ['Paste one line into the site', 'Your developer does this once, just before the closing head tag.', 'Paste the line', act.site, true];
      if (step === 1) return done.events() ? ['The amounts match', 'One deposit and two bets arrived with the same amounts that you used.', 'Next: rewards', move(2)]
        : [s.dep ? 'Now play two rounds' : 'You are the test player', s.dep ? 'The casino reports each bet. Trickster writes down the amount that arrived.' : 'Make one deposit and two bets. We compare what you did with what arrives.',
          s.b1 ? 'Bet $3.00' : s.dep ? 'Bet $2.00' : 'Deposit $25.00', s.b1 ? act.b2 : s.dep ? act.b1 : act.dep, true];
      if (step === 2) return s.again ? ['Same receipt, same balance', 'The wallet recognised the request, so nobody is paid twice.', 'See the result', move(3)]
        : s.credit ? ['One cent has arrived', 'The balance rose by $0.01. Now send the same request again, as if the first answer was lost.', 'Send it again', act.again, true]
        : ['Approve a credit of one cent', 'The owner approves exactly $0.01 for the test player. Your own wallet pays it.', 'Approve $0.01', act.credit, true];
      if (all()) return ['Verified', 'All three parts are confirmed. A first campaign can be prepared, and you sign its launch.', 'Start again', () => { s = fresh(); step = 0; }];
      const m = missing(), [what, next] = gap[m[0]](), rest = m.slice(1).map((n) => gap[n]()[0]);
      return [`Not verified: ${what}`, `Next step: ${next}${rest.length ? ` Also: ${rest.join(', and ')}.` : ' The other parts stay confirmed.'}`, `Go back to ${m[0]}`, move(names.indexOf(m[0]))];
    };

    const cell = (row, text) => { const el = $(`[data-r="${row}"]`, slip), dd = $('dd', el); if (dd.textContent === text) return; dd.textContent = text; el.classList.toggle('new', !!text); };
    function draw(byUser) {
      const [title, text, label, , canSkip] = view();
      say.textContent = title; why.textContent = hint || text; go.textContent = label;
      const end = step === 3, ok = end && all();
      skip.hidden = !canSkip && !ok;
      skip.textContent = ok ? 'Take one bet away' : step === 1 && s.dep || step === 2 && s.credit ? 'Leave the rest out' : 'Leave it out';
      go.classList.toggle('solid', !canSkip);
      code.hidden = step !== 0; $('#cn-task').classList.toggle('wide', step !== 0);
      line.classList.toggle('in', s.site); line.textContent = s.site ? '  <script async src="your-line-here"></script>' : '  the line goes here';
      if (s.site && pro.hidden) { pro.hidden = false; if (byUser) flash(pro); } else if (!s.site) pro.hidden = true;
      $('#cn-bal').textContent = usd(balance());
      $('#cn-last').textContent = s.log.length ? PAY[s.log.at(-1)][1] : 'No payments yet';
      dep.classList.toggle('next', step === 1 && !s.dep); b1.classList.toggle('next', step === 1 && s.dep && !s.b1); b2.classList.toggle('next', step === 1 && s.b1 && !s.b2);
      nav.forEach((b, i) => { if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); $('span', b).textContent = i < 3 ? word(names[i]).replace('Amounts match', 'Match') : all() ? 'Verified' : 'Not verified'; });
      cell('line', s.site ? 'found' : ''); cell('shown', s.site ? 'shown' : '');
      cell('dep', s.dep ? '$25.00' : ''); cell('b1', s.b1 ? '$2.00' : ''); cell('b2', s.b2 ? '$3.00' : '');
      cell('before', s.credit ? usd(before()) : ''); cell('credit', s.credit ? '$0.01' : ''); cell('after', s.credit ? usd(before() + .01) : ''); cell('again', s.again ? usd(before() + .01) : '');
      names.forEach((n) => { const p = $(`[data-p="${n}"]`, slip); p.classList.toggle('ok', done[n]()); p.classList.toggle('out', word(n) === 'Missing'); $('.cn-ph span', p).textContent = word(n); });
      $('#cn-end').textContent = all() ? 'Verified' : 'Not verified yet';
      if (byUser) T.say(`${title}. ${why.textContent}`);
      hint = '';
    }
    T.press(go, () => { const f = view()[3]; f(); draw(true); });
    T.press(skip, () => {
      if (step === 3) { s.b2 = false; s.log = s.log.filter((k) => k !== 'b2'); s.left.events = true; }
      else { s.left[names[step]] = true; step++; }
      draw(true); if (skip.hidden) go.focus({ preventScroll: true });
    });
    nav.forEach((b, i) => b.addEventListener('click', () => { if (i === 3) names.forEach((n) => { if (!done[n]()) s.left[n] = true; }); step = i; draw(true); }));
    /* the casino itself works, too */
    const play = (key, need, no) => () => {
      step = 1;
      if (s[key]) hint = 'This one has arrived already. One deposit and two bets are enough for the check.';
      else if (need && !s[need]) hint = s.dep ? no : `The balance is ${usd(balance())}. Make the deposit first.`;
      else act[key]();
      draw(true);
    };
    T.press(dep, play('dep')); T.press(b1, play('b1', 'dep', '')); T.press(b2, play('b2', 'b1', 'Play the first game before this one.'));
    b1.disabled = b2.disabled = false;                          /* without this script the casino is a picture of the finished check */
    draw(false);
  })();

  /* ---------- the promotion on three made-up sites ---------- */
  (() => {
    const own = $('#cn-own'), pro = $('#cn-own-pro'), look = { night: ['Northside', 'Wide and heavy', 'Rounded'], coral: ['Old Town', 'A classic serif', 'Square'], mint: ['Meadow', 'Soft and open', 'Very round'] };
    T.choice($('#cn-look'), (v, byUser) => {
      own.dataset.skin = v; $('#cn-taken').dataset.skin = v; $('#cn-name').textContent = look[v][0]; $('#cn-font').textContent = look[v][1]; $('#cn-corner').textContent = look[v][2];
      if (byUser) T.say(`${look[v][0]}. Font: ${look[v][1].toLowerCase()}. Corners: ${look[v][2].toLowerCase()}.`);
    });
    T.brief($('#cn-where'), (w, c, byUser) => { own.dataset.at = w.at; if (byUser) { flash(pro); T.say('The mission has moved.'); } });
  })();

  /* ---------- events ---------- */
  T.choice($('#cn-way'), (v, byUser) => { $('#cn-push').classList.toggle('off', v !== 'push'); $('#cn-pull').classList.toggle('on', v === 'pull'); if (byUser) T.say(v === 'push' ? 'Push: three things for your developer.' : 'Pull: two things for your developer.'); });
  const ODD = {
    twice: ['Bet 1042, $3.00', 'Seen before', 1, '$3.00', 'A repeated event is counted once, so sending it again is safe.', 1],
    other: ['Bet 1042, $30.00', 'Refused, conflict', 1, '$3.00', 'The same number with other data is refused. Your developer sees the conflict.', 1],
    sign: ['Bet 1043, $5.00', 'Not accepted', 1, '$3.00', 'A wrong signature means that we cannot be sure who sent it.', 1],
    late: ['Bet 1043, $5.00', 'Counted', 2, '$8.00', 'The bet was made in time. A promotion still accepts such events for 72 hours after its end.', 0],
    void: ['Round 1042 cancelled', 'Taken out', 0, '$0.00', 'The round is removed and the standings are counted again.', 1],
  };
  T.brief($('#cn-odd'), ({ odd }, c, byUser) => {
    if (!byUser) return;
    const [what, says, n, sum, text, no] = ODD[odd], row = $('#cn-o2');
    $('th', row).textContent = what; $('td', row).textContent = says; row.classList.toggle('no', !!no);
    $('#cn-o1').classList.toggle('gone', odd === 'void'); $('#cn-o1 td').textContent = odd === 'void' ? 'Not counted' : 'Counted';
    $('#cn-osum').textContent = sum; $('#cn-on').textContent = `${n || 'No'} ${n === 1 ? 'bet counts' : 'bets count'} for the player`; $('#cn-owhy').textContent = text;
    T.pop?.(row); T.say(`${what}: ${says}. ${text}`);
  });
  $('#cn-o2').classList.add('no');

  /* ---------- the first mechanic and its events ---------- */
  const poster = { night: 'night', coral: 'coral', mint: 'mint', steelf: 'steelf', inkf: 'inkf', butter: 'butter' };
  const M = {   /* sentence, events, picture, its style, link text or none, live */
    missions: ['Missions need bets and wins.', 'bet win', 'missions', 'night', 'See missions', 1],
    tournaments: ['A tournament needs bets and wins.', 'bet win', 'tournaments', 'steelf', 'See tournaments'],
    wheel: ['A fortune wheel needs the spin and the credit.', 'spin credit', 'wheel', 'coral', 'See the wheel', 1],
    claimer: ['A daily claimer needs logins and day check-ins.', 'login day', 'claimer', 'mint', 'See the claimer'],
    lootboxes: ['Lootboxes need the opening of the box.', 'open', 'lootboxes', 'inkf', 'See lootboxes'],
    shop: ['A bonus shop needs the purchase.', 'buy', 'shop', 'butter', 'See the shop'],
    banners: ['Smart banners need the activation of the offer.', 'act', 'banners', 'coral', 'See banners'],
    welcome: ['A welcome bonus needs registrations, deposits and declined deposits.', 'registration deposit declined', 'ticket', 'night'],
    cashback: ['Cashback needs bets, wins and withdrawals.', 'bet win withdrawal', 'coin', 'mint'],
    leagues: ['Leagues need bets and wins.', 'bet win', 'cup', 'coral'],
    calendar: ['A weekly calendar needs logins and day check-ins.', 'login day', 'calendar5', 'night'],
  };
  T.brief($('#cn-start'), ({ m }, c, byUser) => {
    if (!byUser) return;
    const [text, ev, pic, skin, link, live] = M[m], on = ev.split(' '), box = $('#cn-poster > div'), a = $('#cn-mlink');
    $('#cn-need').textContent = text;
    $$('#cn-wall li').forEach((li) => li.classList.toggle('on', on.includes(li.dataset.e)));
    box.className = skin; box.innerHTML = T.scene(pic, 420, 300); T.pop?.(box);
    $('#cn-mstate').textContent = live ? 'Live at one operator' : 'Built';
    a.hidden = !link; if (link) { a.textContent = link; a.href = 'mechanic-' + m + '.html'; }
    T.say(text);
  });

  /* ---------- the wallet's answer ---------- */
  const ask = ['t', 'Credit $2.50 to this player. Request 88.'], WAL = {
    ok: [ask, ['w', 'Done. Receipt 0417. The balance is $22.50.'], ['t', 'It was $20.00. The receipt and the balance agree.'], 'Paid once'],
    lost: [ask, ['w none', 'No answer'], ['t', 'The $2.50 counts as taken until we know. Asking again, still request 88.'], ['w', 'Request 88 is already done. Receipt 0417.'], 'Paid once'],
    no: [ask, ['w', 'Refused. Nothing was credited.'], ['t', 'Recorded as not paid. A refusal is never shown as a reward.'], 'Not paid'],
  };
  const talk = $('#cn-talk');
  T.choice($('#cn-ans'), (v, byUser) => {
    if (!byUser) return;
    talk.innerHTML = WAL[v].map((r) => typeof r === 'string' ? `<li class="t end"><p class="cn-verdict">${r}</p><p class="example">Example data</p></li>` : `<li class="${r[0]}"><b>${r[0] === 't' ? 'Trickster' : 'Your wallet'}</b><p>${r[1]}</p></li>`).join('');
    flash(talk); T.say(WAL[v].at(-1) + '.', 900);
  });

  /* ---------- the letter ---------- */
  T.brief($('#cn-gaps'), ({ ev, land }, changed, byUser) => {
    if (!byUser) return;
    const e = $('#cn-l-ev'), l = $('#cn-l-land');
    $('span', e).textContent = ev === 'push' ? 'Send registrations, logins, deposits, bets, wins, withdrawals, limits and self-exclusions. Sign each one with the key that you get separately.'
      : 'Open a report of registrations, logins, deposits, bets, wins, withdrawals, limits and self-exclusions, in the order of time. Give us a key that can only read it.';
    l.hidden = land === 'yes'; $('#cn-n').textContent = land === 'yes' ? 'three' : 'four';
    flash(changed === 'land' && !l.hidden ? l : e);
    T.say(changed === 'land' ? `The letter has ${land === 'yes' ? 'three' : 'four'} points now.` : 'The part about events is rewritten.');
  });

  /* ---------- the clock: 14.5 seconds as they were ---------- */
  (() => {
    const run = $('#cn-run'), track = $('#cn-track'), clock = $('#cn-clock'), marks = $$('li', track).map((li) => [parseFloat(li.style.getPropertyValue('--s')), li]);
    let id = 0, t0 = 0;
    const show = (t) => { track.style.setProperty('--now', t / 14.5); clock.textContent = t.toFixed(1) + ' s'; for (const [at, li] of marks) li.classList.toggle('on', t >= at - .001); };
    const stop = () => { cancelAnimationFrame(id); id = 0; show(14.5); run.textContent = 'Watch it in real time'; };
    const tick = (now) => { const t = (now - t0) / 1000; if (t >= 14.5) { stop(); T.say('Verified after 14.5 seconds.'); return; } show(t); id = requestAnimationFrame(tick); };
    T.press(run, () => {
      if (id) return stop();
      run.textContent = 'Go to the end'; T.say('The clock runs for 14.5 seconds.'); t0 = performance.now(); id = requestAnimationFrame(tick);
    });
  })();
})();
