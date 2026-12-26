import { animate, utils } from 'animejs';
import { YEAR, MONTHS, SUIT_THEMES, demoSpread, randomSpread, analyse } from './deck.js';
import { createLightbox } from './lightbox.js';
import { createDeckView } from './deckview.js';
import { placeLine } from './card-info.js';
import { createSunFlow } from './sunflow.js';

// ---------- constants ----------

const RING_R = 0.39;    // card centres, as a fraction of stage size
const LABEL_R = 0.255;  // month labels, inside the ring
const CENTER_SCALE = 1.3;
const ACTIVE_SCALE = 1.12; // accent cards stand a little taller than the rest
const DIM = 0.2;
const SMALL_STAGE = 520; // below this (px), cards show a short name
const SUIT_SHORT = { Pentacles: 'Pents', Cups: 'Cups', Swords: 'Swords', Wands: 'Wands' };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const hand = $('hand');
const ring = stage.querySelector('.ring');
const sun = $('sun');
const engraving = $('engraving');
// Starting values live in anime (not CSS) so its transforms aren't multiplied by CSS `scale`
utils.set(sun, { scale: 0 });
utils.set(engraving, { scale: 0.85 });
const flow = createSunFlow(sun, { reduced: REDUCED, rings: engraving });
let sunUp = false;

// ---------- state ----------

let spread = demoSpread();
let info = analyse(spread);
let step = 0;
let selected = null;   // month index (0-11), 12 = centre, null = none
let S = 600;
let handAngle = 0;
let shown = null;      // last fully applied visual state
let busyUntil = 0;     // timestamp when the current animations finish
let running = [];
let timers = [];

// ---------- helpers ----------

const monthAngle = (i) => (i + 1) * 30; // January sits where the one is
const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return { x: r * S * Math.sin(a), y: -r * S * Math.cos(a) };
};
const wrap = (i) => (i + 12) % 12;
const list = (items) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// "the Tower", "the Four of Swords", but plain "Strength" / "Death"
const the = (name) =>
  name.startsWith('The ') ? `the ${name.slice(4)}` : name.includes(' of ') ? `the ${name}` : name;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function thisMonth() {
  const now = new Date();
  if (now.getFullYear() < YEAR) return { index: 0, before: true, days: Math.ceil((new Date(YEAR, 0, 1) - now) / 864e5) };
  if (now.getFullYear() > YEAR) return { index: 11, before: false, after: true };
  return { index: now.getMonth(), before: false };
}

// ---------- build DOM ----------

$('year').textContent = YEAR;

const labelEls = MONTHS.map((m) => {
  const el = document.createElement('span');
  el.className = 'label';
  el.textContent = m.slice(0, 3).toUpperCase();
  $('labels').append(el);
  return el;
});

const ACCENT_Z = 200;
const baseZ = (i) => (i === 12 ? 1 : 100 - i); // January on top of the deck
const cardEls = Array.from({ length: 13 }, (_, i) => {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'card';
  el.style.zIndex = baseZ(i);
  el.innerHTML = `
    <div class="aura" aria-hidden="true"></div>
    <div class="card-inner">
      <div class="card-back"></div>
      <div class="card-front"><img class="art-img" alt="" decoding="async" /><div class="art"><span class="glyph"></span></div><div class="title"></div></div>
    </div>`;
  el.addEventListener('click', () => openCard(i));
  $('cards').append(el);
  return el;
});
const innerEls = cardEls.map((el) => el.querySelector('.card-inner'));
// Dim the faces, not .card-inner: opacity on a preserve-3d element flattens it
// and the back face would show through.
const faceEls = cardEls.map((el) => [el.querySelector('.card-back'), el.querySelector('.card-front')]);

