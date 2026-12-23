import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getGuides } from '../../src/lib/data/guides.js';
import { guideMarkdown } from '../../src/lib/guide-markdown.js';
import { t } from '../../src/lib/i18n.js';

test('every tab keeps its name in the Markdown copy', () => {
  for (const guide of getGuides()) {
    const text = guideMarkdown(guide);
    for (const [, name] of guide.versions.en.body.matchAll(/<Platform name="([^"]+)"/g)) {
      assert.ok(text.includes(`**${t('en', `platform.${name}`)}:**`), `${guide.slug}: ${name}`);
    }
  }
});
