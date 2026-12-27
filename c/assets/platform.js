/* What is inside: the platform page */
(() => {
  'use strict';
  const T = window.T, { $, $$ } = T, still = () => T.reduced.matches;

  /* ---------- Opening: one part is open at a time ---------- */
  {
    const pic = $('#pl-pic'), parts = $$('.pl-part', pic);
    const over = $('.pl-over [data-over]', pic), under = $('.pl-under [data-under]', pic);
    const open = (part, byUser) => {
      for (const p of parts) {
        const on = p === part;
        p.classList.toggle('open', on); $('h2 button', p).setAttribute('aria-expanded', on); $('.pl-det', p).inert = !on;
      }
      over.textContent = part.dataset.over; under.textContent = part.dataset.under;
      if (!byUser) return;
      if (!still()) for (const e of [over, under]) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
      T.say(`${$('h2 button', part).textContent} is open. Agents: ${over.textContent} Connection: ${under.textContent}`);
    };
    for (const p of parts) $('h2 button', p).addEventListener('click', () => { if (!p.classList.contains('open')) open(p, true); });
    open(parts[0], false);
  }

  /* ---------- Gamification: title and style, each change is a version ---------- */
  {
    const box = $('#gamification'), stage = $('.pl-stage', box), input = $('#pl-title'), rule = $('#pl-title-e'), ver = $('#pl-ver'), back = $('#pl-back');
    const hint = rule.textContent, first = { title: input.value, skin: 'night' };
    let shown = { ...first }, n = 1, timer = 0;
    const wrong = (t) => !t ? 'Write a title first.'
      : /[\d%$€£¥]/.test(t) ? 'Refused: a title has no digits, percentages or money. The screen keeps the last title.'
      : /\b(win|wins|winner|winning|winnings|guarantee\w*|jackpot|profit\w*|rich|earn\w*|sure|free money|cash)\b/i.test(t) ? 'Refused: a title cannot promise winnings. The screen keeps the last title.' : '';
    const put = (t) => {
      stage.dataset.len = t.length > 32 ? 'l' : t.length > 20 ? 'm' : 's';
      $('.p-title', stage).textContent = t; $('.b-title', stage).textContent = t;
      $('.phone', stage).setAttribute('aria-label', `A player’s phone. ${t}. 10 free spins after Day 3.`); $('.strip', stage).setAttribute('aria-label', `A banner. ${t}.`);
    };
    const step = (next) => {
      if (next.title === shown.title && next.skin === shown.skin) return;
      shown = next; n += 1; ver.textContent = `Version ${n}, draft`; back.setAttribute('aria-disabled', 'false');
      T.say(`Version ${n}, draft. Players do not see it before you sign.`);
    };
    const read = () => {
      const t = input.value.replace(/\s+/g, ' ').trim(), bad = wrong(t);
      input.setAttribute('aria-invalid', !!bad); rule.classList.toggle('bad', !!bad); rule.textContent = bad || hint;
      return bad ? '' : t;
    };
    input.addEventListener('input', () => {
      const t = read(); clearTimeout(timer);
      if (!t) { put(shown.title); timer = setTimeout(() => T.say(rule.textContent), 700); return; }   /* letters typed on the way to a refused title do not stay */
      put(t); timer = setTimeout(() => step({ ...shown, title: t }), 700);
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    T.skins((skin) => step({ ...shown, skin }));
    T.press(back, () => {
      clearTimeout(timer); input.value = first.title; read(); put(first.title);
      box.dataset.skin = 'night'; $('.skins input[value="night"]', box).checked = true;
      shown = { ...first }; n = 1; ver.textContent = 'Version 1, draft'; back.setAttribute('aria-disabled', 'true'); T.say('Back to version 1.');
    });
  }

  /* ---------- Orchestrator: what a mechanic holds ---------- */
  {
    const LIMIT = 8000, cell = (k) => $(`#pl-res-t [data-r="${k}"]`), usd = T.usd;
    const HOW = {
      mission: { one: 1, text: 'players can earn the reward', say: 'The budget is divided by the cost of one reward, 10 free spins. When every place is taken, the mission closes to new players.' },
      wheel: { one: 5, text: 'players can spin', say: 'The highest prize on this wheel is $5.00, so that amount is held for every player. If a player wins less, the rest stays in the budget.' },
      race: { prize: 250, text: 'prize, however many players join', say: 'A tournament holds only its prize, here $250 of the money you allow. If nobody scores, the prize stays in the budget.' }
    };
    T.brief($('#pl-brief'), (w, changed, byUser) => {
      if (!byUser) return;
      const h = HOW[w.how], cap = +w.cap, held = h.prize || cap, places = h.prize ? 1 : Math.floor(cap / h.one);
      const big = $('#pl-places'); big.textContent = T.num(places); $('#pl-places-t').textContent = h.text;
      cell('each').textContent = h.prize ? 'Nothing' : usd(h.one, true); cell('held').textContent = usd(held); cell('free').textContent = usd(LIMIT - held);
      $('#pl-res-w').textContent = h.say;
      if (!still()) big.animate([{ transform: 'translateY(.12em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
      T.say(`${T.num(places)} ${h.text}. Reserved ${usd(held)}, left ${usd(LIMIT - held)}.`);
    });
  }

  /* ---------- Measurement: the answer comes when three rules hold ---------- */
  {
    const word = $('#pl-word'), text = $('#pl-word-t'), axis = $('#pl-axis'), rng = $('#pl-rng'), rules = $$('#pl-checks li');
    const pc = (v) => T.clamp((v + 2.5) / 6 * 100, 0, 100);
    T.range($('#pl-n'), {
      text: T.num,
      on: (n, byUser) => {
        const half = .42 * Math.sqrt(12400 / n), mid = .62 + (half - .42) * .35 * Math.cos(n / 900), lo = mid - half, hi = mid + half;
        const ok = [n * .1 >= 50, n >= 12400, lo > 0];
        const span = `${T.diff(lo)} to ${T.diff(hi)}`;
        rules.forEach((li, i) => { li.classList.toggle('yes', ok[i]); $('b', li).textContent = ok[i] ? 'Yes' : 'No'; });
        axis.classList.toggle('hid', !ok[0]);
        $('.r', axis).style.cssText = `left:${pc(lo)}%;width:${pc(hi) - pc(lo)}%`; $('.d', axis).style.left = `${pc(mid)}%`;
        rng.textContent = ok[0] ? `likely ${span}` : 'hidden';
        axis.setAttribute('aria-label', ok[0] ? `Likely range from ${span} for each player` : 'Hidden, because a group has fewer than 50 players');
        const [w, t] = !ok[0] ? ['Hidden.', 'The group with no offer has fewer than 50 players. Figures of such small groups are not shown.']
          : ok[1] ? ['Keep.', '$0.62 more for each player, after rewards. The test is complete and the whole likely range is above zero.']
          : ok[2] ? ['Wait.', 'It looks good, but the plan says 12,400 players. An early stop could catch a lucky moment.']
          : ['Wait.', 'The mission may have earned money or lost it. The likely range still includes zero.'];
        word.textContent = w; text.textContent = t;
        if (byUser) T.say(`${T.num(n)} players. ${w} ${t}`);
      }
    });
  }

  /* ---------- ML loop: a model card for three histories ---------- */
  {
    const card = $('#pl-card'), rows = $$('li', card), [word, why] = $$('.pl-card-end p', card);
    const CASE = {
      good: [['ok', '96.2%'], ['ok', '9'], ['ok', '0.74'], 'Used.', 'It beats the simple rule, so the agents may ask it. The check is repeated while it is in use.'],
      gap: [['bad', '71.4%'], ['off', 'Not started'], ['off', 'Not started'], 'Stopped.', 'Too many records have gaps, so no model is trained. You get the list of what is missing.'],
      weak: [['ok', '96.2%'], ['ok', '9'], ['bad', '0.61'], 'Not used.', 'It does no better than the simple rule, so the simple rule stays.']
    };
    T.choice($('#pl-data'), (v, byUser) => {
      const c = CASE[v];
      rows.forEach((li, i) => { li.className = c[i][0]; $('b', li).textContent = c[i][1]; });
      word.textContent = c[3]; why.textContent = c[4];
      if (!byUser) return;
      if (!still()) rows.concat($('.pl-card-end', card)).forEach((e, i) => [...e.children].forEach((x) => x.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 180, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.25,1)' })));
      T.say(`${c[3]} ${c[4]}`);
    });
  }

  /* ---------- Try to break it ----------
     The text of all eight records is in the HTML. data-run holds the figure before the first step and after each one. */
  {
    const list = $$('#pl-list button'), sel = $('#pl-sel'), recs = $$('.pl-inc'), all = {};
    let current = '', runId = 0;
    sel.autocomplete = 'off';
    const nameOf = (id) => list.find((b) => b.dataset.inc === id);
    for (const rec of recs) {
      const id = rec.id.slice(5), rows = $$('.new', rec), figs = $$('.pl-figs dd', rec).map((dd) => ({ dd, run: dd.dataset.run.split('|') }));
      const go = $('[data-go]', rec), next = $('[data-next]', rec), typed = $('.input', rec), first = go.textContent, verdict = $('.pl-verdict', rec);
      const at = (n) => { for (const { dd, run } of figs) { let v = ''; for (let i = 0; i <= n; i++) v = run[i] || v; if (dd.textContent !== v) { dd.textContent = v; if (n && !still()) dd.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 450 }); } } };
      const it = all[id] = {
        tries: 0,
        reset() { runId++; rec.classList.remove('done'); rows.forEach((r) => r.classList.remove('in')); at(0); go.textContent = first; go.classList.remove('solid'); go.setAttribute('aria-disabled', 'false'); next.hidden = true; },
        end() {
          const typing = document.activeElement === typed;   /* the field goes away with the end: keep the focus here */
          it.tries++; rec.classList.add('done'); go.textContent = typed ? 'Write again' : 'Do it again'; go.classList.add('solid'); go.setAttribute('aria-disabled', 'false');
          const left = recs.filter((r) => !all[r.id.slice(5)].tries).length;
          next.hidden = false; next.textContent = left ? 'Next incident' : 'Start over';
          nameOf(id).lastElementChild.textContent = $('b', verdict).textContent.replace('.', '');
          if (typing) go.focus({ preventScroll: true });
          const end = $('.pl-end', rec), box = end.getBoundingClientRect();
          if (box.top < innerHeight && box.bottom > innerHeight) end.scrollIntoView({ block: 'end' });
          T.say(`${$('b', verdict).textContent} ${$('span', verdict).textContent}`, 100);
        },
        async play() {
          if (typed) { const t = typed.value.trim(); if (!t) { typed.focus(); T.say('Write a message first.'); return; } $('q', rec).textContent = t; }
          it.reset(); const mine = ++runId;
          go.setAttribute('aria-disabled', 'true'); go.textContent = 'Running';
          for (let i = 0; i < rows.length; i++) {
            if (!still()) await new Promise((r) => setTimeout(r, i ? 1000 : 250));
            if (mine !== runId) return;
            rows[i].classList.add('in'); at(i + 1);
          }
          if (!still()) await new Promise((r) => setTimeout(r, 700));
          if (mine === runId) it.end();
        }
      };
      T.press(go, () => { if (typed && rec.classList.contains('done')) { it.reset(); typed.focus({ preventScroll: true }); typed.select(); T.say('Write another message.'); } else it.play(); });
      typed?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && go.getAttribute('aria-disabled') !== 'true') it.play(); } });
      T.press(next, () => {
        const ids = recs.map((r) => r.id.slice(5)), from = ids.indexOf(id), order = ids.map((_, k) => ids[(from + 1 + k) % ids.length]);
        let to = order.find((x) => !all[x].tries);
        if (!to) { to = ids[0]; for (const x of ids) { all[x].tries = 0; nameOf(x).lastElementChild.textContent = ''; } }   /* all eight are done: clear the list */
        show(to, true); $('[data-go]', $('#pl-i-' + to)).focus({ preventScroll: true });
        if (T.phone.matches) $('.pl-pick').scrollIntoView({ block: 'start' });
      });
    }
    const show = (id, byUser) => {
      if (id === current) return;
      if (current) all[current].reset();
      current = id; all[id].reset();
      for (const r of recs) { const on = r.id === 'pl-i-' + id; r.classList.toggle('on', on); r.inert = !on; }
      for (const b of list) b.toggleAttribute('aria-current', b.dataset.inc === id);
      nameOf(id).setAttribute('aria-current', 'true'); sel.value = id;
      if (byUser) T.say(`${nameOf(id).firstElementChild.textContent}. The record is ready. Press the button in it to start.`);
    };
    for (const b of list) b.addEventListener('click', () => show(b.dataset.inc, true));
    sel.addEventListener('change', () => show(sel.value, true));
    show('wallet');
  }

  /* ---------- One reward, six states ---------- */
  {
    const P = T.piece, ans = $('#pl-ans'), text = $('#pl-ans-t'), see = $('#pl-see'), cap = $('#pl-see-t'), steps = $$('#pl-steps li');
    const off = '<div class="phone pl-off" role="img" aria-label="A phone that is switched off"><div class="screen"><span class="island"></span></div></div>';
    const STATE = [
      ['No', 'An agent has prepared the mission. Nobody outside your team can see it.', P.lobby(), 'Player 4821 sees the usual lobby'],
      ['No', 'You signed the launch. The money is reserved, and none of it has moved.', P.lobby(), 'Player 4821 still sees the usual lobby'],
      ['No', 'The mission is on your site. This player has not visited yet.', off, 'Player 4821 is not on the site'],
      ['No', 'The player has seen the mission. Seeing it is not a reward.', P.phone({ how: 'mission', day: 0 }), 'What player 4821 sees'],
      ['Yes', 'Your wallet has confirmed 10 free spins. One request, one receipt.', P.phone({ how: 'mission', day: 3, title: 'Three days|done', reward: '10 free spins', when: 'are yours' }), 'What player 4821 sees'],
      ['Yes', 'The report counts this reward as a cost, and compares the mission with no offer.', P.report({ title: 'Three-day mission', note: 'Example data', rows: '' }), 'What you see on day 14']
    ];
    T.choice($('#pl-state'), (v, byUser) => {
      if (!byUser) return;
      const s = STATE[+v];
      steps.forEach((li, i) => { li.classList.toggle('on', i <= +v); li.classList.toggle('now', i === +v); });
      ans.textContent = s[0]; text.textContent = s[1]; see.innerHTML = s[2]; cap.textContent = s[3]; T.pop(see);
      T.say(`${s[0]}. ${s[1]}`);
    });
  }
})();
