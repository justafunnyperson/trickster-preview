/* Try the agent: a scripted example. One state (S) describes the plan, draw() writes it everywhere.
   The seven names leave the row under the goal one after another, fill in their part and stay on it. */
(() => {
  'use strict';
  const { $, $$, num, usd, diff, clamp, reduced } = T;
  const body = document.body, desk = $('#st-desk'), plan = $('.st-plan');
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced.matches ? 0 : ms));

  /* ---------- the example ---------- */
  const GOALS = {
    new: {
      said: 'Give new players a reason to come back in their first week.', who: 'new players', players: 12400, mech: 'missions', ctl: 10, min: 2, max: 50, step: 1, cap: 5000,
      then: 'more of them come back in their first week.',
      gap: 'They leave between the first visit and the second.', gapNote: '12,400 new players fit the goal. The gap is drawn to show the idea. It is not a measured share.',
      match: '12,400 players match', aud: 'New players who made a first deposit.', out: [['Players on a break'], ['Self-excluded players']],
      why: 'At our first operator, new players who played on two or more days in a week were more likely to become regulars.', ruled: 'A larger first bonus. A big first deposit did not predict a regular player.',
    },
    quiet: {
      said: 'Bring back players who have been quiet for two weeks.', who: 'quiet players', players: 3840, mech: 'claimer', ctl: 20, min: 5, max: 50, step: 5, cap: 5000,
      then: 'more of them return within 14 days.',
      gap: 'They have been quiet for 14 to 30 days.', gapNote: 'Each column is one day since the last visit. The goal takes the players in the white columns: 3,840 in this example.',
      match: '3,840 players match', aud: 'That is after 1,038 were left out. These players had no visit for 14 to 30 days.', out: [['On a break or self-excluded', '126'], ['No marketing consent', '912']],
      why: 'A small reward for coming back, with no deposit condition, soon after the player goes quiet.', ruled: '',
    },
    race: {
      said: 'Run a weekend race for regular players.', who: 'regular players', players: 0, mech: 'race', ctl: 10, min: 5, max: 50, step: 5, cap: 5000,
      then: 'the race earns back more than its prizes.',
      gap: 'Regular players already play. What would a race add?', gapNote: 'The race runs from Friday to Sunday. The plan has to compare it with a usual weekend.',
      match: 'Regular players', aud: 'Players may join with one tap. Nobody is entered automatically.', out: [['Players on a break'], ['Self-excluded players']],
      why: 'You asked for a race. The best win multiplier counts, whatever the stake.', ruled: '',
      /* the same goal with another mechanic: nothing in the plan speaks of a race any more */
      other: { then: 'the offer earns back more than it costs.', gap: 'Regular players already play. What would an offer add?', gapNote: 'The goal is about the weekend, Friday to Sunday. The plan has to compare it with a usual weekend.', aud: 'Players who already play on a regular basis.' },
    },
  };
  const MECH = {
    missions: { name: 'a three-day mission', noun: 'mission', days: 3, reward: '10 free spins', verb: ['Play today', 'Play on day 2', 'Play on day 3', 'See it again'], a: 'puts the days first.', b: 'puts the reward first.', why: 'You chose a mission: a few clear steps with a reward at the end.' },
    claimer: { name: 'a five-day claim', noun: 'daily claim', days: 5, reward: 'spins that grow each day', verb: ['Claim', 'Claim day 2', 'Claim day 3', 'Claim day 4', 'Claim day 5', 'See it again'], a: 'shows how the days grow.', b: 'shows only today.', why: 'You chose a daily claim: a small reward for each visit. One missed day is forgiven.' },
    wheel: { name: 'a fortune wheel', noun: 'fortune wheel', days: 1, reward: 'one of five prizes', verb: ['Spin', 'See it again'], a: 'shows the wheel.', b: 'shows the chances.', why: 'You chose a wheel: one spin and stated chances, so the average cost per spin is known in advance.' },
    race: { name: 'a weekend race', noun: 'race', days: 4, reward: 'a share of the prizes', verb: ['Play a round', 'Play a round', 'Play a round', 'Play a round', 'See it again'], a: 'shows the whole table.', b: 'shows your own place.', why: 'You chose a race. The best win multiplier counts, whatever the stake.' },
  };
  const S = { goal: 'new', mech: 'missions', ctl: 10, cap: 5000, a: 1, b: 1, state: 'ask', day: 0 };
  const M = () => MECH[S.mech], ownOffer = () => S.mech !== GOALS[S.goal].mech;
  const G = () => { const g = GOALS[S.goal]; return ownOffer() && g.other ? { ...g, ...g.other } : g; };
  const edited = () => ownOffer() || S.ctl !== G().ctl || S.cap !== G().cap;
  const refused = () => S.goal === 'race' && !ownOffer();

  /* everything that follows from the choices */
  const spread = (c, t) => Math.sqrt(1 / c + 1 / t);
  function sums() {
    const N = G().players, c = N * S.ctl / 100, t = N - c;
    const o = { c, t, each: t / 2, half: .42 * spread(c, t) / spread(1240, 11160), cost: 4310 * t / 11160 };
    o.lo = .62 - o.half; o.hi = .62 + o.half;
    o.stopDay = S.goal === 'new' && !ownOffer() && o.cost > S.cap ? Math.max(1, Math.floor(14 * S.cap / o.cost)) : 0;
    return o;
  }

  /* what one player must bring, before rewards, to pay for the offer */
  const even = (s) => (S.goal === 'new' && !ownOffer() ? s.cost : S.cap) / s.t;

  /* ---------- pictures ---------- */
  const dot = (x, y, r, off) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"${off ? ' class="o"' : ''}/>`;
  function gapPic() {
    let s = '';
    if (S.goal === 'new') {
      [['First visit', 30], ['Second visit', 12], ['Third visit', 9]].forEach(([name, on], k) => {
        const y = k * 82; s += `<text x="0" y="${y + 16}">${name}</text>`;
        for (let c = 0; c < 30; c++) for (let r = 0; r < 3; r++) s += dot(6 + c * 16.8, y + 32 + r * 14, c < on ? 5 : 4.4, c >= on);
      });
      return `<svg viewBox="0 0 500 232" aria-hidden="true">${s}</svg>`;
    }
    if (S.goal === 'quiet') {
      for (let c = 0; c <= 30; c++) for (let r = 0; r < 8; r++) s += dot(6 + c * 16.2, 38 + r * 16, c >= 14 || !c ? 5 : 4, c < 14 && c);
      s += '<text x="0" y="16">Last visit</text><text x="233" y="16">Day 14</text><text x="500" y="16" text-anchor="end">Day 30</text>';
      return `<svg viewBox="0 0 500 158" aria-hidden="true">${s}</svg>`;
    }
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, k) => {
      const x = k * 73; s += `<text x="${x}" y="16">${d}</text>`;
      for (let c = 0; c < 4; c++) for (let r = 0; r < 8; r++) s += dot(x + 6 + c * 15.5, 38 + r * 16, 5, k < 4);
    });
    return `<svg viewBox="0 0 500 158" aria-hidden="true">${s}</svg>`;
  }
  const ODDS = [['5 spins', 40], ['$2', 30], ['Box', 15], ['10 spins', 10], ['$5', 5]];
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const on = (yes) => yes ? ' class="on"' : '';
  function wheel(n) {
    let at = n ? 80 : 0, s = '';
    const tone = ['#ffffff', '#8f9eff', '#e6ebff', '#5067ff', '#c3ccff'], P = (a, r) => [50 + r * Math.sin(a * 6.28319), 50 - r * Math.cos(a * 6.28319)].map((v) => v.toFixed(2)).join(' ');
    ODDS.forEach(([name, p], i) => { const a = at / 100, b = (at + p) / 100, m = (a + b) / 2; at += p; s += `<path d="M50 50L${P(a, 46)}A46 46 0 ${p > 50 ? 1 : 0} 1 ${P(b, 46)}Z" fill="${tone[i]}"/>${p > 9 ? `<text transform="translate(${P(m, 30)})" text-anchor="middle" dominant-baseline="middle" fill="${tone[i] === '#5067ff' ? '#fff' : '#0a0f2c'}">${name}</text>` : ''}`; });
    return `<svg class="wheel" viewBox="0 0 100 100" aria-hidden="true"><g>${s}</g><circle cx="50" cy="50" r="7" fill="#1f3dff"/><path d="M46 0h8l-4 9z" fill="#0a0f2c"/></svg>`;
  }
  /* one version of the promotion: v is a or b, n is how far the player has come */
  function screen(v, n) {
    const m = S.mech, r = M().reward, end = n >= M().days, A = v === 'a';
    let top, mid, small = '18+. Terms are shown before you join.';
    if (m === 'missions') {
      const d = (i) => `<i${on(i < n)}>Day ${i + 1}</i>`;
      if (A) { top = `<p class="t">Play on three days</p><p class="s">Reward: ${r}</p>`; mid = `<div class="days3">${list(3, d)}</div>`; }
      else { const [x, ...y] = r.split(' '); top = `<p class="big">${x}</p><p class="t">${y.join(' ')}</p><p class="s">for playing on three days</p>`; mid = `<div class="bars">${list(3, d)}</div>`; }
      if (end) small = `Done. The reward is in the balance.`;
    } else if (m === 'claimer') {
      const g = ['1', '2', '3', '5', 'Box'], today = Math.min(n, 4);
      if (A) { top = `<p class="t">Claim every day</p><p class="s">Spins grow each day. Day 5 is a box.</p>`; mid = `<div class="stairs">${list(5, (i) => `<i${on(i < n)} style="--k:${i}">${g[i]}</i>`)}</div>`; }
      else { top = `<p class="big">${g[today]}</p><p class="t">${['free spin today', 'free spins today', 'free spins today', 'free spins today', 'with a surprise, today'][today]}</p>`; mid = `<div class="bars">${list(5, (i) => `<i${on(i < n)}>${i + 1}</i>`)}</div>`; }
      small = end ? 'All five days claimed.' : 'One claim a day. One missed day is forgiven.';
    } else if (m === 'wheel') {
      if (A) { top = '<p class="t">Your spin is ready</p>'; mid = wheel(n); }
      else { top = '<p class="t">One spin, five prizes</p><p class="s">The chance of each prize</p>'; mid = `<div class="odds">${ODDS.map(([x, p]) => `<p data-n="${x}"${on(n && x === '5 spins')}><i style="--p:${p * 2.5}%"></i>${p}%</p>`).join('')}</div>`; }
      if (n) small = 'You got 5 spins.';
    } else {
      const place = 5 - Math.min(n, 4);
      if (A) { top = `<p class="t">Weekend race</p><p class="s">The top 50 share the prizes</p>`; mid = `<div class="places">${list(5, (i) => `<i${on(i + 1 === place)} style="--k:${i}">${i + 1}${i + 1 === place ? ' You' : ''}</i>`)}</div>`; }
      else { top = `<p class="big">${place}${['', 'st', 'nd', 'rd'][place] || 'th'}</p><p class="t">is your place</p><p class="s">The top 50 share the prizes</p>`; mid = `<div class="bars">${list(5, (i) => `<i${on(i <= 5 - place)}>${5 - i}</i>`)}</div>`; }
      small = '18+. Best win multiplier counts. Joining is optional.';
    }
    return `${top}<div class="mid">${mid}</div><div class="foot-row"><button class="st-play" type="button" data-v="${v}">${M().verb[Math.min(n, M().days)]}</button><small>${small}</small></div>`;
  }
  const drawScreen = (v) => {
    const box = $('#st-' + v), had = box.contains(document.activeElement);
    box.innerHTML = screen(v, S[v]); if (had) $('.st-play', box).focus({ preventScroll: true });
  };

  /* ---------- the split, one dot a player ---------- */
  let order = [];
  const grid = (w, h, n, gap) => {
    const cell = Math.sqrt((w - gap * 2) * h / n), rows = Math.max(1, Math.round(h / cell));
    return { rows, ch: h / rows, r: cell * .37 };
  };
  const place = (w, h, n, parts, gap) => {
    const g = grid(w, h, n, gap), cols = parts.reduce((s, p) => s + Math.ceil(p / g.rows), 0), cw = (w - gap * (parts.length - 1)) / cols, out = [];
    let x = 0;
    parts.forEach((p, k) => {
      const c = Math.ceil(p / g.rows);
      for (let i = 0; i < p; i++) out.push([x + (Math.floor(i / g.rows) + .5) * cw, (i % g.rows + .5) * g.ch, g.r * (k === 2 ? 1.12 : 1), k === 2 ? 1 : 0]);
      x += c * cw + gap;
    });
    return out;
  };
  const mix = (pts, n) => { if (order.length !== n) order = T.shuffled(n); return order.map((k) => pts[k]); };
  const crowdOpt = {
    players: 12400, start: 'split', room: 40, a: T.WHITE, b: T.CORAL_LIT,
    forms: {
      all: (w, h, n) => mix(place(w, h, n, [n], 0), n),
      split: (w, h, n) => { const c = Math.max(1, Math.round(n * S.ctl / 100)), a = Math.floor((n - c) / 2); return mix(place(w, h, n, [a, n - c - a, c], w * .025), n); },
    },
    layout(w, h, n, unit) { $('#st-unit').textContent = !G().players ? 'The dots show shares. This example has no player count for the goal.' : unit > 1 ? `One dot is ${unit} players.` : 'One dot is one player.'; },
  };
  let crowd;
  const drawDots = () => { crowdOpt.players = G().players || 5000; if (crowd) { crowd.layout(); crowd.wake?.(); } };

  /* ---------- writing the plan ---------- */
  /* a value that changed because of an edit lights up for a moment */
  const put = (sel, text, quiet) => {
    const e = $(sel); if (e.textContent === text) return;
    e.textContent = text;
    if (!quiet && !reduced.matches && S.state === 'plan') e.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
  };
  const mechSel = $('#st-mech');
  let ctl, cap;
  function draw(quiet) {
    const g = G(), m = M(), s = sums(), none = !g.players;
    put('#st-if', `If ${g.who} get`, true); put('#st-then', g.then, true);
    put('#st-mech-t', m.name, true); put('#st-rew-t', m.reward, true);
    mechSel.value = S.mech;
    put('#st-gap-h', g.gap, true); put('#st-gap-p', g.gapNote, true); $('#st-gap-pic').innerHTML = gapPic();
    /* break-even: from the expected rewards where the example has them, otherwise from the cap. Always before rewards */
    const words = refused(), known = S.goal === 'new' && !ownOffer();
    $('#st-even').hidden = words; $('#st-even-box').classList.toggle('words', words);
    if (words) put('#st-even-p', 'The race must earn back its prizes, compared with regular players who are not offered it.', quiet);
    else if (none) {
      put('#st-even', usd(S.cap), quiet); put('#st-even-p', 'is the most the offer can cost. It must earn back what it spends.', quiet);
    } else {
      put('#st-even', '$' + even(s).toFixed(2), quiet);
      put('#st-even-p', known ? `more per player, before rewards, is the break-even. It covers ${usd(s.cost)} of expected rewards for ${num(s.t)} players.` : `more per player, before rewards, is the break-even if rewards reach the ${usd(S.cap)} cap for ${num(s.t)} players.`, quiet);
    }
    put('#st-why', S.mech === g.mech ? g.why : m.why, quiet);
    const ruled = S.mech === g.mech && g.ruled; $('#st-ruled-p').hidden = !ruled; if (ruled) put('#st-ruled', g.ruled, true);
    put('#st-hyp-hint', ownOffer() && !none ? `This is now your version. The example has results only for ${MECH[g.mech].name} with ${MECH[g.mech].reward}.` : ownOffer() ? 'This is now your version. The forecast was for the race.' : 'Change the underlined words. The reward and the rest of the plan follow.', quiet);
    /* versions */
    drawScreen('a'); drawScreen('b'); put('#st-a-t', m.a, true); put('#st-b-t', m.b, true);
    /* audience */
    put('#st-who-h', g.match, true); put('#st-who-p', g.aud, true);
    $('#st-out').innerHTML = g.out.map(([t, n]) => `<li>${t}${n ? `<b class="num">${n}</b>` : ''}</li>`).join('');
    /* split */
    const share = (100 - S.ctl) / 2 + '%';
    put('#st-na', none ? share : num(s.each), true); put('#st-nb', none ? share : num(s.each), true); put('#st-nc', none ? S.ctl + '%' : num(s.c), true);
    $('#st-groups').style.setProperty('--c', S.ctl);
    drawDots();
    /* limits */
    put('#st-cap-t', usd(S.cap), true);
    put('#st-cap-p', s.stopDay ? `In this example the offer costs ${usd(s.cost)} for ${num(s.t)} players. With your cap it will stop on day ${s.stopDay} of 14.` : 'At this cost the campaign stops at once. The agent cannot raise the cap.', quiet);
    /* signature or refusal */
    const no = refused();
    desk.classList.toggle('stopped', no);
    if (S.state !== 'signed') {
      put('#st-sign-h', no ? 'There is nothing to sign.' : 'Nothing starts until you sign.', true);
      put('#st-sign-p', no ? 'The forecast says this race would not earn back its prizes, so the agent does not ask for a launch. Choose another mechanic in the hypothesis, or another goal.' : 'Your signature covers the offer, the players, the split and the cap. After it, the terms cannot change.', true);
      $('#st-pad-hint').textContent = no ? 'The agent does not ask for a signature' : 'Draw a line here, or only press the button';
      $('#st-sign-n').textContent = no ? 'The agent once did the same with a tournament plan of ours.' : 'The example does not keep or send your signature.';
    }
    if (S.state === 'plan') {
      $('#st-back').hidden = !edited();
      now(no ? 'The agent advises against it' : !edited() && T.phone.matches ? 'The plan is ready' : edited() ? T.phone.matches ? 'Your version of the plan' : 'The plan follows your changes' : 'The plan is ready. Edit it or sign it.');
      { const ph = T.phone.matches && edited(); $('#st-jump').textContent = no ? 'Read why' : ph ? 'Sign' : 'Go to the signature'; $('#st-back').textContent = ph ? 'Undo' : 'Undo my changes'; } $('#st-jump').hash = no ? '#st-answer' : '#st-sign';
      answer(no ? 'stop' : null);
    }
  }
  const now = (t) => { $('#st-now').textContent = t; };

  /* ---------- the answer ---------- */
  const box = $('#st-answer'), scale = $('#st-scale'), verdict = $('#st-verdict');
  /* the line runs from -$1 to +$2 */
  const bar = (lo, hi, drawn) => {
    const a = clamp((lo + 1) / 3, 0, 1) * 100, b = clamp((hi + 1) / 3, 0, 1) * 100;
    scale.style.setProperty('--l', a + '%'); scale.style.setProperty('--w', b - a + '%'); scale.classList.toggle('st-drawn', !!drawn);
    $('#st-lo').textContent = diff(lo); $('#st-hi').textContent = diff(hi);
  };
  const scaleNote = (t) => { $('#st-scale-p').textContent = t; };
  function answer(kind) {
    box.hidden = !kind; if (!kind) return;
    box.classList.remove('empty');
    const s = sums(), g = G(), run = kind === 'run';
    $('#st-run').hidden = kind === 'stop'; $('#st-end').hidden = run; scale.hidden = kind === 'own' || kind === 'halt';
    $('#st-stop').hidden = !run; $('.st-line').classList.toggle('hushed', run);
    if (run) return;
    let word, p1, p2;
    const money = 'Net revenue per player, compared with the control group. Rewards are already taken off, so anything above $0 pays. Example data', shape = 'Example data. This range is drawn to show the shape of the answer. The example has no figures for it.';
    if (kind === 'stop') {
      word = 'Stop before launch'; bar(-.78, -.12, true); scaleNote('Example data. The forecast is drawn to show the shape of the answer. The example has no figures for it.');
      p1 = 'The whole forecast lies below the control group: the prizes would cost more than the race brings in.'; p2 = 'No player sees the race and nothing is spent. The reason stays on record for the next plan.';
    } else if (kind === 'halt') {
      word = 'Stopped by you'; p1 = `You ended the test on day ${S.day}. Nobody else gets the offer.`; p2 = 'There is no verdict, because the test did not reach day 14. A new start needs a new signature.';
    } else if (kind === 'cap') {
      word = 'Not proven yet'; bar(.62 - s.half * Math.sqrt(14 / S.day), .62 + s.half * Math.sqrt(14 / S.day), true); scaleNote('Example data. After fewer days the likely range is wider. It is drawn to show the idea.');
      p1 = `Rewards reached your cap of ${usd(S.cap)} on day ${S.day}, so the campaign stopped at once.`; p2 = `The test needed 14 days. The Controller says change it: raise the cap yourself, or give the offer to fewer players.`;
    } else if (kind === 'own') {
      word = 'Not proven yet'; p1 = `You changed the offer to ${M().name} with ${M().reward}. The example has no results for that version.`;
      p2 = S.goal === 'new' ? 'The agent’s own version, a mission with 10 free spins, ended in keep: +$0.62 per player.' : S.goal === 'quiet' ? 'The agent’s own version, the five-day claim, also ended in not proven yet.' : 'The agent’s own plan, the weekend race, ended in stop before launch.';
    } else if (S.goal === 'quiet') {
      word = 'Not proven yet'; const h = .75 * spread(s.c, s.t) / spread(768, 3072); bar(.2 - Math.max(.4, h), .2 + Math.max(.4, h), true); scaleNote(shape);
      p1 = 'The likely range still includes zero. The claim may have earned a little more than the control group, or a little less.'; p2 = 'That is a result too. The Controller says change the offer, or wait for more data.';
    } else if (s.lo > .004) {
      word = 'Keep'; bar(s.lo, s.hi); scaleNote(money);
      p1 = `With the mission a player brought $18.40 in net revenue, and $17.78 in the control group. The difference is +$0.62, likely between ${diff(s.lo)} and ${diff(s.hi)}. For ${num(s.t)} players that is +${usd(.62 * s.t)} after rewards.`; p2 = 'The agent proposes a wider launch, in steps. You sign that too.';
    } else {
      word = 'Not proven yet'; bar(s.lo, s.hi); scaleNote(money);
      p1 = `The difference is +$0.62 per player, but it is likely anywhere between ${diff(s.lo)} and ${diff(s.hi)}. The range includes zero, because only ${num(s.c)} players had no offer.`; p2 = 'The Controller says change it: a larger control group gives a surer answer.';
    }
    verdict.textContent = word; verdict.classList.toggle('long', word.length > 6);
    $('#st-end-1').textContent = p1; $('#st-end-2').textContent = p2;
    $('#st-again').textContent = kind === 'stop' ? 'Change the plan' : 'Edit and sign again';
  }

  /* ---------- the specialists at work ---------- */
  const PARTS = [
    ['Analyst', '.st-gap', 'looks for the gap'], ['Strategist', '.st-hyp', 'writes the hypothesis'], ['Designer', '.st-two', 'draws two versions'],
    ['Builder', '.st-who', 'puts the campaign together'], ['Experimenter', '.st-split', 'splits the players'], ['Guardian', '.st-limits', 'sets the limits'],
  ];
  const crew = $$('#st-crew li');
  let round = 0, skip = false, follow = true;
  for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(t, () => { follow = false; }, { passive: true });

  /* the name flies from the row (or from the strip, where there is no row) to its part */
  async function fly(k, part) {
    const flag = $('.st-by', part), li = crew[k], from = (li.offsetWidth ? li : $('#st-now')).getBoundingClientRect(), to = flag.getBoundingClientRect();
    li.classList.add('gone');
    if (reduced.matches || skip) return;
    await flag.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' }).finished.catch(() => {});
  }
  const show = (els, step = 90, ms = 380) => { if (reduced.matches || skip) return; els.forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: ms, delay: i * step, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })); };
  const WORK = {
    Analyst(p) { show([$('h3', p), $('.st-pic', p), $('.note', p)]); if (!skip) show($$('circle', p), 3, 200); },
    Strategist(p) {
      const c = $('.st-claim', p), parts = [...c.children];
      show(parts, 240, 300); show([$('#st-hyp-hint'), ...$('.st-hyp-why', p).children], 160, 500);
    },
    Designer(p) { show([$('h3', p)]); if (!skip && !reduced.matches) $$('.st-screen', p).forEach((s, i) => { s.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 520, delay: i * 260, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }); show([...s.children].map((e) => e), 110, 420); }); show($$('figcaption', p), 260); },
    Builder(p) { show([...p.children].slice(1), 100); },
    Experimenter(p) { show([$('.st-split-top', p)]); show([...$$('.st-groups p', p), $('.st-split-note', p)], 140, 500); if (crowd) { if (skip || reduced.matches) crowd.go('split', { ms: 1 }); else crowd.go('split', { ms: 850, arc: .02 }); } },
    Guardian(p) { show([...p.children].slice(1), 90); },
  };
  const see = (e) => {
    if (!follow || skip) return;
    const b = e.getBoundingClientRect(), h = innerHeight, bar = 72;
    if (b.top >= bar && b.bottom <= h) return;
    const y = b.height > h - bar ? b.top - bar : b.top - bar - (h - bar - b.height) / 2;
    scrollBy({ top: y, behavior: reduced.matches ? 'instant' : 'smooth' });
  };

  async function start(goal, words, asked) {
    const id = ++round, g = GOALS[goal];
    clearInterval(timer);
    Object.assign(S, { goal, mech: g.mech, ctl: g.ctl, cap: asked || g.cap, a: 1, b: 1, state: 'work', day: 0 });
    skip = reduced.matches; follow = true;
    body.classList.add('st-on'); desk.classList.remove('ready'); desk.dataset.goal = goal;
    $('#st-goal').textContent = g.said;
    const m = $('#st-match'); m.hidden = !words;
    if (words) m.textContent = words;
    crew.forEach((c) => c.classList.remove('gone'));
    PARTS.forEach(([, s]) => { const e = $(s); e.classList.add('empty'); e.classList.remove('busy'); });
    const sign = $('#st-sign'); sign.classList.add('empty'); box.hidden = true; box.classList.add('empty');
    clearInk(); lock(false); signing = false; go.hidden = false;
    ctl.set(g.ctl, g); cap.set(S.cap);
    $('#st-skip').hidden = skip; $('#st-back').hidden = $('#st-jump').hidden = true;
    draw(true);
    crowd ||= T.crowd($('#st-dots'), crowdOpt); drawDots();
    if (!skip) crowd.go('all', { ms: 1 });
    scrollTo({ top: 0, behavior: 'instant' });
    $('#st-goal').focus({ preventScroll: true });
    T.say('The agent is working on the plan.');
    await wait(500);
    for (let k = 0; k < PARTS.length; k++) {
      if (id !== round) return;
      const [name, sel, does] = PARTS[k], part = $(sel);
      now(`${name} ${does}`); see(part);
      if (!skip) await wait(k ? 260 : 60);
      if (id !== round) return;
      part.classList.remove('empty'); part.classList.add('busy');
      [...part.children].forEach((c) => { if (!c.matches('.st-by')) c.style.visibility = 'hidden'; });
      await fly(k, part);
      if (id !== round) return;
      [...part.children].forEach((c) => { c.style.visibility = ''; });
      WORK[name](part);
      if (!skip) await Promise.race([wait([950, 1300, 1150, 850, 1150, 600][k]), new Promise((r) => { cut = r; })]);
      part.classList.remove('busy');
    }
    if (id !== round) return;
    S.state = 'plan'; sign.classList.remove('empty'); show([...sign.children]);
    crew[6].classList.add('gone');
    const held = document.activeElement === $('#st-skip');
    desk.classList.add('ready'); $('#st-skip').hidden = true; $('#st-jump').hidden = false; if (held) $('#st-jump').focus({ preventScroll: true });
    draw(true);
    T.say(refused() ? 'The plan is ready. The agent advises against a launch.' : 'The plan is ready. You can edit it, then sign.');
    if (refused()) { fly(6, box); show([verdict, $('.st-end-p'), scale], 160); }
  }
  let cut = () => {};
  T.press($('#st-skip'), () => { skip = true; cut(); $('#st-goal').focus({ preventScroll: true }); });

  /* ---------- goal ---------- */
  $$('[data-goal]', $('.st-goals')).forEach((b) => T.press(b, () => start(b.dataset.goal, asked && `You wrote: “${asked.words}”. You chose this example.${capNote(asked)}`, asked?.cap)));
  const text = $('#st-text'), err = $('#st-err'), reply = $('#st-reply');
  const bad = (yes) => { err.hidden = !yes; if (yes) text.setAttribute('aria-invalid', 'true'); else text.removeAttribute('aria-invalid'); };
  const answered = (t) => { reply.hidden = !t; reply.textContent = t; if (t) { reply.scrollIntoView({ block: 'nearest' }); T.say(t); } };
  /* the visitor's sentence waits here while they choose one of the three examples for it */
  let asked = null;
  text.addEventListener('input', () => { bad(false); answered(''); asked = null; });

  /* Which example fits a sentence? 'safety' and 'minors' get no plan. '' means: not sure, the visitor chooses. */
  const SAFE = /self[- ]?exclu\w*|excluded players|(?:on|in|took|take|taking|during) (?:a |their |an? \w+ )?break|cool(?:ing)?[- ]?off|time[- ]?out|problem gambl\w*|gambling problems?|addict\w*/;
  const LEFT_OUT = new RegExp(`(?:who are not|who aren't|without|except|excluding|exclude|leave out|leaving out|keep out|but not|not for|not to|never|skip|ignore|omit)(?: \\w+){0,3}? (?:${SAFE.source})|(?:${SAFE.source})(?: \\w+){0,3}? (?:left out|excluded|not included)`);
  function match(q) {
    if (/\bminors?\b|under ?-?age|under (?:the age of )?18|\bteen|\bchild|\bkids?\b/.test(q)) return 'minors';
    if (SAFE.test(q) && !LEFT_OUT.test(q)) return 'safety';
    const race = /\b(races?|tournaments?|leader ?boards?|weekends?)\b/.test(q);
    const gone = /\b(quiet|inactive|dormant|laps(?:ed|ing)|churned|reactivat\w*|re-?engage\w*|win(?:ning)? ?-?back|stopped (?:playing|visiting|coming)|(?:who|that|have|has|already) (?:have |has |had )?left|we(?: have| 've)? lost|lost (?:players|customers|users|members))\b/.test(q);
    const back = /\b(bring\w* back|return\w*|come back)\b/.test(q);
    const fresh = /\b(?:new|newly \w+|first-time) (?:\w+ )?(?:players?|customers?|users?|members?|accounts?|depositors?|registrations?)\b|\bnewcomers?\b|\bfirst (?:week|days?|visits?|deposit\w*)\b|\bwelcome\b|\bsign ?-?ups?\b/.test(q);
    if (race) return gone ? '' : 'race';
    if (gone) return 'quiet';
    if (fresh) return 'new';
    return back ? 'quiet' : '';
  }
  /* a budget in the sentence becomes the cap */
  const budget = (q) => {
    const hit = q.match(/\$\s?(\d[\d,]*(?:\.\d+)?)\s?(k)?\b/) || q.match(/(\d[\d,]*(?:\.\d+)?)\s?(k)?\s?(?:dollars|usd)\b/);
    const sum = hit ? Number(hit[1].replace(/,/g, '')) * (hit[2] ? 1000 : 1) : 0;
    return { sum, cap: sum ? clamp(Math.round(sum / 500) * 500, 1000, 20000) : 0 };
  };
  const capNote = ({ sum, cap }) => !cap ? '' : cap === sum ? ` Your limit of ${usd(cap)} is the cap.` : ` You asked for ${usd(sum)}. The cap here is ${usd(cap)}, the closest the example allows.`;
  const OUT = 'Players on a break or self-exclusion are left out of every offer.';
  $('#st-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = text.value.trim().replace(/\s+/g, ' '), q = t.toLowerCase().replace(/’/g, "'");
    answered(''); asked = null;
    if (!t) { bad(true); text.focus(); T.say(err.textContent); return; }
    const goal = match(q);
    if (goal === 'safety' || goal === 'minors') { answered(`The agent makes no plan for this goal. ${goal === 'safety' ? OUT : 'Every offer is for players of 18 and over.'}`); text.focus(); return; }
    const mine = { words: t, ...budget(q) };
    if (!goal) { asked = mine; answered('None of the three examples is close to this goal. Choose the one you want to see.'); $('.st-goals button').focus(); return; }
    start(goal, `You wrote: “${t}”. The closest of the three examples is this one.${capNote(mine)}${SAFE.test(q) ? ' ' + OUT : ''}`, mine.cap);
  });
  const home = () => {
    round++; cut(); clearInterval(timer); S.state = 'ask'; asked = null; answered(''); body.classList.remove('st-on'); scrollTo({ top: 0, behavior: 'instant' });
    $(`.st-goals [data-goal="${S.goal}"]`).focus({ preventScroll: true });
  };
  T.press($('#st-other'), home); T.press($('#st-next'), home);

  /* ---------- edits ---------- */
  const told = () => {
    const s = sums();
    T.say(`${M().name} with ${M().reward}. Control group ${S.ctl}%. Cap ${usd(S.cap)}.` + (refused() ? ' The agent advises against a launch.' : S.goal === 'race' ? '' : ` Break-even before rewards: $${even(s).toFixed(2)} per player.`), 700);
  };
  mechSel.addEventListener('change', () => { S.mech = mechSel.value; S.a = S.b = 1; draw(); told(); });
  {
    const el = $('#st-ctl'), r = T.range(el, { text: (v) => v + '%', on: (v, byUser) => { if (!byUser) return; S.ctl = v; draw(); told(); } });
    ctl = { set(v, g) { el.min = g.min; el.max = g.max; el.step = g.step; r.set(v); } };
    cap = T.range($('#st-cap'), { text: usd, on: (v, byUser) => { if (!byUser) return; S.cap = v; draw(); told(); } });
  }
  T.press($('#st-back'), () => {
    const g = G(); Object.assign(S, { mech: g.mech, ctl: g.ctl, cap: g.cap, a: 1, b: 1 }); ctl.set(g.ctl, g); cap.set(g.cap); draw(); told();
    $('#st-jump').focus({ preventScroll: true });
  });
  $('.st-screens').addEventListener('click', (e) => {
    const b = e.target.closest('.st-play'); if (!b) return;
    const v = b.dataset.v; S[v] = S[v] >= M().days ? 0 : S[v] + 1; drawScreen(v);
    const g = $('.wheel g', $('#st-' + v)); if (g && S[v] && !reduced.matches) g.animate([{ transform: 'rotate(-360deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
    T.say(`Version ${v.toUpperCase()}: ${$('small', $('#st-' + v)).textContent}`);
  });
  function lock(yes) { [mechSel, $('#st-ctl'), $('#st-cap')].forEach((e) => { e.disabled = yes; }); }

  /* ---------- signature ---------- */
  const pad = $('#st-pad'), path = $('path', pad), go = $('#st-go');
  const SAMPLE = [[.01, .62], [.05, .30], [.075, .16], [.08, .40], [.06, .78], [.10, .58], [.125, .48], [.13, .70], [.16, .66], [.19, .46], [.20, .68], [.235, .60], [.29, .14], [.30, .26], [.265, .80], [.31, .56], [.335, .50], [.33, .72], [.37, .64], [.40, .50], [.42, .66], [.50, .58], [.66, .54], [.98, .44]];
  let strokes = [], hold = null, long = 0, signing = false;
  const ink = () => {
    const b = pad.getBoundingClientRect();
    path.setAttribute('d', strokes.map((s) => { const q = s.map(([x, y]) => [x * b.width, y * b.height]); if (q.length < 3) return ''; let d = `M${q[0].map((v) => v.toFixed(1)).join(' ')}`; for (let i = 1; i < q.length - 1; i++) d += `Q${q[i].map((v) => v.toFixed(1)).join(' ')} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)} ${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`; return d; }).join(''));
  };
  function clearInk() { strokes = []; long = 0; path.setAttribute('d', ''); pad.classList.remove('used'); }
  const add = (e) => { const b = pad.getBoundingClientRect(), p = [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)], l = hold.at(-1); if (l) long += Math.hypot((p[0] - l[0]) * b.width, (p[1] - l[1]) * b.height); hold.push(p); ink(); };
  pad.addEventListener('pointerdown', (e) => { if (S.state !== 'plan' || e.button || refused()) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); pad.classList.add('used'); hold = []; strokes.push(hold); add(e); });
  pad.addEventListener('pointermove', (e) => { if (hold) add(e); });
  for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { hold = null; if (long < 30) clearInk(); });
  new ResizeObserver(ink).observe(pad);

  T.press(go, async () => {
    if (S.state !== 'plan' || signing || refused()) return;
    signing = true; const id = round;
    if (long < 60) {
      strokes = [SAMPLE]; ink(); pad.classList.add('used');
      const len = path.getTotalLength();
      if (!reduced.matches && len) await path.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.45,.05,.4,1)' }).finished.catch(() => {});
    }
    await wait(250);
    if (id !== round) return;   /* another goal was chosen while the line was being drawn */
    signing = false;
    S.state = 'signed'; lock(true); go.hidden = true; $('#st-back').hidden = $('#st-jump').hidden = true;
    $('#st-sign-h').textContent = 'Signed. The example run has started.'; $('#st-sign-p').textContent = 'The offer, the players, the split and the cap are fixed now. To change anything, you sign again.';
    run();
  });

  /* ---------- fourteen days ---------- */
  const days = $('#st-days'); days.innerHTML = '<li></li>'.repeat(14);
  let timer = 0;
  function tick() {
    const s = sums(), g = G(), known = S.goal === 'new' && !ownOffer(), last = s.stopDay || 14;
    [...days.children].forEach((d, i) => d.classList.toggle('ok', i < S.day));
    $('#st-day').textContent = S.day ? `Day ${S.day} of 14` : 'The test starts';
    now(S.day < last ? `Guardian checks day ${S.day || 1} of 14` : 'The result is ready');
    const paid = s.stopDay && S.day >= s.stopDay ? S.cap : s.cost * S.day / 14;
    $('#st-spent').textContent = known ? `Rewards ${usd(paid)} of ${usd(S.cap)}. Example data` : `Cap ${usd(S.cap)}. Example data`;
    /* the more days, the narrower the likely range */
    const k = Math.sqrt(14 / Math.max(1, S.day)), at = known ? .62 : .2, h = known ? s.half : .75;
    bar(at - h * k, at + h * k, !known);
    scaleNote('Each day narrows the likely range. The answer is read on day 14. Example data');
  }
  function finish(kind) {
    clearInterval(timer); const had = document.activeElement === $('#st-stop');
    answer(kind); if (kind === 'halt') now('You stopped the test'); else now(`Controller says: ${verdict.textContent.toLowerCase()}`);
    show([verdict, $('.st-end-p')], 160, 500);
    if (had || document.activeElement === document.body) verdict.focus({ preventScroll: true });
    T.say(`${verdict.textContent}. ${$('#st-end-1').textContent}`);
  }
  function run() {
    const s = sums(), last = s.stopDay || 14, kind = s.stopDay ? 'cap' : ownOffer() ? 'own' : 'done';
    S.day = 0; box.classList.remove('empty'); answer('run'); scale.hidden = ownOffer(); tick(); fly(6, box);
    follow = true; setTimeout(() => { const y = box.getBoundingClientRect().top - 72; scrollBy({ top: y, behavior: reduced.matches ? 'instant' : 'smooth' }); }, 60);
    $('#st-stop').focus({ preventScroll: true });
    T.say('The example run has started. You can stop it at any time.');
    if (reduced.matches) { S.day = last; tick(); return finish(kind); }
    timer = setInterval(() => { S.day++; tick(); if (S.day >= last) { clearInterval(timer); timer = setTimeout(() => finish(kind), 500); } }, 330);
  }
  T.press($('#st-stop'), () => { if (S.state !== 'signed' || !S.day) return; clearInterval(timer); finish('halt'); });
  T.press($('#st-again'), () => {
    clearInk(); S.state = 'plan'; go.hidden = false; $('#st-jump').hidden = false; lock(false); draw(true);
    const p = $('.st-hyp'); scrollBy({ top: p.getBoundingClientRect().top - 72, behavior: reduced.matches ? 'instant' : 'smooth' });
    mechSel.focus({ preventScroll: true });
    T.say('You can edit the plan again. A changed plan needs a new signature.');
  });

  /* a link such as studio.html#race opens that example */
  const h = location.hash.slice(1); if (GOALS[h]) start(h);
})();
