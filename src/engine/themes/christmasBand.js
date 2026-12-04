// Home's top band at Christmas, a light touch (components/home/limited/
// ChristmasBand.tsx; founder, 4 Dec 2026: "just a little Christmas vibes" —
// a whole painted scene in the band was "way too much"). The same calm band
// as the lantern one, only a deep wine-red night: soft, out-of-focus fairy
// lights where the lanterns are (mostly warm gold, a few red and green), on a
// painted sky printed on lokta paper, and a few flakes of snow drifting down.

import { paintedSky } from '../sections/texture';
import { printOnPaper } from '../sections/paper';
import { glow, seeded, stamp } from './draw';

const COLORS = ['255, 206, 130', '255, 206, 130', '255, 190, 110', '255, 226, 170', '230, 80, 70', '120, 190, 130'];

// The still picture, `w` × `h` (px).
function paintBand(ctx, w, h) {
  paintedSky(ctx, w, 0, h, {
    stops: [[0, '#2E0710'], [0.6, '#46101A'], [1, '#561520']],
    strokes: ['70, 10, 20', '90, 16, 28', '110, 24, 34'],
    count: Math.round((w * h) / 260),
    seed: 41,
  });
  // the fairy lights, far off and out of focus: bigger and softer the nearer
  const r = seeded(57);
  const count = Math.round(w / 34);
  for (let i = 0; i < count; i++) {
    const near = r() ** 2.2; // (most far and small)
    const size = 10 + near * 46;
    const x = r() * w;
    const y = r() * h;
    const color = COLORS[Math.floor(r() * COLORS.length)];
    stamp(ctx, glow(Math.round(size), color), x, y, { alpha: 0.35 + (1 - near) * 0.35 });
    // a small bright heart to the far ones
    if (near < 0.15) stamp(ctx, glow(Math.max(3, Math.round(size * 0.18)), '255, 240, 210'), x, y, { alpha: 0.7 });
  }
}

// Puts the band on two canvases (`still` under `live`), sized to `box`.
// Returns a function that takes it away again.
export function mountChristmasBand({ still, live, box }) {
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const ctx = live.getContext('2d');
  let size = { w: 0, h: 0, dpr: 1 };
  let flakes = [];
  let frame = 0;
  let shown = true;
  let last = performance.now();

  const draw = (now) => {
    const { w, h, dpr } = size;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const t = now / 1000;
    ctx.fillStyle = '#FFF6EE';
    for (const f of flakes) {
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(t * 0.6 + f.phase) * f.sway, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const paint = () => {
    const { width: w, height: h } = box.getBoundingClientRect();
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    size = { w, h, dpr };
    for (const c of [still, live]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    const sc = still.getContext('2d');
    sc.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBand(sc, w, h);
    printOnPaper(still, dpr, 0.45);
    // a few flakes only: a hint of snow
    const r = seeded(9);
    flakes = Array.from({ length: Math.round(w / 26) }, () => ({ x: r() * w, y: r() * h, size: 0.7 + r() * 1.6, alpha: 0.25 + r() * 0.45, fall: 8 + r() * 14, sway: 6 + r() * 12, phase: r() * 6.3 }));
    draw(performance.now());
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const f of flakes) {
      f.y += f.fall * dt;
      if (f.y > size.h + 4) Object.assign(f, { y: -4, x: Math.random() * size.w });
    }
    draw(now);
    frame = shown ? requestAnimationFrame(tick) : 0;
  };
  const play = () => {
    if (calm || frame || !shown) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  let timer = 0;
  const resize = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(paint, size.w ? 150 : 0);
  });
  resize.observe(box);
  const seen = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting && !document.hidden;
    play();
  });
  seen.observe(box);

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    resize.disconnect();
    seen.disconnect();
  };
}
