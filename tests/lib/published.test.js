import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hash } from '../../src/lib/i18n.js';
import { jobs } from '../../src/lib/jobs.js';
import { ready } from '../../src/lib/published.js';

/** A cache holding roughly `share` of the site's text, by size */
function cacheOf(share) {
  const all = jobs();
  const total = all.reduce((sum, job) => sum + job.payload.length, 0);
  const cache = {};
  let done = 0;
  for (const job of all) {
    if (done >= share * total) break;
    cache[hash(job.text)] = 'translated';
    done += job.payload.length;
  }
  return cache;
}

test('a live language stays up even with nothing in its cache', () => {
  assert.equal(ready({ code: 'de', live: true }, {}), true);
});

test('a new language only goes up once most of its text is translated', () => {
  assert.equal(ready({ code: 'nl' }, cacheOf(0.7)), false);
  assert.equal(ready({ code: 'nl' }, cacheOf(0.8)), true);
});
