const PAUSE = 2000;
let timer, flush;

/** Sends a Plausible event, or quietly doesn't on a build without it */
export const track = (name, props) => window.plausible?.(name, { props });

/** An email address or a phone number, which stays in the browser */
const personal = (query) => query.includes('@') || query.replace(/\D/g, '').length > 6;

/** One Search event per pause in typing, and the words only when nothing turned up */
export function trackSearch(query, found) {
  clearTimeout(timer);
  flush = () => {
    clearTimeout(timer);
    flush = undefined;
    const term = personal(query) ? {} : { term: query };
    track('Search', found ? { found: 'yes' } : { found: 'no', ...term });
  };
  timer = setTimeout(flush, PAUSE);
}

if (typeof window !== 'undefined') {
  addEventListener('visibilitychange', () => document.hidden && flush?.());
}
