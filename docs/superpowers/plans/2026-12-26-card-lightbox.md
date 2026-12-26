# Card Lightbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tap any face-up card to open it large, with its name, keywords and common upright meaning.

**Architecture:** Card meanings live in a data module (`src/meanings.js`). Pure text helpers live in `src/card-info.js`, so `node --test` can test both without a browser. A `<dialog>`-based lightbox module (`src/lightbox.js`) owns the overlay's markup filling, open/close and the zoom animation. `src/main.js` only decides when a card may open and what happens on the last step.

**Tech Stack:** Vanilla JS (ES modules), Vite 8, anime.js 5, plain CSS. Unit tests use Node's built-in `node:test` (Node 24). UI checks use a throwaway Playwright script in the session scratchpad, which is never committed.

**Spec:** `docs/superpowers/specs/2026-12-26-card-lightbox-design.md`

## Global Constraints

- No new dependencies in `package.json`. Unit tests use `node --test`, and Playwright stays outside the repo.
- Animation uses anime.js (`animate`, `utils` from `'animejs'`), like the rest of `main.js`. When `prefers-reduced-motion: reduce` is set, the zoom becomes a plain fade.
- Look: bone paper (`--bone`), ink (`--ink`), grain (`--grain`), IM Fell fonts (`--font`, `--font-sc`). Red (`--red`) only ever means "look here". Art always goes through `filter: var(--art-filter)`.
- Meanings are upright only, using the common modern (Rider-Waite) meanings, in the same plain voice as the walkthrough copy.
- Don't change the walkthrough steps or their copy, apart from the last step's hints (Task 3).
- Five cards have no scan: The Devil, The Tower, Queen of Pentacles, Three of Swords and King of Cups (`card.image === null`). They show the drawn frame enlarged.
- Commit each task to `main` (this repo works on `main`). Don't push; the user pushes.

## Review Focus

1. **Esc while the lightbox is open on the last step** should close only the lightbox and keep the month selected. Today the window `keydown` handler would also deselect. Pinned in Task 3.
2. **Arrow keys or Space while the lightbox is open** must not change the walkthrough step behind it. Pinned in Task 3.
3. **Tapping a card while a step's animation is still running** should follow the step you're on, not what's mid-flip. `shown` holds the target state from the moment `render()` starts. Going Back from step index 2 to 1, the centre card stops opening right away, even while it's still flipping face down. Pinned in Task 3.
4. **A card without a scan** (e.g. The Tower in the demo, August) should open as an enlarged drawn frame with its numeral, not a broken image. Pinned in Task 2.
5. **A phone-sized viewport (390×844)** should stack the art above the text inside the screen. Long text scrolls inside the dialog, not the page. Pinned in Task 2.

---

### Task 1: Meanings data and text helpers

**Files:**
- Modify: `src/deck.js` (the `ART` constant, line ~37)
- Modify: `package.json` (`scripts`)
- Create: `src/meanings.js`
- Create: `src/card-info.js`
- Test: `tests/meanings.test.js`, `tests/card-info.test.js`

**Interfaces:**
- Consumes: `FULL_DECK`, `MONTHS` from `src/deck.js` (cards are `{ name, suit, glyph, image }`. `suit` is `'Major'` or one of the four suits, and `glyph` is a Roman numeral for majors).
- Produces:
  - `MEANINGS: Record<string, { keywords: string[], meaning: string }>` from `src/meanings.js`, keyed by exact `FULL_DECK` name (e.g. `'The Tower'`, `'Seven of Pentacles'`).
  - `cardLine(card) -> string` from `src/card-info.js`.
  - `placeLine(index: number) -> string` from `src/card-info.js`, where `index` is 0–11 for a month and 12 for the centre.

- [ ] **Step 1: Make `deck.js` importable outside Vite**

Change `ART` to use `import.meta.env?.BASE_URL ?? '/'`, so Node can import the module. Add `"test": "node --test tests/"` to `package.json` scripts.

- [ ] **Step 2: Write the failing tests**

`tests/meanings.test.js`:
- `every card in FULL_DECK has a meaning`: for each `FULL_DECK` card, `MEANINGS[card.name]` is defined.
- `no meanings for cards that don't exist`: `Object.keys(MEANINGS).length === 78`, and every key is a `FULL_DECK` name.
- `keywords are 3-4 short lowercase phrases`: `keywords.length` is between 3 and 4. Each keyword equals `keyword.toLowerCase()`, is non-empty, and has no `·` or comma.
- `meaning is one or two plain sentences`: `meaning.length <= 220`, it ends with `.`, it matches 1–2 sentence ends (`/[.!?](\s|$)/g`), and it doesn't contain `'this card'` (case-insensitive).

