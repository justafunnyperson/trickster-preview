(() => {
  'use strict';
  const T = window.T, { $, $$, num, usd } = T;

  /* ---------- the sentence fills in the quote ---------- */
  const upper = (s) => s[0].toUpperCase() + s.slice(1);
  const name = { review: 'a data review', pilot: 'a pilot', platform: 'the platform' };
  const size = { 1: 'under 10,000', 2: '10,000 to 50,000', 3: '50,000 to 200,000', 4: 'over 200,000' };
  const doc = $('#pr-doc');
  let grow = null;
  const write = (words, changed) => {
    const was = doc.offsetHeight;
    $('#pr-d-what').textContent = upper(name[words.what]);
    $('#pr-d-size').textContent = upper(size[words.size]);
    $('.pr-end-doc [data-word="what"]').textContent = upper(name[words.what]);
    $('.pr-end-doc [data-word="size"]').textContent = upper(size[words.size]);
    const own = words.agents === 'own';
    for (const l of $$('.pr-lines')) l.classList.toggle('on', l.dataset.for === words.what);
    $('#pr-d-agents').textContent = own ? 'Your own agents' : 'Trickster’s agents';
    $('#pr-tell').textContent = !own ? 'The agents are one line of six in the quote.' : words.what === 'review' ? 'A data review is done by our Analyst. Your agents can join from the pilot on.' : 'One line of six changes. Your agents work with the other five.';
    /* own agents change one line of six. A review has no engines to run yet, so it stays with our Analyst */
    for (const l of $$('#pr-agents .pr-lines')) l.classList.toggle('on', l.dataset.for === (!own ? words.what : words.what === 'review' ? 'own-review' : 'own'));
    /* a data review runs no promotion, so it has no separate costs */
    $('#pr-own').hidden = words.what === 'review'; $('#pr-none').hidden = words.what !== 'review';
    /* the choice goes along to the form */
    for (const a of $$('.pr-open a.button, .closing a.button')) a.href = `book.html?for=${words.what}&size=${words.size}${own ? '&agents=own' : ''}#bk-price`;
    if (T.reduced.matches) return;
    /* the sheet takes the height of what is written on it */
    grow?.cancel();
    const now = doc.offsetHeight;
    if (now !== was) grow = doc.animate([{ height: was + 'px' }, { height: now + 'px' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
    for (const el of changed === 'size' ? [$('#pr-d-size')] : changed === 'agents' ? $$('#pr-d-agents, #pr-tell, #pr-agents .on') : $$('.pr-doc .pr-lines.on, #pr-none')) el.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 300 });
  };
  /* the same two choices stand at the top and at the end of the page, and always agree */
  const pair = {};
  const say = (mine, other) => (words, changed, byUser) => {
    if (!byUser) return;
    if (changed !== 'agents') pair[other].set(changed, words[changed]);     /* who runs it is chosen at the top only */
    words = { ...words, agents: pair.top.words.agents };
    const last = $('#pr-last'), at = last.getBoundingClientRect().top;
    write(words, changed);
    /* a change at the end must not move the page under the reader */
    if (mine === 'end') { grow?.finish(); scrollBy({ top: last.getBoundingClientRect().top - at, behavior: 'instant' }); }
    T.say(changed === 'agents' ? $('#pr-tell').textContent : `The quote is for ${name[words.what]}, ${size[words.size]} active players a month.`);
  };
  pair.top = T.brief($('#pr-brief'), say('top', 'end'));
  pair.end = T.brief($('#pr-last'), say('end', 'top'));

  /* ---------- the calculator ---------- */
  const keys = {
    players: { v: 40000, min: 1, max: 1e7, name: 'active players', text: num, empty: 'Write your active players a month, for example 40,000.' },
    value: { v: 40, min: .01, max: 1e4, cents: true, name: 'revenue per player', empty: 'Write your revenue per player a month, for example $40.', text: (v) => usd(v, v % 1 !== 0) },
    rewards: { v: 20000, min: 0, max: 1e7, name: 'rewards', empty: 'Write your rewards a month, or 0.', text: (v) => usd(v) },
    fee: { v: null, min: 0, max: 1e7, free: true, empty: 'Write the platform fee from your quote, or leave it empty.', text: (v) => usd(v), own: true },
  };
  const up = (v, places) => Math.ceil(v * 10 ** places - 1e-7) / 10 ** places;

  /* reads what people type: 40,000 40.000 40 000 40k 1.5m $40.50 40,50 */
  const parse = (raw, cents) => {
    const m = raw.toLowerCase().replace(/[$\s\u00a0\u202f'\u2019]/g, '').match(/^([\d.,]*\d[.,]?)(k|m)?$/);
    if (!m) return null;
    const unit = { k: 1e3, m: 1e6 }[m[2]] || 1, d = m[1].replace(/[.,]$/, ''), marks = d.match(/[.,]/g) || [], last = marks[marks.length - 1], tail = d.length - 1 - d.lastIndexOf(last);
    /* a mark is a decimal point if two kinds are used, or if it does not cut off exactly three digits */
    const decimal = new Set(marks).size === 2 || marks.length === 1 && (unit > 1 || tail !== 3 || cents && last === '.');
    const at = decimal ? d.lastIndexOf(last) : d.length;
    const v = parseFloat(d.slice(0, at).replace(/[.,]/g, '') + '.' + d.slice(at + 1)) * unit;
    return Number.isFinite(v) ? cents ? Math.round(v * 100) / 100 : Math.round(v) : null;
  };

  const show = (byUser) => {
    const { players, value, rewards, fee } = keys, bad = Object.values(keys).find((k) => k.bad), of = (k) => k.bad ? '?' : k.text(k.v || 0);
    const pct = $('#pr-pct'), hint = $('#pr-hint');
    $('#pr-sum').textContent = `(${of(rewards)} + ${of(fee)}) ÷ (${of(players)} × ${of(value)})`;
    hint.classList.toggle('error', !!bad);
    if (bad) {
      /* no number at all is better than a wrong one */
      hint.textContent = bad.bad; pct.textContent = '?%'; pct.parentElement.classList.remove('long');
      $('#pr-need').textContent = 'One number in the sentence needs a change.'; $('#pr-same').textContent = '';
      $('#pr-now').textContent = $('#pr-cost').textContent = '?'; $('#pr-more').style.transform = 'scaleX(0)';
      if (byUser) T.say(bad.bad, 700);
      return;
    }
    const cost = rewards.v + (fee.v || 0), now = players.v * value.v, share = cost / now * 100, over = share > 100;
    const tiny = cost > 0 && share < .001, places = share >= .1 || !cost ? 1 : share >= .01 ? 2 : 3;
    const text = over ? '>100%' : tiny ? '<0.001%' : up(share, places).toFixed(places) + '%', each = cost / players.v < .01 ? 'less than $0.01' : usd(up(cost / players.v, 2), true), more = Math.ceil(cost / value.v - 1e-7);
    pct.textContent = text; pct.parentElement.classList.toggle('long', pct.textContent.length > 4);
    const covers = fee.v && rewards.v ? 'the rewards and the platform fee' : fee.v ? 'the platform fee' : 'the rewards', add = fee.v === null ? ' Add the platform fee from your quote.' : '';
    $('#pr-need').textContent = !cost ? 'There is nothing to cover yet. Write the rewards or the platform fee.'
      : over ? `Revenue would have to more than double to cover ${covers}.${add}` : `Revenue must rise by ${tiny ? 'less than this' : 'at least this much'} to cover ${covers}.${add}`;
    $('#pr-same').textContent = cost && !over ? `That is ${each} more per active player, or the revenue of ${num(more)} more ${more === 1 ? 'player' : 'players'}.` : '';
    const left = Object.values(keys).filter((k) => !k.own).map((k) => k.name);
    hint.textContent = left.length === 3 ? 'Example data' : left.length ? `Example data for ${left.join(' and ')}` : 'Your own numbers. They stay on this page.';
    $('#pr-now').textContent = usd(now); $('#pr-cost').textContent = usd(cost);
    $('#pr-more').style.transform = `scaleX(${share / (100 + share)})`;
    if (byUser) T.say(`${pct.textContent}. ${$('#pr-need').textContent} ${$('#pr-same').textContent}`, 900);
  };

  for (const [id, k] of Object.entries(keys)) {
    const input = $('#pr-' + id), box = input.parentElement, fit = () => { box.dataset.v = input.value || input.placeholder; };
    input.value = k.v === null ? '' : k.text(k.v); fit();   /* a reload keeps old text, the page does not */
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      const v = parse(input.value, k.cents), none = !input.value.trim();
      k.bad = none && k.free ? '' : v === null || v < k.min ? k.empty : v > k.max ? `This calculator goes up to ${k.text(k.max)}.` : '';
      if (k.bad) input.setAttribute('aria-invalid', 'true'); else { input.removeAttribute('aria-invalid'); k.v = none ? null : v; k.own = true; }
      fit(); show(true);
    });
    input.addEventListener('change', () => { if (!k.bad && k.v !== null) { input.value = k.text(k.v); fit(); } });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  }
  show(false);
})();
