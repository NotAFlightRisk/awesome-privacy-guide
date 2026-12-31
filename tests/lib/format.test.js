import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.TZ = 'America/Los_Angeles';
const { day, month, shortList } = await import('../../src/lib/format.js');

test('dates keep their own day when built west of UTC', () => {
  assert.equal(day('2026-11-11', 'en'), 'Nov 11, 2026');
  assert.equal(day('2026-11-01', 'de'), '1. Nov. 2026');
});

test('months keep their own month when built west of UTC', () => {
  assert.equal(month('2026-11-01', 'en'), 'Nov 2026');
});

test('short lists keep their commas in every language', () => {
  const apps = ['Gmail', 'Outlook', 'Yahoo'];
  assert.equal(shortList(apps, 'ru', 2), 'Gmail, Outlook\u00a0+1');
  assert.equal(shortList(apps, 'es', 2), 'Gmail, Outlook\u00a0+1');
  assert.equal(shortList(apps, 'ja'), 'Gmail、Outlook、Yahoo');
});