`tests/card-info.test.js`:
- `cardLine(byName('The Tower')) === 'Major Arcana · XVI'`
- `cardLine(byName('The Fool')) === 'Major Arcana · 0'`
- `cardLine(byName('Seven of Pentacles')) === 'Pentacles · Seven'`
- `cardLine(byName('Knight of Cups')) === 'Cups · Knight'`
- `placeLine(7) === 'August'`, `placeLine(0) === 'January'`, `placeLine(12) === 'Card of the year'`

(`byName` here is a local `FULL_DECK.find` in the test file.)

- [ ] **Step 3: Run the tests and see them fail**

Run: `npm test`
Expected: FAIL, because `src/meanings.js` and `src/card-info.js` don't exist yet.

- [ ] **Step 4: Implement `cardLine` and `placeLine` in `src/card-info.js`**

Majors give `Major Arcana · ${glyph}`. Minors give `${suit} · ${rank}`, where rank is the name's first word. `placeLine` uses `MONTHS[index]`, or `'Card of the year'` for 12. The module touches no DOM.

- [ ] **Step 5: Write all 78 entries in `src/meanings.js`**

Order them like `FULL_DECK`: the majors, then Pentacles, Cups, Swords and Wands, Ace to King. Voice: plain and concrete, in second person where it fits. No "this card represents", no fortune-teller flourishes, and keep the same register as the walkthrough ("Something that wasn't holding comes down."). Use `’` for apostrophes, as `deck.js` does. Two entries with exact copy:

```js
'The Tower': {
  keywords: ['upheaval', 'sudden change', 'revelation'],
  meaning: 'Something built on a weak base comes down, fast. Painful, but it clears the ground for what’s true.',
},
'Seven of Pentacles': {
  keywords: ['patience', 'assessment', 'long-term growth'],
  meaning: 'You’ve put the work in and now you wait. Step back, look at what’s growing, and decide what deserves more of your time.',
},
```

- [ ] **Step 6: Run the tests and see them pass**

Run: `npm test`
Expected: PASS, with all tests in both files green.

- [ ] **Step 7: Check that the Vite build still resolves the art path**

Run: `npm run build && grep -l "cards/visconti-sforza/" dist/assets/*.js`
Expected: the build succeeds and one JS file matches.

- [ ] **Step 8: Commit**

```bash
git add package.json src/deck.js src/meanings.js src/card-info.js tests/
git commit -m "Add common upright meanings for all 78 cards"
```

---

### Task 2: The lightbox (open and close, no zoom yet)

**Files:**
- Modify: `index.html` (add the dialog after `</main>`)
- Create: `src/lightbox.js`
- Modify: `src/style.css` (new `/* ---------- lightbox ---------- */` section at the end)
- Modify: `src/main.js` (temporary hook only: see Step 3)

**Interfaces:**
- Consumes: `MEANINGS` (Task 1), `cardLine`, `placeLine` (Task 1), `REDUCED`-style check via `matchMedia('(prefers-reduced-motion: reduce)')`.
- Produces: `createLightbox({ onClose?: () => void }) -> { open(card, index: number, fromEl: HTMLElement): void, close(): void, isOpen(): boolean }` from `src/lightbox.js`. `open` fills the content and shows the dialog. `close` hides it and then calls `onClose`. `fromEl` is the tapped `.card` button, kept for Task 4's zoom and to restore focus on close.

Markup, in `index.html`:

```html
<dialog class="lightbox" id="lightbox" aria-labelledby="lb-name">
  <div class="lb-art"><img class="lb-img" alt="" /><div class="lb-drawn"><span class="lb-glyph"></span></div></div>
  <div class="lb-text">
    <p class="lb-place" id="lb-place"></p>
    <h2 class="lb-name" id="lb-name"></h2>
    <p class="lb-line" id="lb-line"></p>
    <p class="lb-keywords" id="lb-keywords"></p>
    <p class="lb-meaning" id="lb-meaning"></p>
  </div>
  <button type="button" class="lb-close" aria-label="Close">✕</button>
</dialog>
```

- [ ] **Step 1: Implement `createLightbox` in `src/lightbox.js`**

