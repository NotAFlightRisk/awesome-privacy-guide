import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../../scripts/lib/icons.js';

const SIDE = 96;

/** An RGBA icon in one colour, with an optional square of another in the corner */
const icon = (background, mark = background, markSide = 32) => {
  const pixels = Buffer.alloc(SIDE * SIDE * 4);
  for (let i = 0; i < SIDE * SIDE; i++) {
    const inMark = i % SIDE < markSide && Math.floor(i / SIDE) < markSide;
    pixels.set(inMark ? mark : background, i * 4);
  }
  return pixels;
};

test('an icon with nothing to see on the plate is blank', () => {
  assert.equal(blank(icon([0, 0, 0, 0])), true);
  assert.equal(blank(icon([0, 0, 0, 0], [255, 255, 255, 255])), true);
  assert.equal(blank(icon([255, 255, 255, 255])), true);
  assert.equal(blank(icon([0, 0, 0, 0], [0, 0, 0, 30])), true);
  assert.equal(blank(icon([0, 0, 0, 0], [230, 30, 30, 255], 16)), true);
});

test('an icon with a mark on it is not blank', () => {
  assert.equal(blank(icon([0, 0, 0, 0], [0, 0, 0, 255])), false);
  assert.equal(blank(icon([58, 118, 240, 255])), false);
});
