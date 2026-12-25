/* Trickster site C: one finished player's screen for each of the twelve mechanics, and the two that stand between them in a chain.
   SCREENS.wheel.html('coral', { won: 1 }) returns HTML. Styles: screens.css (it uses the casino styles of pieces.css, so T.piece must be there).
   A screen takes its size from its box, 160 to 900px wide. In every state: frame: false = no phone around it, label: '' = hidden from screen readers.
     missions    done 0-3, gives: wheel           lootboxes  open: null or a prize, for example '10 spins'
     wheel       won: null or 0-4, key: true      banners    who: new, mission, claim, gems, break
     claimer     day 1-5, claimed                 gives      claimed
     piggy       saved, target                    coinflip   side: heads or tails, result: null, heads or tails
     tournaments joined                           jackpots   pot, pots: 1 or 4
     lock        keys 0-3, hidden                 shop       gems, got: name of an item
   SCREENS_MORE.trio.html('', { k: 'wheel' }): one picture across three casinos, each with its own type, corners and tone (wheel, missions, lootboxes, gives; 330 to 1700px wide).
   Example values throughout: the page prints "Example data" beside them.
   Ready HTML for a page without a script: write <!--sx wheel coral {"won":1}--><!--/sx--> and run  node src/assets/screens.js src/pages/<page>.html  */
