import { languages } from '../i18n/languages.js';
import { readCache } from './data/load.js';
import { hash } from './i18n.js';
import { jobs } from './jobs.js';

// How much of a new language has to be translated before it goes up
const READY = 0.75;

function coverage(cache) {
  const sizes = jobs().map((job) => [job.payload.length, hash(job.text) in cache]);
  const total = sizes.reduce((sum, [size]) => sum + size, 0);
  return sizes.reduce((sum, [size, done]) => sum + (done ? size : 0), 0) / total;
}

/** English and live languages always ship, and a new one once most of its text is translated */
export const ready = ({ code, live }, cache = readCache(code)) =>
  code === 'en' || live || coverage(cache) >= READY;

export const published = languages.filter((lang) => ready(lang));
