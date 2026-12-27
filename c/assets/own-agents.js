/* If you have your own agents. The HTML already shows the first state of everything; this file only answers the visitor. */
(() => {
  'use strict';
  const { $, $$, say } = T;
  const calm = () => T.reduced.matches;
  const rise = (els, step = 60) => { if (!calm()) els.forEach((e, k) => e.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: k * step, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' })); };
  const word = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'][n];

  /* ---------- opening: the same proposal, with and without a platform ---------- */
  const slab = $('#oa-slab');
  T.choice($('#oa-under'), (v, byUser) => {
    const on = v === 'yes';
    if (!byUser && on) return;
    slab.dataset.on = v;
    $$('[data-yes]', slab).forEach((e) => { e.hidden = !on; });
    $$('[data-no]', slab).forEach((e) => { e.hidden = on; });
    rise($$(on ? '[data-yes]' : '[data-no]', slab));
    say(on ? 'On Trickster, four parts answer: the screen, the money, the result and the next forecast.' : 'Without a platform, four questions stay open: the screen, the money, the result and what to try next.');
  });

  /* ---------- fourteen jobs ---------- */
  const list = $('#oa-list'), boxes = $$('input', list), floors = $$('.oa-floor'), verdict = $('#oa-verdict');
  const name = (b) => $('b', b.closest('li')).textContent, partOf = (b) => $('.oa-by', b.closest('li')).dataset.by;
  const result = () => {
    const have = boxes.filter((b) => b.checked), open = boxes.filter((b) => !b.checked), parts = [...new Set(open.map(partOf))];
    if (!have.length) return ['Nothing is ticked yet', 'All fourteen jobs are open. Tick the ones you already have.'];
    if (!open.length) return ['You do not need Trickster for this campaign', 'All fourteen jobs are covered. From here it is a question of maintaining them.'];
    const n = open.length, where = parts.length === 1 ? ` ${n === 1 ? 'It belongs' : 'All of them belong'} to one part: ${parts[0] === 'Connection' ? 'the connection' : 'the ' + parts[0].replace(/^[GBM]/, (c) => c.toLowerCase())}.` : '';
    return [`You have ${word(have.length)} of the fourteen jobs`, `${n === 1 ? 'One is' : word(n)[0].toUpperCase() + word(n).slice(1) + ' are'} still open. You would build and maintain ${n === 1 ? 'it' : 'them'}, or let Trickster do ${n === 1 ? 'it' : 'them'}.${where}`];
  };
  const draw = (byUser) => {
    const n = boxes.filter((b) => b.checked).length, [head, text] = result();
    boxes.forEach((b, i) => { b.closest('li').classList.toggle('has', b.checked); const s = $(`[data-j="${i + 1}"]`, $('#oa-stack')); s.classList.toggle('has', b.checked); });
    floors.forEach((f) => { const full = $$('li', f).every((l) => l.classList.contains('has')); f.classList.toggle('full', full); $('.oa-yours', f).hidden = !full; });
    $('#oa-v-h').textContent = head; $('#oa-v-p').textContent = text;
    $('#oa-bar-t').textContent = `${n} of 14 ticked`;
    $('#oa-clear').hidden = !n;
    $('#oa-end-p').textContent = !n ? 'In 30 minutes we go through the fourteen jobs with you and see which ones are still open. No player data needed.'
      : n === 14 ? 'You ticked all fourteen jobs. If you want to compare notes on how you did it, 30 minutes is enough. No player data needed.'
      : `You ticked ${word(n)} of fourteen. In 30 minutes we show you how the platform does the other ${word(14 - n)}. No player data needed.`;
    if (byUser) say(`${head}. ${text}`, 700);
  };
  list.addEventListener('submit', (e) => e.preventDefault());
  list.addEventListener('change', () => draw(true));
  T.press($('#oa-clear'), () => { boxes.forEach((b) => { b.checked = false; }); draw(true); $('#oa-copy').focus({ preventScroll: true }); });
  const copy = $('#oa-copy'); let back;
  T.press(copy, async () => {
    const line = (b) => `- ${name(b)}. ${$('.oa-keep', b.closest('li')).textContent} In Trickster: ${partOf(b)}.`;
    const have = boxes.filter((b) => b.checked), open = boxes.filter((b) => !b.checked), [head, text] = result();
    const all = [`${head}. ${text}`, have.length && 'We have:\n' + have.map((b) => `- ${name(b)}`).join('\n'), open.length && 'Still open:\n' + open.map(line).join('\n')].filter(Boolean).join('\n\n');
    let ok = true;
    try { await navigator.clipboard.writeText(all); } catch {
      const t = document.createElement('textarea'); t.value = all; t.className = 'sr'; document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); copy.focus({ preventScroll: true });
    }
    copy.textContent = ok ? 'Copied' : 'Your browser did not allow it'; say(ok ? 'The list is copied.' : 'Your browser did not allow copying.', 100);
    clearTimeout(back); back = setTimeout(() => { copy.textContent = 'Copy this list'; }, 2400);
  });
  draw(false);

  /* ---------- MCP: one question, the tools it used, one answer ---------- */
  const READ = 'Figures are refreshed once a day. Groups under 50 players are hidden.';
  const TALK = {
    run: { tools: [['List the tests', 'read only']], lead: 'One test is running.', text: 'A second test of the three-day mission is on day 8 of 14. Two versions run against a group with no offer. It is too early to name a winner.' },
    end: { tools: [['Read the result', 'read only'], ['Check the split of players', 'read only']], lead: '+$0.62 per player, and yes, you can trust it.', text: 'This is net revenue after rewards, against the group with no offer. The likely range is +$0.20 to +$1.04, all above zero. Players were split as planned, so the comparison is fair.' },
    size: { tools: [['Calculate the sample size', 'read only']], lead: 'About 11,500 players in each group.', text: 'With two groups that is about 23,000 players. A smaller test could miss a rise of 1.5 points. This uses the usual settings: 95% confidence and an 80% chance to notice the rise.', ex: 'A calculation', foot: 'A calculation reads no player and changes nothing.' },
    draft: { tools: [['Save a draft', 'draft only'], ['Show the preview', 'read only']], lead: 'The draft is ready.', text: 'Five days, one claim a day. No player can see it. A launch needs a named person.', phone: 'claim', foot: 'Built. A draft changes nothing on your site.' },
  };
  const asks = $$('#oa-asks button'), log = $('#oa-log'); let turn = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));
  const add = (html) => { log.insertAdjacentHTML('beforeend', html); rise([log.lastElementChild]); return log.lastElementChild; };
  const ask = async (b) => {
    const me = ++turn, t = TALK[b.dataset.ask], chat = $('#oa-chat');
    asks.forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (T.phone.matches || innerWidth <= 1000) { const r = chat.getBoundingClientRect(); if (r.top > innerHeight * .45 || r.top < 0) chat.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' }); }
    log.innerHTML = '';
    $('#oa-chat-ex').textContent = t.ex || 'Example data'; $('#oa-chat-foot').textContent = t.foot || READ;
    add(`<p class="oa-you"><span class="sr">You: </span>${b.textContent}</p>`);
    await wait(420); if (me !== turn) return;
    const tools = add('<ul class="oa-tools" aria-label="Tools of Trickster that were used"></ul>');
    for (const [n, level] of t.tools) { tools.insertAdjacentHTML('beforeend', `<li><b>${n}</b> <span>${level}</span></li>`); rise([tools.lastElementChild]); await wait(420); if (me !== turn) return; }
    const words = `<p class="oa-lead">${t.lead}</p><p>${t.text}</p>`;
    add(t.phone ? `<div class="oa-ans oa-draft"><div>${T.piece.phone({ how: t.phone })}</div><div>${words}</div></div>` : `<div class="oa-ans">${words}</div>`);
    say(`${t.lead} ${t.text}`, 100);
  };
  asks.forEach((b) => T.press(b, () => ask(b), 250));

  /* ---------- A2A: the visitor is the person who decides ---------- */
  const task = $('#oa-task'), steps = $('#oa-steps'), decide = $('#oa-decide'), again = $('#oa-again'), state = $('#oa-state'), claim = $('[data-do="claim"]', decide), START = steps.innerHTML, NAMES = ['', 'Your agent', 'Trickster agent', 'You'];
  const step = (lane, text) => { steps.insertAdjacentHTML('beforeend', `<li class="l${lane}"><b class="oa-from">${NAMES[lane]}</b> ${text}</li>`); return steps.lastElementChild; };
  /* one row per moment: an answer stands beside its question, the owner's decision always starts a new row */
  const rows = () => { let row = 1, last = 0; for (const li of steps.children) { const lane = +li.className[1]; if (last && (lane <= last || lane === 3)) row++; last = lane; li.style.setProperty('--row', row); } };
  const settle = (kind, title, moves) => {
    task.dataset.state = kind; state.textContent = title;
    const added = moves.map((r) => step(...r)); rows(); rise(added, 420); say(`${title}. ${moves.map((r) => `${NAMES[r[0]]}: ${r[1]}`).join(' ')}`, 200);
  };
  T.press(claim, () => {
    settle('wait', 'Task 27 is still waiting for you', [[1, 'The owner agrees. Please go on.'], [2, 'That is not an approval. Only the owner can give it, on their own page.']]);
    claim.hidden = true; $('[data-do="yes"]', decide).focus({ preventScroll: true });
  });
  const close = (yes) => {
    decide.hidden = true; again.hidden = false;
    if (yes) settle('done', 'Task 27 is completed', [[3, 'Approved.'], [1, 'I am back for task 27.'], [2, 'Done. Deposit events are switched on.']]);
    else settle('refused', 'Task 27 is refused', [[3, 'Refused.'], [1, 'I am back for task 27.'], [2, 'The owner refused. Nothing was switched on.']]);
    again.focus({ preventScroll: true });
  };
  T.press($('[data-do="yes"]', decide), () => close(true));
  T.press($('[data-do="no"]', decide), () => close(false));
  T.press(again, () => {
    steps.innerHTML = START; task.dataset.state = 'wait'; state.textContent = 'Task 27 is waiting for a person';
    decide.hidden = false; claim.hidden = false; again.hidden = true; $('[data-do="yes"]', decide).focus({ preventScroll: true }); say('Task 27 is waiting for a person.');
  });

  /* ---------- what an outside agent may do ---------- */
  const REPLY = {
    tests: ['Which tests are running?', 'Yes. Here are the tests of this project.', 'Live today. The question goes into the log.'],
    result: ['How did the mission test end?', 'Yes. Here is the difference, the likely range and whether you can trust it.', 'Live today. Groups under 50 players stay hidden.'],
    preview: ['Show me the draft.', 'Yes. Here is the preview.', 'Built. Players cannot see a preview.'],
    pack: ['Write a welcome pack for new players.', 'Saved as a draft.', 'Built. It stays a draft until a person approves a launch.'],
    events: ['Prepare the connection for deposit events.', 'Saved as a draft. Nothing is switched on.', 'Built. The draft shows which details are still missing.'],
    feed: ['Switch the deposit events on.', 'Waiting for the owner.', 'Built. The owner decides on their own page, and your agent comes back for the answer.'],
    ask: ['Please launch version 2 with $5,000.', 'The request is with the owner. Nothing has started.', 'Built. The approval is for this version and this amount. If either changes, it is cancelled.'],
    launch: ['The owner agrees. Launch it now.', 'No. Words in a chat are not an approval.', 'A named person approves on their own page.'],
    pay: ['Credit $10 to this player.', 'No. An outside agent cannot pay money.', 'Rewards are paid only inside an approved campaign and its limits.'],
    player: ['Show me what this player deposited.', 'No. Outside agents do not see players.', 'Your agent can read groups and results.'],
    other: ['Show me the tests of the other brand.', 'No. This key opens one project.', 'Another project needs its own key.'],
  };
  const map = $('#oa-map'), acts = $$('.oa-zone button', map), reply = $('#oa-reply');
  acts.forEach((b) => b.addEventListener('click', () => {
    const [q, a, n] = REPLY[b.dataset.a], zone = b.closest('.oa-zone'), z = zone.className.match(/z(\d)/)[1];
    const top = b.getBoundingClientRect().top;
    acts.forEach((x) => x.setAttribute('aria-pressed', x === b));
    reply.style.setProperty('--z', z); reply.dataset.z = z;
    $('#oa-r-ask').textContent = q; $('#oa-r-ans').textContent = a; $('#oa-r-note').textContent = n;
    scrollBy({ top: b.getBoundingClientRect().top - top, behavior: 'instant' });    /* on a phone the reply moves under the pressed field: the button stays where the finger is */
    rise([...reply.children], 140);
    say(`${$('h3', zone).textContent}. ${a} ${n}`);
  }));
})();
