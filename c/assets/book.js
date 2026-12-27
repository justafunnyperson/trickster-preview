(() => {
  'use strict';
  const T = window.T, { $ } = T, form = $('#bk-form'), done = $('#bk-done'), topic = $('#bk-topic'), size = $('#bk-size');
  const value = (id) => $(id).value.trim(), price = () => topic.value === 'price';

  /* what we ask depends on the topic; a quote needs the platform and the number of players */
  const ask = { promotion: 'Tell us about the promotion', agents: 'What do your agents do today?', review: 'What should the review look at?', pilot: 'What should the pilot test?', price: 'What would you like to switch on?', security: 'What would your team like to check?' };
  const told = { promotion: 'About the promotion', agents: 'What our agents do today', review: 'The review should look at', pilot: 'The pilot should test', price: 'I would like to switch on', security: 'We would like to check' };
  const checks = [
    ['#bk-name', (v) => v.length > 0],
    ['#bk-company', (v) => v.length > 0],
    ['#bk-size', (v) => !price() || v.length > 0],
    ['#bk-platform', (v) => !price() || v.length > 0],
    ['#bk-mail', (v) => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)],
  ];
  const mark = (id, ok) => {
    const f = $(id);
    if (ok) f.removeAttribute('aria-invalid'); else f.setAttribute('aria-invalid', 'true');
    $(id + '-e').hidden = ok;
  };
  let was = false;
  const setTopic = (byUser) => {
    const p = price();
    $('#bk-text-l').textContent = ask[topic.value];
    $('.bk-opt').hidden = p; $('#bk-platform-f').hidden = !p;
    for (const id of ['#bk-size', '#bk-platform']) { $(id).required = p; if (!p) mark(id, true); }
    if (byUser && p !== was) T.say(p ? 'For a quote, the form also asks for your active players and your casino platform.' : 'Active players are optional again.');
    was = p;
  };

  /* A link such as book.html#bk-price arrives with its topic chosen. The pricing page also passes the two words of its
     sentence: ?for=pilot&size=2, and &agents=own for a casino with its own agents. */
  const asked = new URLSearchParams(location.search);
  const words = { review: 'A data review', pilot: 'A pilot', platform: 'The platform' }[asked.get('for')], own = asked.get('agents') === 'own' ? ', run by our own agents' : '';
  if (/^[1-4]$/.test(asked.get('size'))) size.selectedIndex = +asked.get('size');
  /* trust.html passes what the compliance team wants to check: ?check=data */
  const check = { signatures: 'Signatures', exclusions: 'Player exclusions', data: 'Data access' }[asked.get('check')];
  /* and proof.html the promotion: ?promo=cash */
  const promo = { pack: 'Our welcome pack', cash: 'Our cashback', race: 'Our tournament', spins: 'Our free spins offer' }[asked.get('promo')];
  if (words || check || promo) $('#bk-text').value = words ? words + own : check || promo;
  let ready = false;
  const fromLink = () => {
    const o = location.hash && document.getElementById(location.hash.slice(1));
    if (o && o.parentElement === topic) { topic.value = o.value; setTopic(false); if (ready) live(); }
    if (o && (o.parentElement === topic || o.id === 'request')) $('#request').scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  setTopic(false); fromLink();
  addEventListener('hashchange', fromLink);
  /* late fonts change the height above the form: correct the place once, unless the reader has already moved */
  let moved = false;
  for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { moved = true; }, { once: true, passive: true });
  addEventListener('load', () => { if (!moved) fromLink(); });
  T.fontsIn.then(() => { if (!moved) fromLink(); });

  /* On a phone the fields stand under each other, and the paragraph they make is written below them. */
  const live = () => {
    const part = (text, blank) => { const s = document.createElement('span'); s.textContent = text || blank; s.className = text ? '' : 'is-open'; return s; };
    const players = value('#bk-size'), run = price() ? value('#bk-platform') : '';
    $('#bk-live').replaceChildren('I am ', part(value('#bk-name'), 'your name'), ' from ', part(value('#bk-company'), 'your company'), '. I would like to talk about ', topic.selectedOptions[0].textContent, '.',
      ...(players || price() ? [' We have ', part(players, 'how many'), ' active players a month', ...(price() ? [' and run on ', part(run, 'your platform')] : []), '.'] : []),
      ' Write to me at ', part(value('#bk-mail'), 'your email'), '.');
  };
  form.addEventListener('input', live); form.addEventListener('change', live); live(); ready = true;

  /* ---------- the finished request ---------- */
  const lines = () => {
    const players = value('#bk-size'), run = price() ? value('#bk-platform') : '', text = value('#bk-text'), when = value('#bk-when');
    return [
      `I am ${value('#bk-name')} from ${value('#bk-company')}. I would like to talk about ${topic.selectedOptions[0].textContent}.` +
        (players ? ` We have ${players} active players a month${run ? ` and run on ${run}` : ''}.` : ''),
      text && `${told[topic.value]}: ${text}`,
      when && `Days and time zone that suit me: ${when}`,
      `Write to me at ${value('#bk-mail')}.`,
    ].filter(Boolean);
  };
  const summary = () => $('#bk-sum').replaceChildren(...lines().map((l) => { const p = document.createElement('p'); p.textContent = l; return p; }));

  topic.addEventListener('change', () => setTopic(true));
  /* a line grows with what is written on it */
  const grow = (e) => { if (e.target.matches('.bk-f input')) e.target.parentElement.style.setProperty('--n', e.target.value.length); };
  form.addEventListener('input', grow); form.addEventListener('change', grow);
  /* a message goes away as soon as the field is right; it never appears while someone is still typing */
  for (const [id, ok] of checks) $(id).addEventListener('input', () => { if ($(id).getAttribute('aria-invalid') && ok(value(id))) mark(id, true); });
  /* a finished request is only shown while every field is right */
  form.addEventListener('input', () => {
    $('#bk-copied').textContent = '';
    if (done.hidden) return;
    if (checks.every(([id, ok]) => ok(value(id)))) summary(); else done.hidden = true;
  });
  let tried = false;
  form.addEventListener('change', (e) => {
    const c = checks.find(([id]) => id === '#' + e.target.id);
    if (tried && c) mark(c[0], c[1](value(c[0])));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); /* nothing leaves this page */
    tried = true;
    const wrong = checks.filter(([id, ok]) => { const good = ok(value(id)); mark(id, good); return !good; });
    if (wrong.length) {
      done.hidden = true; $(wrong[0][0]).focus();
      if (wrong.length > 1) T.say(`${wrong.length} fields need an answer.`, 900);
      return;
    }
    summary(); done.hidden = false;
    $('#bk-done-h').focus({ preventScroll: true });
    done.scrollIntoView({ block: 'nearest', behavior: T.reduced.matches ? 'instant' : 'smooth' });
  });

  T.press($('#bk-copy'), async () => {
    const out = $('#bk-copied');
    try { await navigator.clipboard.writeText(lines().join('\n\n')); out.textContent = 'Copied.'; }
    catch {
      const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#bk-sum')); s.removeAllRanges(); s.addRange(r);
      out.textContent = 'The browser did not allow copying. The text is selected, so you can copy it yourself.';
    }
    T.say(out.textContent, 50);
  });
})();