function fillFaces() {
  const cards = [...spread.months, spread.center];
  cards.forEach((c, i) => {
    const el = cardEls[i];
    el.querySelector('.glyph').textContent = c.glyph;
    // Title box: the card's name, so you know what you're looking at.
    // Full name on roomy cards ("The" dropped: "Chariot", "Seven of Pentacles");
    // on small stages a short index ("XVI", "7 / Pents") the card can actually hold.
    // Drawn cards already print the numeral big, so their short label adds the rest.
    const major = c.suit === 'Major';
    const short = c.image
      ? (major ? c.glyph : `${c.glyph}<br>${SUIT_SHORT[c.suit]}`)
      : (major ? c.name.replace(/^The /, '') : SUIT_SHORT[c.suit]);
    el.querySelector('.title').innerHTML =
      `<span class="name-full">${c.name.replace(/^The /, '')}</span><span class="name-short">${short}</span>`;
    // Real card art where the deck has it; otherwise the drawn frame stays
    const img = el.querySelector('.art-img');
    if (c.image) img.src = c.image;
    else img.removeAttribute('src');
    el.querySelector('.card-front').classList.toggle('has-image', !!c.image);
    el.classList.toggle('is-major', c.suit === 'Major');
    el.setAttribute('aria-label', i === 12 ? `Card of the year: ${c.name}` : `${MONTHS[i]}: ${c.name}`);
    el.title = c.name;
  });
}

// ---------- the steps ----------
// Each step describes a full visual state. render() animates from whatever
// is on screen to that state, so Back / Next / jumping all just work.

const deckPos = (i) => {
  const k = i === 12 ? 0 : 12 - i; // height in the stack
  return { x: 0, y: -k * S * 0.0012, rot: ((i * 37) % 7 - 3) * 0.7, scale: 1 };
};
const clockPos = (i) =>
  i === 12 ? { x: 0, y: 0, rot: 0, scale: 1 } : { ...polar(RING_R, monthAngle(i)), rot: 0, scale: 1 };

function focusMonth() {
  if (spread.demo) return 7; // August, the Tower
  if (info.majors.length) return info.majors[0];
  return thisMonth().index;
}

function neighbourText(f) {
  const card = spread.months[f];
  const prev = spread.months[wrap(f - 1)];
  const next = spread.months[wrap(f + 1)];
  if (spread.demo) {
    return [
      `Say ${the(card.name)} lands on ${MONTHS[f]}, and you want to reshuffle. Don’t. Look at the cards on either side.`,
      `In ${MONTHS[wrap(f - 1)]}, ${lower(prev.reading)} In ${MONTHS[wrap(f + 1)]}, ${lower(next.reading)}`,
      `So ${lower(card.reading).replace(/\.$/, '')}. And then you finally rest. And ${the(spread.center.name)} is still in the middle. So you keep moving.`,
    ];
  }
  return [
    `${cap(the(card.name))} lands on ${MONTHS[f]}. Don’t reshuffle. Look at the cards on either side.`,
    `${MONTHS[wrap(f - 1)]} has ${the(prev.name)}. ${MONTHS[wrap(f + 1)]} has ${the(next.name)}. Read the three as one sentence.`,
    `And ${the(spread.center.name)} is still in the middle, colouring all of it.`,
  ];
}

