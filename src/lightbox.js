// The card lightbox: a card's art, large, with its name and common meaning.
// It zooms out of the tapped card and back into it.
import { animate } from 'animejs';
import { MEANINGS } from './meanings.js';
import { cardLine } from './card-info.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OPEN_MS = 450;
const CLOSE_MS = 350;
const FADE_MS = 150; // reduced motion: a plain fade

export function createLightbox({ onClose } = {}) {
  const dialog = document.getElementById('lightbox');
  const q = (sel) => dialog.querySelector(sel);
  const art = q('.lb-art');
  const img = q('.lb-img');
  let fromEl = null;     // the card the current lightbox came out of; null when fully closed
  let closing = false;
  let running = [];

  // Everything but the art (paper, border, text, backdrop) fades with --lb-fade,
  // so the art can fly on its own. Under reduced motion the whole dialog fades.
  const fade = { f: 0 };
  const setFade = () => {
    dialog.style.setProperty('--lb-fade', fade.f);
    if (REDUCED) dialog.style.opacity = fade.f;
  };
  const stop = () => { running.forEach((a) => a.cancel()); running = []; };

  /** Where the art's untransformed box would sit relative to the card: the FLIP offsets. */
  function offsets() {
    const saved = art.style.transform;
    art.style.transform = 'none';
    const to = art.getBoundingClientRect();
    art.style.transform = saved;
    const from = fromEl.getBoundingClientRect();
    return {
      translateX: from.left - to.left,
      translateY: from.top - to.top,
      scaleX: from.width / to.width,
      scaleY: from.height / to.height,
    };
  }

  /**
   * Put everything back: card visible, art untransformed, dialog closed.
   * Safe to call twice. It also runs from the dialog's native `close` event,
   * because the browser can close the dialog itself (a second Esc or back
   * gesture can't be cancelled) and the zoom back would then never finish.
   */
  function finish() {
    if (!fromEl) return;
    const el = fromEl;
    fromEl = null;
    stop();
    closing = false;
    dialog.classList.remove('is-zooming');
    art.style.transform = '';
    el.style.visibility = '';
    if (dialog.open) dialog.close();
    // `from` may be just the art inside a button (the deck view): focus the button
    (el.closest('button') ?? el).focus({ preventScroll: true });
    onClose?.();
  }

  /** `place` is the small line above the name ("August"); empty hides it. */
  function open(card, place, from) {
    if (dialog.open || fromEl) return;
    fromEl = from;
    const { keywords, meaning } = MEANINGS[card.name];
    q('#lb-place').textContent = place;
    q('#lb-place').hidden = !place;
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

    fade.f = 0;
    setFade();
    dialog.showModal();
    dialog.scrollTop = 0;
    fromEl.style.visibility = 'hidden'; // the card lifts out of the ring

    if (REDUCED) {
      running.push(animate(fade, { f: 1, duration: FADE_MS, ease: 'linear', onUpdate: setFade }));
      return;
    }
    // The art may start outside the dialog's box: don't clip it while it flies
    dialog.classList.add('is-zooming');
    art.style.transformOrigin = '0 0';
    const o = offsets();
    running.push(
      animate(art, {
        translateX: [o.translateX, 0], translateY: [o.translateY, 0],
        scaleX: [o.scaleX, 1], scaleY: [o.scaleY, 1],
        duration: OPEN_MS, ease: 'outQuart',
        onComplete: () => dialog.classList.remove('is-zooming'),
      }),
      animate(fade, { f: 1, duration: OPEN_MS, ease: 'outQuad', onUpdate: setFade }),
    );
  }

  function close() {
    if (!dialog.open || closing) return;
    closing = true;
    stop(); // an Esc mid-zoom closes from wherever the art is now

    if (REDUCED) {
      running.push(animate(fade, { f: 0, duration: FADE_MS, ease: 'linear', onUpdate: setFade, onComplete: finish }));
      return;
    }
    dialog.scrollTop = 0;
    dialog.classList.add('is-zooming');
    art.style.transformOrigin = '0 0';
    // Measured against the card's current spot, in case the window changed size
    running.push(
      animate(art, { ...offsets(), duration: CLOSE_MS, ease: 'inQuart', onComplete: finish }),
      animate(fade, { f: 0, duration: CLOSE_MS, ease: 'inQuad', onUpdate: setFade }),
    );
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
  // However the dialog ended up closed, leave nothing half-done
  dialog.addEventListener('close', finish);

  return { open, close, isOpen: () => dialog.open };
}
