// A slow current inside the black sun: pale streaks drift sideways and part
// around the year card, like engraved lines bending around a stone.
// Potential flow around an ellipse (the card), plus a travelling wave.

const LANES = 46;         // particles start on these lines, so the streaks read as engraving
const COUNT = 700;
const SPEED = 0.0032;     // in disc radii per frame (60fps)
const FADE = 0.018;       // how quickly trails disappear
const OBSTACLE = { a: 0.27, b: 0.5 }; // card's half size, in disc radii
const INK = '227, 223, 213'; // --bone

export function createSunFlow(host, { reduced = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sun-flow';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let size = 0;   // backing-store pixels across
  let raf = 0;
  let t = 0;
  const ps = Array.from({ length: COUNT }, () => spawn({}, true));

  function spawn(p, anywhere) {
    const lane = Math.floor(Math.random() * LANES);
    p.x = anywhere ? Math.random() * 2 - 1 : -1.05 - Math.random() * 0.3;
    p.y = -1 + (2 * (lane + 0.5)) / LANES + (Math.random() - 0.5) * 0.006;
    p.phase = lane * 0.9;
    p.life = 300 + Math.random() * 500;
    return p;
  }

  // Velocity at (x, y), in disc radii. Uniform flow past a cylinder, with the
  // y axis stretched so the cylinder becomes the card's ellipse.
  function velocity(x, y, phase) {
    const s = OBSTACLE.a / OBSTACLE.b;
    const X = x, Y = y * s, R = OBSTACLE.a;
    const r2 = X * X + Y * Y;
    let u = 1, v = 0;
    if (r2 > R * R * 0.6) {
      const r4 = r2 * r2;
      u = 1 - (R * R * (X * X - Y * Y)) / r4;
      v = (-2 * R * R * X * Y) / r4 / s;
    }
    // a slow swell rolling through, strongest away from the card
    v += 0.1 * Math.sin(x * 2.4 - t * 0.008 + phase * 0.25);
    return [u, v];
  }

  function resize() {
    const px = Math.round(canvas.clientWidth * devicePixelRatio);
    if (!px || px === size) return;
    size = canvas.width = canvas.height = px;
    ctx.lineCap = 'round';
  }

  function frame() {
    t++;
    const half = size / 2;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = `rgba(0,0,0,${FADE})`;
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(${INK}, 0.35)`;
    ctx.lineWidth = Math.max(0.6, devicePixelRatio * 0.6);
    ctx.beginPath();
    for (const p of ps) {
      const [u, v] = velocity(p.x, p.y, p.phase);
      const nx = p.x + u * SPEED, ny = p.y + v * SPEED;
      ctx.moveTo(half + p.x * half, half + p.y * half);
      ctx.lineTo(half + nx * half, half + ny * half);
      p.x = nx; p.y = ny;
      if (p.x > 1.05 || --p.life < 0) spawn(p, false);
    }
    ctx.stroke();
  }

  function loop() {
    frame();
    raf = requestAnimationFrame(loop);
  }

  new ResizeObserver(resize).observe(canvas);

  return {
    start() {
      resize();
      if (raf || !size) return;
      if (reduced) {
        // one still frame: let the trails build up, then stop
        for (let i = 0; i < 240; i++) frame();
        return;
      }
      loop();
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, size, size);
    },
  };
}