const STEPS = [
  // 0 — the deck
  () => ({
    layout: deckPos,
    flipped: () => false,
    ring: 0, labels: () => 0, hand: null,
    title: 'The Year Ahead Spread',
    body: [`Thirteen cards that show you your whole ${YEAR}.`, 'And the secret is not to start with January.'],
    next: 'Lay it out',
  }),

  // 1 — lay it out like a clock
  () => ({
    layout: clockPos,
    flipped: () => false,
    ring: 1, labels: () => 1, hand: null,
    title: 'Lay it out like a clock',
    body: ['Twelve cards in a circle, one for each month.', 'With January where the one is.'],
  }),

  // 2 — the card of the year
  () => ({
    layout: (i) => (i === 12 ? { ...clockPos(i), scale: CENTER_SCALE } : clockPos(i)),
    flipped: (i) => i === 12,
    ring: 1, labels: () => 1, hand: null,
    title: 'The thirteenth goes in the middle',
    body: [
      'That’s the card of the whole year. Read it first, because it colours every month around it.',
      spread.center.reading
        ? `Here it’s ${the(spread.center.name)}. ${spread.center.reading}`
        : `Here it’s ${the(spread.center.name)}.`,
    ],
  }),

  // 3 — which suit leads
  () => {
    const { leading, top } = info;
    const lead = (i) => i < 12 && leading.includes(spread.months[i].suit);
    const body = !leading.length
      ? ['Don’t read the months yet.', 'Every month is a major card. That almost never happens.']
      : leading.length === 1
        ? [
            'Don’t read the months yet.',
            `Here, ${top} of the 12 are ${leading[0]}. So a lot of ${YEAR} goes into ${SUIT_THEMES[leading[0]]}.`,
          ]
        : [
            'Don’t read the months yet.',
            `Here, ${list(leading)} tie with ${top} each. So ${YEAR} is split between ${list(leading.map((s) => SUIT_THEMES[s].split(',')[0]))}.`,
          ];
    return {
      layout: (i) => STEPS[2]().layout(i),
      flipped: () => true,
      emphasis: (i) => (i === 12 ? 'normal' : lead(i) ? 'accent' : 'dim'),
      ring: 1, labels: (i) => (lead(i) ? 1 : 0.35), hand: null,
      title: 'Look at which suit leads',
      body,
    };
  },

  // 4 — the major arcana
  () => {
    const { majors } = info;
    const isMajor = (i) => majors.includes(i);
    return {
      layout: (i) => STEPS[2]().layout(i),
      flipped: () => true,
      emphasis: (i) => (i === 12 ? 'normal' : isMajor(i) ? 'accent' : 'dim'),
      ring: 1, labels: (i) => (isMajor(i) ? 1 : 0.35), accentLabels: majors,
      hand: null,
      title: 'Now find the Major Arcana',
      body: majors.length
        ? ['Those are the months to watch.', `Here, it’s ${list(majors.map((i) => MONTHS[i]))}.`]
        : ['Those are the months to watch.', 'This year there are none. No single month shouts, so read it as a steady year.'],
    };
  },

  // 5 — never one at a time
  () => {
    const f = focusMonth();
    const near = [wrap(f - 1), wrap(f + 1), 12];
    return {
      layout: (i) => STEPS[2]().layout(i),
      flipped: () => true,
      emphasis: (i) => (i === f ? 'accent' : near.includes(i) ? 'normal' : 'dim'),
      ring: 1, labels: (i) => (i === f || near.includes(i) ? 1 : 0.35), accentLabels: [f],
      hand: f,
      title: 'Only now read the months, and never one at a time',
      body: neighbourText(f),
    };
  },

  // 6 — the ritual, then explore
  () => {
    const now = thisMonth();
    const base = {
      layout: (i) => STEPS[2]().layout(i),
      flipped: () => true,
      ring: 1,
      next: 'Draw your own',
    };
    if (selected !== null) return { ...base, ...readingFor(selected) };
    return {
      ...base,
      emphasis: (i) => (i === now.index ? 'accent' : 'normal'),
      labels: () => 1, accentLabels: [now.index],
      hand: now.index,
      title: 'Write all 13 down',
      body: [
        'On the first of every month, come back to that month’s card.',
        'On January 1st, it’s just 13 cards. By December 31st, it’s the story of your year.',
      ],
      hint: now.before
        ? `January 1st is ${now.days} day${now.days === 1 ? '' : 's'} away. Tap any card to see it up close.`
        : 'Tap any card to see it up close and read it with its neighbours.',
    };
  },
];

