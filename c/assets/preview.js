/* See it on your site. The chosen picture is read in this tab with a blob address; there is no request anywhere. */
const PV = (() => {
  /* the four promotions: what they say at each step, and their row of small tiles.
     days: every second step is a day that is finished; the control outside the promotion shows the next one */
  const ico = (id) => `<svg viewBox="0 0 200 200" aria-hidden="true"><use href="#s-${id}"/></svg>`;
  const tiles = (all) => `<ol class="pv-tiles" style="--n:${all.length}">${all.map(([o, t, c]) => `<li${c ? ` class="${c}"` : ''}>${ico(o)}<span>${t}</span></li>`).join('')}</ol>`;
  const M = {
    mission: { days: true, t: ['Play on <br>three days', 'Day 1 <br>is done', 'Day 2 <br>is open', 'Day 2 <br>is done', 'Day 3 <br>is open', 'All three <br>days done'], d: ['10 free spins after Day 3.', 'Come back tomorrow for Day 2.', '10 free spins after Day 3.', 'Come back tomorrow for Day 3.', 'Today is the last day.', '10 free spins are in your balance.'], go: ['Play today', 'Day 1 done', 'Play today', 'Day 2 done', 'Play today', 'Done'], art: 'reels', row: (n) => tiles(['star', 'star', 'coin'].map((o, i) => [o, `Day ${i + 1}`, i * 2 < n ? 'on' : i * 2 === n ? 'now' : ''])) },
    wheel: { t: ['Your spin <br>is ready', 'You got <br>5 spins'], d: ['Chances: 5 spins 40%, $2 30%, box 15%, 10 spins 10%, $5 5%.', 'The spins are in your balance.'], go: ['Spin', 'Done'], art: 'wheel', row: () => '' },
    claim: { days: true, t: ['Day 3 <br>is open', 'Claimed <br>for today', 'Day 4 <br>is open', 'Claimed <br>for today', 'Day 5 <br>is open', 'All five <br>days done'], d: ['3 free spins today. One missed day is forgiven.', 'Tomorrow there are 5 free spins.', '5 free spins today. One missed day is forgiven.', 'Tomorrow there is a box.', 'Today there is a box.', 'The last gift is in your balance.'], go: ['Claim', 'Claimed', 'Claim', 'Claimed', 'Claim', 'Done'], art: 'gift', row: (n) => tiles(['star', 'clover', 'gem', 'coin', 'gift'].map((o, i) => [o, `Day ${i + 1}`, (i - 2) * 2 < n ? 'on' : (i - 2) * 2 === n ? 'now' : ''])) },
    race: { t: ['Weekend <br>race', 'You are in <br>the race'], d: ['Friday to Sunday. The best win multiplier counts.', 'It starts on Friday.'], go: ['Join', 'Joined'], art: 'podium', row: (n) => tiles([['cup', '1st'], ['star', '2nd'], ['coin', '3rd'], ['clover', 'You', n ? 'on' : 'now']]) },
  };
  const waits = (m, n) => !!M[m].days && n % 2 === 1 && n < M[m].go.length - 1;
  /* the picture is drawn for the shape of its box, so that no number, label or cup is cut. A very narrow box shows the middle of a wide one. */
  const art = (m, n, w = 640, h = 280) => {
    /* the wheel: one slice in a narrow box, the upper part down to its small slices in a flat one, else the whole of it */
    if (m === 'wheel') {
      const slim = w / h < .65, flat = !slim && (h * 2.83 - 22) * 390 / 444 <= w * 1.02, tall = slim ? h * 2.6 : flat ? h * 2.83 - 22 : Math.min(h, w) * .96, wheel = SCREEN_PARTS.wheel(n ? 0 : null);
      return `<svg viewBox="0 0 390 444" aria-hidden="true" style="top:${(slim || flat ? 8 : (h - tall) / 2).toFixed(1)}px;left:-400%;width:900%;overflow:visible;height:${tall.toFixed(1)}px">${slim ? wheel : wheel.replace('rotate(36.0deg)', 'rotate(48.0deg)')}</svg>`;
    }
    if (w / h < .6) return T.scene(M[m].art, 640, 480);
    const H = Math.round(640 * h / w);
    if (m !== 'claim') return T.scene(M[m].art, 640, H);
    const s = Math.min(H * 1.2, 560), b = 640 / 3;
    return `<svg class="art" viewBox="0 0 640 ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${['--k2', '--k3', '--k2'].map((c, i) => `<rect x="${(i * b).toFixed(1)}" width="${(b + 1).toFixed(1)}" height="${H}" fill="var(${c})"/>`).join('')}<svg class="pop" x="${(320 - s / 2).toFixed(1)}" y="${(H * .04).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" viewBox="0 0 200 200" overflow="visible"><use href="#s-gift"/></svg></svg>`;
  };
  const html = (m, n) => {
    const x = M[m], end = n >= x.go.length - 1 || waits(m, n);
    return `<div class="pv-pic">${art(m, n)}</div>
        <div class="pv-body"><p class="pv-t">${x.t[n]}</p><p class="pv-d">${x.d[n]}</p>${x.row(n)}<button class="pv-go js-only" type="button"${end ? ' aria-disabled="true"' : ''}>${x.go[n]}</button><small>18+. Terms apply.</small></div><button class="pv-x js-only" type="button" aria-label="Close the promotion"></button>`;
  };
  return { M, html, art, waits };
})();

