import { test } from 'node:test';
import assert from 'node:assert/strict';
import { languages } from '../../src/i18n/languages.js';
import { addresses } from '../../src/lib/i18n.js';
import { published } from '../../src/lib/published.js';
import { alternates, pagesFor } from '../../src/lib/routes.js';

test('no two pages share a URL, in any language', () => {
  const seen = new Map();
  for (const { code } of languages) {
    for (const page of pagesFor(code)) {
      assert.ok(!seen.has(page.path), `${page.path} is both ${seen.get(page.path)} and ${page.id}`);
      seen.set(page.path, page.id);
    }
  }
});

test('every page exists in every language, so hreflang never points nowhere', () => {
  for (const page of pagesFor('en')) {
    const versions = alternates(page.id);
    assert.equal(versions.filter((version) => version.path).length, published.length, page.id);
  }
});

test('translated pages live under their language and English stays at the root', () => {
  assert.ok(pagesFor('en').every((page) => !/^\/(de|es|fr|pt|it|ru|ja)\//.test(page.path)));
  assert.ok(pagesFor('de').every((page) => page.path.startsWith('/de/')));
});

test('a topic with a better name stays at the address it had', () => {
  for (const [lang, kept] of Object.entries(addresses)) {
    for (const { kind, entity, path } of pagesFor(lang)) {
      if (!['category', 'section'].includes(kind) || !kept[entity.name]) continue;
      assert.ok(path.endsWith(`/${kept[entity.name]}/`), `${entity.name} moved to ${path}`);
    }
  }
});
