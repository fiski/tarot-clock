// The active deck, and the spread logic that works on any deck.
// A deck module (src/decks/*.js) exports: name, cards, meanings, demo.
// Every card has name, suit ('Major' or Pentacles / Cups / Swords / Wands), glyph and
// image; minors also have rank. The spread logic only looks at those.
import * as etteilla from './decks/etteilla.js';
import * as visconti from './decks/visconti.js';

export const DECKS = { etteilla, visconti };

// Etteilla for now. ?deck=visconti in the URL switches back, for comparing.
const DEFAULT_DECK = 'etteilla';
const requested = globalThis.location
  ? new URLSearchParams(globalThis.location.search).get('deck')
  : null;
export const ACTIVE = DECKS[requested] ?? DECKS[DEFAULT_DECK];

export const YEAR = 2027;

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const SUIT_THEMES = {
  Pentacles: 'work, money, and what you’re building',
  Cups: 'feelings, love, and the people close to you',
  Swords: 'decisions, hard truths, and clear thinking',
  Wands: 'drive, ambition, and new projects',
};

export const FULL_DECK = ACTIVE.cards;

/** The whole deck in reading order, for the deck view: majors, then each suit. */
export const DECK_SECTIONS = [
  { title: 'Major Arcana', cards: FULL_DECK.filter((c) => c.suit === 'Major') },
  ...Object.keys(SUIT_THEMES).map((suit) => ({ title: suit, cards: FULL_DECK.filter((c) => c.suit === suit) })),
];

/** One line about the active deck, for the deck view's header. */
export const DECK_NOTE = ACTIVE.note;

const byName = (cardName) => FULL_DECK.find((c) => c.name === cardName);
const withReading = ([cardName, reading]) => ({ ...byName(cardName), reading });

export function demoSpread() {
  return {
    months: ACTIVE.demo.months.map(withReading),
    center: withReading(ACTIVE.demo.center),
    demo: true,
  };
}

export function randomSpread() {
  const deck = [...FULL_DECK];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const [center, ...months] = deck.slice(0, 13);
  return { months, center, demo: false };
}

export function analyse(spread) {
  const counts = {};
  for (const c of spread.months) if (c.suit !== 'Major') counts[c.suit] = (counts[c.suit] || 0) + 1;
  const top = Math.max(0, ...Object.values(counts));
  const leading = Object.keys(counts).filter((s) => counts[s] === top);
  const majors = spread.months.map((c, i) => (c.suit === 'Major' ? i : -1)).filter((i) => i >= 0);
  return { counts, top, leading, majors };
}
