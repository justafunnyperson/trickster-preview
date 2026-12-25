(() => {
  'use strict';
  const T = window.T, { $, $$ } = T, form = $('#bk-form'), done = $('#bk-done');

  /* a link such as book.html#bk-price arrives with its topic chosen */
  const fromLink = () => {
    const r = location.hash && document.getElementById(location.hash.slice(1));
    if (r && r.name === 'topic') {
      const box = $('#request');
      r.checked = true;
      /* the browser scrolls to the option by itself while the page loads: let it stop at the same place */
      r.style.scrollMarginTop = r.getBoundingClientRect().top - box.getBoundingClientRect().top + parseFloat(getComputedStyle(box).scrollMarginTop) + 'px';
      box.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  };
  /* the browser scrolls to the option itself; show the heading and the notice above it instead */
  const later = () => { fromLink(); setTimeout(fromLink, 80); };
  addEventListener('hashchange', later); addEventListener('load', later); fromLink();
  /* late fonts change the height above the form: correct the place once, unless the reader has already moved */
  let moved = false;
  for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { moved = true; }, { once: true, passive: true });
  T.fontsIn.then(() => { if (!moved) later(); });

  const value = (id) => $(id).value.trim();
  /* what we ask depends on the topic; a quote needs the platform and the number of players */
  const ask = { 'A promotion we run': 'Tell us about the promotion', 'A data review': 'What should the review look at?', 'A pilot': 'What should the pilot test?', 'Price': 'What would you like to switch on?', 'Security and data': 'What would your team like to check?' };
  const price = () => form.elements.topic.value === 'Price';
  const checks = [
    ['#bk-name', (v) => v.length > 0],
    ['#bk-mail', (v) => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)],
    ['#bk-company', (v) => v.length > 0],
    ['#bk-size', (v) => !price() || v.length > 0],
    ['#bk-platform', (v) => !price() || v.length > 0],
  ];
  const mark = (id, ok) => {
    const f = $(id);
    if (ok) f.removeAttribute('aria-invalid'); else f.setAttribute('aria-invalid', 'true');
    $(id + '-e').hidden = ok;
  };
  const answers = () => [
    ['Topic', form.elements.topic.value], ['Name', value('#bk-name')], ['Work email', value('#bk-mail')], ['Company', value('#bk-company')],
    ['Active players a month', value('#bk-size')], ['Casino platform', price() ? value('#bk-platform') : ''], ['Days and time zone', value('#bk-when')], [$('#bk-text-l').textContent, value('#bk-text')],
  ].filter((a) => a[1]);
  const summary = () => {
    $('#bk-sum').replaceChildren(...answers().map(([k, v]) => {
      const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v; row.append(dt, dd); return row;
    }));
  };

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

  let was = false;
  const topic = (byUser) => {
    const p = price();
    $('#bk-text-l').textContent = ask[form.elements.topic.value];
    $('#bk-size-o').hidden = p; $('#bk-platform-f').hidden = !p;
    for (const id of ['#bk-size', '#bk-platform']) { $(id).required = p; if (!p) mark(id, true); }
    if (byUser && p !== was) T.say(p ? 'For a quote, the form also asks for your active players and your casino platform.' : 'Active players are optional again.');
    was = p;
  };
  $('#bk-topics').addEventListener('change', () => topic(true));
  addEventListener('hashchange', () => topic(false)); topic(false);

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
    const text = answers().map(([k, v]) => `${k}: ${v}`).join('\n'), out = $('#bk-copied');
    try { await navigator.clipboard.writeText(text); out.textContent = 'Copied.'; }
    catch {
      const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#bk-sum')); s.removeAllRanges(); s.addRange(r);
      out.textContent = 'The browser did not allow copying. The answers are selected, so you can copy them yourself.';
    }
    T.say(out.textContent, 50);
  });
})();
