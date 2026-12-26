import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DECKS, ACTIVE, FULL_DECK, DECK_SECTIONS, DECK_NOTE, demoSpread, analyse } from '../src/deck.js';

const SUITS = ['Pentacles', 'Cups', 'Swords', 'Wands'];

test('Etteilla is the active deck', () => {
  assert.equal(ACTIVE, DECKS.etteilla);
  assert.equal(FULL_DECK, DECKS.etteilla.cards);
});

for (const [id, deck] of Object.entries(DECKS)) {
  test(`${id}: 78 cards with unique names, 22 majors and 14 of each suit`, () => {
    assert.equal(deck.cards.length, 78);
    assert.equal(new Set(deck.cards.map((c) => c.name)).size, 78);
    assert.equal(deck.cards.filter((c) => c.suit === 'Major').length, 22);
    for (const s of SUITS) assert.equal(deck.cards.filter((c) => c.suit === s).length, 14, s);
  });

  test(`${id}: every minor has a rank, every card a glyph`, () => {
    for (const c of deck.cards) {
      assert.ok(c.glyph, `${c.name}: no glyph`);
      if (c.suit !== 'Major') assert.ok(c.rank, `${c.name}: no rank`);
    }
  });

  test(`${id}: every image exists in public/`, () => {
    const broken = deck.cards.filter((c) => c.image && !existsSync(`public${c.image}`));
    assert.deepEqual(broken.map((c) => c.image), []);
  });

  test(`${id}: demo spread keeps the shape the script relies on`, () => {
    const names = deck.cards.map((c) => c.name);
    for (const [n] of [...deck.demo.months, deck.demo.center]) assert.ok(names.includes(n), `${n} not in deck`);
    assert.equal(deck.demo.months.length, 12);
  });
}

test('Etteilla has art for every card, and its back', () => {
  assert.deepEqual(DECKS.etteilla.cards.filter((c) => !c.image).map((c) => c.name), []);
  assert.ok(existsSync(`public${DECKS.etteilla.back}`));
});

test('Etteilla numbers its cards 1 to 78', () => {
  const nums = DECKS.etteilla.cards.map((c) => c.number).sort((a, b) => a - b);
  assert.deepEqual(nums, Array.from({ length: 78 }, (_, i) => i + 1));
});

test('Etteilla suits run King down to Ace in blocks of 14', () => {
  const at = (n) => DECKS.etteilla.cards.find((c) => c.number === n);
  const is = (n, suit, rank) => {
    assert.equal(at(n).suit, suit, `${n} suit`);
    assert.equal(at(n).rank, rank, `${n} rank`);
  };
  is(22, 'Wands', 'King'); is(35, 'Wands', 'Ace');
  is(36, 'Cups', 'King'); is(48, 'Cups', 'Two'); is(49, 'Cups', 'Ace');
  is(50, 'Swords', 'King'); is(61, 'Swords', 'Three'); is(63, 'Swords', 'Ace');
  is(64, 'Pentacles', 'King'); is(68, 'Pentacles', 'Ten'); is(77, 'Pentacles', 'Ace');
  assert.equal(at(21).suit, 'Major');
  assert.equal(at(78).suit, 'Major');
});

test('the active demo: majors in May, August and December, five pentacles lead', () => {
  const spread = demoSpread();
  const info = analyse(spread);
  assert.deepEqual(info.majors, [4, 7, 11]); // the script focuses on August
  assert.deepEqual(info.leading, ['Pentacles']);
  assert.equal(info.top, 5);
  for (const c of [...spread.months, spread.center]) assert.ok(c.reading, `${c.name}: no reading`);
});

test('the deck view shows every card once: majors, then the four suits', () => {
  assert.deepEqual(DECK_SECTIONS.map((s) => [s.title, s.cards.length]), [
    ['Major Arcana', 22], ['Pentacles', 14], ['Cups', 14], ['Swords', 14], ['Wands', 14],
  ]);
  const names = DECK_SECTIONS.flatMap((s) => s.cards.map((c) => c.name));
  assert.equal(new Set(names).size, 78);
  assert.deepEqual([...names].sort(), FULL_DECK.map((c) => c.name).sort());
});

test('every deck has a note for the deck view, and the active one is exported', () => {
  for (const [id, deck] of Object.entries(DECKS)) assert.ok(deck.note, `${id}: no note`);
  assert.equal(DECK_NOTE, DECKS.etteilla.note);
});
