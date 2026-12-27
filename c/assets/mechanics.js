/* mechanics.html. Waits for screens.js, which the page loads after this file. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const T = window.T, { $, $$ } = T, S = window.SCREENS;
  const swap = (box, html) => { box.innerHTML = html; T.pop(box); };
  const words = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][n];
  const lower = (k) => (/s$/.test(S[k].name) ? '' : 'the ') + S[k].name.toLowerCase();
  /* the browser must not bring back an old choice after its Back button: the page starts from its first state */
  $$('main select').forEach((e) => { e.autocomplete = 'off'; });

  /* ---------- 1. The sentence chooses, the screens answer ---------- */
  const FIT = { new: ['missions', 'wheel', 'lootboxes', 'banners'], regular: ['tournaments', 'piggy', 'lock', 'jackpots', 'shop', 'coinflip', 'lootboxes', 'banners'], quiet: ['wheel', 'claimer', 'gives', 'banners'] };
  const main = $('.me-main'), one = $('#me-one'), two = $('#me-two'), row = $('#me-fit-row'), line = $('#me-fit-line'), about = $('#me-about'), state = $('#me-now'), end = $('#me-end-pic');
  let list = ['missions', 'wheel'];
  const put = (f, t) => { $(`[data-f="${f}"]`, about).textContent = t; };
  const status = (k) => S[k].status === 'Live' ? 'Live at one operator' : 'Built';
  const show = (k, byUser) => {
    const from = $(`.me-item[data-k="${k}"]`), next = list[(list.indexOf(k) + 1) % list.length];
    if (byUser) { swap(one, S[k].html()); end.innerHTML = S[k].html(undefined, { label: '' }); }
    main.classList.toggle('one', next === k); two.hidden = next === k;
    if (byUser && next !== k) swap(two, S[next].html(undefined, { label: '' }));
    $('b', state).textContent = `${S[k].name}.`; $('span', state).textContent = status(k);
    put('line', S[k].line); put('who', from.dataset.who); put('test', from.dataset.test);
    const a = $('[data-f="link"]', about); a.href = S[k].file; a.textContent = `See how ${lower(k)} ${/s$/.test(S[k].name) ? 'work' : 'works'}`;
  };
  const fill = (w, byUser, note) => {
    list = FIT[w.goal].filter((k) => S[k].status.toLowerCase() === w.status);
    const n = list.length;
    line.textContent = note || `${words(n)} ${n === 1 ? 'is' : 'are'} ${w.status} and ${n === 1 ? 'fits' : 'fit'} this goal`;
    line.classList.toggle('me-why', !!note);
    row.innerHTML = list.map((k, i) => `<label><input type="radio" name="me-fit" value="${k}"${i ? '' : ' checked'} autocomplete="off"><span>${S[k].name}</span></label>`).join('');
    row.scrollLeft = 0; show(list[0], byUser);
    if (byUser) T.say(`${line.textContent.replace(/\.$/, '')}. ${list.map((k) => S[k].name).join(', ')}. The screen shows ${lower(list[0])}.`);
  };
  const brief = T.brief($('#me-brief'), (w, changed, byUser) => {
    if (!changed) return fill(w, false);
    if (!byUser) return;
    if (FIT[w.goal].some((k) => S[k].status.toLowerCase() === w.status)) return fill(w, true);
    /* nothing is live for this goal: the sentence says so itself */
    brief.set('status', 'built');
    fill({ ...w, status: 'built' }, true, `No mechanic is live for this goal yet, so the sentence now says “built”. ${words(FIT[w.goal].length)} fit.`);
  });
  row.addEventListener('change', (e) => { show(e.target.value, true); e.target.parentNode.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: T.reduced.matches ? 'auto' : 'smooth' }); T.say(`The screen shows ${lower(e.target.value)}. ${status(e.target.value)}.`); });

  /* ---------- 2. One picture across three casinos ---------- */
  T.brief($('#me-dress'), (w, changed, byUser) => {
    if (!byUser) return;
    swap($('#me-cuts'), window.SCREENS_MORE.trio.html('', { k: w.k }));
    T.say(`The three styles show ${lower(w.k)}.`);
  });

  /* ---------- 3. Did it work ---------- */
  const ALSO = { missions: 'How many players finish all three days', wheel: 'Active days in the 14 days of the test', claimer: 'Active days during the test', piggy: 'Active days until the bank opens', tournaments: 'How many players open the race', lootboxes: 'Missions completed per player', banners: 'Actions started per visit', gives: 'Return visits within 7 days', coinflip: 'Stakes and time on site, as safety signals', jackpots: 'Rounds per player, as a safety signal', lock: 'How many players reach the goal', shop: 'Repeat redemptions per player' };
  T.brief($('#me-verdict'), (w, changed, byUser) => {
    if (!byUser) return;
    $('#me-also').textContent = ALSO[w.k]; swap($('#me-with'), S[w.k].html());
    T.say(`Also watched: ${ALSO[w.k].toLowerCase()}.`);
  });

  /* ---------- 4. The engine: events in, answers out ---------- */
  const M = window.SCREENS_MORE, log = $('#me-log'), hand = $('#me-hand span'), next = $('#me-next'), undo = $('#me-undo');
  let done = 1, round = 4101, days = [4101], gone = false;      /* round: the last one sent, days: the rounds that count, gone: the last one was cancelled */
  const early = [...log.children].slice(1).map((e) => e.outerHTML).join('');
  const answer = (sent, says) => {
    const li = document.createElement('li'), b = document.createElement('b'), t = document.createElement('span');
    b.textContent = sent; t.textContent = says; li.append(b, t); log.prepend(li); while (log.children.length > 4) log.lastChild.remove();
    swap($('#me-eng-pic'), S.missions.html('mint', { done }));
    hand.textContent = done === 3 ? 'Handed to the bonus orchestrator: 10 free spins, one credit.' : 'Waits for Day 3.';
    next.textContent = done === 3 ? 'Start again' : 'Next day, one round'; undo.hidden = done === 3;
    T.say(`${sent}. ${says}${done === 3 ? ' ' + hand.textContent : ''}`);
  };
  T.press(next, () => {
    if (done === 3) { done = 1; round = 4101; days = [round]; gone = false; log.innerHTML = early; return answer(`Round ${round}, Day 1`, 'Counted. Day 1 is done.'); }
    done++; days.push(++round); gone = false; answer(`Round ${round}, Day ${done}`, `Counted. Day ${done} is done.`);
  }, 250);
  T.press($('#me-same'), () => !gone ? answer(`Round ${round} again`, done === 3 ? 'Known already. No second reward.' : 'Known already. Counted once.') : answer(`Round ${round} again`, 'It was cancelled. Not counted.'), 250);
  T.press(undo, () => { if (!days.length) return answer('A cancellation', 'No counted round is left to cancel.'); const id = days.pop(), d = done--; gone = gone || id === round; answer(`Round ${id} cancelled`, `Taken out. Day ${d} is open again.`); }, 250);

  /* ---------- 5. Nine playable mechanics ----------
     state -> screen; the buttons in the screen carry data-act. After a press the focus stays in the screen. */
  const usd = (n) => '$' + n.toFixed(2);
  const back = (s) => Math.min(2.5, Math.floor(Math.max(0, s.bets - s.wins) * 5) / 100);
  const PLAY = {
    welcome: { first: { at: 'offer', sum: 20 }, set: (s, v) => ({ at: v, sum: v === 'none' ? 10 : 20 }), now: (s) => s.at,
      act: (s, a) => a === 'view' ? { ...s, at: 'cash' } : a === 'pay' ? { ...s, at: s.sum >= 20 ? 'paid' : 'none' } : { ...s, sum: +a.slice(4) },
      does: (s) => ({ offer: 'Records that the offer was opened. Only a deposit after that can count.', cash: 'Waits for the first confirmed deposit. It alone decides.', paid: `Matches one deposit of ${usd(s.sum)} with the rule and hands one credit of $2.50 to the bonus orchestrator.`, none: 'Counts the deposit and finds the rule is not met. The $2.50 stays in the budget.' })[s.at] },
    cashback: { first: { at: 'on', bets: 40, wins: 20 }, now: (s) => s.at,
      set: (s, v) => v === 'none' ? { ...s, at: v, wins: Math.max(s.wins, s.bets) } : v === 'paid' && !back(s) ? { at: v, bets: 40, wins: 20 } : { ...s, at: v },
      act: (s) => ({ ...s, at: 'on' }), ranges: { bets: '#me-bets', wins: '#me-wins' },
      slide: (s) => ({ ...s, at: s.at === 'off' || s.at === 'on' ? 'on' : back(s) ? 'paid' : 'none' }),
      does: (s) => { const net = Math.max(0, s.bets - s.wins), cap = net * .05 > 2.5;
        return s.at === 'off' ? 'Shows the offer in the cashier. The player switches it on.' : s.at === 'none' || !net ? 'Winnings are as high as the bets, so the return is zero.' : s.at === 'paid' ? `Every round is settled and the day is closed. ${usd(back(s))} goes to the bonus orchestrator.` : `${usd(s.bets)} minus ${usd(s.wins)} is ${usd(net)}. 5% of it is ${usd(net * .05)}${cap ? ', held at the limit of $2.50' : ''}. An estimate until the day closes.`; } },
    calendar: { first: { at: 'ready' }, set: (s, v) => ({ at: v }), now: (s) => s.at, soon: (s) => s.at === 'open' && { at: 'paid' },
      act: (s, a) => a === 'day-26' && s.at === 'ready' ? { at: T.reduced.matches ? 'paid' : 'open' } : { ...s, hint: a === 'day-26' && s.at !== 'missed' ? 'Opened once. It stays the same.' : a === 'day-27' && s.at === 'missed' ? 'Today is a new tile with its own prize.' : 'Only today’s tile opens.' },
      does: (s) => ({ ready: 'Waits for the player to press today’s tile. A login alone is not enough.', open: 'Sends the press on and waits until your casino confirms it.', paid: 'Confirmed: one credit of $0.50 for 26 December. A second press changes nothing.', missed: 'The date has passed. The $0.50 nobody took stays in the budget.' })[s.at] },
    leagues: { first: { at: 'on', bets: 8000 }, now: (s) => s.at, act: (s) => ({ ...s, at: 'on' }), ranges: { bets: '#me-turn' },
      set: (s, v) => ({ at: v, bets: v === 'off' ? 0 : v === 'paid' ? Math.max(12500, s.bets) : !s.bets || v === 'none' && s.bets >= 12500 ? 8000 : s.bets }),
      slide: (s) => ({ ...s, at: s.at === 'off' || s.at === 'on' ? 'on' : s.bets >= 12500 ? 'paid' : 'none' }),
      does: (s) => ({ off: 'Shows the threshold, the dates and the reward before the player joins.', on: `Has counted $${T.num(s.bets)} of $12,500. The result is read once, after the week closes.`, paid: 'The week is closed and confirmed. One credit of $2.25 goes to the bonus orchestrator.', none: `The week closed at $${T.num(s.bets)}. The $2.25 stays in the budget.` })[s.at] },
    team: { first: { at: 'on', you: 4 }, set: (s, v) => ({ before: { at: 'before' }, on: { at: 'on', you: 4 }, won: { at: 'end', you: 6 }, none: { at: 'end', you: 4 } })[v], now: (s) => s.at !== 'end' ? s.at : s.you >= 6 ? 'won' : 'none',
      act: (s, a) => a === 'join' ? { at: 'on', you: 0 } : a === 'round' ? { ...s, you: s.you + 1, at: s.you >= 8 ? 'end' : 'on' } : { ...s, at: 'end' } },
    quiz: { first: {}, set: (s, v) => ({ ask: {}, right: { pick: 4, sent: true }, wrong: { pick: 5, sent: true } })[v], now: (s) => !s.sent ? 'ask' : s.pick === 4 ? 'right' : 'wrong', act: (s, a) => a === 'send' ? { ...s, sent: true } : { pick: +a.slice(5) } },
    levels: { first: { n: 6 }, set: (s, v) => ({ off: { at: 'off' }, on: { n: 6 }, paid: { n: 9 } })[v], now: (s) => s.at === 'off' ? 'off' : s.n >= 9 ? 'paid' : 'on', act: (s, a) => a === 'join' ? { n: 0 } : { n: s.n + 1 } },
    collection: { first: { n: 3 }, set: (s, v) => ({ n: { new: 0, on: 3, paid: 4 }[v] }), now: (s) => s.n >= 4 ? 'paid' : s.n ? 'on' : 'new', act: (s, a) => a === 'take' ? { n: s.n + 1, today: true } : { n: s.n } },
    season: { first: { w: '100' }, now: (s) => { const n = s.w.split('1').length - 1; return s.at === 'end' ? (n > 1 ? 'paid' : 'none') : n > 1 ? 'wait' : 'on'; }, set: (s, v) => ({ on: { w: '100' }, wait: { w: '110' }, paid: { w: '110', at: 'end' }, none: { w: '100', at: 'end' } })[v],
      act: (s, a) => a === 'end' ? { ...s, at: 'end' } : { w: [...s.w].map((x, i) => i === +a.slice(5) ? 1 - x : x).join('') } }
  };
  $$('[data-play]').forEach((box) => {
    const k = box.dataset.play, P = PLAY[k], screen = $('.me-screen', box), does = $('.me-does span', box), skin = M[k].skin;
    let s = P.first, timer, pressed = '', at = -1e4;
    const ranges = Object.entries(P.ranges || {});
    const draw = (from) => {
      clearTimeout(timer);
      const act = from === 'screen' && document.activeElement?.dataset.act;
      screen.innerHTML = M[k].html(skin, { ...s, live: true });
      if (k === 'team' && P.now(s) === 'none') $$('.bx-five em', screen).forEach((e) => { if (e.textContent === 'Shares the prize') e.textContent = 'No share'; });
      if (from && from !== 'range') T.pop(screen);
      if (act) ($(`[data-act="${act}"]`, screen) || $('[data-act]', screen) || screen.firstElementChild).focus({ preventScroll: true });
      $(`input[value="${P.now(s)}"]`, $('.seg', box)).checked = true;
      if (does) does.textContent = P.does(s);
      if (from !== 'range') ranges.forEach(([name, id]) => { const e = $(id); if (+e.value !== s[name]) { e.value = s[name]; e.dispatchEvent(new Event('input')); } });
      const wait = P.soon?.(s); if (wait) timer = setTimeout(() => { s = wait; draw('screen'); }, 1500);
      if (from) T.say([$('.sx-t,.bx-t', screen).textContent, s.hint || (does ? does.textContent : $('.bx-say', screen)?.textContent)].filter(Boolean).join('. ').replace(/\.\./g, '.'), 700);
    };
    ranges.forEach(([name, id]) => T.range($(id), { text: (v) => '$' + T.num(v), on: (v, byUser) => { if (!byUser || s[name] === v) return; s = P.slide({ ...s, [name]: v }); draw('range'); } }));
    $('.seg', box).addEventListener('change', (e) => { s = P.set(s, e.target.value); draw('seg'); });
    screen.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b) return;
      /* the second half of a double click must not press the button that has just taken this place */
      if (b.matches('.sx-b')) { const a = b.dataset.act; if (e.detail && a !== pressed && e.timeStamp - at < 450) return; pressed = a; at = e.timeStamp; }
      b.focus({ preventScroll: true }); s = P.act(s, b.dataset.act); draw('screen'); });
    draw();
  });

  /* ---------- 6. A mechanic of your own: a streak from three steps ---------- */
  const track = $('#me-track'), say = $('#me-own-say'), came = $('#me-came'), missed = $('#me-missed'), UNIT = { visit: ['Visit', 'visit'], round: ['Round', 'round'], deposit: ['Deposit', 'deposit'] };
  let run = 2, prog = { unit: 'visit', days: 7, gift: '$3.00' };
  const paint = (text, byUser) => {
    const n = prog.days, full = run >= n;
    track.style.setProperty('--n', n + 1);
    track.innerHTML = Array.from({ length: n }, (_, i) => `<li class="${i < run ? 'done' : i === run ? 'now' : ''}"><b>${i + 1}</b><span>${i < run ? UNIT[prog.unit][0] : i === run ? 'Today' : ''}</span></li>`).join('') + `<li class="gift${full ? ' done' : ''}"><b>${prog.gift}</b><span>${full ? 'Paid once' : 'Reward'}</span></li>`;
    came.textContent = full ? 'Start again' : `A day with a ${UNIT[prog.unit][1]}`; missed.hidden = full;
    say.textContent = text; if (byUser) T.say(text);
  };
  const count = () => run === 0 ? 'The player has joined. The count starts with the first day.' : `${words(run)} ${run === 1 ? 'day is' : 'days in a row are'} counted. A missed day would start the count again.`;
  T.brief($('#me-prog'), (w, changed, byUser) => { prog = { unit: w.unit, days: +w.days, gift: w.gift }; if (byUser) { run = Math.min(run, prog.days - 1); paint(count(), true); } });
  T.press(came, () => {
    if (run >= prog.days) { run = 0; return paint(count(), true); }
    run++; paint(run >= prog.days ? `${words(prog.days)} days in a row. ${prog.gift === '$3.00' ? '$3.00 goes' : '10 free spins go'} to the bonus orchestrator, once.` : count(), true);
  }, 200);
  T.press(missed, () => { run = 0; paint('A day was missed, so the count starts again from day one. Rewards already given stay.', true); }, 200);

  /* ---------- 7. Where it opens ---------- */
  T.choice($('#me-ways'), (v, byUser) => {
    if (!byUser) return;
    swap($('#me-show'), v === 'page' ? M.racepage.html('coral') : M.site.html(v === 'block' ? 'mint' : 'night', { way: v }));
    T.say(`The picture shows ${{ window: 'a window over the page', block: 'a block in the layout', page: 'a page of its own' }[v]}.`);
  });
});
