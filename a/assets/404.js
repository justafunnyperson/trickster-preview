(() => {
  'use strict';
  const T = window.T;
  /* 4, a control group in place of the zero, 4 */
  T.ready(() => {
    const place = (w, h) => {
      const s = Math.min(h * .98, w * .91 / 2.68), gap = s * .08;
      return { s, y: (h - s) / 2, x: w / 2, left: w / 2 - s * .5 - gap - s * .76, right: w / 2 + s * .5 + gap };
    };
    const crowd = T.crowd(T.$('#nf-dots'), {
      a: T.WHITE, b: T.CORAL_LIT, start: 'all', n: T.phone.matches ? 900 : 2100,
      forms: {
        all: (w, h, n) => { const p = T.rect(n, 0, 0, w, h, { size: .22 }), o = T.shuffled(n, 4); return p.map((_, i) => [...p[o[i]], 0, .7]); },
        lost: (w, h, n) => {
          const q = place(w, h), side = Math.round(n * .33), mid = n - side * 2;
          const box = { y: q.y, w: q.s * .76, h: q.s };
          return [...T.shape({ text: '4' }, side, { ...box, x: q.left, align: 1 }), ...T.shape({ text: '4' }, side, { ...box, x: q.right, align: 0 }),
            ...T.disc(mid, q.x, q.y + q.s / 2, q.s * .5, .72).map((p) => [...p, 1])];
        },
      },
    });
    setTimeout(() => crowd.go('lost', { ms: 700 }), T.reduced.matches ? 0 : 300);
  });
})();
