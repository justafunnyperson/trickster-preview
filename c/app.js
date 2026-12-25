/* Trickster, home page C.
   Part 1 draws the campaign pieces from three words of the brief.
   Part 2 runs the page. All text in index.html is readable without this file. */

/* ---------- 1. What the three words change ---------- */

const WHO = {
  new: {
    text: 'new players after the first visit',
    parts: [['new players', 'exp'], ['after the first visit', 'ana']],
    subject: { mission: 'Your three-day mission is open', claim: 'Your first gift is ready', race: 'The weekend race is open' },
    hello: 'Good to have you here.',
    audience: '12,400 new players',
    split: [45, 45, 10], sizes: ['5,580', '5,580', '1,240'], example: 'mission'
  },
  quiet: {
    text: 'players who went quiet',
    parts: [['players', 'exp'], ['who went quiet', 'ana']],
    subject: { mission: 'A three-day mission for you', claim: 'Five days, five gifts', race: 'A weekend race is open' },
    hello: 'It has been a while.',
    audience: '3,840 players, quiet for 14 to 30 days',
    split: [40, 40, 20], sizes: ['1,536', '1,536', '768'], example: 'claim'
  },
  regular: {
    text: 'weekend regulars',
    parts: [['weekend', 'ana'], ['regulars', 'exp']],
    subject: { mission: 'A three-day mission for you', claim: 'Five days, five gifts', race: 'The weekend race is open' },
    hello: 'For this weekend.',
    audience: 'Players who come back most weekends',
    split: null, sizes: null, example: 'race'
  }
};

const HOW = {
  mission: {
    text: 'a three-day mission', name: 'Three-day mission', parts: ['with a three-day', 'mission'],
    title: ['Play on', 'three days'], line: 'Play on three days. After the third day you get 10 free spins.',
    reward: '10 free spins', when: 'after Day 3', button: 'See the mission'
  },
  claim: {
    text: 'a five-day claim', name: 'Five-day claim', parts: ['with a five-day', 'claim'],
    title: ['Five days,', 'five gifts'], line: 'Open one gift a day. Day 5 closes the claim.',
    reward: 'One gift a day', when: 'for five days', button: 'See the gifts'
  },
  race: {
    text: 'a race', name: 'Race', parts: ['with a', 'race'],
    title: ['Weekend', 'race'], line: 'Places are ranked by multiplier, so the size of a bet does not decide the race.',
    reward: 'Prizes', when: 'for the top places', button: 'See the race'
  }
};

const CAP = { 5000: '$5,000', 2000: '$2,000', 10000: '$10,000' };

/* ---------- Pictures: one set of upright bands, a different picture for every piece ---------- */

