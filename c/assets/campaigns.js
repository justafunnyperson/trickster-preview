/* Campaigns: a goal lays out its pieces; words and cap typed here go into every piece that uses them. */
(() => {
  'use strict';
  const { $, $$ } = T, P = T.piece, table = $('#table'), dialog = $('#cp-dialog');
  const arc = (i, n) => { const at = (d) => { const a = (d - 90) * Math.PI / 180; return `${(175 + 150 * Math.cos(a)).toFixed(1)} ${(175 + 150 * Math.sin(a)).toFixed(1)}`; }; return `M${at(i * 360 / n + 17)}A150 150 0 0 1 ${at((i + 1) * 360 / n - 17)}`; };
  const ring5 = `<div class="ring"><svg viewBox="0 0 350 350" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<path d="${arc(i, 5)}" fill="none" stroke="var(${i ? '--k3' : '--kb'})" stroke-width="34" stroke-linecap="round"/>`).join('')}<use href="#s-gift" x="92" y="78" width="166" height="166"/></svg></div><p class="p-count"><b>Gift 1 is open.</b> Four to go.</p>`;

  /* the browser must not bring back old ticks, texts and choices after its Back button: the page starts from its first state */
  $$('main input, main select').forEach((e) => { e.autocomplete = 'off'; });

  /* ---------- three goals: numbers, words, pieces ---------- */
  const G = {
    quiet: {
      sum: '3,840 players, two screens, three emails, one banner', fig: '3,840', crit: 'players with no visit for 14 to 30 days, who agreed to messages',
      out: [['126', 'already left out: on a break or self-exclusion'], ['912', 'already left out: no consent to messages']], sizes: [1536, 1536, 768], split: [40, 40, 20],
      info: [['Last visit', '14 to 30 days ago'], ['Messages', 'Every player on the list agreed to them'], ['Left out', '126 players on a break or self-exclusion, and 912 with no consent']],
      times: ['When the claim opens', 'After the first gift', 'When the fifth gift opens'],
      words: { head: 'Five days, five gifts', headB: 'One gift a day', btn: 'Open today’s gift', line: 'One gift a day for five days',
        s1: 'Five days, five gifts', x1: 'It has been a while. Open one gift a day. Miss a day and you keep your place. No deposit needed.', b1: 'See the gifts',
        s2: 'Gift 1 is open', h2: 'One gift open, four to go', x2: 'Your place is kept. You can stop at any time.', b2: 'See your gifts',
        s3: 'Your fifth gift is ready', h3: 'The fifth gift is ready', x3: 'It closes the claim. You see what it can hold before you open it.', b3: 'See the gift' },
      make: () => ({ a: P.phone({ how: 'claim', day: 1, reward: 'One gift a day', when: 'for five days' }), b: P.phone({ version: 'b', reward: 'Five gifts', when: 'in five days', inner: ring5 }),
        e1: P.email({ how: 'claim' }), e2: P.email({ how: 'claim', solid: 'yes', art: 'star', day: 1 }), e3: P.email({ how: 'claim', solid: 'yes', art: 'gift' }), ban: P.banner({ how: 'claim', art: 'chest' }) }),
    },
    new: {
      sum: '12,400 players, two screens, three emails, one banner', fig: '12,400', crit: 'new players in their first week at the casino',
      out: [['', 'Left out: players on a break or self-exclusion'], ['', 'Left out: players with no consent to messages']], sizes: [5580, 5580, 1240], split: [45, 45, 10],
      info: [['On the list', 'New players in their first week at the casino'], ['Messages', 'Players with no consent are left out'], ['Left out', 'Players on a break or self-exclusion']],
      times: ['When the mission opens', 'After the first day', 'When the reward is paid'],
      words: { head: 'Play on three days', headB: 'Three days, one reward', btn: 'Choose a game', line: '10 free spins after Day 3',
        s1: 'Your three-day mission is open', x1: 'Good to have you here. Play on three days. After the third day you get 10 free spins.', b1: 'See the mission',
        s2: 'Day 1 is done', h2: 'One day done, two to go', x2: 'Your progress is saved. You can stop at any time.', b2: 'See your progress',
        s3: 'Your free spins are here', h3: '10 free spins are yours', x3: 'You finished all three days. The spins are on your account.', b3: 'See the free spins' },
      make: () => ({ a: P.phone({ how: 'mission', day: 1 }), b: P.phone({ version: 'b', day: 1 }),
        e1: P.email({ how: 'mission', art: 'calendar3' }), e2: P.email({ how: 'mission', solid: 'yes', art: 'star', day: 1 }), e3: P.email({ how: 'mission', solid: 'yes', art: 'ticket' }), ban: P.banner({ how: 'mission' }) }),
    },
    race: {
      stop: true, sum: 'A draft only. The agent says stop before launch.', fig: 'Regular slot players', crit: 'who play on three or more days a month',
      out: [['', 'Left out: players on a break or self-exclusion'], ['', 'Left out: players with no consent to messages']],
      info: [['On the list', 'Players who play on three or more days a month'], ['Groups', 'None. The plan was stopped before players were split'], ['Left out', 'Players on a break or self-exclusion, and players with no consent']],
      times: ['Draft for the opening', 'Draft for players who join', 'Draft for the end'],
      words: { head: 'Weekend race', headB: '50 places share the prizes', btn: 'Read the rules', line: 'Joining is optional',
        s1: 'The weekend race is open', x1: 'Places are ranked by multiplier, so the size of a bet does not decide the race. Joining is optional.', b1: 'Read the rules',
        s2: 'You are in the race', h2: 'You are in', x2: 'See your place at any time. You can leave the race when you like.', b2: 'See your place',
        s3: 'The race is over', h3: 'The final places are in', x3: 'All places and prizes are on one page.', b3: 'See the places' },
      make: () => ({ a: P.phone({ how: 'race' }), b: P.phone({ how: 'race', art: 'lanes' }),
        e1: P.email({ how: 'race', art: 'bell' }), e2: P.email({ how: 'race', solid: 'yes', art: 'star' }), e3: P.email({ how: 'race', solid: 'yes', art: 'coin' }), ban: P.banner({ how: 'race' }) }),
    },
  };
  /* which words stand where: [selector, word]. The subject is a line of text after a <br>. */
  const USES = { a: [['.p-title', 'head'], ['.p-btn', 'btn']], b: [['.p-title', 'headB'], ['.p-btn', 'btn']], ban: [['.b-title', 'head'], ['.b-text', 'line']],
    e1: [['subject', 's1'], ['.m-title', 'head'], ['.m-text', 'x1'], ['.p-btn', 'b1']], e2: [['subject', 's2'], ['.m-title', 'h2'], ['.m-text', 'x2'], ['.p-btn', 'b2']], e3: [['subject', 's3'], ['.m-title', 'h3'], ['.m-text', 'x3'], ['.p-btn', 'b3']] };
  const NAME = { aud: 'Audience', a: 'Screen A', b: 'Screen B', none: 'No offer', e1: 'First email', e2: 'Second email', e3: 'Third email', ban: 'Banner' };
  const order = Object.keys(NAME), WIDE = { aud: 520, a: 335, b: 335, none: 335, ban: 320 };
  let goal = 'quiet', edits = {}, signed = false, cap = 5000, open = '';
  const word = (k) => (edits[k] || '').trim() || G[goal].words[k];

  /* the visitor's words go in as plain text, on the table and in the opened piece */
  const dress = (key, root) => {
    if (!USES[key]) return;
    for (const [sel, k] of USES[key]) {
      const t = word(k);
      if (sel === 'subject') { $('.m-subject br', root).parentNode.lastChild.textContent = t; continue; }
      const e = $(sel, root); e.textContent = t; if (/title/.test(sel)) e.classList.toggle('cp-long', t.length > 22);
    }
    $('[role="img"]', root).setAttribute('aria-label', `${NAME[key]}: ${USES[key].map(([, k]) => word(k)).join('. ')}. 18+. Terms apply.`);
  };
  const dressAll = () => { order.forEach((k) => dress(k, $(`[data-piece="${k}"]`))); if (open) dress(open, $('#cp-d-piece')); };

  /* ---------- the launch sheet ---------- */
  const skins = $('#table .skins'), boxes = $$('#cp-check input'), go = $('#cp-go'), left = $('#cp-left'), ink = $('#cp-ink'), put = (k, t) => $$(`[data-n="${k}"]`).forEach((e) => { e.textContent = t; });
  const LEFT = ['Everything is checked.', 'One thing left to check.', 'Two things left to check.', 'Three things left to check.', 'Four things left to check.', 'Five things left to check.'];
  const state = () => {
    const g = G[goal], todo = boxes.filter((b) => !b.checked).length, offered = g.stop ? 0 : g.sizes[0] + g.sizes[1];
    $('#launch').hidden = !!g.stop; $('#cp-stop').hidden = !g.stop; $('#cp-words').hidden = !!g.stop;
    if (!g.stop) {
      $('#cp-money').textContent = T.usd(cap);
      $('#cp-each').textContent = `That is ${T.usd(cap / offered, true)} per player on average, across the ${T.num(offered)} players with an offer. The campaign stops by itself at the cap.`;
      put('c1', `${g.fig} players, with players on a break left out`);
      put('c4', `${T.num(g.sizes[2])} players, ${g.split[2]}%`);
      put('c5', `Stops at ${T.usd(cap)} or when a player-safety rule fires`);
      T.sign(ink, signed, signed ? 'Signed by you, in this example' : 'A named person on your team signs here');
      go.textContent = signed ? 'Remove the signature' : 'Sign the launch'; go.classList.toggle('line', signed);
      go.setAttribute('aria-disabled', String(!signed && todo > 0));
      left.textContent = signed ? `In a real campaign, ${T.num(offered)} players would now get screen A or B, and ${T.num(g.sizes[2])} would get nothing. This is an example, so nothing was sent.` : LEFT[todo];
    }
    /* the look is part of what was signed */
    skins.disabled = signed; $('legend', skins).textContent = signed ? 'Casino style, closed after your signature' : 'Casino style';
    boxes.forEach((b) => { b.disabled = signed; });
    range.disabled = signed;
    $$('#cp-words input').forEach((i) => { i.readOnly = signed; });
  };
  const range = $('#cp-cap');
  const slider = T.range(range, { text: (v) => T.usd(v), on: (v, byUser) => { cap = v; if (byUser) { boxes[4].checked = false; state(); } } });
  boxes.forEach((b) => b.addEventListener('change', () => { state(); T.say(left.textContent); }));
  $('#cp-check').addEventListener('submit', (e) => e.preventDefault());
  T.press(go, () => { signed = !signed; if (!signed) boxes.forEach((b) => { b.checked = false; }); state(); T.say(signed ? `Signed. ${left.textContent}` : 'The signature is removed. The list is open again.'); });

  /* ---------- words ---------- */
  const edit = (k, value) => {
    edits[k] = value; $$(`[data-w="${k}"]`).forEach((i) => { if (i !== document.activeElement) i.value = value; });
    boxes[1].checked = false; dressAll(); state();
  };
  const fill = (root) => $$('[data-w]', root).forEach((i) => { const k = i.dataset.w; i.value = edits[k] ?? G[goal].words[k]; i.placeholder = G[goal].words[k]; i.readOnly = signed; });
  document.addEventListener('input', (e) => { if (e.target.dataset?.w && !signed) edit(e.target.dataset.w, e.target.value); });
  $('#cp-words').addEventListener('submit', (e) => e.preventDefault());

  /* ---------- a goal lays its pieces on the table ---------- */
  const lay = () => {
    const g = G[goal], made = g.make(); edits = {}; signed = false; boxes.forEach((b) => { b.checked = false; });
    table.classList.toggle('proof', !!g.stop); skins.hidden = !!g.stop;
    for (const [k, html] of Object.entries(made)) $(`[data-piece="${k}"]`).innerHTML = html;
    for (const k of ['sum', 'fig', 'crit']) put(k, g[k]);
    $('.cp-fig').classList.toggle('words', !!g.stop);
    $('[data-n="out"]').innerHTML = g.out.map(([n, t]) => `<li>${n ? `<b>${n}</b> ` : ''}${t}</li>`).join('');
    ['na', 'nb', 'nn'].forEach((k, i) => put(k, g.stop ? i < 2 ? 'Draft, no players' : 'What every player sees' : `${T.num(g.sizes[i])} players, ${g.split[i]}%`));
    g.times.forEach((t, i) => put(`t${i + 1}`, t));
    fill(document); dressAll(); state();
  };
  T.brief($('#cp-goal'), (w, _, byUser) => {
    if (!byUser) return;
    goal = w.goal; lay(); $$('.cp-piece').forEach((p) => T.pop(p)); T.say(`${G[goal].sum}. ${G[goal].stop ? $('#cp-stop .cp-say').textContent : 'The pieces are ready below.'}`);
  });

  T.press($('#cp-other'), () => { $('#cp-goal select').focus({ preventScroll: true }); $('.cp-open').scrollIntoView({ block: 'start', behavior: T.reduced.matches ? 'auto' : 'smooth' }); });

  /* ---------- open one piece ---------- */
  const LABEL = { head: 'Headline, also on the other pieces that use it', headB: 'Headline', btn: 'Button, on both screens', line: 'Line under the headline', s: 'Subject', h: 'Headline', x: 'Text', b: 'Button' };
  const MAX = { head: 32, headB: 32, btn: 24, line: 40, s: 44, h: 36, x: 150, b: 22 };
  const kind = (k) => LABEL[k] ? k : k[0];
  const show = (key) => {
    const g = G[goal]; open = key;
    $('#cp-d-h').textContent = NAME[key]; $('#cp-d-next').innerHTML = `Next<span class="cp-nx">: ${NAME[order[(order.indexOf(key) + 1) % order.length]].toLowerCase().replace('screen a', 'screen A').replace('screen b', 'screen B')}</span>`; dialog.dataset.key = key;
    const box = $('#cp-d-piece'); box.style.setProperty('--w', `${WIDE[key] || 500}px`);
    box.innerHTML = $(`[data-piece="${key}"]`).innerHTML; $$('[data-n]', box).forEach((e) => e.removeAttribute('data-n'));
    dialog.classList.toggle('proof', !!g.stop); dialog.dataset.skin = table.dataset.skin;
    const none = g.stop ? 'Players would see the usual lobby. The plan was stopped, so nobody was split into groups.' : `These ${T.num(g.sizes[2])} players get no email, no banner and no new screen. They are drawn at random from the same list, so the difference between the groups shows what the campaign changed.`;
    $('#cp-d-words').innerHTML = USES[key] ? USES[key].map(([, k]) => `<div class="field"><label class="label" for="cp-d-${k}">${LABEL[kind(k)]}</label>${kind(k) === 'x' ? `<textarea class="input" id="cp-d-${k}" data-w="${k}" rows="4" maxlength="${MAX.x}"></textarea>` : `<input class="input" id="cp-d-${k}" data-w="${k}" type="text" maxlength="${MAX[kind(k)]}" autocomplete="off">`}</div>`).join('') + `<p class="note">${signed ? 'You signed, so the texts and the look are closed. Remove the signature to edit.' : 'The age limit and the terms line stay on every piece.'}</p>`
      : key === 'aud' ? `<dl>${g.info.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}${g.stop ? '' : `<div><dt>Split at random</dt><dd>${T.num(g.sizes[0])} see screen A, ${T.num(g.sizes[1])} see screen B, ${T.num(g.sizes[2])} get no offer</dd></div>`}</dl><p class="note">In a real campaign you can edit the audience too. <b>Example data</b></p>`
      : `<p>${none}</p><p class="note"><b>Example data</b></p>`;
    fill($('#cp-d-words')); $('.cp-d-in').scrollTop = 0;
  };
  $$('#table [data-item]').forEach((a) => { const b = $('header button', a); T.press(b, () => { show(a.dataset.item); dialog.showModal(); document.documentElement.style.overflow = 'hidden'; $('#cp-d-h').focus(); }); });
  T.press($('#cp-d-next'), () => { show(order[(order.indexOf(open) + 1) % order.length]); T.pop($('#cp-d-piece')); $('#cp-d-h').focus(); }, 0);
  T.press($('#cp-d-close'), () => dialog.close(), 0);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; const k = open; open = ''; $(`[data-item="${k}"] header button`)?.focus({ preventScroll: true }); });

  /* rows that scroll sideways on a phone must be reachable by keyboard */
  const reach = () => [['.cp-screens', 'Three screens'], ['.cp-row-two', 'Three emails and a banner']].forEach(([s, t]) => { const e = $(s); if (T.phone.matches) { e.tabIndex = 0; e.setAttribute('role', 'group'); e.setAttribute('aria-label', t); } else ['tabindex', 'role', 'aria-label'].forEach((a) => e.removeAttribute(a)); });
  T.phone.addEventListener('change', reach); reach();
  slider.set(5000); fill(document); state();
})();
