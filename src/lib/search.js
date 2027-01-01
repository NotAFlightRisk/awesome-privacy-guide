const WEIGHT = { p: 6, d: 5, v: 4, s: 3, c: 2, g: 1 };
const JAPANESE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

export const normalise = (text) =>
  text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Words like "best", "free" and "how to", in each of our languages */
const FILLER = new Set(
  normalise(`
    a alternative alternatives app apps best for free how my online the to
    alternativen am beste bester bestes das der die ersatz für gratis kostenlos kostenlose kostenloser kostenloses mein wie zu zum
    al alternativa alternativas como de del el gratuito gratuita la las los mejor mejores mi para
    au comment des du gratuit gratuite gratuits le les application meilleur meilleure meilleurs mon pour remplacer
    ao aplicativo aplicativos da do grátis melhor melhores meu
    alternativi come di gratuiti il lo miglior migliore migliori mio per
    альтернатива аналог аналоги бесплатно бесплатные бесплатный вместо для замена как лучшие лучший приложение приложения
    の を が に は で と へ や から おすすめ 代わり 代替 無料 方法 設定 アプリ ソフト 比較
  `).split(/\s+/),
);

const segmenter = Intl.Segmenter && new Intl.Segmenter('ja', { granularity: 'word' });
const squash = (text) => text.replace(/[\s-]+/g, '');
const match = (name, q) =>
  name === q || name === `${q}s` ? 100 : name.startsWith(q) ? 60 : name.includes(q) ? 40 : 0;

/** Japanese doesn't put spaces between words, so they need finding */
const split = (word) =>
  segmenter && JAPANESE.test(word)
    ? [...segmenter.segment(word.normalize('NFC'))].filter((part) => part.isWordLike).map((part) => normalise(part.segment))
    : [word];

/** The words that matter, or the whole lot when they're all filler */
function wordsOf(q) {
  const words = q.split(/\s+/).flatMap(split);
  const useful = words.filter((word) => !FILLER.has(word));
  return useful.length ? useful : [q];
}

const found = (item, has) => (has(item.s) ? 20 : has(`${item.s} ${item.k ?? ''}`) ? 15 : 0);

function exact(item, q, words) {
  const base = match(item.s, q) || match(item.s, words.join(' ')) || match(squash(item.s), squash(words.join(''))) / 2;
  return base || found(item, (text) => text.includes(q) || words.every((word) => text.includes(word)));
}

/** Whether two words only end differently, like phones and phone */
function related(a, b) {
  if (a === b || a === `${b}s`) return true;
  let same = 0;
  while (same < a.length && a[same] === b[same]) same++;
  return same > 3 && same > 2 * (Math.max(a.length, b.length) - same);
}

function loose(item, q, words) {
  return found(item, (text) => {
    const parts = text.split(/[^\p{L}\p{N}]+/u);
    return words.every((word) => parts.some((part) => related(word, part)));
  });
}

/** The best few entries in the search index for what someone's typed */
export function search(items, query, limit = 8) {
  const q = normalise(query);
  if (!q) return [];
  const words = wordsOf(q);
  const ranked = (score) =>
    items.map((item) => ({ item, rank: score(item, q, words) })).filter(({ rank }) => rank);
  const results = ranked(exact);
  return (results.length ? results : ranked(loose))
    .map(({ item, rank }) => ({ item, rank: rank + WEIGHT[item.t] }))
    .sort((a, b) => b.rank - a.rank || a.item.n.localeCompare(b.item.n))
    .slice(0, limit)
    .map(({ item }) => item);
}