if (typeof document !== 'undefined') addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { $, $$, reduced, clamp } = T, { M, html, art, waits } = PV;
  const tool = $('#pv-tool'), nextDay = $('#pv-day'), stage = $('#pv-stage'), view = $('#pv-view'), promo = $('#pv-promo'), show = $('#pv-show'), img = $('#pv-img'), lobby = $('#pv-lobby'), scroll = $('#pv-scroll');
  const S = { m: 'mission', n: 0, shot: false, tall: false, phone: false };
  const flat = (t) => t.replace(/ <br>/g, ' ');

  /* ---------- colour: text, tiles and button follow the chosen ground and stay readable on it ---------- */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  function paint(c, hex) {
    promo.removeAttribute('style');
    if (!hex) { promo.dataset.skin = c; return; }
    delete promo.dataset.skin;
    const text = ['#ffffff', '#0f2036', '#000000'].find((t) => ratio(t, hex) >= 4.5), light = text !== '#ffffff', far = light ? (lum(hex) > .8 ? '#0f2036' : '#ffffff') : (lum(hex) < .03 ? '#ffffff' : '#000000'), q = far === '#0f2036' || lum(hex) < .03 ? .1 : .2;
    for (const [k, v] of Object.entries({ k: hex, k2: mix(hex, far, q), k3: mix(hex, far, q * 1.7), kt: text, kb: text, kbt: hex })) promo.style.setProperty('--' + k, v);
  }

  /* ---------- the promotion ---------- */
  const picture = () => { const p = $('.pv-pic', promo); if (!p?.clientWidth) return; const shape = [S.m, S.n > 0, p.clientWidth, p.clientHeight].join(); if (p.dataset.shape !== shape) { p.innerHTML = art(S.m, S.n, p.clientWidth, p.clientHeight); p.dataset.shape = shape; } };
  const draw = () => { promo.dataset.m = S.m; promo.innerHTML = html(S.m, S.n); nextDay.hidden = !waits(S.m, S.n) || promo.hidden; fit(); };
  const arrive = () => { if (reduced.matches) return; const from = { corner: 'translateY(40px)', window: 'scale(.94)', strip: 'translateY(100%)' }[view.dataset.place]; promo.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); T.pop(promo, 80); };
  const state = (open) => { promo.hidden = !open; show.hidden = open; view.classList.toggle('closed', !open); nextDay.hidden = !open || !waits(S.m, S.n); };
  const again = () => { S.n = 0; promo.getAnimations().forEach((x) => x.cancel()); state(true); draw(); look(); arrive(); };
  let last = 0;
  promo.addEventListener('click', (e) => {
    if (e.target.closest('.pv-x')) { state(false); show.focus({ preventScroll: true }); T.say('The promotion is closed.'); return; }
    const go = e.target.closest('.pv-go'); if (!go || go.getAttribute('aria-disabled') || e.timeStamp - last < 350) return;
    last = e.timeStamp; step();
  });
  function step() {
    S.n++; draw(); $('.pv-go', promo).focus({ preventScroll: true });
    if (!reduced.matches) {
      const g = $('.sx-turn', promo), on = $$('.pv-tiles .on', promo).pop();
      if (g) { const end = parseFloat(g.style.transform.slice(7)); g.animate([{ transform: `rotate(${end + 756}deg)` }, { transform: `rotate(${end}deg)` }], { duration: 700, easing: 'cubic-bezier(.15,.7,.2,1)' }); }
      on?.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'none' }], { duration: 360 });
    }
    T.say(`${flat(M[S.m].t[S.n])}. ${M[S.m].d[S.n]}`);
  }
  T.press(nextDay, () => { step(); look(); });
  T.press(show, () => { again(); $('.pv-go', promo).focus({ preventScroll: true }); });

  /* ---------- the sentence ---------- */
  const small = matchMedia('(max-width: 800px)'), wide = matchMedia('(min-width: 1001px)');
  /* the promotion is always in view after a change */
  const look = () => {
    const b = (promo.hidden || tool.classList.contains('beside') ? view : promo).getBoundingClientRect(), top = Math.min($('#pv-say').getBoundingClientRect().top, b.top) - 14;
    if (b.top >= 0 && b.bottom <= innerHeight + 1) return;
    scrollTo({ top: scrollY + (b.bottom - top <= innerHeight ? top : Math.min(b.bottom - innerHeight + 14, b.top - 14)), behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  const own = $('#pv-own'), ownBox = $('#pv-own-l'), sw = $('#pv-sw'), colour = $('#pv-say select[name=c]');
  const wear = (c) => { ownBox.hidden = c !== 'own'; sw.hidden = c !== 'found'; paint(c, c === 'own' ? own.value : c === 'found' ? $('input:checked', sw).value : ''); };
  const say = T.brief($('#pv-say'), (w, what, byUser) => {
    if (what === 'm') S.m = w.m;
    if (what === 'p') view.dataset.place = w.p;
    if (what === 'c') wear(w.c);
    if (byUser) { again(); T.say(`${$('#pv-say').querySelector(`select[name=${what}]`).selectedOptions[0].textContent}. The preview is updated.`); }
  });
  own.addEventListener('input', () => { paint('own', own.value); state(true); });
  sw.addEventListener('change', (e) => { paint('found', e.target.value); state(true); });

  /* ---------- size: a computer or a phone, or the shape of the visitor's picture ---------- */
  const size = $('#pv-size');
  /* how much height the promotion itself needs, with a margin around it */
  const need = () => {
    if (promo.hidden) return 0;
    const tall = promo.offsetHeight * (+getComputedStyle(promo).zoom || 1);
    if (view.dataset.place === 'strip') return tall;
    return view.clientWidth <= 600 && view.dataset.place === 'window' ? $('.pv-body', promo).offsetHeight + 150 : tall + 48;
  };
  function fit() {
    const phone = S.shot ? S.tall : S.phone; stage.classList.toggle('phone', phone); tool.classList.toggle('beside', phone && wide.matches); size.hidden = S.shot || small.matches;
    tool.style.minHeight = stage.style.minHeight = stage.style.height = stage.style.flex = view.style.height = img.style.width = '';
    const edge = view.offsetHeight - view.clientHeight, full = view.clientHeight, least = need(), H = Math.max(full, least);
    let h = H;
    if (S.shot) {
      const W = view.clientWidth, r = img.naturalWidth / img.naturalHeight;
      h = Math.round(clamp(W / r, Math.max(least, Math.min(H, 460)), H));
      if (W / r < h) img.style.width = Math.ceil(h * r) + 'px';
    }
    if (h !== full) { view.style.height = h + edge + 'px'; if (!tool.classList.contains('beside')) { tool.style.minHeight = '0'; stage.style.flex = 'none'; stage.style.minHeight = '0'; stage.style.height = h + edge + (edge ? 52 : 0) + 'px'; } }
    picture();
  }
  addEventListener('resize', fit); T.ready(fit);
  T.press(size, () => { S.phone = !S.phone; size.textContent = S.phone ? 'Show a computer screen' : 'Show a phone screen'; fit(); look(); arrive(); T.say(S.phone ? 'Phone screen.' : 'Computer screen.'); });

  /* ---------- the visitor's picture ---------- */
  const err = $('#pv-err'), stay = $('#pv-stay'), file = $('#pv-file'), back = $('#pv-sample');
  let url = '', turn = 0;
  /* the strongest colours of the picture, counted on a small copy */
  function colours() {
    const c = document.createElement('canvas'), k = 72, g = c.getContext('2d', { willReadFrequently: true });
    c.width = k; c.height = clamp(Math.round(k * img.naturalHeight / img.naturalWidth), 1, 160); g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data, bins = new Map();
    for (let i = 0; i < d.length; i += 4) {
      const p = [d[i], d[i + 1], d[i + 2]], hi = Math.max(...p), sat = hi ? (hi - Math.min(...p)) / hi : 0; if (d[i + 3] < 200 || sat < .3 || hi < 60) continue;
      const key = p.map((v) => v >> 5).join(), b = bins.get(key) || [0, 0, 0, 0]; b[0] += p[0]; b[1] += p[1]; b[2] += p[2]; b[3]++; bins.set(key, b);
    }
    const out = [];
    [...bins.values()].map((b) => ({ c: b.slice(0, 3).map((v) => Math.round(v / b[3])), n: b[3] })).map((b) => ({ ...b, s: b.n * (.3 + (Math.max(...b.c) - Math.min(...b.c)) / 255) })).sort((a, b) => b.s - a.s)
      .forEach((b) => { if (out.length < 3 && b.n > 3 && out.every((o) => Math.hypot(...o.map((v, i) => v - b.c[i])) > 90)) out.push(b.c); });
    return out.map((p) => '#' + p.map((v) => v.toString(16).padStart(2, '0')).join(''));
  }
  const strip = () => { $$('label', sw).forEach((e) => e.remove()); $('option[value=found]', colour)?.remove(); };
  const bad = (yes) => { err.hidden = !yes; stay.classList.toggle('off', yes); };
  async function take(f) {
    if (!f) return;
    const id = ++turn, next = URL.createObjectURL(f), test = new Image();
    try { if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw 0; test.src = next; await test.decode(); } catch { URL.revokeObjectURL(next); if (id === turn) { bad(true); T.say(err.textContent); if (err.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }); } return; }
    if (id !== turn) return URL.revokeObjectURL(next);
    bad(false); img.src = next; await img.decode().catch(() => {});
    if (url) URL.revokeObjectURL(url); url = next;
    S.shot = true; S.tall = img.naturalWidth / img.naturalHeight < .8 && img.naturalWidth < 1300; img.hidden = false; lobby.hidden = true; back.hidden = false;
    scroll.scrollTop = 0; scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-label', 'Your screenshot, scrolls'); fit();
    $('#pv-file-t').textContent = 'Choose another';
    strip(); const found = colours();
    if (found.length) {
      found.forEach((h, i) => sw.insertAdjacentHTML('beforeend', `<label><input type="radio" name="pv-c" value="${h}"${i ? '' : ' checked'}><span style="background:${h}"></span><b class="sr">Colour ${i + 1} of your picture</b></label>`));
      colour.add(new Option('my picture’s colours', 'found')); say.set('c', 'found');
    } else say.set('c', 'night');
    again(); T.say('Your screenshot is in the preview.' + (found.length ? ' The promotion uses a colour from it.' : ''));
  }
  file.addEventListener('change', () => { take(file.files[0]); file.value = ''; });
  const best = (files) => [...(files || [])].find((x) => x.type.startsWith('image/')) || files?.[0];
  addEventListener('paste', (e) => take(best(e.clipboardData?.files)));
  /* a file may be dropped anywhere on the page: outside the frame the browser would open it in place of the page */
  const files = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  const over = (yes) => stage.classList.toggle('over', yes);
  let rest = 0;
  for (const t of ['dragenter', 'dragover']) addEventListener(t, (e) => { if (!files(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; over(true); clearTimeout(rest); rest = setTimeout(() => over(false), 700); });
  addEventListener('drop', (e) => { if (!files(e)) return; e.preventDefault(); clearTimeout(rest); over(false); take(best(e.dataTransfer.files)); });
  T.press(back, () => {
    turn++; S.shot = false; img.hidden = true; img.removeAttribute('src'); if (url) URL.revokeObjectURL(url); url = '';
    lobby.hidden = false; back.hidden = true; ['tabindex', 'role', 'aria-label'].forEach((a) => scroll.removeAttribute(a)); bad(false);
    $('#pv-file-t').textContent = 'Choose a screenshot'; strip(); say.set('c', 'night'); again(); file.focus({ preventScroll: true }); T.say('The sample lobby is back.');
  });
  draw();
});
