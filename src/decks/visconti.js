// The Visconti-Sforza deck (Milan, c.1450), public domain scans in public/cards.
// Standard 78-card structure with Rider-Waite names and meanings.
// Five cards are lost from the original deck or missing from the scan set;
// those keep the drawn placeholder frame.
import { MEANINGS } from './standard-meanings.js';

export const name = 'Visconti-Sforza';
export const note = 'Visconti-Sforza, Milan, c.1450. All 78 cards. Five are lost or missing from the scans, so they keep a drawn frame.';
export const meanings = MEANINGS;

const SUITS = ['Pentacles', 'Cups', 'Swords', 'Wands'];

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
const majorArt = (cardName) => {
  const key = cardName.replace(/^The /, '').replaceAll(' ', '_');
  return art(key, `${MAJOR_FILE[key]}_${key}`);
};

export const cards = [
  ...MAJORS.map((cardName, i) => ({
    name: cardName, suit: 'Major', glyph: ROMAN[i],
    image: majorArt(cardName),
  })),
  ...SUITS.flatMap((suit) =>
    RANKS.map(([rank, glyph], r) => ({
      name: `${rank} of ${suit}`, suit, rank, glyph,
      image: art(`${SUIT_FILE[suit]}${pad(r + 1)}`, `${SUIT_FILE[suit]}${pad(r + 1)}`),
    })),
  ),
];

// The spread from the script: Chariot in the middle, 5 pentacles,
// majors in May / August / December, Tower in August.
export const demo = {
  months: [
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
  ],
  center: ['The Chariot', 'A year when you’re the one driving.'],
};
