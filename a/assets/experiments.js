/* Experiments page */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T;

  /* ---------- opening: one crowd is split at random, then becomes the answer ---------- */
  T.ready(() => {
    const order = {};
    const crowd = T.crowd($('#ex-dots'), {
      a: T.WHITE, b: T.CORAL_LIT, start: 'field', players: 12400, area: (w, h) => w * h * .42, room: 60,
      forms: {
        field: (w, h, n) => {
          const o = order[n] ||= T.shuffled(n, 5), p = T.rect(n, 0, 0, w, h), k = Math.round(n * .1);
          return Array.from({ length: n }, (_, i) => [...p[o[i]], i >= n - k ? 1 : 0]);
        },
        answer: (w, h, n) => {
          const pad = parseFloat(getComputedStyle($('.ex-cap')).paddingLeft), k = Math.round(n * .1);
          const line = Math.max(3.2, w / k * .42), word = T.shape({ text: '+$0.62' }, n - k, { x: pad, y: 2, w: w - pad * 2, h: h - line * 2 - h * .06, align: 0, valign: 1 });
          return [...word, ...Array.from({ length: k }, (_, i) => [(i + .5) * w / k, h - line, line, 1])];
        },
      },
      layout: (w, h, n, unit) => { $('#ex-unit').textContent = unit > 1 ? `One dot is ${unit} players.` : 'One dot is one player.'; },
    });
    if (T.reduced.matches) crowd.go('answer');
    else T.onSeen($('.ex-answer'), () => setTimeout(() => crowd.go('answer', { ms: 700, arc: .04 }), 650), .2);
  });

  /* ---------- the rule ---------- */
  const rule = { who: 'new', when: 'deposit', offer: 'mission', reward: 'spins', often: 'once' };
  const picks = Object.fromEntries($$('.ex-pick select').map((s) => [s.dataset.key, s]));
  const named = (k) => picks[k].selectedOptions[0].textContent;
  const hint = $('#ex-rule-note').textContent;
  $('#ex-wheel').innerHTML = Array.from({ length: 8 }, (_, i) => {
    const a = (i - .5) * Math.PI / 4, b = a + Math.PI / 4, p = (t) => `${(Math.sin(t) * 92).toFixed(2)} ${(-Math.cos(t) * 92).toFixed(2)}`;
    return `<path d="M0 0L${p(a)}A92 92 0 0 1 ${p(b)}Z" fill="${['#fff', '#8fa0ff', '#0a0f2c', '#c5ceff'][i % 4]}"/>`;
  }).join('');
  const drawRule = (note) => {
    for (const k in rule) { picks[k].value = rule[k]; $(`[data-for="${k}"]`).textContent = named(k); }
    $('#ex-rule-note').textContent = note || hint;
    const people = { new: 'new players', regular: 'regular players', vip: 'VIP players' }[rule.who];
    $('#ex-against').textContent = { signup: 'New accounts that see the usual lobby', deposit: 'New depositors who get no offer', quiet: `Quiet ${people} who get no offer` }[rule.when];
    $('#ex-metric').textContent = { signup: 'First deposit within 7 days', deposit: 'Players who come back within 14 days', quiet: 'Active days in the next 14' }[rule.when];
    $('#ex-art').dataset.offer = rule.offer;
    $('#ex-offer-title').textContent = { mission: 'Play on three days', wheel: 'Your spin is ready', claim: 'Claim today’s reward' }[rule.offer];
    const reward = named('reward').replace(/^a /, '');
    $('#ex-offer-text').textContent = `Reward: ${reward}. Available ${named('often')}.`;
  };
  Object.entries(picks).forEach(([key, select]) => select.addEventListener('change', () => {
    rule[key] = select.value;
    let note = '';
    /* parts that cannot go together: the last choice stays, the other one follows */
    if (rule.who !== 'new' && rule.when !== 'quiet') {
      if (key === 'who') { rule.when = 'quiet'; note = 'This player has deposited before, so the moment is now a quiet week.'; }
      else { rule.who = 'new'; note = 'Only a new player can be at this moment, so the audience follows.'; }
    }
    if (rule.offer === 'mission' && rule.often === 'day') {
      if (key === 'offer') { rule.often = 'once'; note = 'A mission takes three days, so it is offered once.'; }
      else { rule.offer = 'claim'; note = 'A three-day mission cannot start every day, so the offer is now a daily claim.'; }
    }
    if (rule.offer === 'claim' && rule.often !== 'day') {
      if (key === 'offer') { rule.often = 'day'; note = 'A daily claim is offered every day.'; }
      else { rule.offer = 'mission'; note = 'A daily claim is offered every day, so the offer is now a mission.'; }
    }
    drawRule(note);
    T.say(`${note} ${$('#ex-offer-title').textContent}. ${$('#ex-offer-text').textContent}`.trim());
  }));
  drawRule();

  /* ---------- fair groups: 12,400 example players, the groups are really drawn here ---------- */
  T.ready(() => {
    const N = 12400, C = 1240, rnd = T.seeded(77), share = [.1, .2, .2, .16, .12, .09, .07, .06];
    const days = Array.from({ length: N }, () => { let r = rnd(), d = 0; while (r > share[d] && d < 7) r -= share[d++]; return d; });
    const eager = days.map((d) => d + rnd() * 3.4);
    let seed = 3, how = 'random', inControl, turn = 0;
    const assign = () => {
      const o = how === 'random' ? T.shuffled(N, seed) : eager.map((_, i) => i).sort((a, b) => eager[b] - eager[a]);
      inControl = new Uint8Array(N); for (let i = N - C; i < N; i++) inControl[o[i]] = 1;
    };
    const mean = (g) => { let s = 0, n = 0; days.forEach((d, i) => { if (inControl[i] === g) { s += d; n++; } }); return s / n; };
    const place = (w, h, n) => {
      const a = [], b = [], gap = Math.max(14, w * .022), wide = (w - gap) * .9;
      for (let i = 0; i < n; i++) (inControl[i] ? b : a).push(i);
      const pa = T.rect(a.length, 0, 0, wide, h, { size: 1, by: 'col' }), pb = T.rect(b.length, wide + gap, 0, w - wide - gap, h, { size: 1, by: 'col' });
      const out = [], size = (i, p) => p[2] * (.2 + .8 * Math.sqrt(days[i] / 7)) * .5;
      a.forEach((i, k) => { out[i] = [pa[k][0], pa[k][1], size(i, pa[k]), 0]; });
      b.forEach((i, k) => { out[i] = [pb[k][0], pb[k][1], size(i, pb[k]), 1]; });
      return out;
    };
    assign();
    const forms = { t0: place };
    const crowd = T.crowd($('#ex-crowd'), {
      a: T.COBALT, b: T.CORAL, start: 't0', players: N, forms, room: 150,
      layout: (w, h, n, unit) => { $('#ex-fair-unit').textContent = `A bigger dot played on more days. The picture shows 1 player in ${unit}, the averages count all 12,400.`; },
    });
    const show = (byUser) => {
      const a = mean(0), b = mean(1), text = (v) => v.toFixed(1) + ' days', alike = Math.abs(a - b) < .25;
      $('#ex-mean-a').textContent = text(a); $('#ex-mean-b').textContent = text(b);
      $('#ex-fair-verdict').textContent = alike ? 'The groups are alike before the start. A gap after 14 days can be explained by the offer.'
        : 'The first group already plays more. The offer would get credit for a gap that was there before it.';
      if (byUser) T.say(`Offer group ${text(a)}, control group ${text(b)}. ${$('#ex-fair-verdict').textContent}`);
    };
    const redo = () => { assign(); const name = 't' + ++turn; for (const k in forms) if (k !== crowd.now) delete forms[k]; forms[name] = place; crowd.go(name, { ms: 650, arc: .05 }); show(true); };
    const choice = T.choice($('#ex-how'), (v, byUser) => { how = v; if (byUser) redo(); });
    $('#ex-draw').addEventListener('click', () => { seed++; if (how !== 'random') { how = 'random'; choice.set('random'); } redo(); });
    show(false);
  });

  /* ---------- how many players: two shares, two-sided 5%, power 80%, equal groups ---------- */
  const Za = 1.959964, Zb = .841621;
  const perGroup = (p1, p2) => {
    const m = (p1 + p2) / 2;
    return Math.ceil((Za * Math.sqrt(2 * m * (1 - m)) + Zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2);
  };
  const weekly = [100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000];
  const year = $('#ex-year'); year.innerHTML = '<i></i>'.repeat(52);
  const cells = [...year.children], calc = {};
  const count = (byUser) => {
    if (!('week' in calc)) return;
    const n = perGroup(calc.base / 100, (calc.base + calc.lift) / 100), weeks = Math.ceil(2 * n / weekly[calc.week]), to = calc.base + calc.lift;
    $('#ex-need').textContent = T.num(2 * n); $('#ex-each').textContent = T.num(n);
    const time = weeks > 52 ? 'More than a year to fill both groups. Look for a larger change, or a moment more players reach.' : `${weeks} ${weeks === 1 ? 'week' : 'weeks'} to fill both groups`;
    $('#ex-weeks').textContent = time;
    $('#ex-plain').textContent = `If the offer lifts returns from ${calc.base}% to ${to}%, this test finds it 8 times in 10. If the offer changes nothing, it reports a difference 1 time in 20.`;
    cells.forEach((c, i) => c.classList.toggle('on', i < weeks));
    if (byUser) T.say(`${T.num(2 * n)} players. ${time}`);
  };
  T.range($('#ex-base'), { text: (v) => v + '%', on: (v, u) => { calc.base = v; count(u); } });
  T.range($('#ex-lift'), { text: (v) => v + (v === 1 ? ' point' : ' points'), on: (v, u) => { calc.lift = v; count(u); } });
  T.range($('#ex-week'), { text: (v) => T.num(weekly[v]), on: (v, u) => { calc.week = v; count(u); } });

  /* ---------- three answers, day by day ---------- */
  const wander = [.2, -.4, .5, -.2, .32, .1, -.22, .16, -.1, .1, -.05, .05, -.02, 0]; /* early days move more; in parts of the range */
  const cases = {
    pos: { mid: .62, half: .42, word: 'Positive: keep it', why: 'The whole range is above the control group. Widen the launch in steps and keep a small control group.' },
    inc: { mid: .31, half: .43, word: 'Not proven yet', why: 'The range includes zero, so the difference may be chance. Change the promotion, or wait for more data.' },
    neg: { mid: -.48, half: .38, word: 'Negative: stop it', why: 'The whole range is below the control group. The promotion cost more than it returned. The record stays.' },
  };
  const span = (c, d) => { const half = c.half * Math.sqrt(14 / d), mid = c.mid + wander[d - 1] * half * .6; return [mid - half, mid + half]; };
  const top = 2.4, bars = $('#ex-bars'); bars.innerHTML = '<i></i>'.repeat(14);
  $('#ex-marks').innerHTML = Array.from({ length: 14 }, (_, i) => `<b>${i === 0 ? 'Day 1' : i === 6 ? '7' : i === 13 ? '14' : ''}</b>`).join('');
  let now = 'pos', day = 14;
  const read = (byUser) => {
    const c = cases[now];
    [...bars.children].forEach((b, i) => {
      const [lo, hi] = span(c, i + 1);
      b.style.setProperty('--top', ((top - Math.min(hi, top)) / (2 * top) * 100).toFixed(2));
      b.style.setProperty('--tall', ((Math.min(hi, top) - Math.max(lo, -top)) / (2 * top)).toFixed(4));
      b.className = i + 1 === day ? 'now' : i + 1 < day ? 'seen' : '';
    });
    const [lo, hi] = span(c, day), done = day === 14, clear = lo > 0 || hi < 0;
    $('#ex-word').textContent = done ? c.word : 'Too early to read';
    $('#ex-range').textContent = `${T.diff(lo)} to ${T.diff(hi)}`;
    $('#ex-why').textContent = done ? c.why : clear ? 'The range is clear of zero today and may cross it again tomorrow. The answer is read on day 14, as planned.' : 'Zero is still inside the range. The test goes on, and the Guardian agent checks it every day.';
    if (byUser) T.say(`Day ${day}. ${$('#ex-word').textContent}. ${$('#ex-range').textContent}.`);
  };
  T.range($('#ex-day'), { text: (v) => 'Day ' + v, on: (v, u) => { day = v; read(u); } });
  T.choice($('#ex-case'), (v, u) => { now = v; read(u); });
})();
