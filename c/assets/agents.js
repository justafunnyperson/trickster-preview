/* The agents: edit the headline, change the test, read three verdicts. The HTML already shows the first state. */
(() => {
  'use strict';
  const { $, $$, say, num } = T;

  /* ---------- Designer: the visitor's own words on version A ---------- */
  const input = $('#ag-title'), title = $('#ag-phones .p-title'), phoneA = $('#ag-phones .phone'), FIRST = input.defaultValue;
  const fit = () => {                                    /* a long headline must not push the button off the screen */
    title.style.fontSize = '';
    const one = parseFloat(getComputedStyle(title).lineHeight);
    for (let k = 57; k > 26 && title.offsetHeight > one * 2.2 * k / 57; k -= 3) title.style.fontSize = `calc(${k - 3} * var(--u))`;
  };
  input.value = FIRST;
  input.addEventListener('input', () => {
    const v = input.value.trim() || FIRST;
    if (v === FIRST) title.innerHTML = 'Play on<br>three days'; else title.textContent = v;
    fit();
    phoneA.setAttribute('aria-label', `A player’s phone, version A. ${v}. 10 free spins after Day 3.`);
    say('The headline of version A is updated.', 900);
  });
  addEventListener('resize', fit);

  /* ---------- Experimenter: the groups follow the sentence ---------- */
  const ink = $('#ag-ink'), signBtn = $('#ag-sign'), NOT = $('.sig-by', ink).textContent;
  let signed = false;
  const write = (on) => { signed = on; T.sign(ink, on, on ? 'Signed by you. In a real test, the launch can go ahead now.' : NOT); signBtn.textContent = on ? 'Remove the signature' : 'Sign the launch'; signBtn.classList.toggle('line', on); };
  T.press(signBtn, () => { write(!signed); say($('.sig-by', ink).textContent); });
  const split = $('#ag-split'), parts = $$('.ag-g', split), ALL = 12400;
  T.brief($('#ag-brief'), (w, changed, byUser) => {
    if (!byUser) return;
    const none = +w.none, shares = [(100 - none) / 2, (100 - none) / 2, none];
    split.style.setProperty('--n', none); split.style.setProperty('--a', shares[0] + 'fr'); split.style.setProperty('--c', none + 'fr');
    parts.forEach((p, i) => { $('[data-p]', p).textContent = shares[i] + '%'; $('[data-n]', p).textContent = num(ALL * shares[i] / 100); });
    write(false);                                        /* a changed test needs a new signature */
    $('#ag-line-text').textContent = `Launch both versions for ${w.days} and spend $5,000 at most.`;
    say(`${num(ALL * shares[0] / 100)} players see version A, the same number see version B and ${num(ALL * none / 100)} get no offer, for ${w.days}.`);
  });

  /* ---------- Controller: three results, one page each ---------- */
  /* The same page every time: title, one large line, the range, the word with its reason, two facts. Only the kept test has figures. */
  const page = (o) => `<div class="sheet"><div class="sh-in"><p class="sh-title">${o.title}</p><p class="example sh-note">Example data</p><p class="r-money ag-line-big">${o.big}</p>
    <div class="r-range" role="img" aria-label="${o.label}"><i class="r-band" style="left:${o.band[0]}%;right:${100 - o.band[1]}%"></i><i class="r-zero" style="left:${o.mark}%"></i></div>
    <p class="r-ends ag-ends">${o.ends}</p>
    <div class="r-body"><div><p class="r-word">${o.word}</p><p class="r-text">${o.text}</p></div><table class="r-table"><caption>The test</caption><tbody>${o.rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div></div></div>`;
  const REPORT = {
    keep: () => T.piece.report({ note: 'Example data' }),
    change: () => page({ title: 'Five-day claim, report on quiet players', big: 'Includes $0', band: [14, 86], mark: 38, ends: '<span class="mid" style="left:38%"><b>$0</b></span><span style="right:14%">Likely range</span>', label: 'The likely range starts below zero and ends above it.',
      word: 'Change.', text: 'Not proven yet. The likely range still includes zero, so wait for more data or test a new version.', rows: [['Quiet players', '3,840'], ['Group with no offer', '20%']] }),
    stop: () => page({ title: 'Weekend race, checked before launch', big: 'Below cost', band: [10, 50], mark: 74, ends: '<span style="left:10%">What it can earn</span><span style="right:0"><b>Cost of the prizes</b></span>', label: 'What the race can earn stays below the cost of its prizes.',
      word: 'Stop.', text: 'Stopped before launch, because the race would not earn back its prizes.', rows: [['Players who saw it', 'None'], ['Prizes paid', 'None']] }),
  };
  T.brief($('#ag-says'), (w, changed, byUser) => {
    if (!byUser) return;
    const box = $('#ag-report'); box.innerHTML = REPORT[w.word]();
    T.pop(box); say(`${$('.sh-title', box).textContent}. ${$('.r-word', box).textContent} ${$('.r-text', box).textContent}`);
  });

  /* ---------- the last sentence: what you want to leave with, and what we ask you for it ---------- */
  const ASK = {
    earn: ['Strategist', 'What does one reward cost you?', 'How many players take it?', 'What does a player usually bring in that time?'],
    test: ['Experimenter', 'Who gets the promotion today?', 'How many players can go without it?', 'How long can the test run?'],
    stop: ['Guardian', 'What is the most it may cost?', 'Who must always be left out?', 'Who can stop it on your side?'],
  };
  T.brief($('#ag-end'), ({ ask }, changed, byUser) => {
    if (!byUser) return;
    const [who, ...list] = ASK[ask], box = $('#ag-ask');
    $('#ag-ask-h').textContent = `Three questions from ${who}`; box.innerHTML = list.map((t) => `<li>${t}</li>`).join('');
    if (!T.reduced.matches) [...box.children].forEach((li, k) => li.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: k * 60, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }));
    say(`Three questions from ${who}. ${list.join(' ')}`);
  });
})();
