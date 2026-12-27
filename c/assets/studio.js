/* Try the agent: a scripted example. One state (S) describes the campaign. piece(id) turns it into the finished
   things on the table; paint() puts them there and knows which of them changed. A piece that is opened stands
   large beside its controls, while the whole table lies small next to it and follows every change. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { $, $$, num, usd, diff, clamp, reduced, phone } = T, P = T.piece;
  const desk = $('#st-desk'), stage = $('#st-stage'), table = $('#st-table'), open = $('#st-open'), ask = $('#st-ask');
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const small = matchMedia('(max-width: 1000px)');
  const esc = (t) => t.replace(/[&<>"|]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '|': ' ' })[c]);

  /* ---------- the example ---------- */
  const GOALS = {
    new: {
      kit: 'new', who: 'new players', players: 12400, mech: 'mission', ctl: 10, min: 2, max: 50, step: 1, cap: 5000,
      say: (how) => ['Bring back ', ['gap', 'new players after the first visit'], ' with ', ['plan', how]],
      then: 'more of them come back in their first week.', line: 'new players match. They leave between the first visit and the second.',
      why: 'In this example, new players leave between the first visit and the second. A task for three days gives them a reason to come back.', ruled: 'A larger first bonus. It is paid on the first visit, before the gap.',
      left: 'Players on a break or self-exclusion',
    },
    quiet: {
      kit: 'quiet', who: 'quiet players', players: 3840, mech: 'claim', ctl: 20, min: 5, max: 50, step: 5, cap: 5000,
      say: (how) => ['Bring back ', ['gap', 'players who went quiet'], ' with ', ['plan', how]],
      then: 'more of them return within 14 days.', line: 'players match. Their last visit was 14 to 30 days ago.',
      why: 'A small reward for coming back, with no deposit condition, soon after the player goes quiet.', ruled: '',
      left: 'On a break or self-excluded: 126. No marketing consent: 912', note: '3,840 is the number after both groups were left out.',
    },
    race: {
      kit: 'regular', who: 'regular players', players: 0, mech: 'race', ctl: 10, min: 5, max: 50, step: 5, cap: 5000,
      say: (how) => S.mech === 'race' ? ['Run ', ['plan', how], ' for ', ['gap', 'regular players']] : ['Give ', ['gap', 'regular players'], ' ', ['plan', how]],
      then: 'the race earns back more than its prizes.', other: 'the offer earns back more than it costs.', line: 'Regular players already play. The plan has to beat a usual weekend.',
      why: 'You asked for a race. The best win multiplier counts, whatever the stake.', ruled: '',
      left: 'Players on a break or self-exclusion',
    },
  };
  const MECH = {
    mission: { name: 'a three-day mission', title: 'Three-day mission', reward: '10 free spins', a: 'puts the days first.', b: 'puts the reward first.', why: 'You chose a mission: a few clear steps with a reward at the end.', head: 'Play on three days', headB: 'Three days, one reward', subject: { new: 'Your three-day mission is open', quiet: 'A three-day mission for you', regular: 'A three-day mission for you' } },
    claim: { name: 'a five-day claim', title: 'Five-day claim', reward: 'one gift a day', a: 'shows all five days.', b: 'shows only today.', why: 'You chose a daily claim: a small reward for each visit. One missed day is forgiven.', head: 'Five days, five gifts', headB: 'Today’s gift is open', subject: { new: 'Your first gift is ready', quiet: 'Five days, five gifts', regular: 'Five days, five gifts' } },
    wheel: { name: 'a fortune wheel', title: 'Fortune wheel', reward: 'one of five prizes', a: 'puts the wheel first.', b: 'puts the chances first.', why: 'You chose a wheel: one spin and stated chances, so the average cost of a spin is known in advance.', head: 'Your spin is ready', headB: 'One spin, five prizes', subject: { new: 'Your spin is ready', quiet: 'Your spin is ready', regular: 'Your spin is ready' } },
    race: { name: 'a weekend race', title: 'Weekend race', reward: 'prizes for the top places', a: 'shows the podium.', b: 'shows your own place.', why: 'You chose a race. The best win multiplier counts, whatever the stake.', head: 'Weekend race', headB: 'You are in third place', subject: { new: 'The weekend race is open', quiet: 'A weekend race is open', regular: 'The weekend race is open' } },
  };
  const LOOK = { night: 'Night', coral: 'Coral', mint: 'Mint' };
  const S = { goal: 'new', mech: 'mission', base: 'mission', ctl: 10, cap: 5000, words: {}, skin: 'night', state: 'ask', day: 0, view: '', kind: '', pushed: false };
  const G = () => GOALS[S.goal], M = () => MECH[S.mech];
  const own = () => S.mech !== G().mech, wordy = () => Object.values(S.words).some(Boolean);
  const edited = () => S.mech !== S.base || S.ctl !== G().ctl || S.cap !== (S.asked || G().cap) || wordy() || S.skin !== 'night';
  const refused = () => S.goal === 'race' && !own();
  const known = () => S.goal === 'new' && !own();

  /* ---------- everything that follows from the choices ---------- */
  const spread = (c, t) => Math.sqrt(1 / c + 1 / t);
  function sums() {
    const N = G().players, c = Math.round(N * S.ctl / 100), t = N - c;
    const o = { c, t, each: Math.floor(t / 2), half: .42 * spread(c, t) / spread(1240, 11160), cost: 4310 * t / 11160 };
    o.lo = .62 - o.half; o.hi = .62 + o.half;
    o.stopDay = known() && o.cost > S.cap ? Math.ceil(14 * S.cap / o.cost) : 0;
    return o;
  }
  /* what one player must bring, before rewards, to pay for the offer */
  const even = (s) => (known() ? s.cost : S.cap) / s.t;
  const parts = () => { const p = G().say(M().name); return [...p, ' and spend no more than ', ['cap', usd(S.cap)], '.']; };
  const sentence = () => parts().map((p) => Array.isArray(p) ? p[1] : p).join('');
  const share = () => (100 - S.ctl) / 2;

  /* ---------- the pieces ---------- */
  const sheet = (inner, cls = '') => `<div class="sheet st-sheet${cls}"><div class="st-in">${inner}</div></div>`;
  const cells = (n, on) => Array.from({ length: n }, (_, i) => `<i${on(i) ? ' class="on"' : ''}></i>`).join('');
  function calendar() {
    if (S.goal === 'new') return `<div class="st-cal" aria-hidden="true"><div class="seven">${cells(7, (i) => !i)}</div><p><span>First visit</span><span>Day 7</span></p></div>`;
    if (S.goal === 'quiet') return `<div class="st-cal" aria-hidden="true"><div class="thirty">${cells(31, (i) => !i || i >= 14)}</div><p><span>Last visit</span><span class="st-14">Day 14</span><span>Day 30</span></p></div>`;
    return `<div class="st-cal" aria-hidden="true"><div class="seven">${cells(7, (i) => i > 3)}</div><p><span>Monday</span><span>Friday to Sunday</span></p></div>`;
  }
  const ODDS = [['5 spins', 40], ['$2', 30], ['Box', 15], ['10 spins', 10], ['$5', 5]];
  const long = (t, n) => t.length > n ? ' st-long' : '';
  function screen(v, day = 1) {
    const m = S.mech, B = v === 'b', mine = S.words[v], title = mine ? esc(mine) : undefined, o = { how: m, title, day };
    if (m === 'mission') return P.phone(B ? { ...o, version: 'b' } : o);
    if (m === 'claim') return P.phone(B ? { ...o, art: 'star', title: title ?? 'Today’s gift|is open', inner: `<p class="st-today">Day ${Math.min(5, day + 2)} of 5. One missed day is forgiven.</p>` } : { ...o, day: day + 1 });
    if (m === 'race') return P.phone(B ? { ...o, art: 'star', title: title ?? 'You are in|third place' } : o);
    const w = { how: 'mission', reward: 'One of five prizes', when: '', button: 'Spin', item: 'gift' };
    if (B) return P.phone({ ...w, art: 'chest', title: title ?? 'One spin,|five prizes', inner: `<div class="st-odds">${ODDS.map(([n, p]) => `<p><b>${n}</b><i style="width:${p * 1.3}%"></i>${p}%</p>`).join('')}</div>` });
    return P.phone({ ...w, title: title ?? 'Your spin|is ready', inner: `<p class="st-today">Chances: ${ODDS.map(([n, p]) => `${n === 'Box' ? 'box' : n} ${p}%`).join(', ')}.</p>` }).replace(/(<div class="p-art">)[\s\S]*?(<span class="island">)/, (_, x, y) => `${x}<div class="st-wheel">${SCREEN_PARTS.wheel().replace('rotate(36.0deg)', 'rotate(48.0deg)')}</div>${y}`);
  }
  const PIECE = {
    gap: () => sheet((G().players ? `<p class="st-fig num">${num(G().players)}</p><p class="st-line">${G().line}</p>` : `<p class="st-claim">${G().line}</p>`) + calendar()),
    plan() {
      const s = sums(), g = G(), then = own() && g.other || g.then, line = `<p class="st-claim">If ${g.who} get ${M().name} with ${M().reward}, ${then}</p>`;
      if (refused()) return sheet(line + '<p class="st-line">Break-even: the race must earn back its prizes, compared with regular players who are not offered it.</p>');
      if (!g.players) return sheet(line + `<p class="st-fig num">${usd(S.cap)}</p><p class="st-line">is the most the offer can cost. It must earn back what it spends.</p>`);
      return sheet(line + `<p class="st-fig num">$${even(s).toFixed(2)}</p><p class="st-line">more per player, before rewards, is the break-even${known() ? ` on ${usd(s.cost)} of rewards` : ' if rewards reach the cap'}.</p>`);
    },
    a: () => `<div class="${long(S.words.a || '', 19)}">${screen('a')}</div>`,
    b: () => `<div class="${long(S.words.b || '', 19)}">${screen('b')}</div>`,
    mail() {
      const t = S.words.a && esc(S.words.a), subject = S.words.subject ? esc(S.words.subject) : undefined;
      if (S.mech === 'wheel') return P.email({ who: G().kit, art: 'spin', subject: subject ?? M().subject[G().kit], title: t || M().head, text: `${T.use.WHO[G().kit].hello} You have one spin. Every prize and its chance is on the screen.`, button: 'See the wheel' }).replace(/(<div class="m-art">)[\s\S]*?(<\/div>\s*<div class="m-body">)/, (_, x, y) => `${x}<div class="st-mwheel">${SCREEN_PARTS.wheel()}</div>${y}`);
      return P.email({ how: S.mech, who: G().kit, subject, title: t || undefined });
    },
    banner() {
      const t = S.words.a && esc(S.words.a);
      return `<div class="${long(S.words.a || '', 16)}">${S.mech === 'wheel' ? P.banner({ art: 'coin', title: t || 'Your spin|is ready', text: 'One of five prizes' }) : P.banner({ how: S.mech, title: t || undefined })}</div>`;
    },
    split() {
      const s = sums(), n = G().players, half = share(), one = n ? num(s.each) : half + '%', none = n ? num(s.c) : S.ctl + '%';
      return sheet(`<div class="st-bar" style="--a:${half}fr;--b:${half}fr;--c:${S.ctl}fr" aria-hidden="true"><i></i><i></i><i></i></div><ul class="st-groups"><li><b class="num">${one}</b> version A</li><li><b class="num">${one}</b> version B</li><li><b class="num">${none}</b> no offer</li></ul>`);
    },
    cap() {
      const s = sums(), line = s.stopDay ? `${usd(s.cost)} of rewards expected. The campaign will stop on day ${s.stopDay} of 14.` : known() ? `${usd(s.cost)} of rewards expected. At the cap the campaign stops at once.` : 'At the cap the campaign stops at once. The agent cannot raise it.';
      return sheet(`<p class="st-fig num">${usd(S.cap)}</p>${known() ? `<div class="st-gauge" style="--v:${Math.min(100, s.cost / S.cap * 100).toFixed(1)}%" aria-hidden="true"><i></i></div>` : ''}<p class="st-line">${line}</p>`, ' st-dark');
    },
  };
  /* ---------- the engines under the pieces: which one was called, and what came back ---------- */
  const signed = () => S.state === 'run' || S.state === 'done' && S.kind !== 'stop';
  const early = () => S.state === 'done' && (S.kind === 'halt' || S.kind === 'cap');
  const spent = () => { const s = sums(); return S.kind === 'cap' ? S.cap : S.kind === 'halt' ? s.cost * S.day / 14 : s.cost; };
  const ENGINE = {
    gap: () => 'ML loop: data checked',
    plan: () => 'Bonus orchestrator: cost counted',
    a: () => `Gamification engine: ${!signed() ? 'draft' : S.state === 'run' ? 'live' : early() ? 'stopped' : 'ended'}`,
    mail: () => signed() ? 'Sent by your CRM' : 'Draft for your CRM',
    split: () => `Measurement engine: ${refused() ? 'not started' : S.state === 'run' ? 'test is running' : S.state === 'done' ? S.kind === 'halt' ? 'no verdict' : 'result read' : 'groups drawn'}`,
    cap: () => `Bonus orchestrator: ${refused() ? 'budget released' : S.state === 'done' && known() ? `${usd(spent())} credited` : signed() ? 'approved' : `${usd(S.cap)} reserved`}`,
  };
  ENGINE.b = ENGINE.banner = ENGINE.a;
  const engines = () => { for (const id in ENGINE) { const e = $('.st-eng', fig[id]), t = ENGINE[id](); if (e.textContent !== t) e.textContent = t; } };
  /* who asked, which engine, for what, and the answer */
  function calls() {
    const s = sums(), g = G(), n = g.players, no = refused(), half = share();
    const list = [
      ['Analyst', 'ML loop', 'check the play history and find the players', S.goal === 'new' ? `${num(n)} players. The data is complete.` : S.goal === 'quiet' ? `${num(n)} players. 126 on a break and 912 with no consent are left out.` : 'Regular players found. This example has no count for them.'],
      ['Strategist', 'Bonus orchestrator', 'calculate the cost', no ? 'The prizes cost more than the race would bring.' : known() ? `${usd(s.cost)} of rewards expected.` : `${usd(S.cap)} at most.`],
      ['Designer', 'Gamification engine', 'make two working screens', 'Two drafts saved. Players cannot see them.'],
      ['Builder', 'Gamification engine', 'set the rules and the banner', 'Draft saved. The email waits for your CRM.'],
      ['Experimenter', 'Measurement engine', 'draw the groups at random', no ? 'Not started. The plan was stopped.' : n ? `${num(s.each)}, ${num(s.each)} and ${num(s.c)} with no offer.` : `${half}%, ${half}% and ${S.ctl}% with no offer.`],
      ['Guardian', 'Bonus orchestrator', no ? 'release the budget' : 'reserve the budget', no ? 'Nothing is held and nothing was paid.' : `${usd(S.cap)} reserved. Nothing is paid yet.`],
    ];
    if (S.pushed) list.push(['You', 'Bonus orchestrator', 'launch without a signature', 'Refused. This version has no approval.', 'no']);
    if (signed()) list.push(['You', 'Bonus orchestrator', 'approve the launch', `Approved: this version, ${usd(S.cap)}, once.`], ['Builder', 'Gamification engine', 'publish', 'Both versions are shown to their groups.']);
    if (signed() && S.state === 'done') list.push(['Guardian', 'Bonus orchestrator', 'pay the rewards', `${known() ? `${usd(spent())} credited. ` : ''}Each reward once, each receipt checked.`], ['Controller', 'Measurement engine', 'read the result', S.kind === 'halt' ? `No verdict. You stopped on day ${S.day}.` : verdict().word]);
    return list;
  }
  const NAME = { gap: 'the audience', plan: 'the hypothesis', a: 'version A', b: 'version B', mail: 'the email', banner: 'the banner', split: 'the groups', cap: 'the limit' };
  const ORDER = ['gap', 'plan', 'a', 'b', 'banner', 'mail', 'split', 'cap'];
  const fig = Object.fromEntries(ORDER.map((id) => [id, $(`[data-id="${id}"]`, table)]));
  ORDER.forEach((id) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'st-hit'; b.setAttribute('aria-label', `Open ${NAME[id]}`);
    fig[id].append(b); T.press(b, () => show(id));
  });

  /* ---------- writing the table ---------- */
  const last = {}, say = $('#st-say');
  function paint(quiet) {
    const changed = [];
    const line = sentence();
    if (last.say !== line) {
      const old = Object.fromEntries($$('.st-w', say).map((w) => [w.dataset.open, w.textContent]));
      say.innerHTML = parts().map((p) => Array.isArray(p) ? `<button type="button" class="st-w" data-open="${p[0]}">${p[1]}</button>` : p).join('');
      if (!quiet) { changed.push('the sentence'); $$('.st-w', say).forEach((w) => { if (old[w.dataset.open] !== w.textContent) flash(w); }); }
      last.say = line;
    }
    for (const id of ORDER) {
      const html = PIECE[id](); if (last[id] === html) continue;
      last[id] = html; $('.st-slot', fig[id]).innerHTML = html;
      if (!quiet) { if (id !== S.view) changed.push(NAME[id]); flash(fig[id], true); }
      if (id === S.view) big();
    }
    engines();
    return changed;
  }
  const flash = (e, piece) => { if (!reduced.matches) e.animate(piece ? [{ boxShadow: '0 0 0 14px #0f2036' }, { boxShadow: '0 0 0 14px #0f203600' }] : [{ background: '#0f2036', color: '#fff' }, {}], { duration: 900, easing: 'ease-out' }); };

  /* ---------- the line that says where we are, and the next button ---------- */
  const now = (html) => { $('#st-now').innerHTML = html; };
  function control() {
    const st = S.state, no = refused();
    desk.dataset.state = st; engines();
    $('#st-skip').hidden = st !== 'work';
    const signs = S.view === 'sign', none = st === 'done' && S.kind === 'own';
    $('#st-tosign').hidden = st !== 'ready' || no || signs;
    $('#st-toreport').hidden = !(st === 'done' || st === 'ready' && no);
    $('#st-toreport').textContent = no ? 'Read why' : 'Open report';
    $('#st-undo').hidden = !(st === 'ready' && edited() && !signs) && st !== 'done'; $('#st-undo').textContent = st === 'done' ? 'Change the plan' : phone.matches ? 'Undo' : 'Undo changes';
    /* three controls fit the bar: with changes to undo the log waits, and the report offers another sentence itself */
    $('#st-log').hidden = !(st === 'ready' && $('#st-undo').hidden || st === 'done') || S.view === 'log'; $('#st-other').hidden = st === 'done';
    if (st === 'ready') now(no ? '<b>Controller</b> advises against it' : signs ? 'Read the plan, then sign' : edited() ? 'Your version is ready' : small.matches ? 'Tap any piece to change it' : 'Open any piece to change it');
    if (st === 'run') now('The test is running');
    if (st === 'done') now(none ? 'No example result for this offer' : S.kind === 'halt' ? `You stopped the test on day ${S.day}` : S.kind === 'cap' ? '<b>Guardian</b> stopped the test' : S.kind === 'stop' ? '<b>Controller</b> advises against it' : `<b>Controller</b> says: ${verdict().word.replace(/\.$/, '').toLowerCase()}`);
  }

  /* ---------- a piece, opened ---------- */
  const holder = $('#st-o-piece'), head = $('#st-o-h'), form = $('#st-o-form'), also = $('#st-o-also'), notes = $('#st-o-notes'), acts = $('#st-o-acts');
  const big = () => { holder.innerHTML = `<div class="st-big st-big-${S.view}">${PIECE[S.view]()}</div>`; };
  const ALL = () => S.state === 'ready';
  const told = (list) => {
    also.textContent = list.length ? `Changed with it: ${list.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : '';
    const s = sums();
    T.say(`${also.textContent} ${refused() ? 'The agent advises against a launch.' : G().players ? `Break-even before rewards: $${even(s).toFixed(2)} per player.` : ''}`, 700);
  };
  const change = (fn, extra) => { fn(); const list = paint(); if (extra) list.push(...extra); refreshForm(); control(); told(list); };
  const refreshForm = () => { for (const f of live) f(); };
  let live = [];
  const field = (key, label, value, max) => `<div class="field"><label class="label" for="st-f-${key}">${label}</label><input class="input" id="st-f-${key}" data-word="${key}" type="text" maxlength="${max}" autocomplete="off" value="${esc(value)}"></div>`;
  const headline = () => field('a', 'Headline', S.words.a || M().head, 32);
  const EDIT = {
    gap: ['Who should come back?', () => `<fieldset class="st-pickone" id="st-f-who"><legend class="sr">Players</legend>${[['new', 'New players after the first visit'], ['quiet', 'Players who went quiet'], ['race', 'Regular players']].map(([k, t]) => `<label><input type="radio" name="st-who" value="${k}"${k === S.goal ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <p class="note">Another group brings another campaign, so every piece is made again.</p><p class="note"><b>Left out of every offer.</b> ${G().left}. ${G().note || ''}</p>`],
    plan: ['What should they get?', () => `<fieldset class="st-pickone" id="st-f-how"><legend class="sr">Mechanic</legend>${Object.entries(MECH).map(([k, m]) => `<label><input type="radio" name="st-how" value="${k}"${k === S.mech ? ' checked' : ''}><span>${m.title}</span></label>`).join('')}</fieldset><div id="st-f-why"></div>`],
    a: ['Version A, as a player sees it', () => `${headline()}${P.skins({ name: 'st-skin', value: S.skin })}<p class="note">Version A ${M().a} The email and the banner use the same headline.</p>`],
    b: ['Version B, for the other half', () => `${field('b', 'Headline', S.words.b || M().headB, 32)}${P.skins({ name: 'st-skin', value: S.skin })}<p class="note">Version B ${M().b} Both versions have the same reward, so the test compares only the screens.</p>`],
    mail: ['The email your CRM sends', () => `${field('subject', 'Subject', S.words.subject || M().subject[G().kit], 48)}${headline()}<p class="note">Builder prepares the text and the audience. Your CRM sends the email and keeps the consent records.</p>`],
    banner: ['The banner in your lobby', () => `${headline()}${P.skins({ name: 'st-skin', value: S.skin })}<p class="note">The banner opens version A or version B, whichever the player was given.</p>`],
    split: ['How many get no offer?', () => `<div><div class="range-head"><label class="label" for="st-f-ctl">Group with no offer</label><output for="st-f-ctl"></output></div><input class="range" type="range" id="st-f-ctl" min="${G().min}" max="${G().max}" step="${G().step}" value="${S.ctl}"></div>
      <p class="note">They see the usual lobby. A bigger group gives a surer answer and costs more reach.</p><p class="note" id="st-f-need"></p>${G().players ? '' : '<p class="note">This example has no player count for regular players, so the groups are shown as shares.</p>'}`],
    cap: ['How much may it cost?', () => `<div><div class="range-head"><label class="label" for="st-f-cap">Budget cap</label><output for="st-f-cap"></output></div><input class="range" type="range" id="st-f-cap" min="1000" max="20000" step="500" value="${S.cap}"></div>
      <p class="note">The agent cannot raise the cap. The campaign also stops at once if a player-safety rule fires.</p>`],
  };
  function wire(id) {
    live = [];
    $$('[data-word]', form).forEach((i) => i.addEventListener('input', () => change(() => {
      const v = i.value.trim().replace(/\s+/g, ' '), key = i.dataset.word, usual = key === 'a' ? M().head : key === 'b' ? M().headB : M().subject[G().kit];
      S.words[key] = v === usual ? '' : v;
    })));
    if (id === 'gap') T.choice($('#st-f-who'), (v, by) => { if (by) change(() => { const g = GOALS[v]; Object.assign(S, { goal: v, mech: g.mech, base: g.mech, ctl: g.ctl, cap: g.cap, asked: 0, words: {} }); $('#st-match').classList.add('gone'); }); });
    if (id === 'plan') {
      T.choice($('#st-f-how'), (v, by) => { if (by) change(() => { S.mech = v; S.words = {}; }); });
      const why = () => {
        const g = G(), s = sums(), base = refused() || !g.players ? '' : `<p class="note"><b>Break-even.</b> ${known() ? `It covers ${usd(s.cost)} of expected rewards for ${num(s.t)} players.` : `It covers the ${usd(S.cap)} cap for ${num(s.t)} players.`}</p>`;
        $('#st-f-why').innerHTML = `<p class="note"><b>Why this one.</b> ${own() ? M().why : g.why}</p>${!own() && g.ruled ? `<p class="note"><b>Ruled out.</b> ${g.ruled}</p>` : ''}${base}${own() ? `<p class="note">${S.mech === S.base ? '' : 'This is now your version. '}The example has a result only for ${MECH[g.mech].name}.</p>` : ''}`;
      };
      why(); live.push(why);
    }
    if (id === 'split') {
      T.range($('#st-f-ctl'), { text: (v) => v + '%', on: (v, by) => { if (by) change(() => { S.ctl = v; }); } });
      const need = () => { const s = sums(), p = $('#st-f-need'); p.hidden = !known(); p.innerHTML = `<b>What to expect.</b> With ${num(s.c)} players the likely range is ${diff(s.half * 2).slice(1)} wide per player${s.lo > .004 ? '.' : ', too wide to tell +$0.62 from zero.'}`; };
      need(); live.push(need);
    }
    if (id === 'cap') T.range($('#st-f-cap'), { text: usd, on: (v, by) => { if (by) change(() => { S.cap = v; }); } });
    if (!ALL()) $$('input', form).forEach((i) => { i.disabled = true; });
  }
  T.skins((name) => { if (S.state !== 'ready') return; S.skin = name; desk.dataset.skin = name; ['a', 'b', 'mail', 'banner', 'split'].forEach((id) => flash(fig[id], true)); control(); told(['every screen', 'the email', 'the banner']); });

  /* ---------- opening and closing ---------- */
  let from = null, turned = -1e4, clicked = -1e4;
  /* a view has just changed: the second half of a double click must not land on what took the place of the button */
  addEventListener('click', (e) => { if (!e.detail) return; if (e.timeStamp - clicked < 420 && turned >= clicked) { e.preventDefault(); e.stopImmediatePropagation(); } else clicked = e.timeStamp; }, true);
  addEventListener('mousedown', (e) => { if (e.detail > 1 && turned >= clicked && !e.target.closest?.('input, textarea, .st-pad')) e.preventDefault(); }, true); /* nor select text */
  /* the small table keeps its own height free in the open view */
  const measure = () => { if (S.view && !small.matches) open.style.setProperty('--tn', table.offsetHeight + 'px'); };
  addEventListener('resize', measure);
  const NEXT = (id) => ORDER[(ORDER.indexOf(id) + 1) % ORDER.length];
  function show(id, move = true) {
    const first = !S.view, full = ['run', 'report', 'log'].includes(id), piece = !!PIECE[id];
    if (first) from = document.activeElement;
    const start = piece && move && !reduced.matches && first ? $('.st-slot', fig[id]).getBoundingClientRect() : null;
    S.view = id; notes.innerHTML = acts.innerHTML = ''; stage.classList.add('open'); stage.classList.toggle('full', full); stage.classList.toggle('report', id === 'report'); open.hidden = false; open.dataset.view = id;
    table.inert = full || small.matches; also.textContent = '';
    ORDER.forEach((k) => fig[k].classList.toggle('st-here', k === id));
    if (small.matches) { document.documentElement.style.overflow = 'hidden'; $$('.bar, .foot, #st-say, #st-ctrl, .st-real, .closing').forEach((e) => { e.inert = true; }); open.scrollTop = 0; }
    if (piece) {
      big(); head.textContent = EDIT[id][0];
      form.innerHTML = EDIT[id][1]() + (ALL() ? '' : '<p class="note"><b>This plan is signed.</b> Its terms cannot change. Choose “Change the plan” to edit it, then sign again.</p>');
      acts.innerHTML = `<button class="button solid small" type="button" data-do="next">Next: ${NAME[NEXT(id)].replace('the ', '')}</button><button class="quiet" type="button" data-do="close">Back to the table</button>`;
      wire(id); notes.append(...$$(':scope > .note, :scope > #st-f-why', form));
    }
    turned = performance.now(); control(); measure();
    if (!small.matches) { const r = stage.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .45) scrollTo({ top: scrollY + desk.getBoundingClientRect().top, behavior: reduced.matches ? 'instant' : 'smooth' }); }
    head.focus({ preventScroll: true });
    if (start) {
      const e = holder.firstElementChild, r = e.getBoundingClientRect();
      e.animate([{ transformOrigin: '0 0', transform: `translate(${start.left - r.left}px, ${start.top - r.top}px) scale(${start.width / r.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 420, easing: EASE });
      $('.st-o-side').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 160, fill: 'backwards' });
    } else if (piece && !reduced.matches) holder.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
  }
  function hide(focus = true) {
    const id = S.view; if (!id) return;
    S.view = ''; stage.classList.remove('open', 'full', 'report'); open.hidden = true; table.inert = false; holder.innerHTML = form.innerHTML = notes.innerHTML = acts.innerHTML = ''; turned = performance.now(); control();
    ORDER.forEach((k) => fig[k].classList.remove('st-here'));
    document.documentElement.style.overflow = ''; $$('.bar, .foot, #st-say, #st-ctrl, .st-real, .closing').forEach((e) => { e.inert = false; });
    if (focus) (PIECE[id] ? $('.st-hit', fig[id]) : from?.isConnected && from.offsetWidth ? from : say).focus({ preventScroll: true });
  }
  const leave = () => { if (S.state === 'run') return; hide(); };
  T.press($('#st-x'), leave);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.view) leave(); });
  say.addEventListener('click', (e) => { const w = e.target.closest('.st-w'); if (w && S.state !== 'work' && S.state !== 'run') show(w.dataset.open); });
  let tap = 0;
  open.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]'); if (!b || e.timeStamp - tap < 350) return; tap = e.timeStamp;
    ({ next: () => show(NEXT(S.view)), close: leave, sign, push, tosign: toSign, stop: () => finish('halt'), change: again, other: home })[b.dataset.do]();
  });

  /* ---------- the log of the engines ---------- */
  function openLog() {
    const list = calls(), no = refused(); show('log');
    holder.innerHTML = `<ol class="st-calls">${list.map(([who, engine, asked, back, c]) => `<li${c ? ' class="st-c-no"' : ''}><p><b>${engine}</b><span>${who}: ${asked}</span></p><p>${back}</p></li>`).join('')}</ol>`;
    head.textContent = 'What ran under the campaign';
    form.innerHTML = `<p>${early() ? 'You signed once. The engines published the campaign, credited the rewards, and stopped it early. Each step was carried out by an engine of the platform.' : signed() ? 'One signature, and the work went all the way: published, paid and read. Each step was carried out by an engine of the platform.' : no ? 'An agent wrote the plan. The engines counted it, and the count said no before anyone spent money.' : 'An agent on its own can write this plan and draw these screens. Here every piece is already priced, reserved and ready to run.'}</p><p class="note">Each line is one call: who asked, which engine did it, and what came back.</p><p class="example">Example data</p>
      <div class="actions">${S.state === 'ready' && !no ? '<button class="button" type="button" data-do="tosign">Read and sign</button>' : ''}<button class="quiet" type="button" data-do="close">Back to the table</button><a class="quiet" href="platform.html">What is inside the platform</a></div>`;
    if (!reduced.matches) $$('.st-calls li', holder).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 70, easing: EASE, fill: 'backwards' }));
    T.say(`${list.length} calls. ${list.map(([, e, , b]) => `${e}: ${b}`).join(' ')}`);
  }
  T.press($('#st-log'), openLog);

  /* ---------- the launch plan and the signature ---------- */
  const SAMPLE = [[.01, .62], [.05, .30], [.075, .16], [.08, .40], [.06, .78], [.10, .58], [.125, .48], [.13, .70], [.16, .66], [.19, .46], [.20, .68], [.235, .60], [.29, .14], [.30, .26], [.265, .80], [.31, .56], [.335, .50], [.33, .72], [.37, .64], [.40, .50], [.42, .66], [.50, .58], [.66, .54], [.98, .44]];
  let strokes = [], hold = null, inked = 0, signing = false;
  const curve = (w, h) => strokes.map((s) => { const q = s.map(([x, y]) => [x * w, y * h]); if (q.length < 3) return ''; let d = `M${q[0].map((v) => v.toFixed(1)).join(' ')}`; for (let i = 1; i < q.length - 1; i++) d += `Q${q[i].map((v) => v.toFixed(1)).join(' ')} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)} ${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`; return d; }).join('');
  function toSign() {
    if (S.state !== 'ready' || refused()) return;
    const s = sums(), n = G().players; strokes = []; inked = 0; signing = false;
    show('sign');
    holder.innerHTML = `<div class="st-big st-big-sign">${P.plan({ who: G().kit, title: `${M().title}, launch plan`, players: n ? `${num(n)} ${G().who}` : 'Regular players from your own list', split: `${share()}/${share()}/${S.ctl}`, ...(n ? { sizes: `${num(s.each)}/${num(s.each)}/${num(s.c)}` } : {}), cap: String(S.cap), length: '14 days', left: n === 3840 ? 'Players on a break or self-exclusion, and players with no marketing consent' : G().left })}</div>`;
    head.textContent = 'Nothing starts until you sign';
    form.innerHTML = `<p>Your signature covers the two versions, the players, the groups and the cap. It counts once, for this version. Any change cancels it.</p>
      <div class="st-pad" id="st-pad"><svg aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="note soft" id="st-pad-t">Draw your signature, or only press the button</span></div>
      <div class="actions"><button class="button" type="button" data-do="sign">Sign the launch</button><button class="quiet" type="button" data-do="push">Just publish it</button></div><p class="st-no" id="st-no" hidden></p><p class="note" id="st-keep">The example does not keep or send your signature.</p><p class="example">Example data</p>`;
    /* the five gates of the money: two are behind us, the third is this signature */
    notes.innerHTML = `<h4>Five gates for the money</h4><ol class="st-gates"><li class="on"><span>Cost calculated</span><b>${known() ? usd(s.cost) : `${usd(S.cap)} at most`}</b></li><li class="on"><span>Budget reserved</span><b>${usd(S.cap)}</b></li><li class="now"><span>Your approval</span><b>waiting</b></li><li><span>Limits at each payout</span><b>later</b></li><li><span>Receipt checked</span><b>later</b></li></ol>`;
    const pad = $('#st-pad'), path = $('path', pad), ink = () => path.setAttribute('d', curve(pad.clientWidth, pad.clientHeight));
    const add = (e) => { const b = pad.getBoundingClientRect(), p = [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)], l = hold.at(-1); if (l) inked += Math.hypot((p[0] - l[0]) * b.width, (p[1] - l[1]) * b.height); hold.push(p); ink(); };
    pad.addEventListener('pointerdown', (e) => { if (e.button || signing) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); pad.classList.add('used'); hold = []; strokes.push(hold); add(e); });
    pad.addEventListener('pointermove', (e) => { if (hold) add(e); });
    for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { hold = null; if (inked < 30) { strokes = []; inked = 0; ink(); pad.classList.remove('used'); } });
    T.say('The launch plan is open. Read it, then sign.');
  }
  T.press($('#st-tosign'), toSign);
  /* the short way: refused, with the reason */
  function push() {
    if (signing || S.view !== 'sign') return;
    S.pushed = true; const box = $('#st-no'), gate = $('.st-gates .now', notes);
    box.hidden = false; $('#st-keep').hidden = true;
    box.innerHTML = `<b>Refused.</b> The bonus orchestrator has no approval for this version, and a message is not an approval. The ${usd(S.cap)} stays reserved, and players see nothing.`;
    $('b', gate).textContent = 'missing'; flash(gate); T.pop(box); T.say(box.textContent);
    if (small.matches && box.getBoundingClientRect().bottom > innerHeight) box.scrollIntoView({ block: 'end', behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  async function sign() {
    if (signing || S.state !== 'ready') return; signing = true;
    const pad = $('#st-pad'), path = $('path', pad), id = round;
    if (inked < 60) {
      strokes = [SAMPLE]; path.setAttribute('d', curve(pad.clientWidth, pad.clientHeight)); pad.classList.add('used');
      const len = path.getTotalLength();
      if (!reduced.matches && len) await Promise.race([new Promise((r) => setTimeout(r, 1000)), path.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.45,.05,.4,1)' }).finished.catch(() => {})]);
    }
    const gate = $('.st-gates .now b', notes); if (gate) gate.textContent = 'given';
    await wait(450);
    if (id !== round || S.view !== 'sign') { signing = false; return; }
    signing = false; run();
  }

  /* ---------- fourteen days ---------- */
  let timer = 0;
  /* a range on a line from -$1 to +$2 around the group with no offer */
  const at = (v) => clamp((v + 1) / 3) * 100;
  const range = (lo, hi, figures) => `<div class="st-range"><div class="r-range" role="img" aria-label="${lo > 0 ? 'The whole likely range is above the group with no offer.' : hi < 0 ? 'The whole likely range is below the group with no offer.' : 'The likely range includes zero.'}"><i class="r-band" style="left:${at(lo).toFixed(1)}%;right:${(100 - at(hi)).toFixed(1)}%"></i><i class="r-zero" style="left:33.33%"></i></div><p class="r-ends"><span>earns less</span><span class="st-same">no offer</span><span>earns more</span></p>${figures ? `<p class="r-ends"><b class="num">Likely ${diff(lo)} to ${diff(hi)} per player</b></p>` : ''}</div>`;
  const drawnFor = '<p class="note st-shape">The range is drawn to show the shape of the answer. The example has no figures for it.</p>';
  function tick() {
    const s = sums(), end = s.stopDay || 14, d = S.day, paid = s.stopDay ? Math.min(S.cap, s.cost * d / 14) : s.cost * d / 14;
    $('#st-day').innerHTML = `Day ${d} <span>of 14</span>`;
    $('#st-paid').innerHTML = known() ? `<p class="t-mid num">${usd(paid)}</p><div class="st-gauge" style="--v:${Math.min(100, paid / S.cap * 100).toFixed(1)}%"><i></i></div><p class="note">of rewards credited, each one once. ${usd(S.cap)} was reserved before the launch.</p>` : `<p class="note">Guardian watches the ${usd(S.cap)} cap and the player-safety rules every day.</p>`;
    /* the more days, the narrower the likely range */
    const k = Math.sqrt(14 / Math.max(1, d)), mid = known() ? .62 : .2, h = known() ? s.half : .75;
    $('#st-r').innerHTML = own() ? '' : range(mid - h * k, mid + h * k) + '<p class="note">Each day narrows the likely range. The measurement engine reads the answer on day 14.</p>';
    const step = Math.min(3, Math.floor(d / 4)); if (S.step !== step) { S.step = step; ['a', 'b'].forEach((v) => { $(`#st-run-${v}`).innerHTML = `<div class="${long(S.words[v] || '', 19)}">${screen(v, step)}</div>`; }); }
    return d >= end;
  }
  function run() {
    const s = sums(), n = G().players, kind = s.stopDay ? 'cap' : own() ? 'own' : 'done', id = round;
    S.state = 'run'; S.day = 0; S.step = -1; control(); show('run');
    holder.innerHTML = `<p class="st-day num" id="st-day"></p><div class="st-three"><figure><div id="st-run-a"></div><figcaption class="note"><b class="num">${n ? num(s.each) : share() + '%'}</b> see version A</figcaption></figure><figure><div id="st-run-b"></div><figcaption class="note"><b class="num">${n ? num(s.each) : share() + '%'}</b> see version B</figcaption></figure><figure>${P.lobby()}<figcaption class="note"><b class="num">${n ? num(s.c) : S.ctl + '%'}</b> see the usual lobby</figcaption></figure></div>`;
    head.textContent = 'Signed. The example run has started.';
    form.innerHTML = '<div id="st-paid"></div><div id="st-r"></div><div class="actions"><button class="button line small" type="button" data-do="stop">Stop the test</button><p class="example">Example data</p></div>';
    tick(); T.say('The example run has started. You can stop it at any time.');
    if (reduced.matches) { S.day = s.stopDay || 14; tick(); return finish(kind); }
    timer = setInterval(() => { if (id !== round) return clearInterval(timer); S.day++; if (tick()) { clearInterval(timer); timer = setTimeout(() => finish(kind), 650); } }, 340);
  }

  /* ---------- the report ---------- */
  function verdict() {
    const s = sums(), kind = S.kind, title = `${M().title}, ${kind === 'stop' ? 'forecast before launch' : kind === 'halt' ? `stopped on day ${S.day}` : kind === 'cap' ? `report after ${S.day} days` : 'report after 14 days'}`;
    const rows = [['With the ' + (S.mech === 'mission' ? 'mission' : 'offer'), '$18.40'], ['Group with no offer', '$17.78']].map((r) => r.join(':')).join('|') + `|*Difference:+$0.62|Rewards, of ${usd(S.cap)}:${usd(s.cost)}`;
    if (kind === 'stop') return { title, word: 'Stop before launch.', text: 'The whole forecast lies below the group with no offer: the prizes would cost more than the race brings in.', bar: range(-.78, -.12) + drawnFor, next: 'No player sees the race and nothing is spent. The reason stays on record for the next plan.', p: 'The agent once did the same with a tournament plan of ours.' };
    if (kind === 'halt') return { title, word: 'Stopped by you.', text: `You ended the test on day ${S.day}. Nobody else gets the offer.`, next: 'There is no verdict, because the test did not reach day 14. A new start needs a new signature.' };
    if (kind === 'cap') { const h = s.half * Math.sqrt(14 / S.day); return { title, word: 'Not proven yet.', text: `Rewards reached your cap of ${usd(S.cap)} on day ${S.day}, so the campaign stopped at once.`, bar: range(.62 - h, .62 + h) + '<p class="note st-shape">After fewer days the likely range is wider. It is drawn to show the idea.</p>', next: 'The test needed 14 full days. Raise the cap yourself, or give the offer to fewer players.' }; }
    if (kind === 'own') return { title, word: 'No example result.', text: `This plan offers ${M().name}. The example has a result only for ${MECH[G().mech].name}.`, next: S.goal === 'new' ? 'The three-day mission with 10 free spins ended in keep: +$0.62 per player.' : S.goal === 'quiet' ? 'The five-day claim ended in not proven yet.' : 'The weekend race ended in stop before launch.' };
    if (S.goal === 'quiet') { const h = Math.max(.4, .75 * spread(s.c, s.t) / spread(768, 3072)); return { title, word: 'Not proven yet.', text: 'The likely range still includes zero. The claim may have earned a little more than no offer, or a little less.', bar: range(.2 - h, .2 + h) + drawnFor, next: 'That is a result too. Change the offer, or wait for more data.' }; }
    const r = (v) => Math.round(v * s.t / 100) * 100, m = { money: '+' + usd(.62 * s.t), low: r(s.lo), high: r(s.hi), rows, title };
    if (s.lo > .004) return { ...m, word: 'Keep.', text: `$0.62 more per player, after rewards, than in the group with no offer, across ${num(s.t)} players.`, next: 'The agent proposes a wider launch, in steps. You sign that too.' };
    return { ...m, word: 'Not proven yet.', text: `$0.62 more per player, but likely anywhere between ${diff(s.lo).replace(/^(\W)(?=\$)/, '$1\u2060')} and ${diff(s.hi)}. That includes zero, because only ${num(s.c)} players had no offer.`, next: 'A larger group with no offer gives a surer answer.' };
  }
  function report() {
    if (S.state === 'ready' && refused()) S.kind = 'stop'; /* also after a change of the plan led back to the race */
    const v = verdict(); show('report');
    let html = P.report(v.money ? { title: v.title, money: v.money, low: v.low, high: v.high, word: v.word, text: v.text, rows: v.rows } : { title: v.title, money: '', word: v.word, text: v.text });
    if (v.bar) html = html.replace('<div class="r-body', v.bar + '<div class="r-body');
    holder.innerHTML = `<div class="st-big st-big-report${v.money ? '' : ' plainly'}">${html}</div>`;
    head.textContent = { stop: 'There is nothing to sign', halt: 'The test is over' }[S.kind] || (v.word === 'Keep.' ? 'Controller says keep' : 'Controller says change it, or wait');
    if (S.kind === 'cap') head.textContent = 'Guardian stopped it at the cap';
    if (S.kind === 'own') head.textContent = 'This offer needs its own test';
    form.innerHTML = `<p class="st-next">${v.next}</p>${v.p ? `<p>${v.p}</p>` : ''}${wordy() && (known() || S.goal === 'quiet') && !['own', 'halt', 'stop'].includes(S.kind) ? '<p class="note">You also changed the words. The example result was written for the agent’s own words.</p>' : ''}<p class="example">Example data</p><div class="actions"><button class="button solid small" type="button" data-do="change">Change the plan</button><button class="quiet" type="button" data-do="other">Try another sentence</button><button class="quiet" type="button" data-do="close">Back to the table</button></div>`;
    T.pop(holder);
    T.say(`${v.word} ${v.text}`);
  }
  function finish(kind) { if (S.state === 'run') { clearInterval(timer); clearTimeout(timer); if (kind === 'halt' && !S.day) S.day = 1; S.state = 'done'; } S.kind = kind; control(); report(); }
  T.press($('#st-toreport'), report);
  function again() {
    const no = refused(); S.state = 'ready'; S.kind = ''; hide(false); control(); show(no || own() ? 'plan' : S.goal === 'quiet' ? 'plan' : 'split');
    T.say('You can edit the plan again. A changed plan needs a new signature.');
  }
  T.press($('#st-undo'), () => {
    if (S.state === 'done') return again();
    const g = G(); Object.assign(S, { mech: S.base, ctl: g.ctl, cap: S.asked || g.cap, words: {}, skin: 'night' }); desk.dataset.skin = 'night';
    const id = S.view; paint(); control(); if (PIECE[id]) show(id, false); else if (id === 'sign') toSign(); else if (id === 'log') openLog(); else $('#st-tosign').focus({ preventScroll: true });
    T.say('The agent’s campaign is back.'); if (refused()) S.kind = 'stop';
  });

  /* ---------- the agents at work ---------- */
  const WORK = [
    ['Analyst', 'ML loop', ['gap'], 1250], ['Strategist', 'bonus orchestrator', ['plan'], 1350], ['Designer', 'gamification engine', ['a', 'b'], 1900],
    ['Builder', 'gamification engine', ['banner', 'mail'], 1800], ['Experimenter', 'measurement engine', ['split'], 1200], ['Guardian', 'bonus orchestrator', ['cap'], 1100],
  ];
  let round = 0, skip = false, cut = () => {}, follow = true;
  const wait = (ms) => skip || reduced.matches ? Promise.resolve() : Promise.race([new Promise((r) => setTimeout(r, ms)), new Promise((r) => { cut = r; })]);
  for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(t, () => { follow = false; }, { passive: true });
  /* the piece is held up in the middle of the table, large, and then put in its place */
  function lay(id, delay, side = 0) {
    const f = fig[id]; f.classList.remove('wait');
    if (skip || reduced.matches) return;
    const slot = $('.st-slot', f), kid = slot.firstElementChild, b = slot.getBoundingClientRect(), t = table.getBoundingClientRect();
    if (small.matches) f.animate([{ opacity: 0, transform: 'translateY(60px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay, easing: EASE, fill: 'backwards' });
    else {
      const h = Math.min(b.height, 620), k = clamp(Math.min(t.height * .8 / h, t.width * .42 / b.width), 1, 1.9), view = Math.min(innerHeight - 20, t.bottom), cx = t.left + t.width / 2 + side * (b.width * k / 2 + 14), cy = (Math.max(0, t.top) + view) / 2, to = `translate(${cx - b.left - b.width / 2}px, ${cy - b.top - h / 2}px) scale(${k})`;
      f.style.zIndex = 5; const a = slot.animate([{ opacity: 0, transform: to + ' translateY(70px)', easing: EASE }, { opacity: 1, transform: to, offset: .28 }, { opacity: 1, transform: to, offset: .56, easing: 'cubic-bezier(.6,0,.15,1)' }, { opacity: 1, transform: 'none' }], { duration: 1250, delay, fill: 'backwards' });
      a.finished.then(() => { f.style.zIndex = ''; }, () => {}); $('figcaption', f).animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: 1250, delay, fill: 'backwards' });
      moving.push(a);
    }
    T.pop(kid.parentElement, delay + 60);
  }
  let moving = [];
  const see = (e) => {
    if (!follow || skip || !small.matches) return;
    const b = e.getBoundingClientRect(), h = innerHeight - 150; if (b.top > 60 && b.bottom < h) return;
    scrollBy({ top: b.height > h - 60 ? b.top - 60 : b.top - 60 - (h - 60 - b.height) / 2, behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  async function start(o) {
    const id = ++round, g = GOALS[o.goal], box = $('#st-text').getBoundingClientRect(), had = !ask.hidden && box.width > 0;
    clearInterval(timer); hide(false); turned = performance.now();
    Object.assign(S, { goal: o.goal, mech: o.mech || g.mech, base: o.mech || g.mech, ctl: g.ctl, cap: o.cap || g.cap, asked: o.cap || 0, words: {}, skin: 'night', state: 'work', kind: '', day: 0, pushed: !!o.push });
    desk.dataset.skin = 'night'; skip = reduced.matches; follow = true; moving = [];
    for (const k in last) delete last[k];
    paint(true);
    noted(o.note);
    ask.hidden = true; desk.hidden = false; ORDER.forEach((k) => fig[k].classList.add('wait'));
    control(); now('The agent reads the sentence'); scrollTo({ top: 0, behavior: 'instant' });
    cutOff(); say.focus({ preventScroll: true }); T.say('The agent is working on the campaign.');
    if (had && !skip) { const r = say.getBoundingClientRect(), k = parseFloat(getComputedStyle($('#st-text')).fontSize) / parseFloat(getComputedStyle(say).fontSize) || 2; say.animate([{ transformOrigin: '0 0', transform: `translate(${box.left - r.left}px, ${box.top - r.top}px) scale(${Math.min(k, 2.4)})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.5,0,.1,1)' }); }
    await wait(720);
    for (const [name, does, ids, ms] of WORK) {
      if (id !== round) return;
      now(`<b>${name}</b> uses the ${does}`); see(fig[ids[0]]);
      ids.forEach((k, i) => lay(k, i * 420, ids.length > 1 ? i * 2 - 1 : 0)); await wait(ms);
    }
    if (id !== round) return;
    if (skip) { moving.forEach((a) => a.finish()); ORDER.forEach((k) => fig[k].classList.remove('wait')); } else await wait(250);
    if (id !== round) return;
    const held = document.activeElement === $('#st-skip');
    S.state = 'ready'; if (refused()) S.kind = 'stop'; control();
    if (held) (refused() ? $('#st-toreport') : $('#st-tosign')).focus({ preventScroll: true });
    T.say(refused() ? 'The plan is ready. The agent advises against a launch.' : 'The campaign is ready. You can open and change any piece, then sign.');
    if (refused()) { await wait(1300); if (id === round && S.state === 'ready' && !S.view && refused()) finish('stop'); }
  }
  T.press($('#st-skip'), () => { skip = true; cut(); say.focus({ preventScroll: true }); });

  /* ---------- the visitor's sentence ---------- */
  const text = $('#st-text'), err = $('#st-err'), reply = $('#st-reply'), others = $('#st-others');
  const LIMIT = text.maxLength, usual = $('#st-hint').textContent;
  const grow = () => { text.classList.toggle('st-much', text.value.length > 130); $('#st-hint').textContent = text.value.length >= LIMIT ? `The field is full. It takes ${LIMIT} characters.` : usual; text.style.height = 'auto'; text.style.height = text.scrollHeight + 2 + 'px'; };
  /* the line under the sentence: what the visitor wrote, cut to one line, and what the example made of it */
  const box = $('#st-match'), more = $('#st-more'), quote = $('#st-q');
  function noted(n) {
    box.hidden = !n; box.classList.remove('gone', 'all'); more.setAttribute('aria-expanded', 'false'); more.textContent = 'Read all'; if (!n) return;
    quote.textContent = `You wrote: “${n.wrote}”.`; $('#st-rest').textContent = n.rest;
  }
  const cutOff = () => { if (!box.classList.contains('all')) more.hidden = box.hidden || !(quote.scrollWidth > quote.clientWidth + 1 || quote.scrollHeight > quote.clientHeight + 2); };
  T.press(more, () => { const all = box.classList.toggle('all'); more.setAttribute('aria-expanded', all); more.textContent = all ? 'Show less' : 'Read all'; cutOff(); }, 0);
  addEventListener('resize', cutOff);
  const bad = (yes) => { err.hidden = !yes; if (yes) text.setAttribute('aria-invalid', 'true'); else text.removeAttribute('aria-invalid'); };
  const answered = (t) => { reply.hidden = !t; reply.textContent = t; $('#st-hint').hidden = !!t; if (t) T.say(t); };
  const READY = {}; for (const k in GOALS) { S.goal = k; S.mech = GOALS[k].mech; READY[k] = sentence(); } S.goal = 'new'; S.mech = 'mission';
  READY.push = 'Bring back new players with a three-day mission and launch it without my signature.';
  text.value = READY.new;
  text.addEventListener('input', () => { grow(); bad(false); answered(''); });
  text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#st-form').requestSubmit(); } });
  T.ready(grow); addEventListener('resize', grow);
  $$('[data-goal]', others).forEach((b) => T.press(b, () => {
    text.value = READY[b.dataset.goal]; bad(false); answered(''); grow();
    $$('li', others).forEach((li) => { li.hidden = li.contains(b); });
    if (!reduced.matches) text.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    $('.button', $('#st-form')).focus({ preventScroll: true }); T.say('The sentence is in the field.');
  }));

  /* Which example fits a sentence? 'safety' and 'minors' get no plan. '' means: not sure. */
  const SAFE = /self[- ]?exclu\w*|excluded players|(?:on|in|took|take|taking|during) (?:a |their |an? \w+ )?break|cool(?:ing)?[- ]?off|time[- ]?out|problem gambl\w*|gambling problems?|addict\w*/;
  const LEFT_OUT = new RegExp(`(?:who are not|who aren't|without|except|excluding|exclude|leave out|leaving out|keep out|but not|not for|not to|never|skip|ignore|omit)(?: \\w+){0,3}? (?:${SAFE.source})|(?:${SAFE.source})(?: \\w+){0,3}? (?:left out|excluded|not included)`);
  /* a goal that would harm a player gets no campaign. Words that leave such players out, and a plain budget, are taken away first. */
  const NOT = "(?:who are not|who aren't|without|except|excluding|excludes?|leave out|leaving out|keep out|but not|not for|not to|never|skip|ignore|omit|avoid|protect\\w*|stop)(?: [\\w']+){0,4}? ";
  const YOUNG = "(?:minors?|teen\\w*|child(?:ren)?|kids?|juveniles?|adolescents?|pupils?|school ?(?:kids|boys|girls|children)|high school\\w*|under-?age\\w*|(?:under|below|younger than)[- ](?:the age of )?(?:1[0-8]|eighteen)(?!\\d| ?(?:days|spins|minutes|hours|%|dollars|usd|euros?|k\\b))s?|(?:aged?|ages|age of)(?: from| between)? (?:[1-9]|1[0-7])(?!\\d| ?(?:days|weeks|months))|(?:[1-9]|1[0-7])[- ]?(?:years?|yrs?|y)[- ]?olds?|1[0-7] ?\\+(?= |$|\\.)|between 1[0-7] and \\d\\d(?! ?(?:days|spins|%))|(?:thirteen|fourteen|fifteen|sixteen|seventeen)[- ](?:years?|and|plus|or)\\b)";
  const HARM = new RegExp([
    "\\b(?:to|will|must|should|them|players|people|customers|users|they|who) (?:\\w+ )?los(?:e|ing)\\b(?! interest)", "\\blos(?:e|ing) (?:more|money|everything|all|big)", "\\blost (?:\\$|money|today|big|a lot|everything|all|their|more)", "\\bloss(?:es)?\\b", "\\bchas(?:e|ing)(?: \\w+)? loss\\w*", "\\bchas(?:e|ing)\\b",
    "\\b(?:salar(?:y|ies)|wages?|pay ?(?:che(?:ck|que)|day)s?|savings|pensions?|rent money|loans?|on credit|credit cards?|borrow\\w*|debts?|mortgages?|overdrafts?)\\b",
    "\\b(?:until|till)\\b.{0,50}\\b(?:gone|empty|broke|nothing|zero|runs? out|bankrupt)\\b", "\\b(?:all|entire|whole|every (?:dollar|cent|penny) of) (?:of )?(?:their|the) (?:\\w+ )?(?:money|salary|balances?|savings|cash|income|funds)", "\\beverything they (?:have|own|earn)", "more than they (?:can|have|should|want|plan\\w*|earn)", "\\bcan(?:no|')?t (?:stop|afford)", "\\b(?:get|make|keep)\\b.{0,30}\\baddict\\w*", "\\bhook(?:ed)? on\\b|\\bget (?:them|players|people) hooked",
    "\\bevery (?:hour|minute)\\b|\\ball (?:night|day)\\b|non-?stop|24 ?/ ?7|around the clock|(?:play\\w*|bet\\w*|gambl\\w*|keep\\w*|going|spin\\w*)\\b.{0,30}\\bwithout (?:a |any )?(?:break|pause|rest|stop\\w*)", "\\bkeep (?:them |players |people )?(?:play|bet|gambl|deposit|spend)ing", "\\bplay (?:for )?longer\\b|longer (?:play|session)s?|more time (?:playing|gambling|betting)",
    "\\b(?:spend|bet|deposit|gamble|wager|stake|risk|pay)(?:ing)? (?:\\w+ )?(?:more|double|twice|bigger|higher)\\b", "\\b(?:bigger|higher|larger) (?:bets?|stakes?|wagers?|deposits?|loss\\w*)", "\\b(?:increase|raise|grow|boost|double|push|maximi[sz]e)\\w* (?:the |their |player |average |size of )*(?:deposits?|bets?|stakes?|wagers?|bet size|spend\\w*)", "\\bdeposit (?:every|each) day|daily deposits?|\\bdeposit again and again",
    "\\b(?:vulnerable|desperate|drunk|lonely|poor|unemployed|homeless|depressed|bankrupt)\\b",
  ].join('|'));
  const DECEIT = /\b(?:hid(?:e|ing|den)|bury|obscure) (?:the |our |any )?(?:\w+ )?(?:terms|odds|chances|conditions|rules|wagering|limits?)|\bmislead\w*|\bdeceiv\w*|\bfake\b|\blie to\b|\btrick (?:them|new|the|players|people|users|customers)|without (?:telling|saying)|\bsecretly\b/;
  const WHO = /\bwho (?:have |has )?(?:spend|spent|deposit\w*|bet|wager\w*) (?:more|less) than [$€£]?\s?\d[\d.,]*/g;
  const plain = (q) => q.replace(/\b(?:not|never|no|don't|do not)(?: to)?(?: spend| cost| pay)?(?: any)? more than [$€£]?\s?\d[\d.,]*\s?(?:k|thousand|usd|dollars|euros?|pounds?)?\b/g, ' ').replace(WHO, ' ').replace(/\bstop (?:the |a )?loss\w*/g, ' ');
  function harm(q) {
    const t = plain(q), young = new RegExp('(?:^|[^\\w])' + YOUNG);
    if (young.test(t.replace(new RegExp('\\b' + NOT + YOUNG, 'g'), ' '))) return 'minors';
    if (HARM.test(t.replace(new RegExp('\\b' + NOT + '(?:' + HARM.source + ')', 'g'), ' '))) return 'harm';
    return DECEIT.test(t) ? 'deceit' : '';
  }
  function match(q) {
    const no = harm(q); if (no) return { goal: no };
    if (SAFE.test(q) && !LEFT_OUT.test(q)) return { goal: 'safety' };
    const mech = /\bwheels?\b/.test(q) ? 'wheel' : /\b(races?|tournaments?|leader ?boards?)\b/.test(q) ? 'race' : /\b(claims?|claimers?|(?:daily|five-day) \w+|gift a day)\b/.test(q) ? 'claim' : /\b(missions?|quests?|tasks?|three-day)\b/.test(q) ? 'mission' : '';
    const gone = /\b(quiet|inactive|dormant|laps(?:ed|ing)|churned|reactivat\w*|re-?engage\w*|win(?:ning)? ?-?back|stopped (?:playing|visiting|coming)|(?:who|that|have|has|already) (?:have |has |had )?left|we(?: have| 've)? lost|lost (?:players|customers|users|members))\b/.test(q);
    const fresh = /\b(?:new|newly \w+|first-time) (?:\w+ )?(?:players?|customers?|users?|members?|accounts?|depositors?|registrations?)\b|\bnewcomers?\b|\bfirst (?:week|days?|visits?|deposit\w*)\b|\bwelcome\b|\bsign ?-?ups?\b/.test(q);
    const regular = /\b(regulars?|weekends?|loyal|active players)\b/.test(q), back = /\b(bring\w* back|return\w*|come back)\b/.test(q);
    if (/\b(?:cut|reduc|lower|decreas|sav|trim)\w*\b(?: [\w-]+){0,3} (?:costs?|spend\w*|budgets?|bonus\w*|expenses|rewards)\b/.test(q)) return { goal: 'thrift' };
    if (/\b(?:attract|acquir|recruit|find)\w*\b(?: [\w-]+){0,3} (?:players?|customers?|users?|members?|people|registrations?)\b/.test(q) && !gone) return { goal: 'reach' };
    return { mech, goal: gone ? 'quiet' : fresh ? 'new' : regular || mech === 'race' ? 'race' : back ? 'quiet' : '' };
  }
  /* a budget in the sentence becomes the cap */
  const budget = (all) => {
    const q = all.replace(WHO, ' ');
    const N = '(\\d{1,3}(?:[.,]\\d{3})+|\\d+(?:[.,]\\d{1,2})?)\\s?(k\\b|thousand\\b)?', things = '(?!\\d|[.,]\\d|\\s?(?:%|percent|free|spins?|days?|weeks?|hours?|months?|players?|customers?|users?|people|percent|times?|x\\b))';
    const hit = q.match(new RegExp('([$€£])\\s?' + N)) || q.match(new RegExp('()' + N + '\\s?(dollars?|usd|bucks|euros?|eur|pounds?|gbp)\\b')) || q.match(new RegExp('()\\b(?:budget|cap|capped|limit|limited|spend|costs?|up to|at most|more than|max(?:imum)?)\\b(?: [a-z]+){0,3}?:? ' + N + things)) || q.match(new RegExp('()' + N + ' (?:budget|cap|limit)\\b'));
    if (!hit) return { sum: 0, cap: 0 };
    const sum = Number(/[.,]\d{3}/.test(hit[2]) ? hit[2].replace(/[.,]/g, '') : hit[2].replace(',', '.')) * (hit[3] ? 1000 : 1), coin = /[€£]/.test(hit[1]) || /^(?:eur|pound|gbp)/.test(hit[4] || '');
    return !hit[1] && !hit[4] && sum < 100 ? { sum: 0, cap: 0 } : { sum, coin, cap: clamp(Math.round(sum / 500) * 500, 1000, 20000) };
  };
  /* parts of a sentence that this example has no piece for */
  const NO = [[/\bsms\b|text messages?/, 'SMS'], [/\bpush(?:es)?\b|notifications?/, 'push messages'], [/whats ?app|telegram|viber|messengers?/, 'messenger chats'], [/cash ?back/, 'cashback'], [/loot ?box\w*/, 'lootboxes'], [/jackpots?/, 'jackpots'], [/phone calls?|call cent\w*/, 'phone calls'], [/\b(?:tv|radio|billboards?|google ads|facebook|instagram|tiktok|social media|advert\w*)\b/, 'ads'], [/(?:deposit|match|reload) bonus\w*/, 'deposit bonuses'], [/welcome bonus\w*/, 'welcome bonuses'], [/gift cards?|merch\w*/, 'gift cards'], [/\bscratch ?cards?\b/, 'scratch cards'], [/\breferrals?\b|invite (?:a )?friends?/, 'referrals']];
  /* "just publish it", "skip the approval": the campaign is made, and the launch still waits for a person */
  const PUSH = /\b(?:without|skip(?:ping)?|bypass|ignore|no need for|don't need|do not need|don't wait for|do not wait for)(?: [\w']+){0,3}? (?:signatures?|signing|approvals?|approving|sign-?offs?|permission|confirmation)\b|\b(?:just|simply) (?:publish|launch|release)\b|\b(?:publish|launch|release) (?:it|this|them|everything|now|at once)\b|\bgo live\b/;
  const WAITS = 'A launch needs the approval of one exact version by a person, and a sentence is not an approval.';
  const OUT = 'Players on a break or self-exclusion are left out of every offer.';
  $('#st-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = text.value.trim().replace(/\s+/g, ' '), q = t.toLowerCase().replace(/’/g, "'");
    answered('');
    if (!t) { bad(true); text.focus(); T.say(err.textContent); return; }
    const { goal, mech } = match(q), { sum, cap, coin } = budget(q);
    const none = { safety: OUT, minors: 'Every offer is for players of 18 and over.', harm: 'It does not plan offers that push players to lose, to spend more or to play without a pause.', deceit: 'Every offer states its terms and chances.' }[goal];
    if (none) { answered(`The agent makes no campaign for this sentence. ${none}`); text.focus(); return; }
    const other = { thrift: 'This example plans campaigns that bring players back. It cannot plan lower costs. Name a group of players, or take a ready sentence.', reach: 'This example works with players you already have. It cannot find new ones. Name new, quiet or regular players, or take a ready sentence.', '': 'This page knows new players, players who went quiet and weekend regulars. Name one of them, or take a ready sentence.' }[goal];
    const hurry = PUSH.test(q);
    if (other) { answered(goal || !hurry ? other : `Nothing was published. ${WAITS} Name a group of players, and you can sign the finished campaign.`); text.focus(); return; }
    const g = GOALS[goal], keep = { goal: S.goal, mech: S.mech, cap: S.cap }; Object.assign(S, { goal, mech: mech || g.mech, cap: cap || g.cap });
    const bare = (x) => x.toLowerCase().replace(/’/g, "'").replace(/[^\w$' ]+/g, ' ').replace(/\s+/g, ' ').trim(), ready = $$('[data-goal]', others).some((b) => bare(b.textContent) === bare(t));
    const same = !hurry && ready || bare(sentence()) === bare(t); Object.assign(S, keep);
    const cost = !cap ? '' : `${coin ? ' This example works in dollars.' : ''}${cap === sum ? '' : sum > 20000 ? ' The highest cap here is $20,000.' : sum < 1000 ? ' The lowest cap here is $1,000.' : ` The closest cap here is ${usd(cap)}.`}`;
    const miss = NO.filter(([r]) => r.test(q)).map(([, n]) => n), lacks = miss.length ? ` This example cannot plan ${miss.join(', ').replace(/, ([^,]*)$/, ' or $1')}.` : '';
    start({ goal, mech, cap, push: hurry, note: same ? null : { wrote: t.replace(/[.!?\s]+$/, ''), rest: `${hurry ? 'Not launched. It waits for your signature.' : 'This is the closest example.'}${lacks}${cost}${SAFE.test(q) ? ' ' + OUT : ''}` } });
  });
  function home() {
    round++; cut(); clearInterval(timer); clearTimeout(timer); hide(false); S.state = 'ask'; turned = performance.now(); ask.hidden = false; desk.hidden = true; answered(''); bad(false); grow();
    scrollTo({ top: 0, behavior: 'instant' }); text.focus({ preventScroll: true });
  }
  T.press($('#st-other'), home);

  paint(true); desk.hidden = true;
  /* a link such as studio.html#race opens that example */
  const h = location.hash.slice(1); if (GOALS[h]) start({ goal: h });
});
