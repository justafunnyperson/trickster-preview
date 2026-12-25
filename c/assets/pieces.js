/* Trickster site C: the finished pieces. Pure functions that return HTML, plus what makes them work on a page.
   The builder runs this file too: {{phone how="mission" day="1"}} in a page is T.piece.phone({ how: 'mission', day: 1 }).
   So nothing here may touch the document before it is called. Colours come from the casino style (data-skin). */
(() => {
  'use strict';
  const T = globalThis.T = globalThis.T || {};

  /* ---------- What the words of the brief mean ---------- */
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


  /* The three days as a ring: a finished day fills its third. */
  const RING = ['M204.8 28.0A150 150 0 0 1 317.2 222.7', 'M287.4 274.3A150 150 0 0 1 62.6 274.3', 'M32.8 222.7A150 150 0 0 1 145.2 28.0'];
  const ringSvg = (done = 2, item = 'gift') => `<svg viewBox="0 0 350 350" aria-hidden="true" focusable="false">${RING.map((d, i) => `<path d="${d}" fill="none" stroke="var(${i < done ? '--kb' : '--k3'})" stroke-width="34" stroke-linecap="round"/>`).join('')}<use href="#s-${item}" x="92" y="78" width="166" height="166"/></svg>`;

  /* Posters of the twelve mechanics: [casino style, width, height, drawing] */
  const MECH = {
    missions: ['night', 615, 415, '<rect width="615" height="415" fill="var(--k)"/><rect y="220" width="206" height="196" fill="var(--k2)"/><rect x="205" y="150" width="206" height="266" fill="var(--k3)"/><rect x="410" y="80" width="206" height="336" fill="var(--kb)"/><use href="#s-clover" x="14" y="66" width="178" height="178"/><use href="#s-star" x="210" y="2" width="196" height="196"/><use href="#s-coin" x="408" y="96" width="210" height="210"/><g class="num" font-size="44" text-anchor="middle" fill="var(--kt)"><text x="103" y="372">Day 1</text><text x="308" y="372">Day 2</text><text x="513" y="372" fill="var(--kbt)">Day 3</text></g>'],
    wheel: ['coral', 490, 500, '<rect width="490" height="500" fill="var(--k)"/><use href="#s-wheel" x="-10" y="130" width="560" height="560"/><path d="M236 108h68l-34 62z" fill="var(--kb)" stroke="var(--kb)" stroke-width="10" stroke-linejoin="round"/>'],
    claimer: ['mint', 370, 250, '<rect width="370" height="250" fill="var(--k)"/><rect x="-24" y="112" width="84" height="100.8" rx="13.4" fill="var(--kb)"/><path d="M1.1 150.6l11.7 11.7 21.8-25.2" fill="none" stroke="var(--kbt)" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/><text x="18" y="201.0" text-anchor="middle" font-size="20.1" class="num" fill="var(--kbt)">2</text><rect x="70" y="112" width="84" height="100.8" rx="13.4" fill="var(--kb)"/><path d="M95.2 150.6l11.7 11.7 21.8-25.2" fill="none" stroke="var(--kbt)" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/><text x="112" y="201.0" text-anchor="middle" font-size="20.1" class="num" fill="var(--kbt)">3</text><rect x="164" y="112" width="84" height="100.8" rx="13.4" fill="var(--k2)"/><use href="#s-gem" x="177.4" y="120.4" width="57.1" height="57.1"/><text x="206" y="201.0" text-anchor="middle" font-size="20.1" class="num" fill="var(--kt)">4</text><rect x="258" y="112" width="84" height="100.8" rx="13.4" fill="var(--k2)"/><use href="#s-gift" x="271.4" y="120.4" width="57.1" height="57.1"/><text x="300" y="201.0" text-anchor="middle" font-size="20.1" class="num" fill="var(--kt)">5</text><rect x="352" y="112" width="84" height="100.8" rx="13.4" fill="var(--k2)"/><use href="#s-coin" x="365.4" y="120.4" width="57.1" height="57.1"/><text x="394" y="201.0" text-anchor="middle" font-size="20.1" class="num" fill="var(--kt)">6</text>'],
    piggy: ['sky', 370, 250, '<rect width="370" height="250" fill="var(--k)"/><use href="#s-coin" x="206" y="-22" width="92" height="92" transform="rotate(12 252 24)"/><use href="#s-pig" x="118" y="46" width="232" height="232"/>'],
    tournaments: ['steelf', 370, 500, '<rect width="370" height="500" fill="var(--k)"/><rect y="372" width="124" height="130" fill="var(--k3)"/><rect x="123" y="318" width="124" height="190" fill="var(--kb)"/><rect x="246" y="410" width="126" height="100" fill="var(--k3)"/><use href="#s-card" x="12" y="268" width="104" height="104"/><use href="#s-cup" x="107" y="164" width="156" height="156"/><use href="#s-gem" x="262" y="318" width="96" height="96"/><g class="num" font-size="54" text-anchor="middle"><text x="62" y="446" fill="var(--kt)">2</text><text x="185" y="402" fill="var(--kbt)">1</text><text x="309" y="474" fill="var(--kt)">3</text></g>'],
    lootboxes: ['inkf', 490, 250, '<rect width="490" height="250" fill="var(--k)"/><use href="#s-gem" x="214" y="-4" width="96" height="96" transform="rotate(-16 262 44)"/><use href="#s-star" x="316" y="-24" width="96" height="96" transform="rotate(10 364 24)"/><use href="#s-coin" x="402" y="10" width="88" height="88" transform="rotate(12 446 54)"/><use href="#s-chest" x="222" y="58" width="250" height="250"/>'],
    banners: ['coral', 615, 250, '<rect width="615" height="250" fill="var(--k)"/><rect x="290" y="34" width="360" height="136" rx="20" fill="var(--kb)"/><use href="#s-clover" x="498" y="20" width="150" height="150" transform="rotate(10 573 95)"/><rect x="318" y="66" width="150" height="18" rx="9" fill="#fff"/><rect x="318" y="96" width="104" height="18" rx="9" fill="#fff"/><rect x="290" y="190" width="108" height="90" rx="16" fill="var(--k3)"/><rect x="412" y="190" width="108" height="90" rx="16" fill="var(--k3)"/><rect x="534" y="190" width="108" height="90" rx="16" fill="var(--k3)"/>'],
    gives: ['night', 370, 250, '<rect width="370" height="250" fill="var(--k)"/><rect x="222" width="148" height="250" fill="var(--k2)"/><use href="#s-gift" x="150" y="42" width="214" height="214" transform="rotate(-8 257 149)"/>'],
    coinflip: ['mint', 370, 250, '<rect width="370" height="250" fill="var(--k)"/><rect x="185" width="185" height="250" fill="var(--k3)"/><g transform="translate(270 108) rotate(-16)"><ellipse rx="96" ry="34" cy="14" fill="var(--o-gold-d)"/><ellipse rx="96" ry="34" fill="var(--o-gold)"/><ellipse rx="72" ry="23" fill="none" stroke="var(--o-gold-d)" stroke-width="6"/></g><use href="#s-coin" x="62" y="96" width="170" height="170"/>'],
    jackpots: ['night', 370, 500, '<rect width="370" height="500" fill="var(--k2)"/><g><use href="#s-coin" x="-14" y="410" width="118" height="118"/><use href="#s-coin" x="78" y="410" width="118" height="118"/><use href="#s-coin" x="170" y="410" width="118" height="118"/><use href="#s-coin" x="262" y="410" width="118" height="118"/><use href="#s-coin" x="32" y="346" width="118" height="118"/><use href="#s-coin" x="124" y="346" width="118" height="118"/><use href="#s-coin" x="216" y="346" width="118" height="118"/><use href="#s-coin" x="78" y="282" width="118" height="118"/><use href="#s-coin" x="170" y="282" width="118" height="118"/><use href="#s-coin" x="124" y="218" width="118" height="118"/></g>'],
    lock: ['steelf', 490, 250, '<rect width="490" height="250" fill="var(--k)"/><rect x="26" y="186" width="250" height="26" rx="13" fill="var(--k3)"/><rect x="26" y="186" width="165" height="26" rx="13" fill="var(--kb)"/><use href="#s-lock" x="262" y="14" width="226" height="226"/>'],
    shop: ['butter', 615, 250, '<rect width="615" height="250" fill="var(--k)"/><rect x="292" y="64" width="340" height="200" fill="var(--k3)"/><path d="M280 30h60v52a30 30 0 0 1-60 0z" fill="var(--o-red)"/><path d="M340 30h60v52a30 30 0 0 1-60 0z" fill="#fff"/><path d="M400 30h60v52a30 30 0 0 1-60 0z" fill="var(--o-red)"/><path d="M460 30h60v52a30 30 0 0 1-60 0z" fill="#fff"/><path d="M520 30h60v52a30 30 0 0 1-60 0z" fill="var(--o-red)"/><path d="M580 30h60v52a30 30 0 0 1-60 0z" fill="#fff"/><use href="#s-gift" x="306" y="126" width="96" height="96"/><use href="#s-coin" x="416" y="130" width="92" height="92"/><use href="#s-bell" x="522" y="126" width="96" height="96"/><rect x="292" y="220" width="340" height="14" fill="var(--kb)"/>']
  };

  /* ---------- Scenes: a picture that fills its box ---------- */
  const SCENE = {
    reels: (w, h, o) => artReels(w, h, +(o.day ?? 1)), days: artDays, figures: artFigures, podium: artPodium, lanes: artLanes, steps: artSteps,
    calendar3: (w, h) => artCalendar(w, h, 3), calendar5: (w, h) => artCalendar(w, h, 5), ticket: (w, h) => artTicket(w, h),
    bell: (w, h) => artOne('bell', w, h, 0.98, 0.56, 0.56, 12), gift: (w, h) => artOne('gift', w, h, 1.02, 0.6, 0.6, -10), cup: (w, h) => artOne('cup', w, h, 1.02, 0.54, 0.6, 8),
    star: (w, h) => artOne('star', w, h, 0.86, 0.6, 0.62, -9), coin: (w, h) => artOne('coin', w, h, 0.98, 0.58, 0.6, 0), chest: (w, h) => artOne('chest', w, h, 0.9, 0.55, 0.6, 0),
    pig: (w, h) => artOne('pig', w, h, 0.9, 0.55, 0.62, 0), locked: (w, h) => artOne('lock', w, h, 0.9, 0.55, 0.62, 0), spin: (w, h) => artOne('wheel', w, h, 1.2, 0.5, 0.86, 0),
  };
  const frame = (w, h, inner, cls = 'art') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;
  T.scene = (name, w = 640, h = 480, o = {}) => {
    if (MECH[name]) { const [, mw, mh, inner] = MECH[name]; return frame(mw, mh, inner, o.cls || 'art'); }
    if (!SCENE[name]) throw new Error(`no scene "${name}". Known: ${[...Object.keys(SCENE), ...Object.keys(MECH)].join(', ')}`);
    return frame(w, h, SCENE[name](+w, +h, o), o.cls || 'art');
  };

  /* Which picture goes on which piece. No two pieces of a campaign share one. */
  const ART = { mission: { phone: 'reels', email: 'figures', banner: 'bell' }, claim: { phone: 'steps', email: 'calendar5', banner: 'gift' }, race: { phone: 'podium', email: 'lanes', banner: 'cup' } };

  const icon = (id) => `<svg class="ico" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><use href="#s-${id}"/></svg>`;
  const check = '<svg class="ico tick" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M9 21 17 29 31 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const lines = (s) => String(s).split('|').join('<br>');
  const flat = (s) => String(s).replace(/\|/g, ' ').replace(/<[^>]+>/g, '');
  const how = (o) => { const h = HOW[o.how || 'mission']; if (!h) throw new Error(`how="${o.how}". Use ${Object.keys(HOW).join(', ')}`); return h; };
  const who = (o) => { const w = WHO[o.who || 'new']; if (!w) throw new Error(`who="${o.who}". Use ${Object.keys(WHO).join(', ')}`); return w; };
  const skin = (o) => o.skin ? ` data-skin="${o.skin}"` : '';
  const img = (o, text) => o.label === '' ? ' aria-hidden="true"' : ` role="img" aria-label="${(o.label || text).replace(/"/g, '&quot;')}"`;
  const yes = (v) => v === true || v === 'yes' || v === 'true' || v === '1';

  /* ---------- Progress ---------- */
  function track(o) {
    const kind = o.how || 'mission', done = +(o.day ?? 1);
    if (kind === 'mission') return `<div class="days three">${[1, 2, 3].map((d) => d <= done ? `<span class="day done">${check}<b>Day ${d}</b><i>Done</i></span>`
      : `<span class="day${d === done + 1 ? ' now' : ''}">${icon(d === 3 ? 'coin' : 'star')}<b>Day ${d}</b><i>${d === done + 1 ? 'Today' : 'Next'}</i></span>`).join('')}</div>`;
    if (kind === 'claim') { const n = +(o.day ?? 2), it = ['star', 'clover', 'gem', 'coin', 'gift'];
      return `<div class="days five">${it.map((x, i) => `<span class="day${i < n ? ' done' : i === n ? ' now' : ''}">${i < n ? check : icon(x)}<b>${i + 1}</b></span>`).join('')}</div>`; }
    return `<div class="race"><span style="--w:92%"><b>1</b><em></em></span><span style="--w:71%"><b>2</b><em></em></span><span class="me" style="--w:58%"><b>3</b><em>You</em></span></div>`;
  }

  /* ---------- The pieces ---------- */
  const P = T.piece = {};
  const add = (name, takes, fn) => { fn.takes = takes; P[name] = fn; };

  add('phone', ['how', 'version', 'day', 'art', 'title', 'reward', 'when', 'button', 'terms', 'skin', 'label', 'inner', 'item'], (o = {}) => {
    const h = how(o), ring = o.version === 'b', title = o.title ?? (ring ? 'Three days,|one reward' : h.title.join('|')), done = +(o.day ?? (ring ? 2 : 1));
    const reward = o.reward ?? h.reward, when = o.when ?? (o.reward ? '' : h.when), item = o.item || 'coin';
    const rest = (reward ? `<p class="p-reward">${icon(item)}<span><b>${reward}</b> ${when}</span></p>` : '') + (o.button === '' ? '' : `<p class="p-btn">${o.button ?? 'Choose a game'}</p>`) + `<p class="p-terms">${o.terms ?? '18+. Terms apply.'}</p>`;
    const words = `A player’s phone. ${flat(title)}. ${flat(reward)} ${flat(when)}`.trim() + '.';
    if (ring) return `<div class="phone"${skin(o)}${img(o, words)}><div class="screen b"><div class="p-body"><span class="island"></span><p class="p-title">${lines(title)}</p>
      ${o.inner ?? `<div class="ring">${ringSvg(done)}</div><p class="p-count"><b>${['No day is done yet.', 'One day is done.', 'Two days are done.', 'All three days are done.'][done]}</b> ${['Three to go.', 'Two to go.', 'One to go.', ''][done]}</p>`}${rest}</div></div></div>`;
    return `<div class="phone"${skin(o)}${img(o, words)}><div class="screen"><div class="p-art">${T.scene(o.art || ART[o.how || 'mission'].phone, 390, 326, { day: done })}<span class="island"></span></div>
      <div class="p-body"><p class="p-title">${lines(title)}</p>${o.inner ?? track(o)}${rest}</div></div></div>`;
  });

  /* What a player in the group with no offer sees: the lobby he always sees, with no colour */
  add('lobby', ['label', 'title'], (o = {}) => `<div class="phone plain"${img(o, 'A player’s phone with the usual lobby and no offer.')}><div class="screen"><span class="island"></span><p class="p-title">${o.title || 'Lobby'}</p><div class="games">${
    ['cherry', 'bell', 'card', 'lemon', 'gem', 'star', 'clover', 'coin'].map((x) => `<span>${icon(x)}</span>`).join('')}</div></div></div>`);

  add('email', ['how', 'who', 'art', 'subject', 'title', 'text', 'button', 'solid', 'day', 'skin', 'label', 'inner', 'from'], (o = {}) => {
    const h = how(o), w = who(o), title = o.title ?? h.title.join(' '), subject = o.subject ?? w.subject[o.how || 'mission'];
    const art = o.art === 'none' ? '' : `<div class="m-art">${T.scene(o.art || ART[o.how || 'mission'].email, 640, yes(o.solid) ? 400 : 552)}</div>`;
    return `<div class="mail${yes(o.solid) ? ' solid' : ''}"${skin(o)}${img(o, `An email from your casino. ${flat(subject)}. ${flat(title)}.`)}><div class="m-in">
      <p class="m-subject">${icon('star')}<span><b>${o.from || 'Your casino'}</b><br>${subject}</span></p>${art}
      <div class="m-body"><p class="m-title">${lines(title)}</p>${o.inner ?? (o.day !== undefined ? track(o) : '')}<p class="m-text">${o.text ?? `${w.hello} ${h.line}`}</p>${o.button === '' ? '' : `<p class="p-btn">${o.button ?? h.button}</p>`}<p class="m-terms">18+. Terms apply. Unsubscribe.</p></div></div></div>`;
  });

  /* The banner stands (420 x 900, or as high as its box). The strip lies (900 x 300). */
  add('banner', ['how', 'art', 'title', 'text', 'skin', 'label'], (o = {}) => {
    const h = how(o), title = o.title ?? h.title.join('|'), text = o.text ?? `${h.reward} ${h.when}`;
    return `<div class="banner"${skin(o)}${img(o, `A banner. ${flat(title)}. ${flat(text)}.`)}><div class="b-in"><div class="b-art">${T.scene(o.art || ART[o.how || 'mission'].banner, 420, 660)}</div><p class="b-title">${lines(title)}</p><p class="b-text">${text}</p><p class="p-terms">18+. Terms apply.</p></div></div>`;
  });
  add('strip', ['how', 'art', 'title', 'text', 'skin', 'label'], (o = {}) => {
    const h = how(o), title = o.title ?? h.title.join(' '), text = o.text ?? `${h.reward} ${h.when}`;
    return `<div class="strip"${skin(o)}${img(o, `A banner. ${flat(title)}. ${flat(text)}.`)}><div class="s-in"><div class="s-words"><p class="b-title">${lines(title)}</p><p class="b-text">${text}</p><p class="p-terms">18+. Terms apply.</p></div><div class="b-art">${T.scene(o.art || ART[o.how || 'mission'].banner, 420, 420)}</div></div></div>`;
  });

  add('ticket', ['value', 'text', 'item', 'turn', 'skin', 'label'], (o = {}) => {
    const v = o.value ?? '10', t = o.text ?? 'free spins';
    return `<div class="ticket"${skin(o)}${img(o, `A ticket: ${v} ${t}.`)}><svg viewBox="0 0 400 200" focusable="false"${o.turn ? ` style="rotate:${o.turn}deg"` : ''}>
      <path d="M14 0H246a26 26 0 0 0 26 26V174a26 26 0 0 0-26 26H14A14 14 0 0 1 0 186V14A14 14 0 0 1 14 0Z" fill="var(--o-gold-l)"/><path d="M298 0H386A14 14 0 0 1 400 14V186A14 14 0 0 1 386 200H298a26 26 0 0 0-26-26V26a26 26 0 0 0 26-26Z" fill="var(--o-red)"/>
      <path d="M272 36V170" stroke="var(--o-gold-l)" stroke-width="6" stroke-dasharray="10 9"/><text x="22" y="${v.length > 3 ? 122 : 134}" font-size="${v.length > 3 ? Math.round(400 / v.length) : 142}" class="num" fill="var(--o-ink)">${v}</text><text x="25" y="176" font-size="36" class="num" fill="var(--o-ink)">${t}</text>
      <use href="#s-${o.item || 'coin'}" x="294" y="58" width="84" height="84"/></svg></div>`;
  });

  /* The progress row alone. how="mission" (three days) or "claim" (five) */
  add('days', ['how', 'day', 'skin', 'label'], (o = {}) => `<div class="days-box"${skin(o)}${img(o, o.how === 'claim' ? `Five days, ${o.day ?? 2} done.` : `Three days, ${o.day ?? 1} done.`)}>${track(o)}</div>`);

  add('object', ['name', 'skin'], (o = {}) => `<svg class="ico" viewBox="0 0 200 200" aria-hidden="true" focusable="false"${skin(o)}><use href="#s-${o.name || 'coin'}"/></svg>`);
  add('scene', ['name', 'w', 'h', 'day', 'cls'], (o = {}) => T.scene(o.name, o.w, o.h, o));

  /* ---------- Documents ---------- */
  /* Rule: the audience and the split follow the first word, the cap follows the third. */
  const CAPS = (c) => CAP[c] || (/^\d+$/.test(c) ? '$' + Number(c).toLocaleString('en-US') : c);
  add('planList', ['who', 'cap', 'players', 'split', 'sizes', 'left', 'length', 'names'], (o = {}) => {
    const w = who(o), split = o.split ? String(o.split).split('/').map(Number) : o.players ? null : w.split, sizes = o.sizes ? o.sizes.split('/') : o.split ? null : w.sizes;
    const names = (o.names || 'version A/version B/no offer').split('/').slice(-(split ? split.length : 3));
    const groups = split ? `<div class="split" style="${split.map((n, i) => `--${'abc'[i]}:${n}fr`).join(';')}">${split.map((n, i) => `<span${i === split.length - 1 ? ' class="none"' : ''}><b>${n}%</b>${sizes ? `${sizes[i]}<br>` : ''}${names[i]}</span>`).join('')}</div>`
      : 'Two versions and a control group with no offer, drawn at random from your own player list';
    return `<dl class="plan-list"><div><dt>Players</dt><dd>${o.players || w.audience}</dd></div><div class="wide"><dt>Groups</dt><dd>${groups}</dd></div>${o.length ? `<div><dt>Length</dt><dd>${o.length}</dd></div>` : ''}
      <div><dt>Budget cap</dt><dd>${CAPS(o.cap || '5000')}. The campaign stops at once when it is reached.</dd></div><div><dt>Left out</dt><dd>${o.left || 'Players on a break or self-exclusion'}</dd></div></dl>`;
  });
  /* note="Example data" stands under the title, so that the label stays beside the figures on every screen */
  const note = (o) => o.note ? `<p class="example sh-note">${o.note}</p>` : '';
  add('plan', [...P.planList.takes, 'title', 'note', 'inner'], (o = {}) => `<div class="sheet"><div class="sh-in"><p class="sh-title">${o.title || 'The test plan'}</p>${note(o)}${P.planList(o)}${o.inner || ''}</div></div>`);

  /* One page, money first. Without money="" the page starts with the verdict. rows="name:value|*sum:value" */
  add('report', ['title', 'note', 'money', 'low', 'high', 'word', 'text', 'rows', 'inner'], (o = {}) => {
    const usd = (v) => (v < 0 ? '\u2212$' : '$') + Math.abs(v).toLocaleString('en-US');
    const example = o.money === undefined, money = o.money ?? '+$6,919', at = +String(money).replace(/[^\d.\u2212-]/g, '').replace('\u2212', '-'), low = +(o.low ?? (example ? 2200 : NaN)), high = +(o.high ?? (example ? 11600 : NaN));
    let range = '';
    if (Number.isFinite(low) && Number.isFinite(high)) {
      const a = Math.min(0, low), b = Math.max(0, high), pc = (v) => `${(((v - a) / (b - a)) * 100).toFixed(2)}%`;
      range = `<div class="r-range" role="img" aria-label="Likely range from ${usd(low)} to ${usd(high)}. ${low > 0 ? 'The whole range is above zero.' : high < 0 ? 'The whole range is below zero.' : 'The range includes zero.'}"><i class="r-band" style="left:${pc(low)};right:calc(100% - ${pc(high)})"></i><i class="r-zero" style="left:${pc(0)}"></i><i class="r-dot" style="left:${pc(at)}"></i></div><p class="r-ends"><span>Likely ${usd(low)} to ${usd(high)}</span></p>`;
    }
    const rows = (o.rows ?? (example ? 'With the mission:$18.40|Group with no offer:$17.78|*Difference:+$0.62|Spent, of $5,000:$4,310' : '')).split('|').filter(Boolean).map((r) => { const i = r.lastIndexOf(':'), sum = r[0] === '*'; return `<tr${sum ? ' class="sum"' : ''}><th scope="row">${r.slice(sum ? 1 : 0, i)}</th><td>${r.slice(i + 1)}</td></tr>`; }).join('');
    return `<div class="sheet"><div class="sh-in"><p class="sh-title">${o.title || 'Three-day mission, report after 14 days'}</p>${note(o)}${money ? `<p class="r-money">${money}</p>` : ''}${range}
      <div class="r-body${rows ? '' : ' one'}"><div><p class="r-word">${o.word || 'Keep.'}</p><p class="r-text">${o.text || '$0.62 more per player, after rewards, than in the group with no offer, across 11,160 mission players.'}</p></div>${rows ? `<table class="r-table"><caption>Net revenue per player, after rewards</caption><tbody>${rows}</tbody></table>` : ''}</div>${o.inner || ''}</div></div>`;
  });

  const INK = 'M14 84C40 30 66 8 74 22 84 42 34 104 44 106 60 108 88 50 100 52 110 54 84 92 98 92 112 92 124 58 136 58 146 58 128 90 142 90 158 90 176 20 194 14 208 10 168 100 184 102 198 104 210 66 224 66 238 66 214 98 232 98 256 98 262 60 280 62 292 64 268 96 288 96 320 96 340 70 408 58';
  add('signature', ['by', 'signed', 'id'], (o = {}) => `<div class="signature${yes(o.signed ?? true) ? ' is-signed' : ''}"${o.id ? ` id="${o.id}"` : ''}><div class="ink" aria-hidden="true"><div><svg viewBox="0 0 420 120" focusable="false"><path d="${INK}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div><p class="sig-by">${o.by ?? 'Signed by a named person on your team'}</p></div>`);

  /* ---------- Words you can change ---------- */
  /* {{pick name="who" label="Who to bring back" options="new:new players|quiet:players who went quiet"}} inside <p class="brief"> */
  add('pick', ['name', 'label', 'options', 'value'], (o = {}) => {
    if (!o.name || !o.options || !o.label) throw new Error('needs name, label and options="key:words|key:words"');
    const all = o.options.split('|').map((x) => { const i = x.indexOf(':'); return i < 0 ? [x, x] : [x.slice(0, i), x.slice(i + 1)]; }), cur = all.find((x) => x[0] === o.value) || all[0];
    return `<span class="pick"><span class="pick-t">${cur[1]}</span><select name="${o.name}" aria-label="${o.label}">${all.map(([k, t]) => `<option value="${k}"${k === cur[0] ? ' selected' : ''}>${t}</option>`).join('')}</select></span>`;
  });
  add('skins', ['name', 'legend', 'value'], (o = {}) => `<fieldset class="skins js-only"><legend>${o.legend || 'Casino style'}</legend>${['night', 'coral', 'mint'].map((s) => `<label class="${s}"><input type="radio" name="${o.name || 'skin'}" value="${s}"${s === (o.value || 'night') ? ' checked' : ''}><span>${icon('coin')}${s[0].toUpperCase() + s.slice(1)}</span></label>`).join('')}</fieldset>`);

  /* ---------- In the browser only ---------- */
  T.use = { art: (h, piece, w, hh) => T.scene(ART[h][piece], w, hh), icon, check, WHO, HOW, CAP };

  const ease = 'cubic-bezier(.2,.9,.25,1)';
  const POP = '.p-title,.days,.race,.p-reward,.p-count,.m-title,.m-text,.m-subject,.b-title,.b-text,.sh-title,.plan-list dd,.r-money,.r-word,.r-table tr';
  /* T.pop(box, delay): the parts of a new piece arrive one after the other. Nothing moves with reduced motion. */
  T.pop = (box, delay = 0) => {
    if (T.reduced?.matches || !box.animate) return;
    box.querySelectorAll('.pop').forEach((el, i) => el.animate([{ transform: 'translateY(14%) scale(.72)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: delay + (i % 9) * 26, easing: ease, fill: 'backwards' }));
    box.querySelectorAll(POP).forEach((el, i) => el.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: delay + 60 + Math.min(i, 10) * 40, easing: ease, fill: 'backwards' }));
  };
  /* T.brief(el, (words, changed, byUser) => {}): el holds one or more {{pick}}. words = { who: 'new', … }. Returns { words, set(name, value) } */
  T.brief = (el, on) => {
    const all = [...el.querySelectorAll('.pick select')], show = (p) => { p.previousElementSibling.textContent = p.selectedOptions[0].textContent; };
    const words = () => Object.fromEntries(all.map((p) => [p.name, p.value]));
    for (const p of all) {
      p.autocomplete = 'off';   /* the Back button must not bring back a choice the page does not show */
      const first = [...p.options].find((x) => x.defaultSelected) || p.options[0]; p.value = first.value; show(p);   /* a reload keeps old choices, the page does not */
      p.addEventListener('change', () => { show(p); on?.(words(), p.name, true); });
    }
    on?.(words(), '', false);
    return { get words() { return words(); }, set(name, v) { const p = all.find((x) => x.name === name); p.value = v; show(p); on?.(words(), name, false); } };
  };
  /* T.sign(el, true, 'Signed by Anna'): writes or removes the signature */
  T.sign = (el, signed, by) => { el.classList.toggle('is-signed', signed); if (by !== undefined) el.querySelector('.sig-by').textContent = by; };
  /* The skin switch works by itself: it dresses the nearest [data-skin-scope], or the whole page. T.skins(fn) hears the changes. */
  const heard = [];
  T.skins = (fn) => heard.push(fn);
  if (typeof document !== 'undefined') document.addEventListener('change', (e) => {
    const box = e.target.closest?.('.skins'); if (!box) return;
    (box.closest('[data-skin-scope]') || document.documentElement).dataset.skin = e.target.value;
    heard.forEach((f) => f(e.target.value));
  });
})();
