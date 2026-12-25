/* Home page: the brief that remakes the campaign, the signature and the arrivals. Pieces come from pieces.js. */
(() => {
'use strict';
const { WHO, HOW, CAP } = T.use;

/* The pair the agent refuses. It says so as soon as the words are chosen. */
const refused = (s) => s.who === 'regular' && s.how === 'race';

/* The same plan in one line, next to the sentence. */
function outcome(s) {
  const w = WHO[s.who];
  if (refused(s)) return `${w.audience}. The agent stops this plan before launch, so no player sees it.`;
  return `${w.audience}. ${w.split ? `${w.split[0]}% see version A, ${w.split[1]}% version B and ${w.split[2]}% get no offer.` : 'Two versions and a group with no offer.'} Stops at <b>${CAP[s.cap]}</b>.`;
}

/* What the panel says after the signature. */
function verdict(s) {
  if (WHO[s.who].example !== s.how) return { word: 'No result yet.', fix: 'Use the example',
    text: `We only show a verdict where we have an example. ${s.who === 'new' ? 'For new players that is the three-day mission.' : s.who === 'quiet' ? 'For quiet players that is the five-day claim.' : 'For weekend regulars that is the race.'}` };
  if (s.who === 'new' && s.cap === '2000') return { word: 'Stopped at the cap.',
    text: 'This example spends $4,310 in 14 days. A cap of $2,000 ends it early, so there is no verdict on the money.' };
  if (s.who === 'new') return { word: 'Keep.', more: true,
    text: '+$6,919 after rewards, compared with the group that got no offer. Likely between $2,200 and $11,600.' };
  return { word: 'Not proven yet.', text: 'The likely range still includes zero, so nobody should call it a win.' };
}

/* ---------- 2. The page ---------- */

function start() {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { $, $$, pop } = T;

  /* The brief */
  const state = { who: 'new', how: 'mission', cap: '5000' };
  let signed = false;
  const picks = $$('.pick select');
  const slots = { phone: $('#made-phone'), email: $('#made-email'), banner: $('#made-banner'), plan: $('#made-plan') };
  const line = $('#outcome'), stage = $('.stage'), made = $('.made'), toSign = $('#to-sign'), planTitle = $('#plan-h');
  const signBtn = $('#sign'), paper = $('.paper'), vWord = $('#v-word'), vText = $('#v-text'), vFix = $('#v-fix'), vMore = $('#v-more');
  const READY = { word: vWord.textContent, text: vText.textContent };
  const REFUSED = { word: 'Stop before launch.', text: 'The race would not earn back its prizes, so there is nothing to sign.', fix: 'Back to the first example' };

  /* The panel shows one of three things: ready, refused, or the verdict after the signature. */
  const panel = (v) => {
    vWord.textContent = v.word; vText.textContent = v.text; vMore.hidden = !v.more; vFix.hidden = !v.fix; if (v.fix) vFix.textContent = v.fix;
  };
  const arrive = (wait) => {
    if (!calm.matches && vWord.animate) [vWord, vText].forEach((el, i) => el.animate(
      [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 420, delay: wait + i * 90, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }));
  };
  const unsign = () => {
    const no = refused(state);
    signed = false; paper.classList.remove('is-signed');
    stage.classList.toggle('is-refused', no); made.classList.toggle('proof', no);
    signBtn.textContent = 'Sign the launch'; signBtn.hidden = no;
    toSign.textContent = no ? 'Read why' : 'Go to the signature';
    planTitle.textContent = no ? 'The plan the agent refused' : 'The test plan';
    panel(no ? REFUSED : READY); if (no) arrive(200);
  };

  const make = (changed) => {
    const looks = changed !== 'cap';
    if (looks) {
      slots.phone.innerHTML = T.piece.phone({ ...state, day: state.how === 'claim' ? 2 : 1, label: '' });
      slots.email.innerHTML = T.piece.email({ ...state, label: '' });
      slots.banner.innerHTML = T.piece.banner({ ...state, label: '' });
      pop(slots.phone, 0); pop(slots.email, 90); pop(slots.banner, 180);
    }
    slots.plan.innerHTML = T.piece.planList(state);
    pop(slots.plan, looks ? 240 : 0);
    line.innerHTML = outcome(state);
    if (!calm.matches && line.animate) line.animate(
      [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
    unsign();
    picks.forEach((p) => { p.previousElementSibling.textContent = p.selectedOptions[0].textContent; });
    T.say(`New campaign: ${HOW[state.how].text} for ${WHO[state.who].text}, cap ${CAP[state.cap]}. ${line.textContent} ${refused(state) ? REFUSED.text : 'Phone screen, email, banner and plan are updated.'}`);
  };

  picks.forEach((p) => {
    p.value = state[p.name];
    p.addEventListener('change', () => { state[p.name] = p.value; make(p.name); });
  });

  T.press(signBtn, () => {
    if (signed) { unsign(); T.say('Signature removed.'); return; }
    const v = verdict(state);
    signed = true;
    paper.classList.add('is-signed');
    signBtn.textContent = 'Remove the signature';
    panel(v); arrive(520);
    T.say(`Signed. Example result: ${v.word} ${v.text}`);
  });

  $('#to-sign').addEventListener('click', (e) => {
    e.preventDefault();
    paper.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: narrow.matches ? 'end' : 'center' });
    (signBtn.hidden ? vWord : signBtn).focus({ preventScroll: true });
  });

  T.press(vFix, () => {
    if (refused(state)) Object.assign(state, { who: 'new', how: 'mission', cap: '5000' }); else state.how = WHO[state.who].example;
    picks.forEach((p) => { p.value = state[p.name]; });
    make('how');
    (signBtn.hidden ? vWord : signBtn).focus({ preventScroll: true });
  });

  /* The casino style recolours every campaign piece on the page. */
  T.skins(() => ['phone', 'email', 'banner'].forEach((k, i) => pop(slots[k], i * 70)));

  /* The row of pieces scrolls sideways on phones, so the keyboard must reach it there. */
  const narrow = matchMedia('(max-width: 767px)'), row = $('.made');
  const reach = () => { if (narrow.matches) row.tabIndex = 0; else row.removeAttribute('tabindex'); };
  narrow.addEventListener('change', reach); reach();

  /* Quiet arrivals. The hidden start state exists only while this script runs. */
  const late = $$('[data-in]');
  if (!calm.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.remove('wait');
    }), { rootMargin: '0px 0px -12% 0px' });
    const po = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { po.unobserve(e.target); pop(e.target, 60); }
    }));
    $$('[data-pop]').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) po.observe(el); });
    late.forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); } });
  }

  /* The cursor in the closing sentence blinks only while it can be seen. */
  const cur = $('.cursor');
  if (cur && 'IntersectionObserver' in window)
    new IntersectionObserver(([e]) => cur.classList.toggle('on', e.isIntersecting)).observe(cur);
}

start();
})();
