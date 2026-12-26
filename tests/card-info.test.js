import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FULL_DECK } from '../src/deck.js';
import { cardLine, placeLine } from '../src/card-info.js';

const byName = (name) => FULL_DECK.find((c) => c.name === name);

test('cardLine names a major by its numeral', () => {
  assert.equal(cardLine(byName('The Tower')), 'Major Arcana · XVI');
  assert.equal(cardLine(byName('The Fool')), 'Major Arcana · 0');
});

test('cardLine names a minor by suit, then rank', () => {
  assert.equal(cardLine(byName('Seven of Pentacles')), 'Pentacles · Seven');
  assert.equal(cardLine(byName('Knight of Cups')), 'Cups · Knight');
});

test('placeLine names the month, or the centre', () => {
  assert.equal(placeLine(7), 'August');
  assert.equal(placeLine(0), 'January');
  assert.equal(placeLine(12), 'Card of the year');
});
