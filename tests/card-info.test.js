import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DECKS } from '../src/deck.js';
import { cardLine, placeLine } from '../src/card-info.js';

const card = (deck, name) => DECKS[deck].cards.find((c) => c.name === name);

test('cardLine names a major by its numeral', () => {
  assert.equal(cardLine(card('visconti', 'The Tower')), 'Major Arcana · XVI');
  assert.equal(cardLine(card('visconti', 'The Fool')), 'Major Arcana · 0');
});

test('cardLine names a minor by suit, then rank', () => {
  assert.equal(cardLine(card('visconti', 'Seven of Pentacles')), 'Pentacles · Seven');
  assert.equal(cardLine(card('visconti', 'Knight of Cups')), 'Cups · Knight');
});

test('cardLine adds the printed reversed meaning for Etteilla', () => {
  assert.equal(cardLine(card('etteilla', 'Amour')), 'Cups · Two · Reversed: Désir');
  assert.equal(cardLine(card('etteilla', 'Misère')), 'Major Arcana · 19 · Reversed: Prison');
});

test('cardLine skips a reversed meaning the name already says', () => {
  assert.equal(cardLine(card('etteilla', 'Force Majeure')), 'Major Arcana · 14');
  const questionnant = DECKS.etteilla.cards.find((c) => c.number === 1);
  assert.equal(cardLine(questionnant), 'Major Arcana · 1');
});

test('placeLine names the month, or the centre', () => {
  assert.equal(placeLine(7), 'August');
  assert.equal(placeLine(0), 'January');
  assert.equal(placeLine(12), 'Card of the year');
});