`open` fills `lb-place` from `placeLine(index)`, `lb-name` from `card.name`, `lb-line` from `cardLine(card)`, `lb-keywords` from `keywords.join(' · ')` and `lb-meaning` from the meaning. It sets `lb-img`'s `src` and `alt` (`card.name`) when `card.image` exists. Otherwise it toggles a `.is-drawn` class that shows `.lb-drawn` with `card.glyph`. Then it calls `showModal()`. It closes on the close button, on a click whose `target` is the dialog itself (the backdrop area), and on the dialog's `cancel` event (Esc). In the `cancel` case it calls `preventDefault()` and routes through `close()`, so Task 4 can animate. `close` calls `dialog.close()`, returns focus to `fromEl` and calls `onClose`.

- [ ] **Step 2: Style it in `src/style.css`**

- **Dialog:** fixed, up to `min(1000px, 92vw)` wide and `88dvh` tall. Bone paper with the `--grain` overlay, a `--line` ink border and no rounded corners. The `::backdrop` is `rgba(27, 26, 24, 0.55)`.
- **Desktop:** a two-column grid, with the art column as tall as the dialog allows and `.lb-art` keeping `aspect-ratio: 88 / 170`, the same proportions as the clock's cards. The image is `object-fit: cover`, inside a 6% bone mat and a hairline ink outline, with `filter: var(--art-filter)`.
- **Phone** (`@media (max-aspect-ratio: 5/4)`, the breakpoint the page already uses): one column, the art on top capped at `55dvh` and centred, and the text below. The dialog uses `overflow: auto`.
- **Type:** `.lb-place` in `--font-sc`, `--graphite`, 15px. `.lb-name` 34px regular. `.lb-line` italic `--graphite`. `.lb-keywords` in `--font-sc` with letter-spacing `0.04em`. `.lb-meaning` 19px with line-height 1.5. `.lb-close` sits top right, borderless, 22px, and its focus outline is red like the other controls.
- **Drawn cards:** `.lb-drawn` is the enlarged drawn frame, a bordered box with the glyph at `clamp(64px, 12vw, 140px)`.

- [ ] **Step 3: Add a temporary hook to check it in the browser**

In `main.js`, create the lightbox and expose `window.__lb = { lightbox, cardEls, spread: () => spread }`. Task 3 replaces this with real wiring and removes it.

- [ ] **Step 4: Check it in the browser**

Write `/tmp/claude-1000/s/109704575770/scratchpad/lb-check.cjs` (the session scratchpad, not the repo). Launch Chromium with `executablePath: ~/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell`, run node with `LD_LIBRARY_PATH=~/.cache/ms-playwright/local-libs/root/usr/lib/x86_64-linux-gnu`, and use the dev server already running at `http://localhost:5317/`. Use the default demo spread. Then:
- At 1440×900, open month 7 (The Tower, no scan) and month 6 (Seven of Pentacles, has a scan) via `__lb`, and screenshot each.
  Expected: the Tower shows the drawn frame with "XVI" and Seven of Pentacles shows the greyscale scan. The text reads "August", "The Tower", "Major Arcana · XVI", the keywords and the meaning.
- At 390×844, open month 6 and screenshot.
  Expected: the art is above the text and the whole dialog is within the viewport.
- Press Escape.
  Expected: `dialog.open === false`.

Read the screenshots before moving on.

- [ ] **Step 5: Commit**

```bash
git add index.html src/lightbox.js src/style.css src/main.js
git commit -m "Add card lightbox with art, keywords and meaning"
```

---

### Task 3: Open cards from the clock

