/* What you can do: a moment in the player's life opens its plan. */
(() => {
  'use strict';
  const { $, $$ } = T, life = $('#wc-life'), next = $('#wc-next'), all = $('#wc-all'), box = $('#plans');
  const plans = Object.fromEntries($$('.wc-plan').map((p) => [p.dataset.plan, p]));
  const radios = $$('input', life), order = radios.map((r) => r.value);
  const name = (v) => { const s = $(`input[value="${v}"]`, life).parentElement.querySelector('b').textContent; return s[0].toLowerCase() + s.slice(1); };

  const show = (v, byUser) => {
    for (const [k, p] of Object.entries(plans)) { p.toggleAttribute('data-off', k !== v); p.classList.toggle('in', k === v && byUser); }
    next.textContent = `Next: ${name(order[(order.indexOf(v) + 1) % order.length])}`;
    if (byUser) {
      if (box.classList.contains('all')) plans[v].scrollIntoView({ block: 'start', behavior: T.reduced.matches ? 'auto' : 'smooth' }); else bring();
      T.say(`Plan: ${$('h2', plans[v]).textContent}.`);
    }
  };
  /* keep the answer in view: the strip goes to the top if the plan would start too low, or if the strip has left the screen */
  const bar = () => $('.head, header').offsetHeight; /* the header comes back when the page moves up */
  const bring = () => {
    const b = life.getBoundingClientRect();
    if (T.phone.matches) { /* the plan starts in the middle of the screen, the choices stay above it */
      const y = box.getBoundingClientRect().top - innerHeight * .5;
      if (y > 4 || b.bottom < innerHeight * .2) scrollTo({ top: scrollY + y, behavior: T.reduced.matches ? 'auto' : 'smooth' });
      return;
    }
    if (b.top < -2 || b.bottom > innerHeight * .62) scrollTo({ top: scrollY + b.top - (b.top < -2 ? bar() : 0), behavior: T.reduced.matches ? 'auto' : 'smooth' });
  };
  const choice = T.choice(life, show);

  T.press(next, () => {
    choice.set(order[(order.indexOf(choice.value) + 1) % order.length]);
    show(choice.value, true);
    radios.find((r) => r.checked).focus({ preventScroll: true });
  });

  /* all six under each other, or the chosen one */
  T.press(all, () => {
    const on = box.classList.toggle('all');
    all.textContent = on ? 'Show one plan' : 'Show all six plans';
    next.hidden = on;
    if (on) box.scrollIntoView({ block: 'start', behavior: 'auto' }); else bring();
    T.say(on ? 'All six plans are shown.' : 'One plan is shown.');
  });

  const fromHash = () => {
    const v = location.hash.replace('#plan-', '');
    if (plans[v]) { choice.set(v); show(v); (box.classList.contains('all') ? plans[v] : life).scrollIntoView({ block: 'start', behavior: 'auto' }); }
  };
  addEventListener('hashchange', fromHash);
  fromHash();
})();
