// The whole deck on one sheet: all 78 cards by section. A tap opens the card
// in the lightbox, which zooms out of the thumbnail like it does on the clock.
import { DECK_SECTIONS, DECK_NOTE } from './deck.js';

export function createDeckView({ lightbox }) {
  const dialog = document.getElementById('deck');
  const body = dialog.querySelector('.deck-sections');
  dialog.querySelector('.deck-note').textContent = DECK_NOTE; // the active deck's line
  let built = false;

  // Built on first open, so the 78 thumbnails don't load with the page
  function build() {
    for (const { title, cards } of DECK_SECTIONS) {
      const section = document.createElement('section');
      section.className = 'deck-section';
      section.innerHTML = `<h3 class="deck-heading">${title} <span class="deck-count">${cards.length}</span></h3><div class="deck-grid"></div>`;
      const grid = section.querySelector('.deck-grid');
      for (const card of cards) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'deck-card';
        el.setAttribute('aria-label', card.name);
        el.innerHTML = `
          <span class="deck-face${card.image ? '' : ' is-drawn'}">${
            card.image
              ? `<img src="${card.image}" alt="" loading="lazy" decoding="async" />`
              : `<span class="deck-glyph">${card.glyph}</span>`
          }</span>
          <span class="deck-name">${card.name.replace(/^The /, '')}</span>`;
        el.addEventListener('click', () => lightbox.open(card, '', el.querySelector('.deck-face')));
        grid.append(el);
      }
      body.append(section);
    }
    built = true;
  }

  function open() {
    if (dialog.open) return;
    if (!built) build();
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  const close = () => dialog.close();

  dialog.querySelector('.deck-close').addEventListener('click', close);
  // A click outside the sheet's box lands on the backdrop: close
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) close();
  });

  return { open, close, isOpen: () => dialog.open };
}
