// Short text lines about a card, for the lightbox. No DOM here, so Node can test it.
import { MONTHS } from './deck.js';

/** "Major Arcana · XVI" for majors, "Pentacles · Seven" for minors. */
export function cardLine(card) {
  if (card.suit === 'Major') return `Major Arcana · ${card.glyph}`;
  return `${card.suit} · ${card.name.split(' ')[0]}`;
}

/** Where the card sits: the month (0-11), or the centre (12). */
export function placeLine(index) {
  return index === 12 ? 'Card of the year' : MONTHS[index];
}
