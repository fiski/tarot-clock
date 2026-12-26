// The card lightbox: a card's art, large, with its name and common meaning.
import { MEANINGS } from './meanings.js';
import { cardLine, placeLine } from './card-info.js';

export function createLightbox({ onClose } = {}) {
  const dialog = document.getElementById('lightbox');
  const q = (sel) => dialog.querySelector(sel);
  const img = q('.lb-img');
  let fromEl = null;

  function open(card, index, from) {
    if (dialog.open) return;
    fromEl = from;
    const { keywords, meaning } = MEANINGS[card.name];
    q('#lb-place').textContent = placeLine(index);
    q('#lb-name').textContent = card.name;
    q('#lb-line').textContent = cardLine(card);
    q('#lb-keywords').textContent = keywords.join(' · ');
    q('#lb-meaning').textContent = meaning;
    // Cards the deck lacks get their drawn frame, enlarged
    dialog.classList.toggle('is-drawn', !card.image);
    if (card.image) {
      img.src = card.image;
      img.alt = card.name;
    } else {
      img.removeAttribute('src');
      img.alt = '';
      q('.lb-glyph').textContent = card.glyph;
    }
    dialog.showModal();
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    fromEl?.focus({ preventScroll: true });
    onClose?.();
  }

  q('.lb-close').addEventListener('click', close);
  // A click that lands outside the dialog's box hits the backdrop: close.
  // (Comparing coordinates, not e.target, so the dialog's own padding doesn't count.)
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) close();
  });
  // Esc: route through close() so it can animate
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  return { open, close, isOpen: () => dialog.open };
}
