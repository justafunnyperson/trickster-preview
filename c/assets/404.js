(() => {
  'use strict';
  const T = window.T, words = T.brief(T.$('#nf-brief'));
  T.$('#nf-form').addEventListener('submit', (e) => { e.preventDefault(); location.href = words.words.to + '.html'; });
})();