const n1 = (v) => +v.toFixed(1);
const use = (id, x, y, s, turn = 0) => {
  const el = `<svg class="pop" x="${n1(x)}" y="${n1(y)}" width="${n1(s)}" height="${n1(s)}" viewBox="0 0 200 200" overflow="visible"><use href="#s-${id}"/></svg>`;
  return turn ? `<g transform="rotate(${turn} ${n1(x + s / 2)} ${n1(y + s / 2)})">${el}</g>` : el;
};
const box = (x, y, w, h, fill, rx = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${n1(rx)}"` : ''} fill="var(${fill})"/>`;
const num = (t, x, y, size, fill, anchor = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" font-size="${n1(size)}" class="num" fill="var(${fill})">${t}</text>`;
const bands = (w, h, fills) => fills.map((f, i) => box(i * w / fills.length - 0.5, 0, w / fills.length + 1, h, f)).join('');

/* Three reels, one for each day. A finished day turns its reel to the bright colour. */
function artReels(w, h, done = 1) {
  const b = w / 3, s = Math.min(b * 0.94, h * 0.6), step = s * 1.2, mid = [0.56, 0.44, 0.6];
  const reels = [['gem', 'card', 'clover'], done > 1 ? ['clover', 'cherry', 'star'] : ['clover', 'star', 'cherry'], ['lemon', 'coin', 'bell']];
  let out = '';
  reels.forEach((r, i) => {
    const x = i * b, cx = x + b / 2 - s / 2, cy = h * mid[i] - s / 2;
    out += `<svg x="${n1(x)}" width="${n1(b + 0.5)}" height="${n1(h)}" viewBox="${n1(x)} 0 ${n1(b + 0.5)} ${n1(h)}">${box(x, 0, b + 1, h, i < done ? '--kb' : i === done ? '--k3' : '--k2')}${use(r[0], cx, cy - step, s)}${use(r[2], cx, cy + step, s)}</svg>`;
  });
  reels.forEach((r, i) => { out += use(r[1], i * b + b / 2 - s / 2, h * mid[i] - s / 2, s); });
  return out;
}

/* Three days in the sky: the disc stands higher each day, and the third one is the reward. */
function artDays(w, h) {
  const b = w / 3, d = Math.min(b * 0.86, h * 0.5), ground = h * 0.8;
  const disc = (i, y, inner) => `<g class="pop">${inner(i * b + b / 2, y)}</g>`;
  return bands(w, h, ['--k', '--k2', '--k3']) +
    disc(0, ground, (x, y) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(d / 2)}" fill="var(--o-red)"/>`) +
    disc(1, h * 0.52, (x, y) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(d / 2)}" fill="var(--o-gold-d)"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(d * 0.34)}" fill="var(--o-gold)"/>`) +
    use('coin', 2 * b + b / 2 - d * 0.52, h * 0.31 - d * 0.52, d * 1.04) +
    box(-1, ground, b + 1, h, '--k3') + box(b, ground, b, h, '--k') + box(2 * b, ground, b + 1, h, '--k2');
}

/* The three days as three figures. */
function artFigures(w, h) {
  const b = w / 3, f = Math.min(b * 1.62, h * 0.94), base = [0.9, 0.78, 0.66];
  return box(0, 0, w, h, '--k') + ['--kb', '--k3', '--k2'].map((c, i) => box(i * b - 0.5, h * (0.42 - i * 0.12), b + 1, h, c)).join('') +
    [1, 2, 3].map((t, i) => `<g class="pop">${num(t, i * b + b / 2, h * base[i] + h * 0.04, f, i ? '--kt' : '--kbt')}</g>`).join('');
}

/* A sheet of the calendar with the days of the offer marked on it. */
function artCalendar(w, h, days, from = 8) {
  const cols = 5, m = w * 0.075, gap = w * 0.018, c = (w - m * 2 - gap * (cols + 1)) / cols, top = h * 0.12, bar = c * 0.42;
  const marks = days === 3 ? { 6: 'star', 7: 'star', 8: 'coin' } : { 5: 'gift', 6: 'gift', 7: 'gift', 8: 'gift', 9: 'gift' };
  let out = bands(w, h, ['--k2', '--k3', '--k2']) + box(m, top, w - 2 * m, h * 1.2, '--o-card', c * 0.14) +
    `<path d="M${n1(m)} ${n1(top + bar)}V${n1(top + c * 0.14)}a${n1(c * 0.14)} ${n1(c * 0.14)} 0 0 1 ${n1(c * 0.14)} ${n1(-c * 0.14)}H${n1(w - m - c * 0.14)}a${n1(c * 0.14)} ${n1(c * 0.14)} 0 0 1 ${n1(c * 0.14)} ${n1(c * 0.14)}V${n1(top + bar)}Z" fill="var(--o-red)"/>`;
  [0.22, 0.78].forEach((k) => { out += box(m + (w - 2 * m) * k - c * 0.07, top - c * 0.2, c * 0.14, c * 0.4, '--kb', c * 0.07); });
  let tokens = '';
  for (let i = 0; i < cols * 4; i++) {
    const x = m + gap + (i % cols) * (c + gap), y = top + bar + gap + Math.floor(i / cols) * (c + gap);
    if (y > h) break;
    out += box(x, y, c, c, marks[i] ? '--k' : '--kstage', c * 0.1);
    if (marks[i]) tokens += use(marks[i], x + c * 0.14, y + c * 0.13, c * 0.72);
    else out += num(from + i, x + c / 2, y + c * 0.64, c * 0.4, '--o-ink');
  }
  return out + tokens;
}

/* One object, very large. */
function artOne(id, w, h, k = 1.1, cx = 0.56, cy = 0.55, turn = -10) {
  const s = Math.max(w, h) * k;
  return bands(w, h, ['--k2', '--k3', '--k2']) + use(id, w * cx - s / 2, h * cy - s / 2, s, turn);
}

/* The reward itself, printed as a ticket. */
function artTicket(w, h, cx = 0.5, cy = 0.5, k = 0.84, turn = -9) {
  const tw = w * k, th = tw * 0.5, x = -tw / 2, y = -th / 2, r = th * 0.13, cut = x + tw * 0.68;
  const main = `M${n1(x)} ${n1(y)}H${n1(cut - r)}a${n1(r)} ${n1(r)} 0 0 0 ${n1(r)} ${n1(r)}V${n1(-y - r)}a${n1(r)} ${n1(r)} 0 0 0 ${n1(-r)} ${n1(r)}H${n1(x)}Z`;
  const stub = `M${n1(cut + r)} ${n1(y)}H${n1(-x)}V${n1(-y)}H${n1(cut + r)}a${n1(r)} ${n1(r)} 0 0 0 ${n1(-r)} ${n1(-r)}V${n1(y + r)}a${n1(r)} ${n1(r)} 0 0 0 ${n1(r)} ${n1(-r)}Z`;
  return bands(w, h, ['--k2', '--k3', '--k2']) + `<g transform="translate(${n1(w * cx)} ${n1(h * cy)}) rotate(${turn})"><g class="pop"><path d="${main}" fill="var(--o-gold-l)"/><path d="${stub}" fill="var(--o-red)"/>
    <path d="M${n1(cut)} ${n1(y + r * 1.4)}V${n1(-y - r)}" stroke="var(--o-gold-l)" stroke-width="${n1(th * 0.03)}" stroke-dasharray="${n1(th * 0.05)} ${n1(th * 0.045)}"/>
    <text x="${n1(x + tw * 0.055)}" y="${n1(th * 0.2)}" font-size="${n1(th * 0.74)}" class="num" fill="var(--o-ink)">10</text><text x="${n1(x + tw * 0.065)}" y="${n1(th * 0.39)}" font-size="${n1(th * 0.17)}" class="num" fill="var(--o-ink)">free spins</text>
    <svg x="${n1(cut + tw * 0.055)}" y="${n1(-tw * 0.105)}" width="${n1(tw * 0.21)}" height="${n1(tw * 0.21)}" viewBox="0 0 200 200"><use href="#s-coin"/></svg></g></g>`;
}

/* Five steps: one for each day of the claim. */
function artSteps(w, h) {
  const b = w / 5, s = Math.min(b * 1.16, h * 0.34), items = ['star', 'clover', 'gem', 'coin', 'gift'];
  const top = (i) => h * (0.84 - i * 0.095), size = (i) => s * (1 + i * 0.08);
  return items.map((it, i) => box(i * b - 0.5, 0, b + 1, h, i % 2 ? '--k2' : '--k') + box(i * b - 0.5, top(i), b + 1, h - top(i) + 1, i % 2 ? '--k3' : '--k2')).join('') +
    items.map((it, i) => use(it, Math.max(4, Math.min(w - size(i) - 4, i * b + b / 2 - size(i) / 2)), top(i) - size(i) * 0.96, size(i))).join('');
}

/* A podium: places, not money. */
function artPodium(w, h) {
  const b = w / 3, tops = [0.62, 0.46, 0.74], items = ['card', 'cup', 'gem'], place = [2, 1, 3], q = b / 4;
  let out = box(0, 0, w, h, '--k2');
  for (let r = 0; r < 2; r++) for (let c = r; c < 12; c += 2) out += box(c * q, r * q, q + 0.5, q + 0.5, '--k3');
  tops.forEach((t, i) => {
    const y = h * t, f = Math.min(b * 0.5, h * 0.2);
    out += box(i * b - 0.5, y, b + 1, h - y + 1, i === 1 ? '--kb' : '--k3') + num(place[i], i * b + b / 2, y + f * 0.98, f, i === 1 ? '--kbt' : '--kt');
  });
  items.forEach((it, i) => {
    const s = Math.min(b * (i === 1 ? 1.02 : 0.8), h * (i === 1 ? 0.46 : 0.34));
    out += use(it, i * b + b / 2 - s / 2, h * tops[i] - s * (it === 'gem' ? 0.9 : 0.95), s);
  });
  return out;
}

/* The same race from above: three lanes and a finish line. */
function artLanes(w, h) {
  const l = h / 3, q = l / 3, s = l * 0.84, x = [0.44, 0.6, 0.24];
  let out = ['--k2', '--k3', '--k2'].map((c, i) => box(0, i * l, w, l + 1, c)).join('');
  for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) out += box(w * 0.82 + c * q, r * q, q + 0.5, q + 0.5, (r + c) % 2 ? '--k' : '--o-card');
  x.forEach((p, i) => { out += box(0, i * l + l * 0.42, w * p, l * 0.16, i === 1 ? '--kb' : '--k'); });
  ['gem', 'star', 'clover'].forEach((it, i) => { out += use(it, w * x[i] - s * 0.3, i * l + (l - s) / 2, s); });
  return out;
}

/* Which picture goes on which piece. No two pieces of a campaign share one. */
const ART = {
  mission: { phone: (w, h) => artReels(w, h), email: artFigures, banner: (w, h) => artOne('bell', w, h, 0.98, 0.56, 0.56, 12) },
  claim: { phone: artSteps, email: (w, h) => artCalendar(w, h, 5), banner: (w, h) => artOne('gift', w, h, 1.02, 0.6, 0.6, -10) },
  race: { phone: artPodium, email: artLanes, banner: (w, h) => artOne('cup', w, h, 1.02, 0.54, 0.6, 8) }
};
const frame = (w, h, inner) => `<svg class="art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;
const art = (how, piece, w, h) => frame(w, h, ART[how][piece](w, h));

const icon = (id) => `<svg class="ico" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><use href="#s-${id}"/></svg>`;
const check = '<svg class="ico tick" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M9 21 17 29 31 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- The pieces ---------- */

function progress(how) {
  if (how === 'mission') return `<div class="days three">
      <span class="day done">${check}<b>Day 1</b><i>Done</i></span>
      <span class="day now">${icon('star')}<b>Day 2</b><i>Today</i></span>
      <span class="day">${icon('coin')}<b>Day 3</b><i>Next</i></span></div>`;
  if (how === 'claim') return `<div class="days five">
      <span class="day done">${check}<b>1</b></span><span class="day done">${check}<b>2</b></span>
      <span class="day now">${icon('gem')}<b>3</b></span><span class="day">${icon('coin')}<b>4</b></span><span class="day">${icon('gift')}<b>5</b></span></div>`;
  return `<div class="race">
      <span style="--w:92%"><b>1</b><em></em></span><span style="--w:71%"><b>2</b><em></em></span>
      <span class="me" style="--w:58%"><b>3</b><em>You</em></span></div>`;
}

function phone(s) {
  const h = HOW[s.how];
  return `<div class="phone"><div class="screen">
      <div class="p-art">${art(s.how, 'phone', 390, 326)}<span class="island"></span></div>
      <div class="p-body">
        <p class="p-title">${h.title.join('<br>')}</p>
        ${progress(s.how)}
        <p class="p-reward">${icon('coin')}<span><b>${h.reward}</b> ${h.when}</span></p>
        <p class="p-btn">Choose a game</p>
        <p class="p-terms">18+. Terms apply.</p>
      </div></div></div>`;
}

function email(s) {
  const w = WHO[s.who], h = HOW[s.how];
  return `<div class="mail"><div class="m-in">
      <p class="m-subject">${icon('star')}<span><b>Your casino</b><br>${w.subject[s.how]}</span></p>
      <div class="m-art">${art(s.how, 'email', 640, 552)}</div>
      <div class="m-body">
        <p class="m-title">${h.title.join(' ')}</p>
        <p class="m-text">${w.hello} ${h.line}</p>
        <p class="p-btn">${h.button}</p>
        <p class="m-terms">18+. Terms apply. Unsubscribe.</p>
      </div></div></div>`;
}

function banner(s) {
  const h = HOW[s.how];
  return `<div class="banner"><div class="b-in">
      <div class="b-art">${art(s.how, 'banner', 420, 660)}</div>
      <p class="b-title">${h.title.join('<br>')}</p>
      <p class="b-text">${h.reward} ${h.when}</p>
      <p class="p-terms">18+. Terms apply.</p></div></div>`;
}

/* The plan. Rule: the audience and the split follow the first word, the cap follows the third. */
function plan(s) {
  const w = WHO[s.who], cap = CAP[s.cap];
  const groups = w.split
    ? `<div class="split" style="--a:${w.split[0]}fr;--b:${w.split[1]}fr;--c:${w.split[2]}fr">
        <span><b>${w.split[0]}%</b>${w.sizes[0]}<br>version A</span><span><b>${w.split[1]}%</b>${w.sizes[1]}<br>version B</span><span><b>${w.split[2]}%</b>${w.sizes[2]}<br>no offer</span></div>`
    : 'Two versions and a control group with no offer, drawn at random from your own player list';
  return `<dl class="plan-list">
      <div><dt>Players</dt><dd>${w.audience}</dd></div>
      <div class="wide"><dt>Groups</dt><dd>${groups}</dd></div>
      <div><dt>Budget cap</dt><dd>${cap}. The campaign stops at once when it is reached.</dd></div>
      <div><dt>Left out</dt><dd>Players on a break or self-exclusion</dd></div></dl>`;
}

/* The same plan in one line, next to the sentence. */
function outcome(s) {
  const w = WHO[s.who];
  return `${w.audience}. ${w.split ? `${w.split[0]}% see version A, ${w.split[1]}% version B and ${w.split[2]}% get no offer.` : 'Two versions and a group with no offer.'} Stops at <b>${CAP[s.cap]}</b>.`;
}

function verdict(s) {
  const right = WHO[s.who].example === s.how;
  if (!right) return { signed: true, word: 'No result yet.',
    text: `We only show a verdict where we have an example. ${s.who === 'new' ? 'For new players that is the three-day mission.' : s.who === 'quiet' ? 'For quiet players that is the five-day claim.' : 'For weekend regulars that is the race.'}`, fix: true };
  if (s.who === 'new' && s.cap === '2000') return { signed: true, word: 'Stopped at the cap.',
    text: 'This example spends $4,310 in 14 days. A cap of $2,000 ends it early, so there is no verdict on the money.' };
  if (s.who === 'new') return { signed: true, word: 'Keep.',
    text: '+$6,919 after rewards: $0.62 more per player than in the group with no offer, across 11,160 mission players. Likely between $2,200 and $11,600.' };
  if (s.who === 'quiet') return { signed: true, word: 'Not proven yet.',
    text: 'The likely range still includes zero, so nobody should call it a win.' };
  return { signed: false, word: 'Stop before launch.',
    text: 'The race would not earn back its prizes. The agent says so before any player sees it.' };
}

/* The same sentence with the agent that took care of each part. */
const AGENT = {
  str: ['Strategist', 'writes the hypothesis and the break-even'],
  ana: ['Analyst', 'finds where players leave'],
  exp: ['Experimenter', 'splits them at random and keeps a group with no offer'],
  des: ['Designer', 'designs it in your brand, in more than one version'],
  bui: ['Builder', 'assembles audience, rules, screens, emails and banners'],
  gua: ['Guardian', 'checks the live test daily and stops it at the cap'],
  con: ['Controller', 'compares net revenue with the control group and says keep, change or stop']
};
function team(s) {
  const part = (words, a) => `<span class="part"><span class="w">${words}</span> <span class="n"><span><b>${AGENT[a][0]}</b> ${AGENT[a][1]}</span></span></span> `;
  const w = WHO[s.who].parts, h = HOW[s.how].parts;
  return part('Bring back', 'str') + part(w[0][0], w[0][1]) + part(w[1][0], w[1][1]) + part(h[0], 'des') + part(h[1], 'bui') +
    part('and spend no more than ' + CAP[s.cap], 'gua') + part('Then report.', 'con');
}

/* ---------- 2. The page ---------- */

function start() {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  root.classList.add('js');

  /* Menu on phones */
  const head = $('.head'), menuBtn = $('.menu-btn'), nav = $('#nav');
  const setMenu = (open, back) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    head.classList.toggle('open', open);
    if (!open && back) menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && head.classList.contains('open')) setMenu(false, true); });
  document.addEventListener('click', (e) => { if (head.classList.contains('open') && !head.contains(e.target)) setMenu(false); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));

  /* The brief */
  const state = { who: 'new', how: 'mission', cap: '5000' };
  let signed = false;
  const picks = $$('.pick select');
  const slots = { phone: $('#made-phone'), email: $('#made-email'), banner: $('#made-banner'), plan: $('#made-plan'), team: $('#team-line') };
  const line = $('#outcome'), sheet = { box: $('.sheet'), launch: $('#s-launch'), cap: $('#s-cap'), who: $('#s-who') }, whoText = sheet.who.textContent;
  const say = $('#say');
  const signBtn = $('#sign'), paper = $('.paper'), vWord = $('#v-word'), vText = $('#v-text'), vFix = $('#v-fix');

  const ready = [vWord.textContent, vText.textContent];

  const pop = (box, delay) => {
    if (calm.matches || !box.animate) return;
    const ease = 'cubic-bezier(.2,.9,.25,1)';
    $$('.pop', box).forEach((el, i) => el.animate(
      [{ transform: 'translateY(14%) scale(.72)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 420, delay: delay + (i % 9) * 26, easing: ease, fill: 'backwards' }));
    $$('.p-title,.days,.race,.p-reward,.m-title,.m-text,.m-subject,.b-title,.b-text,dd', box).forEach((el, i) => el.animate(
      [{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 320, delay: delay + 60 + i * 40, easing: ease, fill: 'backwards' }));
  };

  const unsign = () => {
    signed = false;
    paper.classList.remove('is-signed', 'is-stopped');
    signBtn.textContent = 'Sign the launch';
    vWord.textContent = ready[0]; vText.textContent = ready[1]; vFix.hidden = true;
  };

  const make = (changed) => {
    const looks = changed !== 'cap';
    if (looks) {
      slots.phone.innerHTML = phone(state);
      slots.email.innerHTML = email(state);
      slots.banner.innerHTML = banner(state);
      pop(slots.phone, 0); pop(slots.email, 90); pop(slots.banner, 180);
    }
    slots.plan.innerHTML = plan(state);
    pop(slots.plan, looks ? 240 : 0);
    slots.team.innerHTML = team(state);
    line.innerHTML = outcome(state);
    if (!calm.matches && line.animate) line.animate(
      [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
    /* The launch sheet further down follows the sentence too. A plan the agent stops has nothing to sign. */
    const go = verdict(state).signed;
    sheet.launch.textContent = `${HOW[state.how].name}, two versions`;
    sheet.cap.textContent = CAP[state.cap];
    sheet.box.classList.toggle('no-go', !go);
    sheet.who.textContent = go ? whoText : 'Nothing to sign: the agent stops this one before launch';
    unsign();
    picks.forEach((p) => { p.previousElementSibling.textContent = p.selectedOptions[0].textContent; });
    say.textContent = `New campaign: ${HOW[state.how].text} for ${WHO[state.who].text}, cap ${CAP[state.cap]}. ${line.textContent} Phone screen, email, banner and plan are updated.`;
  };

  picks.forEach((p) => {
    p.value = state[p.name];
    p.addEventListener('change', () => { state[p.name] = p.value; make(p.name); });
  });

  signBtn.addEventListener('click', () => {
    if (signed) { unsign(); say.textContent = 'Signature removed.'; return; }
    const v = verdict(state);
    signed = true;
    paper.classList.add(v.signed ? 'is-signed' : 'is-stopped');
    signBtn.textContent = v.signed ? 'Remove the signature' : 'Back to the plan';
    vWord.textContent = v.word; vText.textContent = v.text; vFix.hidden = !v.fix;
    if (!calm.matches && vWord.animate) [vWord, vText].forEach((el, i) => el.animate(
      [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 420, delay: (v.signed ? 520 : 0) + i * 90, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }));
  });

  $('#to-sign').addEventListener('click', (e) => {
    e.preventDefault();
    paper.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: narrow.matches ? 'end' : 'center' });
    signBtn.focus({ preventScroll: true });
  });

  vFix.addEventListener('click', () => {
    state.how = WHO[state.who].example;
    picks.find((p) => p.name === 'how').value = state.how;
    make('how');
    signBtn.focus();
  });

  /* The casino style recolours every campaign piece on the page. */
  $$('input[name="skin"]').forEach((r) => {
    r.checked = r.value === 'night';
    r.addEventListener('change', () => {
      root.dataset.skin = r.value;
      ['phone', 'email', 'banner'].forEach((k, i) => pop(slots[k], i * 70));
    });
  });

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

if (typeof document !== 'undefined') start();
