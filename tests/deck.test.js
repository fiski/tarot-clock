import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FULL_DECK, DECK_SECTIONS } from '../src/deck.js';

test('the deck view shows every card once: majors, then the four suits', () => {
  assert.deepEqual(DECK_SECTIONS.map((s) => [s.title, s.cards.length]), [
    ['Major Arcana', 22], ['Pentacles', 14], ['Cups', 14], ['Swords', 14], ['Wands', 14],
  ]);
  const names = DECK_SECTIONS.flatMap((s) => s.cards.map((c) => c.name));
  assert.equal(new Set(names).size, 78);
  assert.deepEqual([...names].sort(), FULL_DECK.map((c) => c.name).sort());
});
