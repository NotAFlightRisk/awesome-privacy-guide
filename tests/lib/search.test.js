import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalise, search } from '../../src/lib/search.js';

const item = (t, n, k) => ({ t, n, s: normalise(n), ...(k && { k }) });
const items = [
  item('s', 'Office Suites', 'office suites microsoft office google docs sheets spreadsheets'),
  item('s', 'Encrypted Email', 'encrypted email gmail outlook'),
  item('s', 'Browsers', 'browsers google chrome'),
  item('d', 'Browser privacy settings worth changing'),
  item('p', 'Gmail'),
  item('p', 'Google Chat'),
  item('v', 'Fedora Café'),
  item('d', 'How to leave Gmail without losing email or accounts', 'delete google account'),
  item('d', 'How to secure your Wi-Fi router, and what to skip'),
];
const names = (query) => search(items, query).map(({ n }) => n);

test('puts an exact name first', () => {
  assert.equal(names('gmail')[0], 'Gmail');
  assert.equal(names('google chat')[0], 'Google Chat');
  assert.equal(names('best browser')[0], 'Browsers');
});

test('finds a topic by words that are not next to each other', () => {
  assert.deepEqual(names('google spreadsheets'), ['Office Suites']);
  assert.deepEqual(names('spread sheets'), ['Office Suites']);
  assert.equal(names('delete gmail')[0], 'How to leave Gmail without losing email or accounts');
});

test('looks past filler words, but not when there is nothing else', () => {
  assert.deepEqual(names('best free spreadsheets app'), ['Office Suites']);
  assert.equal(names('alternative to gmail')[0], 'Gmail');
  assert.deepEqual(names('best'), []);
});

test('looks past plurals when nothing else matches', () => {
  assert.deepEqual(names('routers'), ['How to secure your Wi-Fi router, and what to skip']);
  assert.deepEqual(names('browser setups'), []);
  assert.deepEqual(names('chatter'), []);
});

test('puts a topic above the apps in it', () => {
  const email = [item('v', 'Mailfence', 'encrypted email'), item('s', 'Encrypted Email')];
  assert.equal(search(email, 'email encrypted')[0].n, 'Encrypted Email');
});

test('looks past filler words in other languages', () => {
  const translated = [item('s', 'Navegadores'), item('s', 'Moteurs de recherche'), item('s', 'Антивирусы')];
  const first = (query) => search(translated, query)[0]?.n;
  assert.equal(first('mejor navegador'), 'Navegadores');
  assert.equal(first('meilleur moteur de recherche'), 'Moteurs de recherche');
  assert.equal(first('бесплатный антивирус'), 'Антивирусы');
});

test('finds the words in Japanese, which has no spaces', () => {
  const japanese = [item('s', 'ブラウザ'), item('s', '暗号化メール'), item('p', 'Gmail')];
  const first = (query) => search(japanese, query)[0]?.n;
  assert.equal(first('おすすめのブラウザ'), 'ブラウザ');
  assert.equal(first('メール暗号化'), '暗号化メール');
  assert.equal(first('Gmailの代わり'), 'Gmail');
  assert.equal(first('。'), undefined);
});

test('ignores hyphens and accents', () => {
  assert.equal(names('wifi')[0], 'How to secure your Wi-Fi router, and what to skip');
  assert.deepEqual(names('cafe'), ['Fedora Café']);
});

test('finds nothing for an empty box or a word nobody has', () => {
  assert.deepEqual(names('  '), []);
  assert.deepEqual(names('shopify'), []);
});
