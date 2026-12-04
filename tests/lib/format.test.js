import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.TZ = 'America/Los_Angeles';
const { day, month } = await import('../../src/lib/format.js');

test('dates keep their own day when built west of UTC', () => {
  assert.equal(day('2026-11-11', 'en'), 'Nov 11, 2026');
  assert.equal(day('2026-11-01', 'de'), '1. Nov. 2026');
});

test('months keep their own month when built west of UTC', () => {
  assert.equal(month('2026-11-01', 'en'), 'Nov 2026');
});
