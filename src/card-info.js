// Short text lines about a card, for the lightbox. No DOM here, so Node can test it.
import { MONTHS } from './deck.js';

/**
 * "Major Arcana · XVI" for majors, "Pentacles · Seven" for minors.
 * Cards that print a reversed meaning (Etteilla) add it: "Cups · Two · Reversed: Désir".
 */
export function cardLine(card) {
  const base = card.suit === 'Major' ? `Major Arcana · ${card.glyph}` : `${card.suit} · ${card.rank}`;
  const plainName = card.name.replaceAll('\u00AD', ''); // ignore soft hyphens
  const showReversed = card.reversed && !plainName.includes(card.reversed);
  return showReversed ? `${base} · Reversed: ${card.reversed}` : base;
}

/** Where the card sits: the month (0-11), or the centre (12). */
export function placeLine(index) {
  return index === 12 ? 'Card of the year' : MONTHS[index];
}
