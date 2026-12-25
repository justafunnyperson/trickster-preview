/* See it on your site. The chosen picture is read in this tab with a blob address; there is no request anywhere. */
(() => {
  'use strict';
  const { $, $$, reduced, clamp } = T;
  const stage = $('#pv-stage'), view = $('#pv-view'), promo = $('#pv-promo'), show = $('#pv-show'), img = $('#pv-img'), lobby = $('#pv-lobby'), scroll = $('#pv-scroll'), set = $('.pv-set');
  const S = { m: 'mission', n: 0, open: true, b: '#1f3dff', shot: false, tall: false };
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  /* ---------- colour: text and button follow the chosen ground ---------- */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const inkL = lum([10, 15, 44]), text = (h) => { const l = lum(rgb(h)); return 1.05 / (l + .05) >= (l + .05) / (inkL + .05) ? '#ffffff' : '#0a0f2c'; };
  const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const paint = (h) => { S.b = h; promo.style.setProperty('--b', h); promo.style.setProperty('--f', h === '#ffffff' ? '#1f3dff' : text(h)); if (S.m === 'wheel') draw(); };

  /* ---------- the four promotions ---------- */
  const ODDS = [['5 spins', 40], ['$2', 30], ['Box', 15], ['10 spins', 10], ['$5', 5]];
  function wheel(n) {
    const f = S.b === '#ffffff' ? '#1f3dff' : text(S.b), tone = [0, .55, .2, .78, .38].map((t) => mix(f, S.b, t));
    let at = n ? 80 : 0, s = '';
    const P = (a, r) => [50 + r * Math.sin(a * 6.28319), 50 - r * Math.cos(a * 6.28319)].map((v) => v.toFixed(2)).join(' ');
    ODDS.forEach(([name, p], i) => { const a = at / 100, b = (at + p) / 100, m = (a + b) / 2; at += p; s += `<path d="M50 50L${P(a, 46)}A46 46 0 0 1 ${P(b, 46)}Z" fill="${tone[i]}"/>${p > 10 ? `<text transform="translate(${P(m, 29)})" text-anchor="middle" dominant-baseline="middle" fill="${text(tone[i])}">${name}</text>` : ''}`; });
    return `<svg class="pv-w" viewBox="0 0 100 100" aria-hidden="true"><g>${s}<circle cx="50" cy="50" r="46" fill="none" stroke="${f}" stroke-width="1.5"/></g><circle cx="50" cy="50" r="7" fill="${S.b}"/><path d="M45 0h10l-5 11z" fill="${S.b}" stroke="${f}"/></svg>`;
  }
  const M = {
    mission: { t: 'Three steps to 10 free spins', done: 'Mission complete', d: ['Step 1: play any game today.', 'Step 2: come back tomorrow.', 'Step 3: play once more.', '10 free spins are in your balance.'], go: ['Play today', 'Play on day 2', 'Play on day 3', 'Done'], pic: (n) => `<div class="pv-3">${list(3, (i) => `<i${i < n ? ' class="on"' : ''}>Day ${i + 1}</i>`)}</div>` },
    wheel: { t: 'Your spin is ready', done: 'You got 5 spins', d: ['Chances: 5 spins 40%, $2 30%, box 15%, 10 spins 10%, $5 5%.', 'The spins are in your balance.'], go: ['Spin', 'Done'], pic: wheel },
    claim: { t: 'Claim today’s reward', done: 'Claimed for today', d: ['Day 3: 3 free spins. One missed day is forgiven.', 'Tomorrow there are 5 free spins.'], go: ['Claim', 'Claimed'], pic: (n) => `<div class="pv-5">${['1', '2', '3', '5', 'Box'].map((x, i) => `<i style="--k:${i}"${i < 2 + n ? ' class="on"' : ''}>${x}</i>`).join('')}</div>` },
    race: { t: 'Weekend race', done: 'You are in the race', d: ['Friday to Sunday. The best win multiplier counts.', 'It starts on Friday.'], go: ['Join', 'Joined'], pic: (n) => `<div class="pv-r">${list(4, (i) => `<i style="--k:${i}" class="${i === 3 ? n ? 'you on' : 'you' : ''}">${i === 3 ? n ? 'You' : 'Your place' : i + 1}</i>`)}</div>` },
  };
  function draw() {
    const m = M[S.m], end = S.n >= m.go.length - 1;
    promo.innerHTML = `<div><p class="pv-t">${end ? m.done : m.t}</p><p class="pv-d">${m.d[S.n]}</p></div><div class="pv-pic">${m.pic(S.n)}</div><div class="pv-act"><button class="pv-go" type="button"${end ? ' aria-disabled="true"' : ''}>${m.go[S.n]}</button><small>18+. Terms apply.</small></div><button class="pv-x" type="button" aria-label="Close the promotion"></button>`;
  }
  const arrive = () => { if (reduced.matches) return; const from = { corner: 'translateY(24px)', window: 'scale(.96)', strip: 'translateY(100%)' }[view.dataset.place]; promo.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' }); };
  const state = (open) => { S.open = open; promo.hidden = !open; show.hidden = open; view.classList.toggle('closed', !open); };
  promo.addEventListener('click', (e) => {
    if (e.target.closest('.pv-x')) { state(false); show.focus({ preventScroll: true }); T.say('The promotion is closed.'); return; }
    const go = e.target.closest('.pv-go'); if (!go || go.getAttribute('aria-disabled') || e.timeStamp - last < 350) return;
    last = e.timeStamp; S.n++; draw(); $('.pv-go', promo).focus({ preventScroll: true });
    const g = $('.pv-w g', promo); if (g && !reduced.matches) g.animate([{ transform: 'rotate(-360deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
    T.say(`${$('.pv-t', promo).textContent}. ${M[S.m].d[S.n]}`);
  });
  let last = 0;
  T.press(show, () => { S.n = 0; draw(); state(true); arrive(); $('.pv-go', promo).focus({ preventScroll: true }); });

  /* ---------- choices ---------- */
  const name = (r) => r.closest('label').textContent.trim();
  T.choice($('#pv-m'), (v, by) => { S.m = v; S.n = 0; draw(); state(true); if (by) { arrive(); T.say(`Promotion: ${M[v].t}.`); } });
  T.choice($('#pv-p'), (v, by) => { view.dataset.place = v; state(true); if (by) { arrive(); T.say(`Place: ${v}.`); } });
  const own = $('#pv-own'), sw = $('#pv-sw');
  sw.addEventListener('change', (e) => { $('.pv-own').classList.remove('on'); paint(e.target.value); state(true); T.say(`Colour: ${name(e.target)}.`); });
  const mine = () => { $$('input', sw).forEach((r) => { r.checked = false; }); $('.pv-own').classList.add('on'); paint(own.value); state(true); };
  own.addEventListener('input', mine); own.addEventListener('click', () => { if (!$('.pv-own').classList.contains('on')) own.value = S.b; });
  let size = 'wide';
  /* A picture lower than the stage gets a frame of its own height, and the promotion stands inside it. On a phone a wide
     picture would be only a narrow strip, so it keeps a useful height and scrolls sideways. */
  const fit = () => {
    stage.classList.toggle('phone', S.shot ? S.tall : size === 'phone');
    stage.style.height = view.style.height = img.style.width = '';
    if (!S.shot) return;
    const H = stage.clientHeight, W = view.clientWidth, r = img.naturalWidth / img.naturalHeight, h = Math.round(clamp(W / r, Math.min(H, 400), H));
    if (W / r < h) img.style.width = Math.ceil(h * r) + 'px';
    if (h < H) view.style.height = h + 'px';
    if (h < H && small.matches) stage.style.height = h + 'px';
  };
  const small = matchMedia('(max-width: 1000px)');
  addEventListener('resize', () => { if (S.shot) fit(); });
  T.choice($('#pv-s'), (v, by) => { size = v; fit(); if (by) T.say(v === 'phone' ? 'Phone screen.' : 'Computer screen.'); });

  /* ---------- the visitor's picture ---------- */
  const err = $('#pv-err'), file = $('#pv-file'), back = $('#pv-sample');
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
  const strip = () => { $$('.found', sw).forEach((e) => e.remove()); $('#pv-found').hidden = true; };
  const reset = () => { strip(); $('input', sw).checked = true; $('.pv-own').classList.remove('on'); paint('#1f3dff'); };
  async function take(f) {
    if (!f) return;
    const id = ++turn, next = URL.createObjectURL(f), test = new Image(); test.src = next;
    try { if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw 0; await test.decode(); } catch { URL.revokeObjectURL(next); if (id === turn) { err.hidden = false; T.say(err.textContent); } return; }
    if (id !== turn) return URL.revokeObjectURL(next);
    err.hidden = true; img.src = next; await img.decode().catch(() => {});
    if (url) URL.revokeObjectURL(url); url = next;
    S.shot = true; S.tall = img.naturalWidth / img.naturalHeight < .8 && img.naturalWidth < 1300; img.hidden = false; lobby.hidden = true; back.hidden = false; set.classList.add('shot');
    scroll.scrollTop = 0; scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-label', 'Your screenshot, scrolls'); fit();
    $('#pv-file-t').textContent = 'Choose another';
    strip(); const found = colours();
    found.forEach((h, i) => sw.insertAdjacentHTML('beforeend', `<label class="found" title="From your screenshot"><input type="radio" name="pv-c" value="${h}"><span style="background:${h}"></span><b class="sr">Colour ${i + 1} from your screenshot</b></label>`));
    if (found.length) { const r = $('.found input', sw); r.checked = true; $('.pv-own').classList.remove('on'); paint(found[0]); $('#pv-found').hidden = false; } else reset();
    S.n = 0; draw(); state(true); arrive(); T.say('Your screenshot is in the preview.' + (found.length ? ' The promotion uses a colour from it.' : ''));
  }
  file.addEventListener('change', () => { take(file.files[0]); file.value = ''; });
  addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f) take(f); });
  let deep = 0;
  stage.addEventListener('dragenter', (e) => { e.preventDefault(); deep++; stage.classList.add('over'); });
  stage.addEventListener('dragover', (e) => e.preventDefault());
  stage.addEventListener('dragleave', () => { if (--deep <= 0) { deep = 0; stage.classList.remove('over'); } });
  stage.addEventListener('drop', (e) => { e.preventDefault(); deep = 0; stage.classList.remove('over'); take(e.dataTransfer.files[0]); });
  T.press(back, () => {
    turn++; S.shot = false; img.hidden = true; img.removeAttribute('src'); if (url) URL.revokeObjectURL(url); url = '';
    lobby.hidden = false; back.hidden = true; set.classList.remove('shot'); scroll.removeAttribute('tabindex'); scroll.removeAttribute('role'); scroll.removeAttribute('aria-label'); err.hidden = true;
    $('#pv-file-t').textContent = 'Choose a screenshot'; reset(); S.n = 0; draw(); state(true); fit(); file.focus({ preventScroll: true }); T.say('The sample lobby is back.');
  });
  draw(); paint(S.b);
})();
