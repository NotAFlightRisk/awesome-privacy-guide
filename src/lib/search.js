const WEIGHT = { p: 6, d: 5, v: 4, s: 3, c: 2, g: 1 };
const FILLER = new Set(['a', 'alternative', 'alternatives', 'app', 'apps', 'best', 'for', 'free', 'how', 'my', 'online', 'the', 'to']);

export const normalise = (text) =>
  text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const squash = (text) => text.replace(/[\s-]+/g, '');
const match = (name, q) =>
  name === q || name === `${q}s` ? 100 : name.startsWith(q) ? 60 : name.includes(q) ? 40 : 0;

/** The words that matter, or all of them when they're all filler */
function wordsOf(q) {
  const words = q.split(/\s+/);
  const useful = words.filter((word) => !FILLER.has(word));
  return useful.length ? useful : words;
}

function score(item, q, words) {
  const base = match(item.s, q) || match(item.s, words.join(' ')) || match(squash(item.s), squash(q)) / 2;
  const known = `${item.s} ${item.k ?? ''}`;
  const extra = !base && (known.includes(q) || words.every((word) => known.includes(word))) ? 15 : 0;
  return base || extra ? base + extra + WEIGHT[item.t] : 0;
}

/** The best few entries in the search index for what someone's typed */
export function search(items, query, limit = 8) {
  const q = normalise(query);
  if (!q) return [];
  const words = wordsOf(q);
  return items
    .map((item) => ({ item, rank: score(item, q, words) }))
    .filter(({ rank }) => rank)
    .sort((a, b) => b.rank - a.rank || a.item.n.localeCompare(b.item.n))
    .slice(0, limit)
    .map(({ item }) => item);
}
