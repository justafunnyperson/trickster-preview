/* Experiments page */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T;

  /* the browser must not bring back old choices and numbers after its Back button: the page starts from its first state */
  $$('main input, main select').forEach((e) => { e.autocomplete = 'off'; });

  /* ---------- the rule and the player's screen ---------- */
  const screen = (r) => {
    const reward = { spins: '10 free spins', bonus: 'A $5 bonus', box: 'A mystery box' }[r.reward], item = { spins: 'cherry', bonus: 'coin', box: 'chest' }[r.reward];
    if (r.offer === 'mission') return { how: 'mission', day: 0, reward, item, when: 'after Day 3' };
    const tile = (name, text, now) => `<span class="day${now ? ' now' : ''}">${T.use.icon(item)}<b>${name}</b><i>${text}</i></span>`;
    if (r.offer === 'claim') return { how: 'claim', day: 0, art: 'calendar5', title: 'Today’s|claim', reward, item, when: 'today', button: 'Claim', label: `A player’s phone. Today’s claim. ${reward}.` };
    const tiles = { once: tile('One spin', 'Today', 1), day: tile('Today', 'Ready', 1) + tile('Next', 'Tomorrow'), week: tile('This week', 'Ready', 1) + tile('Next week', 'Later') }[r.often];
    return { art: 'spin', title: 'Your spin|is ready', reward, item, when: 'on the wheel', button: 'Spin the wheel', inner: `<div class="ex-tiles">${tiles}</div>`, label: `A player’s phone. Your spin is ready. ${reward} on the wheel.` };
  };
  const said = $('#ex-said'), about = $('#ex-rule-note'), hint = about.textContent;
  /* choices that cannot go with the rest of the sentence stay in the list, closed, with the reason */
  const options = $$('option', said).map((o) => ({ o, text: o.textContent }));
  const closed = {
    signup: (r) => r.who !== 'new' && 'only for a new player', deposit: (r) => r.who !== 'new' && 'only for a new player',
    day: (r) => r.offer === 'mission' && 'a mission takes three days',
    once: (r) => r.offer === 'claim' && 'a daily claim is every day', week: (r) => r.offer === 'claim' && 'a daily claim is every day',
  };
  const gate = (r) => { for (const { o, text } of options) { const why = closed[o.value]?.(r) || ''; o.disabled = !!why; o.textContent = why ? `${text} (${why})` : text; } };
  let marked;
  const mark = (name) => {
    clearTimeout(marked); $$('.moved', said).forEach((e) => e.classList.remove('moved'));
    if (!name) return;
    const word = $(`select[name="${name}"]`, said).parentNode; word.classList.add('moved'); marked = setTimeout(() => word.classList.remove('moved'), 2400);
  };
  const rule = T.brief(said, (r, key, byUser) => {
    if (!byUser) { if (!key) gate(r); return; }
    let note = '', moved = '';
    /* a new first or third word can take another word with it: that word is marked and the reason stands below */
    if (r.who !== 'new' && r.when !== 'quiet') { r[moved = 'when'] = 'quiet'; note = 'This player has deposited before, so the moment is now a quiet week.'; }
    if (r.offer === 'mission' && r.often === 'day') { r[moved = 'often'] = 'once'; note = 'A mission takes three days, so it is now offered once.'; }
    if (r.offer === 'claim' && r.often !== 'day') { r[moved = 'often'] = 'day'; note = 'A daily claim is offered every day, so the last word changed too.'; }
    gate(r); if (moved) rule.set(moved, r[moved]); mark(moved);
    about.textContent = note || hint; about.classList.toggle('why', !!note);
    const people = { new: 'new players', regular: 'regular players', vip: 'VIP players' }[r.who];
    $('#ex-against').textContent = { signup: 'New accounts that see the usual lobby', deposit: 'New depositors who get no offer', quiet: `Quiet ${people} who get no offer` }[r.when];
    $('#ex-metric').textContent = { signup: 'First deposit within 7 days', deposit: 'Players who come back within 14 days', quiet: 'Active days in the next 14' }[r.when];
    const named = (k) => $(`#ex-said select[name="${k}"]`).selectedOptions[0].textContent;
    const text = `${named('offer')} with ${named('reward')}, ${named('often')}`;
    $('#ex-sees').textContent = text[0].toUpperCase() + text.slice(1);
    const box = $('#ex-screen');
    if (key === 'offer' || key === 'reward' || key === 'often') { box.innerHTML = T.piece.phone(screen(r)); T.pop(box); }
    T.say(`${note} The player sees ${text}. Compared with: ${$('#ex-against').textContent}.`.trim());
  });

  /* ---------- fair groups. Averages counted on 12,400 example players ---------- */
  T.brief($('#ex-draw'), ({ how }, _, byUser) => {
    if (!byUser) return;
    const [a, b] = how === 'random' ? [2.9, 2.9] : [3.2, .4], lanes = $('#ex-lanes');
    lanes.style.setProperty('--a', a); lanes.style.setProperty('--b', b); lanes.classList.toggle('apart', b < 1);
    $('#ex-mean-a').textContent = `${a} days`; $('#ex-mean-b').textContent = `${b} days`;
    $('#ex-verdict').textContent = how === 'random' ? 'The groups are alike. A gap after 14 days can be explained by the offer.'
      : 'The first group already plays more. The offer would get credit for a gap that was there before it.';
    T.say(`${a} days against ${b} days. ${$('#ex-verdict').textContent}`);
  });

  /* ---------- how many players: two shares, two-sided 5%, power 80%, c = share of players with no offer ---------- */
  const Za = 1.959964, Zb = .841621;
  const inAll = (none, offer, c) => {
    const m = (1 - c) * offer + c * none;
    return (Za * Math.sqrt(m * (1 - m) * (1 / c + 1 / (1 - c))) + Zb * Math.sqrt(offer * (1 - offer) / (1 - c) + none * (1 - none) / c)) ** 2 / (offer - none) ** 2;
  };
  const cells = $('#ex-cells'), calc = $('#players');
  const limit = { base: [1, 90, 'Write 1 to 90'], lift: [.5, 9, 'Write 0.5 to 9'], hold: [5, 50, 'Write 5 to 50'], week: [10, 100000, 'Write 10 to 100,000'] };
  const field = Object.fromEntries(Object.keys(limit).map((k) => [k, $(`#ex-${k}`)]));
  const plural = (n, w) => `${T.num(n)} ${w}${n === 1 ? '' : 's'}`;
  const act = { word: 'return', many: 'returns' };
  const count = (byUser) => {
    const v = {}; let wrong = '';
    for (const k in field) {
      const [lo, hi, why] = limit[k], n = parseFloat(field[k].value), bad = !(n >= lo && n <= hi), e = $(`#ex-${k}-e`);
      field[k].setAttribute('aria-invalid', bad); e.textContent = bad ? why : ''; e.style.left = '';
      if (bad) { wrong ||= why; const over = e.getBoundingClientRect().right - document.documentElement.clientWidth + 16; if (over > 0) e.style.left = `${-over}px`; }
      v[k] = k === 'week' ? Math.round(n) : n;
    }
    /* no answer stands beside numbers that cannot give one */
    calc.classList.toggle('wrong', !!wrong);
    if (wrong) {
      $('#ex-need').textContent = '\u2013'; $('#ex-each').textContent = 'No answer yet. One number above has to change.'; $('#ex-weeks').textContent = 'No date yet';
      for (const c of cells.children) c.className = '';
      if (byUser) T.say(`${wrong}. No answer yet.`, 900);
      return;
    }
    const to = +(v.base + v.lift).toFixed(2), c = v.hold / 100, all = inAll(v.base / 100, to / 100, c), none = Math.ceil(all * c), n = Math.ceil(all * (1 - c)) + none, fill = Math.ceil(n / v.week), total = fill + 2;
    $('#ex-need').textContent = T.num(n); $('#ex-need').classList.toggle('long', n > 99999); $('#ex-each').textContent = `players, ${T.num(none)} of them with no offer`;
    const time = total > 52 ? 'This takes more than a year. Test a larger group of players or look for a larger change.' : `You can read the answer after ${total} weeks`;
    $('#ex-weeks').textContent = time;
    $('#ex-k1').textContent = `${plural(fill, 'week')} to fill both groups`;
    $('#ex-plain').textContent = `If the offer lifts ${act.many} from ${v.base}% to ${to}%, this test finds it 8 times in 10. If the offer changes nothing, it reports a difference 1 time in 20.`;
    [...cells.children].forEach((x, i) => { x.className = i < fill ? 'fill' : i < total ? 'follow' : ''; });
    if (byUser) T.say(`${T.num(n)} players, ${T.num(none)} of them with no offer. ${time}`, 900);
  };
  /* the worked example of the rules: 10% to 12%, equal groups. The same button brings the visitor's own numbers back */
  const worked = $('#ex-worked'), example = { base: 10, lift: 2, hold: 50, week: 1000 };
  let own = null;
  const put = (v, word, many) => { for (const k in v) field[k].value = v[k]; act.word = word; act.many = many; $('#ex-verb').textContent = word; worked.textContent = own ? 'Back to my numbers' : 'Try this example'; worked.setAttribute('aria-pressed', !!own); count(true); };
  T.press(worked, () => {
    if (own) { const back = own; own = null; put(back, 'return', 'returns'); return; }
    own = Object.fromEntries(Object.keys(field).map((k) => [k, field[k].value])); put(example, 'deposit', 'deposits');
  });
  for (const k in field) { field[k].value = field[k].defaultValue; field[k].addEventListener('input', () => count(true)); }
  addEventListener('resize', () => { if (calc.classList.contains('wrong')) count(false); });
  count(false);

  /* ---------- three pages, read on one day. Early ranges are wider and move more ---------- */
  const wander = [.2, -.4, .5, -.2, .32, .1, -.22, .16, -.1, .1, -.05, .05, -.02, 0];
  const cases = { pos: [.62, .42], inc: [.31, .43], neg: [-.48, .38] };
  const pages = $$('#ex-pages .sheet').map((el) => ({ el, c: cases[el.dataset.case], word: $('.r-word', el).textContent, text: $('.r-text', el).textContent, title: $('.sh-title', el).textContent }));
  /* text and range use the same rounded cents, and $0.00 counts as zero */
  const cents = (v) => Math.round(v * 100) / 100 || 0, money = (v) => (v ? T.diff(v) : '$0.00');
  $('#ex-day').value = 14;
  T.range($('#ex-day'), { text: (v) => 'day ' + v, on: (d, byUser) => {
    if (!byUser && d === 14) return;
    const done = d === 14;
    for (const { el, c: [mid, half0], word, text, title } of pages) {
      const half = half0 * Math.sqrt(14 / d), m = cents(mid + wander[d - 1] * half * .6), lo = cents(m - half), hi = cents(m + half), r = $('.ex-range', el);
      r.style.setProperty('--lo', Math.max(lo, -2)); r.style.setProperty('--hi', Math.min(hi, 2)); r.style.setProperty('--mid', m);
      $('.sh-title', el).textContent = done ? title : `${{ pos: 'The mission', inc: 'The claim', neg: 'The other promotion' }[el.dataset.case]} on day ${d}`;
      $('.r-money', el).textContent = money(m);
      $('.r-ends', el).textContent = `Likely ${money(lo)} to ${money(hi)}`;
      $('.r-word', el).textContent = done ? word : 'Too early.';
      $('.r-text', el).textContent = done ? text : lo > 0 || hi < 0 ? `On day ${d} the range is clear of zero, and it may cross it again tomorrow. The plan says day 14.` : `On day ${d} the range still includes zero. The test goes on to day 14, as planned.`;
    }
    /* the range of each group: 1,240 players with no offer are known less exactly than 11,160 with the mission */
    const h = .42 * Math.sqrt(14 / d), diff = cents(.62 + wander[d - 1] * h * .6), apart = Math.abs(diff) > h * (Math.sqrt(.9) + Math.sqrt(.1));
    $('#ex-n-gap').textContent = apart ? 'Apart today' : 'They overlap';
    $('#ex-named').hidden = done;
    $('#ex-pages').classList.toggle('early', !done);
    if (byUser) T.say(done ? 'Day 14. One page says keep, one says not proven yet, one says stop.' : `Day ${d}. All three pages say too early.`);
  } });

  /* ---------- records ---------- */
  const files = $$('#ex-files > article');
  T.brief($('#ex-open-rec'), ({ rec }, _, byUser) => {
    files.forEach((f) => { f.classList.toggle('on', f.dataset.rec === rec); });
    if (byUser) { const f = files.find((x) => x.dataset.rec === rec); T.pop(f); T.say(`${$('h3', f).textContent}. ${$('.ex-counted', f).textContent}.`); }
  });
})();
