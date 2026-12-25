(() => {
  'use strict';
  const T = window.T, { $, num, usd, clamp } = T;

  /* ---------- opening: the active players leave the crowd and stand together ---------- */
  T.ready(() => {
    const dots = new T.Dots($('#pr-sign'), T.COBALT, T.COBALT), label = $('.pr-count');
    let pale = [], solid = [], data, t = T.reduced.matches ? 1 : 0, ms = -350;
    const scene = {
      dots,
      layout() {
        dots.fit();
        const { w, h } = dots; if (!w || !h) return;
        const step = T.phone.matches ? 13 : clamp(w / 30, 13, 30), row = step * .8660254;
        /* the label stands between the crowd and the active players */
        const box = $('#pr-sign').getBoundingClientRect(), l = label.getBoundingClientRect(), cut = l.top - box.top, from = l.bottom - box.top;
        const rnd = T.seeded(9); pale = []; solid = [];
        for (let j = 0, y = row / 2; y < cut; y += row, j++) for (let x = j % 2 ? step : step / 2; x < w + step / 2; x += step) pale.push([x, y]);
        for (let j = 0, y = h - row / 2; y > from; y -= row, j++) for (let x = j % 2 ? step : step / 2; x < w + step / 2; x += step)
          solid.push([x, y, rnd() * w, rnd() * h * .96, rnd() * .35]);
        data = new Float32Array((pale.length + solid.length) * T.STRIDE); scene.step = step;
        if (T.reduced.matches) t = 1;
      },
      frame(now, dt) {
        ms += dt; if (t < 1) t = clamp(ms / 700);
        label.style.opacity = t < 1 ? T.smooth(.75, 1, t) : 1;
        let o = 0;
        const put = (x, y, r, a) => { data[o] = x; data[o + 1] = y; data[o + 2] = r; data[o + 3] = 0; data[o + 4] = a; o += T.STRIDE; };
        for (const p of pale) put(p[0], p[1], scene.step * .2, .34);
        for (const p of solid) { const q = T.easeInOut(clamp(t * 1.35 - p[4])); put(T.lerp(p[2], p[0], q), T.lerp(p[3], p[1], q), scene.step * .42, 1); }
        dots.draw(data, pale.length + solid.length);
        return t < 1;
      },
    };
    T.run($('.pr-sign'), scene);
  });

  /* ---------- calculator ---------- */
  const two = (v) => { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
  /* sliders run on a log scale, so small and large casinos both get room; a zero start is its own stop */
  const keys = {
    players: { v: 40000, lo: 1000, hi: 500000, min: 1, max: 1e7, name: 'active players', text: num, empty: 'Write your active players a month, for example 40,000.' },
    value: { v: 40, lo: 5, hi: 400, min: .01, max: 1e4, cents: true, name: 'revenue per player', empty: 'Write your revenue per player a month, for example $40.', text: (v) => usd(v, v % 1 !== 0) },
    rewards: { v: 20000, lo: 500, hi: 500000, min: 0, max: 1e7, zero: true, name: 'rewards', empty: 'Write your rewards a month, or 0.', text: (v) => usd(v) },
    fee: { v: 0, lo: 500, hi: 500000, min: 0, max: 1e7, zero: true, name: 'platform fee', empty: 'Write the fee from your quote, or 0.', text: (v) => usd(v), own: true },
  };
  const toValue = (k, s) => k.zero && s <= 0 ? 0 : clamp(+two(k.lo * (k.hi / k.lo) ** (s / 100)).toFixed(2), k.lo, k.hi);
  const toSlide = (k, v) => v <= k.lo ? 0 : clamp(Math.log(v / k.lo) / Math.log(k.hi / k.lo) * 100, 0, 100);
  const up = (v, places) => Math.ceil(v * 10 ** places - 1e-7) / 10 ** places;

  const field = { extra: 0, data: new Float32Array(2000 * T.STRIDE), dots: new T.Dots($('#pr-field'), T.WHITE, T.WHITE),
    layout() { this.dots.fit(); this.place(); },
    /* 1,000 dots are today's players; the extra ones stand to the right of them */
    place() {
      const { w, h } = this.dots, rows = T.phone.matches ? 24 : 10, cols = Math.ceil(1000 / rows), more = Math.ceil(this.extra / rows);
      const s = w / (cols + (more ? more + 1 : 0)), top = h - rows * s, d = this.data;
      this.n = 1000 + this.extra;
      for (let i = 0; i < this.n; i++) {
        const isNew = i >= 1000, j = isNew ? i - 1000 : i, c = Math.floor(j / rows) + (isNew ? cols + 1 : 0), r = j % rows, o = i * T.STRIDE;
        d[o] = (c + .5) * s; d[o + 1] = top + (rows - r - .5) * s; d[o + 2] = s * (isNew ? .46 : .24); d[o + 3] = 0; d[o + 4] = isNew ? 1 : .6;
      }
    },
    frame() { this.dots.draw(this.data, this.n); return false; } };

  /* reads what people type: 40,000 40.000 40 000 40k 1.5m $40.50 40,50 */
  const parse = (raw, cents) => {
    const m = raw.toLowerCase().replace(/[$\s\u00a0\u202f'\u2019]/g, '').match(/^([\d.,]*\d[.,]?)(k|m)?$/);
    if (!m) return null;
    const unit = { k: 1e3, m: 1e6 }[m[2]] || 1, d = m[1].replace(/[.,]$/, ''), marks = d.match(/[.,]/g) || [], last = marks[marks.length - 1], tail = d.length - 1 - d.lastIndexOf(last);
    const kinds = new Set(marks).size;
    /* a mark is a decimal point if two kinds are used, or if it does not cut off exactly three digits */
    const decimal = kinds === 2 || marks.length === 1 && (unit > 1 || tail !== 3 || cents && last === '.');
    const at = decimal ? d.lastIndexOf(last) : d.length;
    const v = parseFloat(d.slice(0, at).replace(/[.,]/g, '') + '.' + d.slice(at + 1)) * unit;
    return Number.isFinite(v) ? cents ? Math.round(v * 100) / 100 : Math.round(v) : null;
  };

  const show = (byUser) => {
    const { players, value, rewards, fee } = keys, bad = Object.values(keys).find((k) => k.bad), sumOf = (k) => k.bad ? '?' : k.text(k.v);
    $('#pr-sum').textContent = `(${sumOf(rewards)} + ${sumOf(fee)}) ÷ (${sumOf(players)} × ${sumOf(value)})`;
    $('#pr-plus').hidden = !!(bad || fee.v);
    if (bad) {
      /* no number at all is better than a wrong one */
      $('#pr-pct').textContent = '?%'; $('#pr-pct').parentElement.classList.remove('long');
      $('#pr-need').textContent = bad.bad; $('#pr-same').textContent = $('#pr-mark').textContent = '';
      $('#pr-field-key').textContent = 'Small dots are your active players today.';
      field.extra = 0; field.place(); field.wake?.();
      if (byUser) T.say(bad.bad, 700);
      return;
    }
    const cost = rewards.v + fee.v, share = cost / (players.v * value.v) * 100;
    const over = share > 100, pct = over ? '>100%' : up(share, 1).toFixed(1) + '%', each = up(cost / players.v, 2), more = Math.ceil(cost / value.v - 1e-7);
    $('#pr-pct').textContent = pct; $('#pr-pct').parentElement.classList.toggle('long', pct.length > 4);
    const covers = fee.v && rewards.v ? 'the rewards and the platform fee' : fee.v ? 'the platform fee' : 'the rewards';
    $('#pr-need').textContent = !cost ? 'There is nothing to cover yet. Set the rewards or the fee.'
      : over ? `These costs are higher than the revenue you entered. It would have to more than double to cover ${covers}.`
        : fee.v ? `Revenue must rise by at least this much to cover ${covers}.`
          : `Rewards alone need ${pct} more revenue. Add the platform fee from your quote.`;
    $('#pr-same').textContent = cost && !over ? `That is ${usd(each, true)} more per active player, or the revenue of ${num(more)} more ${more === 1 ? 'player' : 'players'}.` : '';
    const left = Object.values(keys).filter((k) => !k.own).map((k) => k.name);
    $('#pr-mark').textContent = (left.length === 3 ? 'Example data' : left.length ? `Example data for ${left.join(' and ')}` : 'Your own figures');
    const unit = players.v / 1000;
    field.extra = cost ? clamp(Math.round(share * 10), 1, 1000) : 0;
    $('#pr-field-key').textContent = `Small dots are your active players today${unit < 1 ? '' : `, about ${unit < 10 ? +unit.toFixed(1) : num(Math.round(unit))} to a dot`}. ${over ? 'The large dots would need more room than this.' : 'The large dots are the extra players whose revenue would cover the cost.'}`;
    field.place(); field.wake?.();
    if (byUser) T.say(`${over ? '' : fee.v ? pct + '. ' : ''}${$('#pr-need').textContent} ${$('#pr-same').textContent}`, 700);
  };

  for (const [name, k] of Object.entries(keys)) {
    const box = $(`.pr-in[data-key="${name}"]`), text = $('.input', box), slide = $('.range', box);
    slide.step = .5;
    const error = $('.error', box);
    const note = (message) => { k.bad = message; error.textContent = message; error.hidden = !message; if (message) text.setAttribute('aria-invalid', 'true'); else text.removeAttribute('aria-invalid'); };
    const slider = T.range(slide, { text: (s) => k.text(toValue(k, s)), on: (s, byUser) => {
      if (!byUser) return;
      k.v = toValue(k, s); k.own = true; note(''); text.value = k.text(k.v); show(true);
    } });
    const place = () => { slider.set(toSlide(k, k.v)); slide.setAttribute('aria-valuetext', k.text(k.v)); };
    text.addEventListener('focus', () => text.select());
    text.addEventListener('input', () => {
      const v = parse(text.value, k.cents);
      note(v === null || v < k.min ? k.empty : v > k.max ? `This calculator goes up to ${k.text(k.max)}.` : '');
      if (!k.bad) { k.v = v; k.own = true; place(); }
      show(true);
    });
    text.addEventListener('change', () => { if (!k.bad) text.value = k.text(k.v); });
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter') text.blur(); });
    place();
  }
  T.run($('.pr-field'), field);
  show(false);
})();