function readingFor(i) {
  if (i === 12) {
    const c = spread.center;
    return {
      emphasis: (j) => (j === 12 ? 'accent' : 'normal'),
      labels: () => 1, hand: null,
      title: `The year · ${c.name}`,
      body: [c.reading || 'The card of the whole year.', 'It colours every month around it.'],
      hint: 'Tap a card to see it up close. Tap an empty spot to clear.',
    };
  }
  const c = spread.months[i];
  const p = wrap(i - 1), n = wrap(i + 1);
  const near = [p, n, 12];
  return {
    emphasis: (j) => (j === i ? 'accent' : near.includes(j) ? 'normal' : 'dim'),
    labels: (j) => (j === i || near.includes(j) ? 1 : 0.35), accentLabels: [i],
    hand: i,
    title: `${MONTHS[i]} · ${c.name}`,
    body: [
      c.reading || `${c.suit === 'Major' ? 'A major card. One of the months to watch.' : `A ${c.suit.toLowerCase()} month.`}`,
      `Before it, ${MONTHS[p]}: ${spread.months[p].name}. After it, ${MONTHS[n]}: ${spread.months[n].name}. Under all of it, ${spread.center.name}.`,
    ],
    hint: 'Tap a card to see it up close. Tap an empty spot to clear.',
  };
}

// ---------- render ----------

function cancelAll() {
  running.forEach((a) => a.cancel());
  timers.forEach(clearTimeout);
  running = [];
  timers = [];
}

function later(ms, fn) {
  timers.push(setTimeout(fn, ms));
}

function snapshot(def) {
  return {
    cards: cardEls.map((_, i) => {
      const pos = def.layout(i);
      const emphasis = def.emphasis ? def.emphasis(i) : 'normal';
      const scale = emphasis === 'accent' ? pos.scale * ACTIVE_SCALE : pos.scale;
      return { ...pos, scale, flipped: def.flipped(i), emphasis };
    }),
    ring: def.ring,
    labels: MONTHS.map((_, i) => def.labels(i)),
    accentLabels: def.accentLabels || [],
    hand: def.hand,
    sun: step >= 2 ? 1 : 0, // the black sun rises with the card of the year
  };
}

