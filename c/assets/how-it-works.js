/* How it works: the visitor takes the sentence through eight pieces and signs it. Everything is in the HTML; this shows one piece at a time. */
(() => {
  'use strict';
  const { $, $$, use } = T;
  const NAME = { gap: 'gap', idea: 'hypothesis', screens: 'screens', campaign: 'campaign', plan: 'test plan', sign: 'signature', record: 'daily record', report: 'report' };
  const order = Object.keys(NAME), stages = $$('#hw-table > li'), tabs = $$('#hw-nav [data-to]'), pick = $('#hw-pick'), next = $('#hw-next'), table = $('#hw-table');
  const ink = $('#hw-ink'), signBtn = $('#hw-sign'), field = $('#hw-field'), name = $('#hw-name'), stopBtn = $('#hw-stop'), dayIn = $('#hw-day'), done = $('#hw-done'), lock = $('#hw-lock'), report = $('#hw-report'), finished = report.innerHTML;
  let at = 0, signed = false, stopped = 0, signer = '';

  /* ---------- which piece is on the table ---------- */
  const locks = () => {
    for (const k of ['record', 'report']) {
      const b = tabs.find((x) => x.dataset.to === k); if (signed) b.removeAttribute('aria-describedby'); else b.setAttribute('aria-describedby', 'hw-lock');
      b.classList.toggle('locked', !signed);
      const o = pick.querySelector(`[value="${k}"]`); o.disabled = !signed; o.textContent = b.textContent + (signed ? '' : ', after you sign');
    }
    const wait = order[at] === 'sign' && !signed;
    next.textContent = at === order.length - 1 ? 'Back to the start' : `Next: ${NAME[order[at + 1]]}`;
    lock.hidden = !wait;
    if (wait) { next.setAttribute('aria-disabled', 'true'); next.setAttribute('aria-describedby', 'hw-lock'); } else ['aria-disabled', 'aria-describedby'].forEach((a) => next.removeAttribute(a));
  };
  const show = (key, quiet) => {
    at = order.indexOf(key);
    stages.forEach((li) => { li.hidden = li.dataset.stage !== key; });
    const li = stages[at], parts = li.dataset.part.split(' ');
    $$('#hw-sentence [data-part]').forEach((s) => s.classList.toggle('on', parts.includes(s.dataset.part)));
    tabs.forEach((b) => { if (b.dataset.to === key) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    pick.value = key;
    if (key === 'report' && !stopped) day.set(14);
    locks();
    if (quiet) return;
    T.pop($('.hw-piece', li));
    const top = table.getBoundingClientRect().top;
    if (T.phone.matches && (top < 0 || top > innerHeight * .3)) table.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (top < 0) $('#hw-desk').scrollIntoView({ block: 'start', behavior: 'instant' });   /* a button low in one piece leads to the top of the next */
    T.say(`Piece ${at + 1} of 8. ${$('h3', li).textContent}.`);
  };
  /* The record and the report exist after the signature: a press on them leads to it and says why. */
  const toSign = () => {
    if (order[at] !== 'sign') show('sign');
    signBtn.focus({ preventScroll: true }); if (signBtn.getBoundingClientRect().bottom > innerHeight - 90 || signBtn.getBoundingClientRect().top < 0) signBtn.scrollIntoView({ block: 'center', behavior: 'instant' });
    T.say('Sign the launch first. The daily record and the report come after your signature.');
  };
  tabs.forEach((b) => T.press(b, () => { if (!signed && ['record', 'report'].includes(b.dataset.to)) toSign(); else show(b.dataset.to); }, 0));
  pick.addEventListener('change', () => show(pick.value));
  T.press(next, () => show(order[(at + 1) % order.length]));
  next.addEventListener('click', () => { if (next.getAttribute('aria-disabled') === 'true') toSign(); });

  /* ---------- what runs underneath: one switch for all eight pieces ---------- */
  const unders = $$('[data-under]');
  const under = (on) => unders.forEach((b) => { b.setAttribute('aria-expanded', on); b.textContent = on ? 'Hide what runs underneath' : 'Show what runs underneath'; b.nextElementSibling.hidden = !on; });
  unders.forEach((b) => T.press(b, () => {
    const on = b.getAttribute('aria-expanded') !== 'true', box = b.nextElementSibling; under(on); if (!on) return;
    if (!T.reduced.matches) $$('li', box).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: i * 90, fill: 'backwards' }));
    T.say(`${$('p', box).textContent}. ${$$('li', box).map((li) => [...li.children].map((e) => e.textContent).join(': ')).join('. ')}.`);
  }, 0));
  under(false);
  const put = (id, t) => { $(id).textContent = t; };

  /* ---------- the signature ---------- */
  const by = () => signer ? `Signed by ${signer}` : 'Signed by you';
  const sign = (on) => {
    signed = on; stopped = 0; signer = on ? name.value.trim() : signer;
    T.sign(ink, on, on ? by() : 'Not signed yet');
    signBtn.textContent = on ? 'Remove the signature' : 'Sign the launch';
    signBtn.classList.toggle('line', on);
    name.readOnly = on;
    $('#hw-log-by').textContent = by(); put('#hw-u-ok', on ? 'given' : 'waiting');
    put('#hw-u-diff', '+$0.62'); put('#hw-u-range', '+$0.20 to +$1.04'); put('#hw-u-zero', 'no');
    report.innerHTML = finished; day.set(on ? 5 : 14); locks();
  };
  T.press(signBtn, () => { sign(!signed); T.say(signed ? `${by()}. The test can start.` : 'Signature removed. Nothing runs.'); });
  name.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !signed) signBtn.click(); });

  /* ---------- the daily record ---------- */
  const days = $('#hw-days');
  days.innerHTML = Array.from({ length: 14 }, (_, i) => `<li>${i + 1}${use.check}</li>`).join('');
  const day = T.range(dayIn, { text: (v) => `Day ${v} of 14`, on: (v) => {
    [...days.children].forEach((d, i) => d.classList.toggle('off', i >= v));
    $('#hw-day-say').textContent = stopped ? `You stopped it on day ${stopped}. Nobody else gets the offer.` : `Day ${v} of 14, checked.`;
    dayIn.disabled = !!stopped; put('#hw-u-paid', T.usd(Math.round(4310 * v / 14)));
    stopBtn.textContent = stopped ? 'Go back to the signature' : 'Stop the test';
    const over = v >= 14 && !stopped; stopBtn.hidden = over; done.hidden = !over;   /* nothing is left to stop on the last day */
  } });
  T.press($('#hw-to-report'), () => { show('report'); const h = $('h3', stages[at]); h.tabIndex = -1; h.focus({ preventScroll: true }); });
  T.press(stopBtn, () => {
    if (stopped) { sign(false); show('sign'); $('#hw-sign-h').focus({ preventScroll: true }); return; }
    stopped = day.value; day.set(stopped);
    report.innerHTML = T.piece.report({ title: `Three-day mission, stopped on day ${stopped}`, money: '', word: 'No verdict.', text: `You stopped the test before its 14 days were over, so there is no fair answer about the money. A new start needs a new signature.` });
    put('#hw-u-diff', 'no verdict'); put('#hw-u-range', 'too early'); put('#hw-u-zero', 'not read');
    T.say(`You stopped the test on day ${stopped}. Nobody else gets the offer. A new start needs a new signature.`);
  });

  sign(false); show('gap', true);

  /* On phones the bar floats over the panel: it comes when the panel is well in view and has a line only while it floats, none where it rests at the end. */
  const end = document.createElement('i'); end.className = 'hw-desk-end'; $('#hw-desk').append(end);
  new IntersectionObserver(([e]) => $('#hw-nav').classList.toggle('floats', !e.isIntersecting && e.boundingClientRect.top > 0)).observe(end);
  new IntersectionObserver(([e]) => $('#hw-nav').classList.toggle('away', T.phone.matches && !e.isIntersecting && e.boundingClientRect.top > 0), { rootMargin: '0px 0px -200px 0px' }).observe($('#hw-desk'));

  /* The row of campaign pieces scrolls sideways on phones, so the keyboard must reach it there. */
  const row = $('.hw-p-campaign'), reach = () => { if (T.phone.matches) { row.tabIndex = 0; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Campaign pieces: phone, two emails and a banner'); } else ['tabindex', 'role', 'aria-label'].forEach((a) => row.removeAttribute(a)); };
  T.phone.addEventListener('change', reach); reach();

  /* ---------- three levels ---------- */
  const JOBS = [['Find the problem', 'aaa'], ['Write the plan and its break-even', 'aaa'], ['Design and build the promotion', 'yaa'], ['Set up the control group', 'yaa'], ['Launch', 'yya', 'Sign the launch', 'Launch inside your limits'],
    ['Check the test every day', 'yaa'], ['Stop at a limit', 'yaa'], ['Widen or change a test', 'yya', 'Sign a wider or changed test', 'Widen or change a test inside your limits'], ['Raise the budget', 'yyy']];
  const NOW = { advise: 'The agent proposes. Your team builds, launches and checks.', sign: 'This is how it works today.', auto: 'In development. You will sign a goal, a budget and the rules once.' };
  T.brief($('#hw-level'), ({ level }, changed, byUser) => {
    const i = ['advise', 'sign', 'auto'].indexOf(level), word = ([job, , mine, its], who) => i === 1 && who === 'y' && mine || i === 2 && who === 'a' && its || job;
    for (const [who, id] of [['a', '#hw-by-agent'], ['y', '#hw-by-you']]) {
      const list = JOBS.filter((j) => j[1][i] === who).map((j) => word(j, who));
      if (who === 'y' && i === 2) list.unshift('Sign the goal, the budget and the rules once');
      $(id).innerHTML = list.map((t) => `<li>${t}</li>`).join('');
    }
    $('#hw-level-now').textContent = NOW[level];
    $('#hw-a-h').textContent = i === 2 ? 'The agent will' : 'The agent'; $('#hw-y-h').textContent = i === 2 ? 'You will' : 'You';
    if (byUser) T.say(`${NOW[level]} The agent does ${$('#hw-by-agent').children.length} jobs, you do ${$('#hw-by-you').children.length}.`);
  });
})();