(() => {
  'use strict';
  const svg = (w, h, inner, cls = '', fit = 'xMidYMid meet') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const obj = (id, x, y, s, turn = 0) => `<g${turn ? ` transform="rotate(${turn} ${x + s / 2} ${y + s / 2})"` : ''}><svg class="pop" x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 200 200" overflow="visible"><use href="#s-${id}"/></svg></g>`;
  const ico = (id, cls = '') => `<svg class="sx-i ${cls}" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><use href="#s-${id}"/></svg>`;
  const tick = '<svg class="sx-i sx-tick" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M9 21 17 29 31 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const btn = (t) => `<p class="sx-b">${t}</p>`;
  /* the age and the condition that matters here; a very small screen has the short form */
  const terms = (t = 'Terms apply.') => `<p class="sx-c">18+. ${t === 'Terms apply.' ? t : `<span class="m">${t}</span><span class="s">Terms apply.</span>`}</p>`;
  const usd = (n) => '$' + Number(n).toLocaleString('en-US');
  const WORD = ['No', 'One', 'Two', 'Three', 'Four', 'Five'];

  const wrap = (key, skin, s, says, inner) => `<div class="sx sx-${key}${s.frame === false ? '' : ' fr'}" data-skin="${skin}"${s.label === '' ? ' aria-hidden="true"' : ` role="img" aria-label="${(s.label || `A player’s screen. ${says}`).replace(/"/g, '&quot;')}"`}><div class="sx-s">${inner}</div></div>`;

  /* ---------- Fortune wheel: a slice is as wide as its chance ---------- */
  const PRIZES = [['5', 'spins', 40, '--o-red', '#fff'], ['$2', '', 30, '--o-card', '#0F2036'], ['Box', '', 15, '--o-gold', '#0F2036'], ['10', 'spins', 10, '--o-gem-d', '#0F2036'], ['$5', '', 5, '--o-card', '#0F2036']];
  const prizes = (key) => PRIZES.map((p) => key && p[0] === 'Box' ? ['Key', '', ...p.slice(2)] : p);
  function wheel(won = null, key = false, cx = 195, cy = 222, r = 196) {
    const list = prizes(key), at = (deg, q) => [cx + q * Math.sin(deg * Math.PI / 180), cy - q * Math.cos(deg * Math.PI / 180)].map((v) => v.toFixed(1)).join(' ');
    let a = 0, mids = [], out = '';
    for (const [big, small, share, fill, ink] of list) {
      const b = a + share * 3.6, mid = (a + b) / 2, size = share < 8 ? 25 : share < 12 ? 34 : share < 20 ? 38 : 62, y = cy - r * (share < 20 ? .77 : .62); mids.push(mid);
      out += `<path d="M${cx} ${cy}L${at(a, r)}A${r} ${r} 0 ${share > 50 ? 1 : 0} 1 ${at(b, r)}Z" fill="var(${fill})"/><g transform="rotate(${mid} ${cx} ${cy})" class="num" text-anchor="middle" fill="${ink}"><text x="${cx}" y="${y + size * .35}" font-size="${size}">${big}</text>${small ? `<text x="${cx}" y="${y + size * .35 + (share < 20 ? 19 : 27)}" font-size="${share < 20 ? 18 : 25}">${small}</text>` : ''}</g>`;
      a = b;
    }
    let pins = ''; for (let i = 0; i < 20; i++) { const [x, y] = at(i * 18, r + 13).split(' '); pins += `<circle cx="${x}" cy="${y}" r="4.6" fill="var(--o-gold-l)"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="var(--o-gold-d)"/>${pins}<g class="sx-turn" data-mids="${mids.map((m) => m.toFixed(1)).join(' ')}" style="transform-origin:${cx}px ${cy}px;transform:rotate(${(won === null ? 36 : -mids[won]).toFixed(1)}deg)">${out}</g>
      <circle cx="${cx}" cy="${cy}" r="34" fill="var(--o-gold)"/><path d="M${cx} ${cy - 34}a34 34 0 0 1 0 68z" fill="var(--o-gold-d)"/><path d="M${cx - 25} ${cy - r - 30}h50l-25 58z" fill="var(--o-ink)" stroke="var(--o-card)" stroke-width="7" stroke-linejoin="round"/>`;
  }

  /* ---------- Games in the lobby ---------- */
  const GAME = {
    Slots: ['--k3', obj('cherry', 26, 14, 148)], Roulette: ['--k2', obj('wheel', 30, 18, 140)], Blackjack: ['--k3', obj('card', 28, 12, 144)],
    Crash: ['--k2', '<path d="M-4 168C60 166 118 128 138 62" fill="none" stroke="var(--o-gold)" stroke-width="16" stroke-linecap="round"/><path d="M152 18 172 78 112 62Z" fill="var(--o-red)" stroke="var(--o-red)" stroke-width="10" stroke-linejoin="round"/>'],
    Bingo: ['--k3', '<circle cx="100" cy="92" r="70" fill="var(--o-red)"/><path d="M100 22a70 70 0 0 1 0 140 90 90 0 0 0 0-140Z" fill="var(--o-red-d)"/><circle cx="94" cy="90" r="38" fill="var(--o-card)"/><text x="94" y="108" text-anchor="middle" font-size="52" class="num" fill="#0F2036">7</text>'],
    Football: ['--k2', '<circle cx="100" cy="92" r="70" fill="var(--o-card)"/><path d="M100 60 131 82 119 118H81L69 82ZM100 60V22M131 82 166 72M119 118 141 148M81 118 59 148M69 82 34 72" fill="#0F2036" stroke="#0F2036" stroke-width="8" stroke-linejoin="round"/>']
  };
  const tile = (n) => `<span class="sx-g" style="background:var(${GAME[n][0]})">${svg(200, 184, GAME[n][1])}<b>${n}</b></span>`;

  const RACE = [['1', 'Player A', 120], ['2', 'Player B', 64], ['3', 'Player C', 38], ['4', 'You', 21], ['5', 'Player D', 12]];
  const CLAIM = [['1 spin', 'star'], ['2 spins', 'clover'], ['3 spins', 'gem'], ['5 spins', 'coin'], ['A box', 'gift']];
  const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];
  const BOX = [['5 spins', 45], ['$2', 35], ['10 spins', 15], ['$5', 5]];
  const HINT = {
    mission: ['Day 3|is open', 'Finish it for 10 free spins.', 'Play today', 'star', '--k', 62], new: ['Play on|three days', '10 free spins after Day 3.', 'See the mission', 'coin'],
    claim: ['3 spins|are waiting', 'Third day in a row.', 'Claim', 'gift'], gems: ['You have|400 gems', 'Choose a reward in the shop.', 'Open the shop', 'gem'], break: null
  };
  const GOODS = [['10 free spins', 200, 'cherry'], ['$5 bonus', 350, 'coin'], ['Mystery box', 500, 'chest'], ['Race entry', 150, 'cup']];
  const GOALS = ['Finish a mission', 'Claim on five days', 'Try a new game'];
  const key = '<g fill="none" stroke="var(--o-gold)" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="62" r="36" stroke-width="24"/><path d="M100 98V186M100 146H132M100 180H140" stroke-width="22"/></g>';

  const S = {
    missions: { name: 'Missions', status: 'Live', skin: 'night', line: 'A few clear tasks with a reward at the end.', draw(skin, s) {
      const done = +(s.done ?? 1), it = ['clover', 'star', 'coin'];
      return wrap('missions', skin, s, `Play on three days. ${done ? `${WORD[done]} of three days done.` : ''} ${s.gives === 'wheel' ? 'One spin of the wheel is ready.' : '10 free spins after Day 3.'}`, `<div class="sx-h"><p class="sx-t">${done === 3 ? 'All three<br>days done' : 'Play on<br>three days'}</p><p class="sx-p">${s.gives === 'wheel' ? '<b>One spin of the wheel</b><span class="m"> is ready</span>' : `<b>10 free spins</b><span class="m"> ${done === 3 ? 'on your balance' : 'after Day 3'}</span>`}</p></div>
        <div class="sx-stairs">${it.map((o, i) => `<div class="${i < done ? 'done' : i === done ? 'now' : 'next'}">${ico(o, 'pop')}<b>${i + 1}</b><span>${i < done ? 'Done' : i === done ? 'Today' : 'Next'}</span></div>`).join('')}</div>
        <div class="sx-f">${btn(s.gives === 'wheel' ? 'Go to the wheel' : done === 3 ? 'See your spins' : 'Choose a game')}${terms('Any real-money round counts.')}</div>`);
    } },
    wheel: { name: 'Fortune wheel', status: 'Live', skin: 'coral', line: 'One spin, one prize. The odds are stated.', draw(skin, s) {
      const list = prizes(s.key), won = s.won === undefined || s.won === null ? null : +s.won, p = won === null ? null : list[won], name = p && `${p[0]}${p[1] ? ' ' + p[1] : ''}`;
      const say = p ? (p[0] === 'Key' ? 'You won<br>a key' : p[0] === 'Box' ? 'You won<br>a box' : `You won<br>${name}`) : 'One spin<br>a day';
      return wrap('wheel', skin, s, p ? `The wheel stopped at ${name}.` : 'A fortune wheel. One spin a day. The chances are listed: ' + list.map((x) => `${x[0]} ${x[1]} ${x[2]}%`).join(', ').replace(/ {2}/g, ' ') + '.', `<div class="sx-h"><p class="sx-t">${say}</p></div>
        <div class="sx-round">${svg(390, 444, wheel(won, s.key))}</div>
        <div class="sx-f"><dl class="sx-odds">${list.map((x, i) => `<div${i === won ? ' class="on"' : ''}><dt>${x[0]}${x[1] ? ' ' + x[1] : ''}</dt><dd>${x[2]}%</dd></div>`).join('')}</dl>${btn(p ? (p[0] === 'Key' ? 'Take the key' : 'Take the prize') : 'Spin')}${terms('One spin per player per day.')}</div>`);
    } },
    claimer: { name: 'Daily claimer', status: 'Built', skin: 'mint', line: 'A small reward for each visit. It grows with a streak.', draw(skin, s) {
      const day = +(s.day ?? 3), got = !!s.claimed;
      return wrap('claimer', skin, s, `Day ${day} of a daily claim. Today: ${CLAIM[day - 1][0]}. One missed day is forgiven.`, CLAIM.map(([r, o], i) => i + 1 === day ? `<div class="now"><p class="sx-p">${got ? 'Claimed today' : day === 1 ? 'Your first day' : `${NTH[day - 1]} day in a row`}</p><p class="sx-t">${r.replace(' ', '<br>')}</p>${ico(o, 'pop')}${btn(got ? 'See you tomorrow' : 'Claim')}</div>`
        : `<div class="${i + 1 < day ? 'done' : 'next'}"><span>Day ${i + 1}</span><b>${r}</b>${i + 1 < day ? tick : ico(o)}</div>`).join('') + terms('One missed day is forgiven.'));
    } },
    piggy: { name: 'Piggy bank', status: 'Built', skin: 'coral', line: 'Savings that fill as the player plays and open at a stated amount.', draw(skin, s) {
      const to = +(s.target ?? 5), has = Math.min(to, +(s.saved ?? 3)), full = has >= to, spot = [[42, 119], [74, 119], [106, 119], [58, 88], [90, 88]];
      const n = Math.round(has / to * 5);
      return wrap('piggy', skin, s, `A piggy bank with ${usd(has)}. It opens at ${usd(to)}. Paid by the casino.`, `<div class="sx-h"><p class="sx-p">Your savings</p><p class="sx-n">${usd(has)}</p></div>
        <div class="sx-pig">${svg(390, 372, `<rect y="318" width="390" height="54" fill="var(--k3)"/>${full ? '' : obj('coin', 176, 2, 62, 12)}<g transform="translate(2 -18) scale(1.93)"><use href="#s-pig" width="200" height="200"/><rect x="36" y="82" width="106" height="74" rx="30" fill="var(--k)"/>${spot.map(([x, y], i) => i < n ? `<svg class="pop" x="${x}" y="${y}" width="31" height="31" viewBox="0 0 200 200"><use href="#s-coin"/></svg>` : `<circle cx="${x + 15.5}" cy="${y + 15.5}" r="12.5" fill="none" stroke="var(--kt)" stroke-width="2.4" stroke-dasharray="5 4.6"/>`).join('')}</g>`)}</div>
        <div class="sx-f"><p class="sx-p"><b>${full ? 'Your bank is full.' : `Opens at ${usd(to)}.`}</b><span class="m"> Paid by the casino.</span></p>${btn(full ? 'Open the bank' : 'See how it fills')}${terms()}</div>`);
    } },
    tournaments: { name: 'Tournaments', status: 'Built', skin: 'night', line: 'A race with a leaderboard, ranked by win multiplier or by turnover.', draw(skin, s) {
      const on = s.joined !== false, rows = on ? RACE : RACE.filter((r) => r[1] !== 'You').map((r, i) => [i + 1, r[1], r[2]]);
      return wrap('tournaments', skin, s, `Weekend race. The best win multiplier counts, whatever the stake.${on ? ' You are in fourth place with x21.' : ' Joining is optional.'}`, `<div class="sx-h">${ico('cup', 'pop')}<p class="sx-t">Weekend<br>race</p><p class="sx-p m">Best win multiplier counts, whatever the stake.</p></div>
        <div class="sx-rows">${rows.map(([n, who, x]) => `<div${who === 'You' ? ' class="me"' : ''} style="--w:${Math.round(34 + Math.log(x) / Math.log(120) * 62)}%"><i></i><b>${n}</b><span>${who}</span><b>x${x}</b></div>`).join('')}</div>
        <div class="sx-f">${btn(on ? 'See the rules' : 'Join the race')}${terms('Top 50 share the prizes.')}</div>`);
    } },
    lootboxes: { name: 'Lootboxes', status: 'Built', skin: 'mint', line: 'A box with a reward from a known pool.', draw(skin, s) {
      const p = s.open || null;
      return wrap('lootboxes', skin, s, p ? `The box is open: ${p}.` : 'You earned a box. Contents and chances: ' + BOX.map(([n, c]) => `${n}, ${c} of 100`).join('; ') + '.', `<div class="sx-h"><p class="sx-t">${p || 'You earned<br>a box'}</p></div>
        <div class="sx-lid">${p ? svg(390, 300, `<g transform="rotate(-9 0 130)"><path d="M0 130V96C0 34 60 4 195 4S390 34 390 96V130Z" fill="var(--o-red)"/><path d="M36 22 84 10V130H36ZM306 10 354 22V130H306Z" fill="var(--o-gold)"/><rect y="118" width="390" height="24" fill="var(--o-gold-l)"/></g><path d="M0 146H390V300H0Z" fill="var(--o-ink)"/>${obj('cherry', 22, 118, 150, -12)}${obj('gem', 232, 128, 140, 10)}${obj('coin', 112, 84, 176)}`, '', 'xMidYMax slice')
          : svg(390, 236, `<path d="M0 236V130C0 48 70 10 195 10S390 48 390 130V236Z" fill="var(--o-red)"/><path d="M252 13C341 24 390 62 390 130V236H300C304 140 296 60 252 13Z" fill="var(--o-red-d)"/><path d="M36 49.5Q59 32.500 84 24.200V236H36ZM306 24.2Q331 32.500 354 49.500V236H306Z" fill="var(--o-gold)"/>`, '', 'xMidYMax meet')}</div>
        <div class="sx-chest"><svg class="sx-plate" viewBox="0 0 100 110" aria-hidden="true" focusable="false"><path d="M6 0H94V58A44 44 0 0 1 6 58Z" fill="var(--o-gold)"/><path d="M50 26a13 13 0 0 1 6 24v24H44V50a13 13 0 0 1 6-24Z" fill="var(--o-ink)"/></svg>
          <dl>${BOX.map(([n, c]) => `<div${n === p ? ' class="on"' : ''}><dt>${n}</dt><dd>${c}<span class="m"> of 100</span></dd></div>`).join('')}</dl>${btn(p ? (/spins/.test(p) ? 'Use the spins' : 'Take the prize') : 'Open the box')}${terms('Boxes are never sold for money.')}</div>`);
    } },
    banners: { name: 'Smart banners', status: 'Built', skin: 'night', line: 'One relevant next step for each player.', draw(skin, s) {
      const h = HINT[s.who || 'mission'];
      return wrap('banners', skin, s, h ? `The lobby with one banner: ${h[0].replace('|', ' ')}. ${h[1]}` : 'The lobby without a banner, for a player on a break.', `<div class="sx-bar"><b>Your casino</b><span>$24.50</span></div>
        ${h ? `<div class="sx-hint">${ico(h[3], 'pop')}<p class="sx-t">${h[0].replace('|', '<br>')}</p><p class="sx-p m">${h[1]}</p>${btn(h[2])}${terms()}</div>` : ''}
        <div class="sx-games">${Object.keys(GAME).map(tile).join('')}${h ? '' : tile('Slots') + tile('Roulette')}</div>`);
    } },
    gives: { name: 'Gives', status: 'Built', skin: 'coral', line: 'A gift from the casino, delivered at a chosen moment.', draw(skin, s) {
      return wrap('gives', skin, s, s.claimed ? 'The gift is claimed: 10 free spins are on the balance.' : 'A gift for you: 10 free spins. No deposit needed.', `<div class="sx-wrap">${svg(390, 846, `<rect width="390" height="846" fill="var(--k)"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${-420 + i * 104} 846 ${-420 + i * 104 + 52} 846 ${i * 104 + 100} 0 ${i * 104 + 48} 0Z" fill="var(--k2)"/>`).join('')}
        <rect x="146" width="98" height="846" fill="var(--o-gold)"/><rect x="206" width="38" height="846" fill="var(--o-gold-d)"/><rect y="236" width="390" height="98" fill="var(--o-gold)"/><rect y="298" width="390" height="36" fill="var(--o-gold-d)"/>
        <g class="pop"><path d="M190 286C160 300 96 372 92 432L132 414 152 452C178 400 200 340 200 290Z" fill="var(--o-red-d)"/><path d="M200 286C232 300 296 372 300 432L260 414 240 452C214 400 192 340 192 290Z" fill="var(--o-red-d)"/>
        <path d="M192 284C130 300 18 336 14 252 10 168 118 176 192 270Z" fill="var(--o-red)"/><path d="M198 284C260 300 372 336 376 252 380 168 272 176 198 270Z" fill="var(--o-red)"/><path d="M180 270C130 214 66 200 52 246 44 292 122 288 180 276ZM210 270C260 214 324 200 338 246 346 292 268 288 210 276Z" fill="var(--o-red-d)"/><rect x="160" y="238" width="70" height="80" rx="20" fill="var(--o-red-l)"/></g>`, '', 'xMidYMin slice')}</div>
        <div class="sx-tag"><i></i><p class="sx-p">${s.claimed ? 'On your balance' : 'A gift for you'}</p><p class="sx-t">10 free<br>spins</p><p class="sx-p m">${s.claimed ? 'Use them when you like.' : 'No deposit needed.'}</p>${btn(s.claimed ? 'Choose a game' : 'Claim')}${terms('Read the terms first.')}</div>`);
    } },
    coinflip: { name: 'Coin flip', status: 'Built', skin: 'mint', line: 'Two players, one toss, an instant result.', draw(skin, s) {
      const mine = s.side || 'heads', other = mine === 'heads' ? 'tails' : 'heads', cap = (x) => x[0].toUpperCase() + x.slice(1), r = s.result || null, face = r || mine;
      return wrap('coinflip', skin, s, r ? `The coin shows ${r}. ${r === mine ? 'You win the toss.' : 'The other player wins the toss.'}` : `You have ${mine}, another player has ${other}. One chance in two for each side.`, `<div class="you${r && r !== mine ? ' lost' : ''}"><p class="sx-p">You</p><p class="sx-t">${cap(mine)}</p></div>
        <div class="coin">${svg(300, 300, `<ellipse cx="157" cy="160" rx="136" ry="136" fill="var(--o-gold-d)"/><circle cx="146" cy="146" r="136" fill="var(--o-gold)"/><path d="M34 224 224 34 250 58 58 250Z" fill="var(--o-gold-l)"/><circle cx="146" cy="146" r="106" fill="none" stroke="var(--o-gold-d)" stroke-width="9"/><g transform="translate(146 146)">${face === 'heads' ? '<path d="M0-74 21-26 73-21 34 14 45 66 0 38-45 66-34 14-73-21-21-26Z" fill="var(--o-gold-d)" stroke="var(--o-gold-d)" stroke-width="10" stroke-linejoin="round"/>' : '<path d="M-46-52H46L78-10 0 70-78-10Z" fill="var(--o-gold-d)" stroke="var(--o-gold-d)" stroke-width="10" stroke-linejoin="round"/><path d="M-78-10H78M-22-10 0 66 22-10 0-50Z" fill="none" stroke="var(--o-gold)" stroke-width="7" stroke-linejoin="round"/>'}</g>`, 'pop')}</div>
        <div class="other${r && r === mine ? ' lost' : ''}"><p class="sx-t">${cap(other)}</p><p class="sx-p">Another player</p>${btn(r ? (r === mine ? 'You win the toss' : 'Toss again') : 'Toss the coin')}${terms('One chance in two.')}</div>`);
    } },
    jackpots: { name: 'Jackpots', status: 'Built', skin: 'night', line: 'A shared pot that grows with play and pays out by stated rules.', draw(skin, s) {
      const pot = +(s.pot ?? 1600), four = +(s.pots ?? 1) === 4, show = four ? Math.round(pot / 4) : pot, ch = ('$' + show).split('');
      let pile = ''; [[7, 0], [6, 1], [5, 2], [4, 3], [3, 4]].forEach(([n, r]) => { for (let i = 0; i < n; i++) pile += obj('coin', Math.round(195 - n * 39 + i * 78 - 11), 252 - r * 58, 100); });
      return wrap('jackpots', skin, s, `${four ? 'Four shared pots, each' : 'A shared jackpot:'} ${usd(show)}. Paid out by the stated rules. Every round has the same chance.`, `<div class="sx-h"><p class="sx-t">${four ? 'Four<br>shared pots' : 'Shared<br>jackpot'}</p></div>
        <div class="sx-reel" style="--n:${ch.length}">${ch.map((c) => `<span${/\d/.test(c) ? ` data-up="${(+c + 9) % 10}" data-down="${(+c + 1) % 10}"` : ''}>${c}</span>`).join('')}</div>
        <p class="sx-p"><b>Paid out by the stated rules.</b><span class="m"> Every round has the same chance.</span></p>
        <div class="sx-pile">${svg(390, 340, pile, '', 'xMidYMin slice')}</div><div class="sx-f">${btn('Read the rules')}${terms()}</div>`);
    } },
    lock: { name: 'Lock', status: 'Built', skin: 'mint', line: 'Content or a reward that opens after a stated goal.', draw(skin, s) {
      const n = +(s.keys ?? 2), open = n >= 3;
      return wrap('lock', skin, s, open ? 'The lock is open: 10 free spins.' : `Behind the lock: 10 free spins. ${s.hidden ? 'Progress is hidden.' : `${WORD[n]} of three keys. Next goal: ${GOALS[n]}.`}`, `<div class="sx-bow">${svg(390, 330, `<path d="M71 ${open ? 250 : 350}V166A124 124 0 0 1 319 166V350" fill="none" stroke="var(--o-card)" stroke-width="58"/><path d="M90 ${open ? 250 : 350}V166A105 105 0 0 1 300 166V350" fill="none" stroke="var(--o-star-d)" stroke-width="20"/>`, '', 'xMidYMax meet')}<div>${ico('coin', 'pop')}<b>10 free<br>spins</b></div></div>
        <div class="sx-body"><p class="sx-t">${open ? 'It is open' : s.hidden ? 'Reach the<br>goal' : `${WORD[n]} key${n === 1 ? '' : 's'}<br>of three`}</p>
        ${s.hidden ? '' : `<div class="sx-keys">${GOALS.map((g, i) => `<div${i < n ? ' class="on"' : ''}><svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><circle cx="100" cy="100" r="96" fill="${i < n ? 'var(--o-ink)' : 'var(--o-gold-d)'}"/>${i < n ? `<g class="pop"><g transform="translate(24 22) scale(.76)">${key}</g></g>` : '<path d="M100 52a26 26 0 0 1 12 49l10 47H78l10-47a26 26 0 0 1 12-49Z" fill="var(--o-ink)"/>'}</svg><span>${g}</span></div>`).join('')}</div>`}
        ${btn(open ? 'Take the spins' : 'See the goal')}${terms('Your limits stay in place.')}</div>`);
    } },
    shop: { name: 'Bonus shop', status: 'Built', skin: 'coral', line: 'Players spend what they earned on what they want.', draw(skin, s) {
      const gems = +(s.gems ?? 400);
      return wrap('shop', skin, s, `Bonus shop. You have ${gems} gems. ` + GOODS.map(([n, c]) => `${n}, ${c} gems`).join('; ') + '.', `<div class="sx-roof">${svg(390, 132, [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 65} 0h65v98a32.500 32.500 0 0 1-65 0z" fill="var(${i % 2 ? '--o-card' : '--o-red'})"/>`).join(''), '', 'xMidYMax slice')}</div>
        <div class="sx-h"><p class="sx-t">Bonus shop</p><p class="sx-p">${ico('gem')}<b>${gems}</b><span class="m"> gems to spend</span></p></div>
        <div class="sx-shelf">${GOODS.map(([n, c, o]) => `<div class="${s.got === n ? 'got' : c > gems ? 'far' : ''}">${ico(o, 'pop')}<i></i><span>${n}</span><b>${s.got === n ? 'Yours' : `${c}<span class="m"> gems</span>`}</b></div>`).join('')}</div>${terms('Gems have no cash value.')}`);
    } }
  };

  /* ---------- Two screens that exist only inside a chain ---------- */
  const MORE = {
    key: { name: 'Key', skin: 'mint', draw: (skin, s) => wrap('key', skin, s, 'You have a key. It fits the red chest.', `<div class="sx-h"><p class="sx-t">It fits<br>the red<br>chest</p></div><div class="sx-big">${svg(390, 480, `<g transform="translate(-26 -40) rotate(24 195 240) scale(2.3)" class="pop"><g fill="none" stroke="var(--o-gold-d)" stroke-linecap="round" stroke-linejoin="round" transform="translate(5 5)"><circle cx="100" cy="62" r="36" stroke-width="24"/><path d="M100 98V186M100 146H132M100 180H140" stroke-width="22"/></g>${key}</g>${obj('chest', 226, 318, 150)}`, '', 'xMidYMid meet')}</div><div class="sx-f">${btn('Go to the chest')}${terms('Contents are listed.')}</div>`) },
    reward: { name: 'Reward', skin: 'coral', draw: (skin, s) => wrap('reward', skin, s, '10 free spins are on the balance.', `<div class="sx-big">${svg(390, 470, `<g transform="translate(195 262) rotate(-14)"><g class="pop"><path d="M-182-100H62a26 26 0 0 0 26 26V74a26 26 0 0 0-26 26H-182a14 14 0 0 1-14-14V-86a14 14 0 0 1 14-14Z" fill="var(--o-gold-l)"/><path d="M114-100h78a14 14 0 0 1 14 14V86a14 14 0 0 1-14 14h-78A26 26 0 0 0 88 74V-74a26 26 0 0 0 26-26Z" fill="var(--o-red)"/><path d="M88-64V70" stroke="var(--o-gold-l)" stroke-width="6" stroke-dasharray="10 9"/><text x="-174" y="40" font-size="150" class="num" fill="#0F2036">10</text><text x="-170" y="80" font-size="36" class="num" fill="#0F2036">free spins</text></g><svg x="106" y="-42" width="84" height="84" viewBox="0 0 200 200"><use href="#s-coin"/></svg></g>`, '', 'xMidYMid slice')}</div><div class="sx-in"><p class="sx-t">On your<br>balance</p><p class="sx-p m">The chain ends here.</p>${btn('Choose a game')}${terms()}</div>`) }
  };

  /* A casino page on a computer. way: window (a wheel over the page) or block (a mission in the layout) */
  const wide = (skin, s) => {
    const block = s.way === 'block', names = Object.keys(GAME), games = (from, n) => `<div class="wx-games">${Array.from({ length: n }, (_, i) => tile(names[(i + from) % 6])).join('')}</div>`;
    const days = `<div class="wx-days"><span class="done">${tick}Day 1</span><span>${ico('star')}Day 2</span><span>${ico('coin')}Day 3</span></div>`;
    return `<div class="wx" data-skin="${skin}"${s.label === '' ? ' aria-hidden="true"' : ` role="img" aria-label="${block ? 'A casino page with a three-day mission as a block above the games.' : 'A casino page with a fortune wheel in a window over the games.'}"`}><div class="wx-s"><div class="wx-top"><b>Your casino</b><span>Slots</span><span>Live tables</span><span>Sport</span><b>$24.50</b></div>
      ${block ? `<div class="wx-block"><div><p class="sx-t">Play on<br>three days</p><p class="sx-p m">10 free spins after Day 3. 18+. Terms apply.</p>${btn('Choose a game')}</div>${days}</div>${games(0, 12)}` : `${games(0, 6)}${games(3, 6)}${games(1, 6)}<div class="wx-dim"></div><div class="wx-win"><div>${svg(390, 444, wheel(null))}</div><div><p class="sx-t">Your spin<br>is ready</p><p class="sx-p">One spin a day. Prizes and chances are listed.</p>${btn('Spin')}${terms()}</div></div>`}</div></div>`;
  };
  MORE.site = { name: 'Casino page', skin: 'night', draw: wide };

  /* One picture cut across three casinos. The picture, the facts and the terms are the same; type, corners and tone belong to each casino. */
  const step = (i, h, o) => `<rect x="${i * 300}" y="${410 - h}" width="300" height="${h}" fill="var(${i === 0 ? '--kb' : i === 1 ? '--k3' : '--k2'})"/><text x="${i * 300 + 34}" y="${410 - h + 118}" font-size="120" class="num" fill="var(${i === 0 ? '--kbt' : '--kt'})">${i + 1}</text>${obj(o, i * 300 + 128, 410 - h - 118, 156)}`;
  const TRIO = {
    wheel: { says: 'the fortune wheel', t: ['One spin a day', 'Today’s spin is yours', 'Hi there. Here is your spin'], b: ['Spin', 'Spin the wheel', 'Take my spin'], facts: PRIZES.map((p) => [`${p[0]}${p[1] ? ' ' + p[1] : ''}`, p[2] + '%']), c: 'One spin per player per day.',
      art: () => `<g transform="translate(450 432) scale(1.88) translate(-195 -222)">${wheel(null)}</g>` },
    missions: { says: 'a three-day mission', t: ['Play on three days', 'Three days, one reward', 'Hi there. Play on three days'], b: ['Choose a game', 'Pick a game', 'Show me the games'], facts: [['Goal', '3 days'], ['Reward', '10 free spins'], ['When', 'after Day 3']], c: 'Any real-money round counts.',
      art: () => step(0, 180, 'clover') + step(1, 230, 'star') + step(2, 280, 'coin') },
    lootboxes: { says: 'a lootbox', t: ['You earned a box', 'This box is yours', 'Hi there. You earned a box'], b: ['Open the box', 'Open it', 'See what is inside'], facts: BOX.map(([n, c]) => [n, c + '%']), c: 'Boxes are never sold for money.',
      art: () => `<g transform="translate(0 6) scale(2.3077 1.72)"><path d="M0 236V130C0 48 70 10 195 10S390 48 390 130V236Z" fill="var(--o-red)"/><path d="M252 13C341 24 390 62 390 130V236H300C304 140 296 60 252 13Z" fill="var(--o-red-d)"/><path d="M36 49.5Q59 32.500 84 24.200V236H36ZM306 24.2Q331 32.500 354 49.500V236H306Z" fill="var(--o-gold)"/></g><rect y="376" width="900" height="34" fill="var(--o-gold-l)"/><g transform="translate(392 300) scale(1.16)"><path d="M6 0H94V58A44 44 0 0 1 6 58Z" fill="var(--o-gold)"/><path d="M50 26a13 13 0 0 1 6 24v24H44V50a13 13 0 0 1 6-24Z" fill="var(--o-ink)"/></g>` },
    gives: { says: 'a gift', t: ['A gift from the casino', '10 free spins are yours', 'Hi there. A gift for you'], b: ['Claim', 'Take the gift', 'Yes, please'], facts: [['Gift', '10 free spins'], ['Deposit', 'not needed']], c: 'Read the terms first.',
      art: () => `<rect width="900" height="410" fill="var(--k2)"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-150 + i * 170} 410h70L${100 + i * 170} 0h-70Z" fill="var(--k3)"/>`).join('')}<rect y="150" width="900" height="112" fill="var(--o-gold)"/><rect y="226" width="900" height="36" fill="var(--o-gold-d)"/><g class="pop" transform="translate(450 206) scale(1.62) translate(-195 -278)"><path d="M190 286C160 300 96 372 92 432L132 414 152 452C178 400 200 340 200 290Z" fill="var(--o-red-d)"/><path d="M200 286C232 300 296 372 300 432L260 414 240 452C214 400 192 340 192 290Z" fill="var(--o-red-d)"/><path d="M192 284C130 300 18 336 14 252 10 168 118 176 192 270Z" fill="var(--o-red)"/><path d="M198 284C260 300 372 336 376 252 380 168 272 176 198 270Z" fill="var(--o-red)"/><path d="M180 270C130 214 66 200 52 246 44 292 122 288 180 276ZM210 270C260 214 324 200 338 246 346 292 268 288 210 276Z" fill="var(--o-red-d)"/><rect x="160" y="238" width="70" height="80" rx="20" fill="var(--o-red-l)"/></g>` }
  };
  MORE.trio = { name: 'Three casinos', skin: 'night', draw: (skin, s) => {
    const o = TRIO[s.k || 'wheel'];
    return `<div class="sx3" role="img" aria-label="${`Three casinos show ${o.says}. ${o.facts.map((f) => f.join(' ')).join(', ')}. ${o.c} These are the same in every style. Colours, type, corners and tone differ.`}"><div class="sx3-in">${['night', 'coral', 'mint'].map((k, i) => `<div class="sx3-${k}" data-skin="${k}"><p class="sx3-t">${o.t[i]}</p><div class="sx3-pic"><svg viewBox="${i * 300} 0 300 410" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${o.art()}</svg></div>
      <div class="sx3-f"><dl>${o.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="sx3-b">${o.b[i]}</p><p class="sx3-c">18+. ${o.c}</p></div></div>`).join('')}</div></div>`;
  } };

  const ready = (all) => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, { key: k, file: `mechanic-${k}.html`, ...v, html: (skin, state) => v.draw(skin || v.skin, state || {}) }]));
  globalThis.SCREENS = ready(S);
  globalThis.SCREENS_MORE = ready(MORE);
  /* parts for wide layouts: the wheel alone, one game tile */
  globalThis.SCREEN_PARTS = { wheel: (won, k) => svg(390, 444, wheel(won ?? null, k)), tile, icon: ico, tick };

  /* In Node: put finished screens between <!--sx ...--> and <!--/sx--> */
  if (typeof document === 'undefined' && typeof process !== 'undefined' && /screens\.js$/.test(process.argv[1] || '')) import('node:fs').then((fs) => {
    for (const f of process.argv.slice(2)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/<!--sx (\w+)(?: (\w+))?(?: (\{.*?\}))?-->[\s\S]*?<!--\/sx-->/g, (all, k, skin, st) => {
      const one = { ...SCREENS, ...SCREENS_MORE }[k]; if (!one) throw new Error('no screen ' + k);
      return `<!--sx ${k}${skin ? ' ' + skin : ''}${st ? ' ' + st : ''}-->${one.html(skin, st ? JSON.parse(st) : {}).replace(/\n\s*/g, '')}<!--/sx-->`;
    }));
  });
})();