/** Animate to the current step. Returns the total duration in ms. */
function render({ instant = false } = {}) {
  const interrupted = performance.now() < busyUntil;
  cancelAll();

  const def = STEPS[step]();
  const next = snapshot(def);
  // If we cut an animation short, the screen is somewhere in between: redo everything.
  const prev = interrupted || !shown ? null : shown;
  const fast = instant || REDUCED;
  const k = fast ? 0 : 1;

  const changed = (test) => next.cards.map((c, i) => i).filter((i) => !prev || test(next.cards[i], prev.cards[i]));
  const moved = changed((a, b) => a.x !== b.x || a.y !== b.y || a.scale !== b.scale || a.rot !== b.rot);
  const flipped = changed((a, b) => a.flipped !== b.flipped);
  const emph = changed((a, b) => a.emphasis !== b.emphasis);

  let t = 0;

  // When collecting cards back into the deck: flip face down first, December leaves first.
  const collecting = step === 0;
  const order = (list, i) => (collecting ? list.length - 1 - list.indexOf(i) : list.indexOf(i));

  const layoutPhase = () => {
    if (!moved.length) return;
    const dur = 900 * k, gap = 70 * k, start = t;
    running.push(
      animate(moved.map((i) => cardEls[i]), {
        x: (_, j) => next.cards[moved[j]].x,
        y: (_, j) => next.cards[moved[j]].y,
        rotate: (_, j) => next.cards[moved[j]].rot,
        scale: (_, j) => next.cards[moved[j]].scale,
        delay: (_, j) => start + order(moved, moved[j]) * gap,
        duration: dur,
        ease: 'inOutQuart',
      }),
    );
    t += dur + gap * (moved.length - 1);
  };

  const flipPhase = () => {
    if (!flipped.length) return;
    const dur = 800 * k, gap = (collecting ? 30 : 80) * k, start = t;
    running.push(
      animate(flipped.map((i) => innerEls[i]), {
        rotateY: (_, j) => (next.cards[flipped[j]].flipped ? 180 : 0),
        delay: (_, j) => start + j * gap,
        duration: dur,
        ease: 'inOutQuart',
      }),
    );
    t += dur + gap * (flipped.length - 1);
  };

  if (collecting) { flipPhase(); layoutPhase(); }
  else { layoutPhase(); flipPhase(); }

  // The black sun: rises slowly behind the year card, sinks quickly
  if (!prev || prev.sun !== next.sun) {
    sunUp = !!next.sun;
    if (next.sun) {
      flow.start();
      running.push(animate(sun, { scale: 1, duration: 2200 * k, ease: 'outExpo' }));
      running.push(animate(engraving, { opacity: 0.75, scale: 1, delay: 250 * k, duration: 2600 * k, ease: 'outExpo' }));
    } else {
      running.push(animate(sun, { scale: 0, duration: 600 * k, ease: 'inQuart', onComplete: () => sunUp || flow.stop() }));
      running.push(animate(engraving, { opacity: 0, scale: 0.85, duration: 400 * k, ease: 'inQuad' }));
    }
  }

  // Ring and labels ride along with the layout
  running.push(
    animate(ring, { strokeDashoffset: next.ring ? 0 : 1, opacity: next.ring, duration: 1400 * k, ease: 'inOutSine', delay: next.ring ? 200 * k : 0 }),
  );

  // Phase 3: emphasis (who's lit, who's dim), labels and the hand
  const emphAt = collecting ? 0 : flipped.length ? t + 150 * k : t * 0.6;
  if (emph.length) {
    running.push(
      animate(emph.flatMap((i) => faceEls[i]), {
        opacity: (_, j) => (next.cards[emph[j >> 1]].emphasis === 'dim' ? DIM : 1),
        delay: emphAt,
        duration: 500 * k,
        ease: 'outQuad',
      }),
    );
  }
  later(emphAt, () => {
    applyAccents(next);
  });
  running.push(
    animate(labelEls, {
      opacity: (_, i) => next.labels[i],
      delay: (_, i) => (prev && prev.labels.every((v) => v === 0) ? 500 * k + i * 70 * k : emphAt),
      duration: 500 * k,
      ease: 'outQuad',
    }),
  );

  if (next.hand !== null) {
    const target = monthAngle(next.hand);
    handAngle += (((target - handAngle) % 360) + 540) % 360 - 180; // shortest way round
    running.push(animate(hand, { rotate: handAngle, opacity: 1, delay: emphAt, duration: 900 * k, ease: 'inOutQuart' }));
  } else {
    running.push(animate(hand, { opacity: 0, duration: 300 * k, ease: 'outQuad' }));
  }

  if (fast) {
    applyAccents(next);
  }

  const total = Math.max(t, emphAt + 900 * k);
  busyUntil = performance.now() + total;
  shown = next;

  // Any face-up card can be opened in the lightbox; face-down ones stay inert
  cardEls.forEach((el, i) => {
    el.classList.toggle('is-openable', next.cards[i].flipped);
    el.tabIndex = next.cards[i].flipped ? 0 : -1;
  });
  renderCopy(def, instant);
  return total;
}

/** Mark the accent cards and labels. Accent cards rise above their neighbours. */
function applyAccents(next) {
  cardEls.forEach((el, i) => {
    const on = next.cards[i].emphasis === 'accent';
    el.classList.toggle('is-accent', on);
    el.style.zIndex = on ? ACCENT_Z : baseZ(i);
  });
  labelEls.forEach((el, i) => el.classList.toggle('is-accent', next.accentLabels.includes(i)));
}