**Files:**
- Modify: `src/main.js` (card click handler ~line 83; `select`; `readingFor` hints; `render`'s pointer/tabIndex lines ~line 445; `keydown` handler; remove the `__lb` hook)
- Modify: `src/style.css` (`.stage.is-explore .card` rule ~line 300)

**Interfaces:**
- Consumes: `createLightbox` (Task 2).
- Produces: nothing new.

Behaviour (from the spec):
- A card can be opened when `shown.cards[i].flipped` is true. That covers the centre card on step index 2 and all 13 from index 3 on. Face-down cards ignore taps, aren't focusable, and have `pointer-events: none`.
- Before the last step, tapping only opens the lightbox.
- On the last step, tapping selects the card, so the hand and panel change as today, and also opens the lightbox. Tapping an already-selected card keeps it selected and opens it again, instead of toggling it off.
- On the last step, tapping empty space on the stage (a click whose target isn't inside a `.card`) clears the selection.
- When the lightbox is open, the window `keydown` handler does nothing, so Esc closes only the lightbox and arrows don't change steps.

- [ ] **Step 1: Replace `is-explore` pointer handling with a per-card `is-openable` class**

In `render`, toggle `is-openable` on each card from `next.cards[i].flipped` and set `tabIndex` to 0 or -1 to match. In CSS, `.card.is-openable { pointer-events: auto; cursor: pointer; }`, plus a hover cue: `.card.is-openable:hover .card-front { outline: var(--line) solid var(--ink); outline-offset: 3px; }`. Keep `is-explore` on the stage if other rules use it; otherwise drop the class.

- [ ] **Step 2: Implement the tap rules above**

The card click handler checks `shown?.cards[i].flipped`. On the last step it sets `selected = i` (no toggle) and calls `render()`. In every case it then calls `lightbox.open(card, i, cardEls[i])`, with the card taken from `[...spread.months, spread.center][i]`. A click handler on `#stage` clears the selection for clicks outside cards on the last step. The `keydown` handler returns early when `lightbox.isOpen()`. Remove the `__lb` hook.

- [ ] **Step 3: Update the last-step hints (exact copy)**

- Step 6 with nothing selected, before the year: `` `January 1st is ${now.days} day${now.days === 1 ? '' : 's'} away. Tap any card to see it up close.` ``
- Step 6 with nothing selected, otherwise: `'Tap any card to see it up close and read it with its neighbours.'`
- `readingFor` (centre and months): `'Tap a card to see it up close. Tap an empty spot to clear.'`

- [ ] **Step 4: Check it in the browser**

Extend `lb-check.cjs` at 1440×900:
- On step index 1 (all face down), click a month card.
  Expected: no dialog opens.
- On step index 2, click the centre card.
  Expected: the dialog opens with "Card of the year" and "The Chariot". Close it.
- From step index 2, press Back and click the centre card within 200ms, while it's still flipping face down.
  Expected: no dialog opens.
- On the last step, click August.
  Expected: the dialog opens and the panel title behind it is "August · The Tower". Press Escape. Expected: the dialog closes and the panel title is still "August · The Tower".
- With the dialog open, press ArrowRight.
  Expected: the step doesn't change (dots unchanged after closing).
- Click empty stage space.
  Expected: the panel title goes back to "Write all 13 down".
- No `pageerror` or console errors.

- [ ] **Step 5: Commit**

```bash
git add src/main.js src/style.css
git commit -m "Open any face-up card in the lightbox"
```

---

### Task 4: Zoom from the card and back

**Files:**
- Modify: `src/lightbox.js`
- Modify: `src/style.css` (lightbox section)

**Interfaces:**
- Consumes: `fromEl` passed to `open` (Task 2/3).
- Produces: nothing new. `open`/`close` keep their signatures and only gain animation.

- [ ] **Step 1: Implement the zoom in `open` and `close`**

FLIP on `.lb-art`:
- **Opening:** `showModal()`, then measure `fromEl.getBoundingClientRect()` and `.lb-art`'s rect. Set `.lb-art` to `transform-origin: 0 0`, translated and scaled (`sx = from.width / to.width`, `sy = from.height / to.height`) so it sits exactly over the card. Animate it to identity (450ms, `outQuart`). Over the same time, fade the dialog's background, border, `.lb-text` and `::backdrop` in from 0. Hide the source card with `visibility: hidden` while the lightbox is open, so the card looks lifted out of the ring.
- **Closing:** the reverse, measured against the card's current rect (the window may have resized). Use 350ms `inQuart`, then `dialog.close()` and make the source card visible again.
- **Reduced motion:** a 150ms opacity fade only.
- **Re-entrancy:** calling `close()` while the opening animation runs cancels it and closes from wherever it is. A second `open()` while open is ignored.

- [ ] **Step 2: Check it in the browser**

Extend `lb-check.cjs`:
- At 1440×900 on the last step, click August and screenshot at 100ms and 600ms.
  Expected: at 100ms the art is small and near August's slot; at 600ms it's full size. While open, August's slot on the ring is empty.
- Press Escape and screenshot at 600ms.
  Expected: no dialog, and August is visible in its slot again.
- Launch a context with `reducedMotion: 'reduce'`, open and close a card.
  Expected: it works, and the 100ms screenshot shows the art already at full size, fading.
- Click a card, then press Escape within 100ms.
  Expected: it ends closed, with the card visible in its slot and no errors.

- [ ] **Step 3: Run the unit tests and build once more**

Run: `npm test && npm run build`
Expected: PASS, and the build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/lightbox.js src/style.css
git commit -m "Zoom the lightbox out of the tapped card and back"
```
