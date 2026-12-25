/* Trust: 1 the signature, 2 one player and five facts, 3 the budget cap, 4 what the compliance team wants to check. */
(() => {
  'use strict';
  const T = window.T, $ = T.$;
  const rise = (els) => { if (!T.reduced.matches) els.forEach((el, i) => el.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 50, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' })); };

  /* ---------- 1 ---------- */
  const ink = $('#tr-ink');
  if (!T.reduced.matches) { T.sign(ink, false); T.ready(() => requestAnimationFrame(() => requestAnimationFrame(() => T.sign(ink, true)))); }

  /* ---------- 2 Exclusions win over everything; then every reason is named ---------- */
  const start = { brk: 'no', list: 'yes', paid: 'no', mail: 'yes', cap: 'no' };
  const answer = (w) => {
    if (w.brk !== 'no') return ['no', 'No', `The player is ${w.brk === 'yes' ? 'on a break' : 'self-excluded'}. No offer, no message and no promotional banner, whatever the other answers are.`];
    const why = [];
    if (w.list === 'no') why.push('The player is not on the approved list for this campaign.');
    if (w.paid === 'yes') why.push('One decision pays one reward, so a second request is refused.');
    if (w.cap === 'yes') why.push('The campaign stopped at its cap. The agent cannot raise it.');
    if (why.length) return ['no', 'No', why.join(' ')];
    if (w.mail === 'no') return ['site', 'On the site only', 'The player did not agree to messages. The offer can appear on the site, but no email is sent.'];
    return ['yes', 'Yes', 'On the site and by email, with the terms shown first.'];
  };
  const box = $('#tr-answer'), word = $('#tr-word'), why = $('#tr-why'), site = $('#tr-site'), mail = $('#tr-email'), reset = $('#tr-reset');
  const offer = site.innerHTML, email = mail.innerHTML, none = '<p class="tr-none">No email</p>';
  let was = 'yes';
  const show = (w, tell) => {
    const [v, big, text] = answer(w);
    word.textContent = big; why.textContent = text;
    reset.hidden = Object.keys(start).every((k) => w[k] === start[k]);
    if (v !== was) {
      const phone = v !== 'no', had = was !== 'no';
      box.dataset.v = v;
      if (phone !== had) { site.innerHTML = phone ? offer : T.piece.lobby(); T.pop(site); }
      if ((v === 'yes') !== (was === 'yes')) { mail.innerHTML = v === 'yes' ? email : none; T.pop(mail); }
      was = v;
      rise([word, why]);
    }
    if (tell) T.say(`${big}. ${text}`);
  };
  const b = T.brief($('#tr-brief'), (w, changed, byUser) => { if (byUser) show(w, true); });
  T.press(reset, () => { for (const k in start) b.set(k, start[k]); $('#tr-brief select').focus({ preventScroll: true }); show(b.words, true); });

  /* ---------- 3 ---------- */
  const CAP = 5000, bar = $('#tr-bar');
  T.brief($('#tr-claim'), ({ ask }, changed, byUser) => {
    if (!byUser) return;
    const v = +ask, paid = Math.min(v, CAP), over = v > CAP, rest = Math.abs(CAP - v);
    bar.dataset.v = over ? 'over' : rest ? 'under' : 'at';
    bar.style.setProperty('--paid', paid); bar.style.setProperty('--no', rest);
    $('#tr-paid').textContent = T.usd(paid); $('#tr-no').textContent = T.usd(rest); $('#tr-no-t').textContent = over ? 'not offered' : 'left';
    const text = v < CAP ? 'The campaign is still running.' : 'The campaign has stopped.';
    $('#tr-state').textContent = text;
    T.say(`${T.usd(paid)} paid.${rest ? ` ${T.usd(rest)} ${over ? 'not offered' : 'left'}.` : ''} ${text}`);
  });

  /* ---------- 4 The choice goes along to the form ---------- */
  const topics = T.$$('#tr-agenda ul');
  T.brief($('#tr-check'), ({ check }, changed, byUser) => {
    $('#tr-book').href = `book.html?check=${check}#bk-security`;
    if (!byUser) return;
    topics.forEach((l) => l.classList.toggle('on', l.dataset.for === check));
    const items = T.$$('.on li', $('#tr-agenda'));
    rise(items);
    T.say(`We go through: ${items.map((i) => i.textContent).join('. ')}.`);
  });
})();
