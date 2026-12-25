/* Campaigns: three prepared examples. The goal, the version and the checklist change the same campaign. */
(() => {
  'use strict';
  const { $, $$ } = T;
  /* n dots, column by column, 14 units apart */
  const line = (n, rows) => { let d = ''; for (let i = 0; i < n; i++) d += `M${7 + Math.floor(i / rows) * 14} ${7 + i % rows * 14}h0`; return d; };
  const VIEW = { 'quiet-a': '0 84 560 204', 'quiet-b': '0 64 560 224' };
  const ALWAYS = ['players on a break or self-exclusion', 'players with no consent to messages'];
  const C = {
    quiet: {
      goal: 'Bring back players who went quiet', name: 'bring back quiet players', label: 'quiet players',
      subject: 'Something small is waiting for you', pre: 'Five days, five claims. No deposit needed.', cta: 'See today’s reward',
      terms: '18+. One claim a day. No deposit needed. What the box can hold and the wagering terms are shown before you claim.',
      bterms: '18+. One claim a day. No deposit needed. Terms are shown before you claim.',
      a: { head: 'A small reward a day, for five days', body: 'Come by when it suits you and claim one reward a day. It starts with 1 free spin and ends with a box on day five.', line: 'Miss one day and you keep your place.' },
      b: { head: 'Five days in a row, then a box', body: 'Claim one reward a day. Five days in a row open the box.', line: 'Miss a day and the count starts again.' },
      who: '3,840 quiet players', crit: 'No visit for 14 to 30 days, and each of them agreed to messages.',
      out: [[126, 'on a break or self-exclusion'], [912, 'with no consent to messages']],
      groups: [1536, 1536, 768], rows: 8, unit: 8, share: 20,
      none: 'These 768 players hear nothing from this campaign. They are the group to compare with.',
    },
    new: {
      goal: 'More new players should come back in their first week', name: 'more new players come back', label: 'new players',
      subject: 'Play on three days, get 10 free spins', pre: 'One step a day, at your own pace.', cta: 'See the mission',
      terms: '18+. The spins have 1x wagering. The full terms are shown before you join.',
      bterms: '18+. Reward: 10 free spins with 1x wagering. Terms are shown before you join.',
      a: { head: 'Three days, three steps', body: 'Any real-money round counts, and one day is one step. The lobby shows how far you are.', line: 'The end date is in the terms.' },
      b: { head: 'Your reward for three days', body: 'The spins arrive when the third day is done. The days do not have to be in a row.', line: 'Any real-money round counts.' },
      who: '12,400 new players', crit: 'In their first week at the casino.', out: null,
      groups: [5580, 5580, 1240], rows: 9, unit: 20, share: 10,
      none: 'These 1,240 players hear nothing from this campaign. They are the group to compare with.',
    },
    race: {
      goal: 'Run a weekend race for regular players', name: 'a weekend race', label: 'a weekend race',
      subject: 'This weekend: a race you can join', pre: 'Joining is optional and takes one tap.', cta: 'Read the rules',
      terms: '18+. The top 50 share the prizes. The full rules and prizes are shown before you join.',
      bterms: '18+. Joining is optional. Rules and prizes are shown before you join.',
      a: { head: 'The best multiplier leads', body: 'Your best win multiplier of the weekend sets your place.', line: 'The size of the stake does not count.' },
      b: { head: '50 places share the prizes', body: 'Places go by the best win multiplier, whatever the stake.', line: 'You can see your place at any time.' },
      who: 'Regular slot players', crit: 'They play on three or more days a month.', out: null, stop: true,
      none: 'Players in a control group would hear nothing from this campaign.',
    },
  };
  let now = 'quiet', v = 'a', signed = false;
  const put = (k, t) => $$(`[data-f="${k}"]`).forEach((e) => { e.textContent = t; });
  const replay = () => { const m = $('main'); m.classList.remove('cp-new'); void m.offsetWidth; m.classList.add('cp-new'); };

  /* ---------- version A, version B or the control group; both switches stay in step ---------- */
  const mail = $('.cp-mail'), empty = $('#cp-empty');
  const paint = () => {
    const c = C[now], none = v === 'none', x = c[none ? 'a' : v];
    if (none && !mail.hidden) empty.style.minHeight = mail.offsetHeight + 'px';
    mail.hidden = none; empty.hidden = !none;
    $('#cp-banner').hidden = none; $('#cp-banner-none').hidden = !none;
    if (none) return;
    put('head', x.head); put('body', x.body); put('line', x.line);
    $$('use').forEach((u) => { u.setAttribute('href', `#cp-art-${now}-${v}`); u.parentNode.setAttribute('viewBox', VIEW[`${now}-${v}`] || '0 0 560 280'); });
  };
  const names = { a: 'Version A', b: 'Version B', none: 'Control group: no email and no banner' };
  const pick = (value, byUser) => {
    if (!byUser) return;
    v = value; one.set(v); two.set(v); paint(); replay(); T.say(`${names[v]}.`);
  };
  const one = T.choice($('#cp-seg1'), pick), two = T.choice($('#cp-seg2'), pick);

  /* ---------- checklist and signature ---------- */
  const boxes = $$('#cp-check input'), go = $('#cp-go'), left = $('#cp-left'), cap = $('#cp-cap');
  const words = ['Everything is checked.', 'One thing left to check.', 'Two things left to check.', 'Three things left to check.', 'Four things left to check.', 'Five things left to check.'];
  const state = () => {
    const c = C[now], open = boxes.filter((b) => !b.checked).length;
    cap.dataset.state = c.stop ? 'stop' : signed ? 'signed' : 'open';
    $('#cp-cap-n').textContent = c.stop ? 'Stop' : signed ? 'Signed' : '$5,000';
    $('#cp-cap-t').textContent = c.stop ? 'The Controller agent’s answer before launch, from the forecast for this race. Example data.'
      : signed ? `In a real campaign, ${T.num(c.groups[0] + c.groups[1])} players would now get version A or B, and ${T.num(c.groups[2])} would get nothing. This is an example, so nothing was sent.`
      : 'The most this campaign can cost. It stops by itself at this amount. Example data.';
    go.textContent = signed ? 'Start the example again' : 'Sign the launch';
    go.classList.toggle('line', signed);
    go.setAttribute('aria-disabled', String(!signed && open > 0));
    left.textContent = signed ? '' : words[open];
    $('#cp-check').hidden = !!c.stop; $('#cp-stop').hidden = !c.stop;
    $('#cp-h-sign').textContent = c.stop ? 'Nothing to sign' : signed ? 'You signed the launch' : 'Check five things, then sign.';
    boxes.forEach((b) => { b.disabled = signed; });
  };
  boxes.forEach((b) => b.addEventListener('change', () => { state(); T.say(left.textContent); }));
  $('#cp-check').addEventListener('submit', (e) => e.preventDefault());
  /* pressed too early: the first open item, and how many are left */
  go.addEventListener('click', () => {
    if (go.getAttribute('aria-disabled') !== 'true') return;
    boxes.find((b) => !b.checked).focus(); T.say(left.textContent);
  }, true);
  T.press(go, () => {
    signed = !signed;
    if (!signed) boxes.forEach((b) => { b.checked = false; });
    state(); T.say(signed ? 'Signed. ' + $('#cp-cap-t').textContent : 'The checklist is open again.');
    if (signed && T.phone.matches) cap.scrollIntoView({ block: 'start', behavior: T.reduced.matches ? 'auto' : 'smooth' });
  });

  /* ---------- a goal builds its campaign ----------
     First named outlines, then the parts in turn. The outlines are drawn in the style sheet from data-phase;
     with reduced motion the finished campaign is there from the start. */
  const work = $('.cp-work'), text = $('#cp-text'), picks = $$('.cp-picks button'), ready = $('#cp-ready');
  const answer = $('#cp-answer'), reply = (...parts) => { answer.replaceChildren(...parts); answer.hidden = !parts.length; };
  const plain = (t) => t.trim().toLowerCase().replace(/[.!]+$/, '');
  let shown = null, timers = []; /* shown: the goal, as written, of the campaign on screen */
  const phase = (p) => { work.dataset.phase = p; for (const f of ['#cp-seg1', '#cp-seg2']) $(f).disabled = p !== 'done'; };

  /* is the campaign on screen the answer to the goal in the field? */
  const check = () => {
    const s = plain(text.value), old = shown !== null && s !== plain(shown), label = `Example shown: ${C[now].label}`;
    picks.forEach((p) => p.setAttribute('aria-pressed', String(plain(C[p.dataset.goal].goal) === s)));
    work.toggleAttribute('data-stale', old);
    $('#cp-legend').textContent = old ? label : 'What each group gets';
    $$('.cp-shown').forEach((e) => { e.hidden = !old; e.textContent = label; });
    if (old) ready.hidden = true;
  };

  const fill = (k, near) => {
    const c = C[k]; now = k; v = 'a'; signed = false; one.set('a'); two.set('a');
    for (const f of ['subject', 'pre', 'cta', 'terms', 'bterms', 'who', 'crit', 'none']) put(f, c[f]);
    const gone = c.out && c.out.reduce((t, [n]) => t + n, 0);
    $('#cp-out-h').textContent = c.out ? `${T.num(gone)} players are already left out` : 'Always left out';
    $('#cp-out').innerHTML = (c.out || ALWAYS.map((t) => [null, t])).map(([n, t]) => `<li>${n ? `<b class="num">${T.num(n)}</b> ` : ''}${n ? t : t[0].toUpperCase() + t.slice(1)}</li>`).join('');
    $('#cp-groups').hidden = !!c.stop; $('#cp-halt').hidden = !c.stop;
    $('#cp-unit').textContent = c.stop ? '' : `One dot is ${c.unit} players. Each player is placed at random and stays in one group for the whole test.`;
    if (!c.stop) {
      $$('#cp-groups li').forEach((li, i) => {
        const n = c.groups[i] / c.unit, cols = Math.ceil(n / c.rows), svg = $('svg', li);
        li.style.setProperty('--c', cols); svg.setAttribute('viewBox', `0 0 ${cols * 14} ${c.rows * 14}`);
        svg.firstElementChild.setAttribute('d', line(n, c.rows)); $('b', li).textContent = T.num(c.groups[i]);
        if (!i) li.parentNode.style.setProperty('--m', cols);
      });
      put('c1', `${c.who.split(' ')[0]} players, ${c.out ? `after ${T.num(gone)} were left out` : 'with players on a break left out'}`);
      put('c4', `${T.num(c.groups[2])} players, ${c.share}%`);
    }
    boxes.forEach((b) => { b.checked = false; });
    put('site', c.stop ? 'The banner stays a draft too.' : 'The same offer is waiting on your site.');
    const draft = $('#cp-draft'), lines = [near && `The closest prepared example: ${c.name}.`, c.stop && 'Only a draft. The agent stopped this plan before launch.'].filter(Boolean);
    draft.textContent = lines.join(' '); draft.hidden = !lines.length;
    paint(); state();
  };

  const bring = () => { if (innerWidth <= 1000) $('#cp-mailbox').scrollIntoView({ block: 'start', behavior: T.reduced.matches ? 'auto' : 'smooth' }); };
  /* wait: time for the outlines to be seen, and on a phone for the page to reach the email */
  const build = (k, near, byUser) => {
    const done = () => { ready.textContent = C[k].stop ? 'Plan ready. The answer is stop.' : 'Campaign ready'; ready.hidden = !byUser; };
    timers.forEach(clearTimeout); ready.hidden = true;
    $('main').classList.remove('cp-new');
    phase(T.reduced.matches ? 'done' : 'empty');
    fill(k, near); shown = byUser ? text.value : C[k].goal; check();
    if (T.reduced.matches) done();
    else timers = [setTimeout(() => { phase('done'); }, !byUser ? 60 : innerWidth <= 1000 ? 520 : 160), setTimeout(done, innerWidth <= 1000 ? 1200 : 860)];
    if (byUser) { T.say(`${near ? 'The closest prepared example' : 'Campaign ready'}: ${C[k].name}.${C[k].stop ? ' The agent says stop before launch.' : ''}`, 900); bring(); }
  };

  /* an example only writes the goal; the button builds it */
  picks.forEach((p) => p.addEventListener('click', () => {
    text.value = C[p.dataset.goal].goal; reply(); check();
    T.say(`Goal: ${text.value}. Now build the campaign.`);
  }));
  text.addEventListener('input', () => { reply(); check(); });
  const guess = (s) => /race|tournament|leader|compet/i.test(s) ? 'race'
    : /quiet|inactive|lapsed|win.?back|stopped|churn|left us|bring (them |players )?back/i.test(s) ? 'quiet'
    : /\bnew\b|first|sign.?up|welcome|second (deposit|visit)/i.test(s) ? 'new' : null;
  const link = () => { const a = document.createElement('a'); a.href = 'studio.html'; a.textContent = 'try the agent with your own words'; return a; };
  $('#cp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = text.value.trim(), same = Object.keys(C).find((k) => plain(C[k].goal) === plain(s)), k = same || guess(s);
    if (!s) { check(); reply('Write a goal, or choose one of the three examples.'); T.say(answer.textContent); text.focus(); return; }
    if (!k) { check(); reply('None of the three examples fits this goal. Choose one above, or ', link(), '.'); T.say(answer.textContent); return; }
    reply(); build(k, !same, true);
  });
  text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#cp-form').requestSubmit(); } });
  T.press($('#cp-again'), () => {
    $('.cp-goal').scrollIntoView({ block: 'start', behavior: T.reduced.matches ? 'auto' : 'smooth' });
    picks[0].focus({ preventScroll: true });
  });

  /* The start: a goal and an outlined campaign. Whoever reads on without the button finds the example built. */
  text.value = C.quiet.goal; boxes.forEach((b) => { b.checked = false; }); one.set('a'); two.set('a'); state();
  if (T.reduced.matches) { phase('done'); shown = C.quiet.goal; check(); }
  else {
    phase('empty');
    const start = () => { if (shown === null) build('quiet', false, false); };
    if (innerWidth <= 1000) T.onSeen($('.cp-mail'), start, .3);
    addEventListener('scroll', function f() { if (scrollY > (innerWidth <= 1000 ? innerHeight * 1.2 : 80)) { removeEventListener('scroll', f); start(); } }, { passive: true });
  }
})();
