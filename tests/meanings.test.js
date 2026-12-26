import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FULL_DECK } from '../src/deck.js';
import { MEANINGS } from '../src/meanings.js';

const names = FULL_DECK.map((c) => c.name);

test('every card in FULL_DECK has a meaning', () => {
  const missing = names.filter((n) => !MEANINGS[n]);
  assert.deepEqual(missing, []);
});

test("no meanings for cards that don't exist", () => {
  const extra = Object.keys(MEANINGS).filter((n) => !names.includes(n));
  assert.deepEqual(extra, []);
  assert.equal(Object.keys(MEANINGS).length, 78);
});

test('keywords are 3-4 short lowercase phrases', () => {
  for (const [name, { keywords }] of Object.entries(MEANINGS)) {
    assert.ok(keywords.length >= 3 && keywords.length <= 4, `${name}: ${keywords.length} keywords`);
    for (const k of keywords) {
      assert.ok(k.length > 0, `${name}: empty keyword`);
      assert.equal(k, k.toLowerCase(), `${name}: "${k}" not lowercase`);
      assert.ok(!/[·,]/.test(k), `${name}: "${k}" has a separator`);
    }
  }
});

test('meaning is one or two plain sentences', () => {
  for (const [name, { meaning }] of Object.entries(MEANINGS)) {
    assert.ok(meaning.length <= 220, `${name}: ${meaning.length} chars`);
    assert.ok(meaning.endsWith('.'), `${name}: doesn't end with a full stop`);
    const ends = meaning.match(/[.!?](\s|$)/g) || [];
    assert.ok(ends.length >= 1 && ends.length <= 2, `${name}: ${ends.length} sentences`);
    assert.ok(!/this card/i.test(meaning), `${name}: says "this card"`);
  }
});
