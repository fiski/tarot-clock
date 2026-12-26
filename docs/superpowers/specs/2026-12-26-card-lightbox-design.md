# Card lightbox: tap a card to see it big, with its common meaning

## Why

The cards on the clock are too small to make out the art. Opening one should
let you see the picture clearly, with the common interpretations next to it
as a reading aid.

## Goals

- Tap any face-up card, on any step, to open it large.
- Show the art big, plus the card's name, a few keywords and a short common meaning.
- Closing puts you back exactly where you were in the walkthrough.

## Non-goals

- Reversed meanings (the app never deals reversals).
- Per-month advice or meanings that change with the card's position.
- Changing the walkthrough steps or their copy.
- Swiping from one card to the next inside the lightbox.

## Anti-goals

- The lightbox must never strand you mid-walkthrough: after closing, Back and
  Next work as before.
- Don't let the info turn the art into a thumbnail. The picture is the point.

## Approaches considered

1. **Lightbox that grows out of the card** *(picked)*. The card zooms from its
   spot on the ring into a large overlay: art on one side, name and meaning on
   the other (stacked on phones). It gives the art the whole screen and leaves
   the step copy alone.
2. **Grow the card inside the clock, meaning in the side panel.** Feels most
   built-in, but the art is capped by the clock's size, it fights the step
   text for the panel, and on phones art and text end up a scroll apart.
3. **Bigger picture in the side panel only.** Simplest, but the panel is
   360px wide, so the art barely grows. Misses "see it clearly".

## Design

**Opening.** Any card whose face is showing can be tapped, or focused and
opened with Enter/Space. That means only the centre card on step 3 ("The
thirteenth goes in the middle"), and all 13 from step 4 on. Face-down cards
stay inert. The card zooms from its slot into the lightbox (with reduced
motion: a plain fade). It closes on the close button, Esc, or a tap
outside, and zooms back into its slot.

**Last step.** Tapping a card there still selects it (the hand points, and the
panel shows the month reading). The lightbox opens on top, so closing leaves
you on that month's reading. *(My call.)*

**Layout.**

```
┌───────────────────────────────────────────────────────┐
│                                                   ✕   │
│   ┌───────────┐                                       │
│   │           │   AUGUST                              │
│   │           │   The Tower                           │
│   │   art,    │   Major Arcana · XVI                  │
│   │   large   │                                       │
│   │           │   upheaval · sudden change · truth    │
│   │           │                                       │
│   │           │   Something built on a weak base      │
│   │           │   comes down, fast. Painful, but it   │
│   └───────────┘   clears the ground for what's true.  │
└───────────────────────────────────────────────────────┘
   phone: art on top, text below, one column
```

- The context line says which month the card sits on, or "Card of the year"
  for the centre. *(My call: cheap, and it ties the card back to the clock.)*
- The art keeps the photocopy greyscale filter, for consistency with the
  clock. The five cards with no scan show their drawn frame, enlarged.
- Same paper, ink and type as the rest of the page; the overlay is bone paper
  with grain, not a dark modal. *(My call.)*

**Meanings content.** A new `src/meanings.js` keyed by card name: for each of
the 78 cards, 3–4 keywords and one or two plain sentences. These are the common
upright meanings from the modern (Rider-Waite) tradition, written in the same
plain voice as the walkthrough. Known mismatch: numbered minors in the
Visconti-Sforza art are coin, cup, sword or wand patterns with no scene, so for
those the text carries the meaning.

## Left to the builder

- Using a native `<dialog>` vs a custom overlay (a native one gives focus
  handling and Esc for free).
- The zoom technique (measure the card's rect, animate to the lightbox's
  rect with anime.js) and its timings.
- Exact sizes and breakpoints, so the art is as large as the viewport allows.
- Last-step hint copy, since "tap the same card again to close" no longer
  describes what tapping does.
