// Placeholder deck data. No artwork, only names and the bits the spread needs:
// suit, a short glyph for the card face, and an optional one-line reading.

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

const MAJORS = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
  'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
  'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World',
];

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

const RANKS = [
  ['Ace', 'A'], ['Two', '2'], ['Three', '3'], ['Four', '4'], ['Five', '5'],
  ['Six', '6'], ['Seven', '7'], ['Eight', '8'], ['Nine', '9'], ['Ten', '10'],
  ['Page', 'P'], ['Knight', 'Kn'], ['Queen', 'Q'], ['King', 'K'],
];

// Card art: the Visconti-Sforza deck (Milan, c.1450), public domain scans in public/cards.
// Five cards are lost from the original deck or missing from the scan set;
// those keep the drawn placeholder frame.
const ART = `${import.meta.env?.BASE_URL ?? '/'}cards/visconti-sforza/`;
const SUIT_FILE = { Pentacles: 'Pents', Cups: 'Cups', Swords: 'Swords', Wands: 'Wands' };
const MISSING = new Set(['Devil', 'Tower', 'Pents12', 'Swords03', 'Cups14']);
// This deck numbers Justice 8 and Strength 11 (the older order), so majors are
// looked up by name rather than by our Rider-Waite numbering.
const MAJOR_FILE = {
  Fool: '00', Magician: '01', High_Priestess: '02', Empress: '03', Emperor: '04',
  Hierophant: '05', Lovers: '06', Chariot: '07', Justice: '08', Hermit: '09',
  Wheel_of_Fortune: '10', Strength: '11', Hanged_Man: '12', Death: '13', Temperance: '14',
  Devil: '15', Tower: '16', Star: '17', Moon: '18', Sun: '19', Judgement: '20', World: '21',
};
const pad = (n) => String(n).padStart(2, '0');
const art = (key, file) => (MISSING.has(key) ? null : `${ART}${file}.jpg`);
const majorArt = (name) => {
  const key = name.replace(/^The /, '').replaceAll(' ', '_');
  return art(key, `${MAJOR_FILE[key]}_${key}`);
};

export const FULL_DECK = [
  ...MAJORS.map((name, i) => ({
    name, suit: 'Major', glyph: ROMAN[i],
    image: majorArt(name),
  })),
  ...Object.keys(SUIT_THEMES).flatMap((suit) =>
    RANKS.map(([rank, glyph], r) => ({
      name: `${rank} of ${suit}`, suit, glyph,
      image: art(`${SUIT_FILE[suit]}${pad(r + 1)}`, `${SUIT_FILE[suit]}${pad(r + 1)}`),
    })),
  ),
];

/** The whole deck in reading order, for the deck view: majors, then each suit. */
export const DECK_SECTIONS = [
  { title: 'Major Arcana', cards: FULL_DECK.filter((c) => c.suit === 'Major') },
  ...Object.keys(SUIT_THEMES).map((suit) => ({ title: suit, cards: FULL_DECK.filter((c) => c.suit === suit) })),
];

const byName = (name) => FULL_DECK.find((c) => c.name === name);

// The spread from the script: Chariot in the middle, 5 pentacles,
// majors in May / August / December, Tower in August.
const DEMO = [
  ['Ace of Pentacles', 'A seed of something solid.'],
  ['Two of Cups', 'Someone meets you halfway.'],
  ['Eight of Pentacles', 'Head down, learning the craft.'],
  ['Page of Wands', 'A spark of an idea.'],
  ['The Star', 'Hope comes back quietly.'],
  ['Three of Pentacles', 'Building it with others.'],
  ['Seven of Pentacles', 'Someone leans on their staff and studies what they’ve grown.'],
  ['The Tower', 'Something that wasn’t holding comes down.'],
  ['Four of Swords', 'A knight lies at rest.'],
  ['Knight of Pentacles', 'Slow, steady, back to work.'],
  ['Six of Cups', 'An old warmth returns.'],
  ['The World', 'A circle closes.'],
];
const DEMO_CENTER = ['The Chariot', 'A year when you’re the one driving.'];

const withReading = ([name, reading]) => ({ ...byName(name), reading });

export function demoSpread() {
  return { months: DEMO.map(withReading), center: withReading(DEMO_CENTER), demo: true };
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