let copyToken = 0;
function renderCopy(def, instant) {
  const copy = $('copy');
  const token = ++copyToken;
  const write = () => {
    if (token !== copyToken) return;
    $('title').textContent = def.title;
    $('body').innerHTML = def.body.map((p) => `<p>${p}</p>`).join('');
    $('hint').textContent = def.hint || '';
  };
  if (instant || REDUCED) write();
  else {
    animate(copy, {
      opacity: 0, translateY: -6, duration: 180, ease: 'inQuad',
      onComplete: () => {
        write();
        animate(copy, { opacity: [0, 1], translateY: [8, 0], duration: 420, ease: 'outQuart' });
      },
    });
  }

  $('prev').disabled = step === 0;
  $('next').textContent = def.next || 'Next';
  [...$('dots').children].forEach((d, i) => d.classList.toggle('is-on', i === step));
}

// ---------- interaction ----------

const lightbox = createLightbox();
const deckView = createDeckView({ lightbox });

function go(to) {
  const clamped = Math.max(0, Math.min(STEPS.length - 1, to));
  if (clamped === step) return;
  step = clamped;
  selected = null;
  render();
}

/** Tap on a card: open it large if it's face up. On the last step it's also selected. */
function openCard(i) {
  if (!shown?.cards[i].flipped) return;
  if (step === STEPS.length - 1 && selected !== i) {
    selected = i;
    render();
  }
  lightbox.open([...spread.months, spread.center][i], placeLine(i), cardEls[i]);
}

// On the last step, a tap on an empty spot clears the selection
stage.addEventListener('click', (e) => {
  if (step !== STEPS.length - 1 || selected === null || e.target.closest('.card')) return;
  selected = null;
  render();
});

function redraw(newSpread) {
  selected = null;
  step = 0;
  const wait = render();
  later(wait + 100, () => {
    spread = newSpread;
    info = analyse(spread);
    fillFaces();
    step = 1;
    render();
  });
}

STEPS.forEach((_, i) => {
  const d = document.createElement('button');
  d.type = 'button';
  d.className = 'dot';
  d.setAttribute('aria-label', `Step ${i + 1}`);
  d.addEventListener('click', () => go(i));
  $('dots').append(d);
});

$('prev').addEventListener('click', () => go(step - 1));
$('next').addEventListener('click', () => (step === STEPS.length - 1 ? redraw(randomSpread()) : go(step + 1)));
document.querySelector('[data-action="draw"]').addEventListener('click', () => redraw(randomSpread()));
document.querySelector('[data-action="deck"]').addEventListener('click', () => deckView.open());
document.querySelector('[data-action="demo"]').addEventListener('click', () => redraw(demoSpread()));

addEventListener('keydown', (e) => {
  // The dialogs handle their own keys (Esc closes them); the clock stays put behind them
  if (lightbox.isOpen() || deckView.isOpen()) return;
  if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(step + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(step - 1); }
  if (e.key === 'Escape' && selected !== null) { selected = null; render(); }
});

// ---------- sizing ----------

function layoutLabels() {
  labelEls.forEach((el, i) => {
    const { x, y } = polar(LABEL_R, monthAngle(i));
    el.style.transform = `translate(${x}px, ${y}px)`;
  });
}

new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  const next = Math.max(200, Math.floor(Math.min(width, height) * 0.96));
  if (next === S && shown) return;
  S = next;
  stage.style.setProperty('--S', `${S}px`);
  stage.classList.toggle('is-small', S < SMALL_STAGE);
  layoutLabels();
  if (!shown) {
    // First paint: place everything instantly at step 0.
    fillFaces();
    render({ instant: true });
  } else {
    // Resize: snap to the new geometry without replaying the step.
    shown = snapshot(STEPS[step]());
    cardEls.forEach((el, i) => {
      const p = shown.cards[i];
      utils.set(el, { x: p.x, y: p.y, rotate: p.rot, scale: p.scale });
    });
  }
}).observe($('stage-wrap'));
