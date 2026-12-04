// Home's Christmas banner (components/home/limited/ChristmasBanner.tsx), a
// card under the greeting, painted with the Christmas theme's own art
// (christmas.js `art`), so it looks like the gift it's selling (founder,
// 4 Dec 2026: "a really premium looking banner … really decorative"; it was
// tried inside the नमस्ते band, and the founder chose the separate card).
//
// The picture: the red night with gold stars and the moon, the Himalaya, the
// big tree with its presents and the lodge with lit windows on a snowy hill,
// prayer flags, lanterns in the snow, and pine boughs hanging in from the top
// corner. Live on top of it: snow falling, the fairy lights twinkling, and the
// baubles on the boughs, which swing when the pointer brushes them and chime
// the next note of "Jingle Bells" when tapped (chime.js), like in the gift.
//
// Wide (a laptop or bigger): the words on the left over the sky (the ground is
// a low valley there, rising to the hill), the scene on the right. Narrow (a
// phone or tablet): the words on top, the scene along the bottom.
// Everything is drawn in "scene px", 420 of them from top to bottom, then
// scaled to the card's real height.

import { art } from './christmas';
import { paintedSky } from '../sections/texture';
import { printOnPaper } from '../sections/paper';
import { snowRange, hillRange } from './lake';
import { wrappedGift, lawnLantern } from './party';
import { foil, glow, seeded, stamp } from './draw';
import { chime, JINGLE } from './chime';

const V = 420; // the card's height, in scene px
const { pine, bough, bauble, lodge, snowfield, prayerFlags, BAUBLES, LIGHT } = art;

// Where everything goes, for a card `vw` scene px wide.
function layoutOf(vw) {
  if (vw >= 900) {
    // (narrower, the tree and lodge move right and get a little smaller, so
    // they stay clear of the words: f is 0 at a laptop's width, 1 at a big screen's)
    const f = Math.min(1, Math.max(0, (vw - 1100) / 500));
    const low = V - 34;
    const crest = V - 128;
    const rise = 0.46 - 0.06 * f; // where the hill starts
    const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
    return {
      wide: true,
      ground: (x) => low + (crest - low) * smooth((x / vw - rise) / 0.2), // the snow's far edge
      moon: { x: vw * (0.55 - 0.05 * f), y: 92, r: 38 },
      range: V - 40,
      peaks: [[vw * 0.7, 250, 170], [vw * 0.7 + 34, 230, 150], [vw * 0.59, 180, 170], [vw * 0.84, 210, 180], [vw * 0.96, 186, 190]],
      tree: { x: vw * (0.68 - 0.08 * f), foot: V - 30, height: 230 + 38 * f },
      lodge: { x: vw * (0.875 - 0.075 * f), foot: V - 42, k: 0.66 + 0.14 * f },
      lanterns: f > 0.4 ? [[vw * 0.935, V - 12], [vw * 0.905, V - 54]] : [[vw * 0.965, V - 12]],
      boughs: [[vw + 16, -24, 300, -1, 41], [vw + 34, 46, 200, -1, 37]],
    };
  }
  const field = V - 70;
  return {
    wide: false,
    ground: () => field,
    moon: null,
    range: field - 16,
    peaks: [[vw * 0.62, 104, 100], [vw * 0.62 + 18, 94, 84], [vw * 0.32, 76, 110], [vw * 0.9, 84, 110], [vw * 0.08, 60, 110]],
    tree: { x: vw * 0.22, foot: V - 16, height: 150 },
    lodge: { x: vw * 0.72, foot: V - 20, k: 0.44 },
    lanterns: [[vw * 0.95, V - 6]],
    boughs: [[vw + 12, -40, 120, -1, 41]],
  };
}

// The still picture.
function paintScene(ctx, vw) {
  const L = layoutOf(vw);
  paintedSky(ctx, vw, 0, V, {
    stops: [[0, '#430610'], [0.45, '#650C16'], [1, '#8C1823']],
    strokes: ['90, 10, 22', '120, 16, 30', '150, 26, 38', '170, 40, 48'],
    count: Math.round(V * 1.5 * (vw / 430)),
    seed: 211,
  });
  // gold stars
  const r = seeded(213);
  for (let i = 0; i < (V * vw) / 2400; i++) {
    const [x, y, s] = [r() * vw, r() * (V - 60), 0.5 + r() * r() * 1.5];
    ctx.fillStyle = `rgba(255, 226, 160, ${0.3 + r() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
    if (s > 1.4) stamp(ctx, glow(8, '255, 220, 150'), x, y, { alpha: 0.5 });
  }
  // the moon and its halo
  const m = L.moon;
  if (m) {
    const halo = ctx.createRadialGradient(m.x, m.y, m.r * 0.8, m.x, m.y, m.r * 3.6);
    halo.addColorStop(0, 'rgba(255, 228, 170, 0.42)');
    halo.addColorStop(0.4, 'rgba(240, 150, 100, 0.12)');
    halo.addColorStop(1, 'rgba(240, 150, 100, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(m.x - m.r * 4, m.y - m.r * 4, m.r * 8, m.r * 8);
    const face = ctx.createRadialGradient(m.x - m.r * 0.3, m.y - m.r * 0.3, m.r * 0.1, m.x, m.y, m.r);
    face.addColorStop(0, '#FFF6DE');
    face.addColorStop(0.7, '#F8E6BE');
    face.addColorStop(1, '#EFD39C');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // the Himalaya (their foot hidden behind the ground)
  snowRange(ctx, vw, L.range, {
    seed: 9,
    peaks: L.peaks,
    cool: ['#D2AFB2', '#B98F98', '#DCBDBF'],
    warm: ['#FFF4E8', '#FFE6D2', '#FBD8C8', '#FFF0E2'],
    rock: '#7A3E46',
    haze: '120, 20, 32',
  });
  if (!L.wide) hillRange(ctx, vw, L.ground(0) + 12, { height: 40, seed: 14, color: '#1C3A2E', light: '#2B5241', haze: '120, 24, 34' });
  // a line of small snowy pines along the ground's edge (more of them up on the hill)
  const pr = seeded(281);
  for (let x = -20; x < vw + 20; x += 16 + pr() * 24) {
    const y = L.ground(x);
    const up = L.wide ? (V - 34 - y) / 94 : 0; // (0 in the valley, 1 on the hill)
    pine(ctx, x, y + 10 + pr() * 5, (L.wide ? 26 + up * 14 : 24) + pr() * 22, 300 + Math.round(x));
  }
  // the snow, below the ground's edge
  const ground = [];
  for (let x = -20; x <= vw + 20; x += 8) ground.push([x, L.ground(x)]);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-20, V + 10);
  for (const [x, y] of ground) ctx.lineTo(x, y);
  ctx.lineTo(vw + 20, V + 10);
  ctx.closePath();
  ctx.clip();
  snowfield(ctx, vw, Math.min(...ground.map(([, y]) => y)), V);
  ctx.restore();
  // the lodge, prayer flags to it from the tree, and the tree
  const { tree: t, lodge: l } = L;
  prayerFlags(ctx, t.x + t.height * 0.15, t.foot - t.height * 0.42, l.x - 96 * l.k, l.foot - 96 * l.k);
  lodge(ctx, l.x, l.foot, l.k);
  const tips = pine(ctx, t.x, t.foot, t.height, 401);
  const br = seeded(409);
  tips.slice(1).forEach(({ y, half }, i) => {
    for (let u = -0.85; u <= 0.85; u += 0.08) {
      const bx = t.x + u * half;
      const by = y - 6 + (1 - u * u) * 7 + u * 4;
      ctx.fillStyle = foil(ctx, bx - 2, 0, bx + 2, 0);
      ctx.beginPath();
      ctx.arc(bx, by, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let j = 0; j < 2 + i * 0.6; j++) bauble(ctx, t.x + (br() - 0.5) * half * 1.5, y - 4 + br() * 8, 10 + br() * 5, BAUBLES[Math.floor(br() * BAUBLES.length)]);
  });
  const k = t.height / 268;
  for (const [dx, pw, ph, paper, silk] of [[-50, 40, 32, '#1F5A3F', '#C8262E'], [-10, 34, 26, '#E2B95A', '#8A1622'], [28, 40, 36, '#F4ECE0', '#C8262E'], [62, 28, 22, '#8A1622', '#E2B95A']]) {
    wrappedGift(ctx, t.x + dx * k, t.foot + 6, pw * k, ph * k, paper, silk);
  }
  for (const [x, y] of L.lanterns) lawnLantern(ctx, x, y, L.wide ? 28 : 22);
  // the boughs hanging in from the corner
  for (const [x, y, length, dir, seed] of L.boughs) bough(ctx, x, y, length, dir, seed);
}

// The baubles and fairy lights on the boughs (they're live).
function decorOf(vw) {
  const r = seeded(251);
  const baubles = [];
  const lights = [];
  layoutOf(vw).boughs.forEach(([x, y, length, dir], b) => {
    const at = (t) => [x + dir * length * 0.88 * Math.sin(t * 1.3), y + length * (0.1 * t + 0.42 * t * t)];
    for (let t = 0.24; t < 0.95; t += 0.17 + r() * 0.08) {
      const [px, py] = at(t);
      const size = (13 + r() * 6) * (b ? 0.85 : 1) * (vw < 900 ? 0.8 : 1);
      baubles.push({ x: px + (r() - 0.5) * 14, y: py + 22 + r() * 12, size, color: BAUBLES[Math.floor(r() * BAUBLES.length)], angle: 0, spin: 0 });
    }
    for (let t = 0.08; t < 0.98; t += 0.05) {
      const [px, py] = at(t);
      lights.push({ x: px, y: py + 10 + Math.sin(t * 22) * 5, phase: r() * 6.3 });
    }
  });
  return { baubles, lights };
}

// Puts the banner on two canvases (`still` under `live`), sized to `box`.
// Returns a function that takes it away again.
export function mountChristmasBanner({ still, live, box }) {
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const ctx = live.getContext('2d');
  let size = { w: 0, h: 0, s: 1, vw: 0, dpr: 1 };
  let decor = { baubles: [], lights: [] };
  let flakes = [];
  let note = 0;
  let frame = 0;
  let shown = true; // (on screen; off it, nothing moves)
  let last = performance.now();

  const draw = (now) => {
    const { dpr, s } = size;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, live.width, live.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
    const t = now / 1000;
    // snow
    ctx.fillStyle = 'rgba(255, 250, 245, 0.85)';
    for (const f of flakes) {
      ctx.globalAlpha = 0.45 + f.size * 0.18;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(t * 0.7 + f.phase) * f.sway, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // fairy lights, twinkling
    for (const l of decor.lights) {
      const on = 0.55 + 0.45 * Math.sin(t * 2.2 + l.phase);
      stamp(ctx, glow(9, LIGHT), l.x, l.y, { alpha: 0.5 * on });
      ctx.fillStyle = `rgba(255, 238, 200, ${0.6 + 0.4 * on})`;
      ctx.beginPath();
      ctx.arc(l.x, l.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // the baubles, swinging on their threads
    for (const b of decor.baubles) {
      const pivot = b.y - b.size * 1.1;
      ctx.save();
      ctx.translate(b.x, pivot);
      ctx.rotate(b.angle);
      bauble(ctx, 0, b.size * 1.1, b.size, b.color);
      ctx.restore();
    }
  };

  const paint = () => {
    const { width: w, height: h } = box.getBoundingClientRect();
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = h / V;
    const vw = w / s;
    size = { w, h, s, vw, dpr };
    for (const c of [still, live]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    const sc = still.getContext('2d');
    sc.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
    paintScene(sc, vw);
    printOnPaper(still, dpr * s, 0.5);
    decor = decorOf(vw);
    const r = seeded(7);
    flakes = Array.from({ length: Math.round(vw / 14) }, () => ({ x: r() * vw, y: r() * V, size: 0.8 + r() * 2.2, fall: 10 + r() * 18, sway: 4 + r() * 10, phase: r() * 6.3 }));
    draw(performance.now());
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const f of flakes) {
      f.y += f.fall * dt;
      if (f.y > V + 4) Object.assign(f, { y: -4, x: Math.random() * size.vw });
    }
    for (const b of decor.baubles) {
      b.spin += -14 * Math.sin(b.angle) * dt;
      b.spin *= 1 - dt * 1.2;
      b.angle += b.spin * dt;
    }
    draw(now);
    frame = shown ? requestAnimationFrame(tick) : 0;
  };
  const play = () => {
    if (calm || frame || !shown) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  // which bauble is under the pointer, if any (and where the pointer is, in scene px)
  const find = (e) => {
    const rect = live.getBoundingClientRect();
    const [x, y] = [(e.clientX - rect.left) / size.s, (e.clientY - rect.top) / size.s];
    const b = decor.baubles.find((one) => {
      const pivot = one.y - one.size * 1.1;
      const [bx, by] = [one.x - Math.sin(one.angle) * one.size * 1.1, pivot + Math.cos(one.angle) * one.size * 1.1];
      return Math.hypot(x - bx, y - by) < one.size * 0.8 + 6;
    });
    return b ? { b, x } : null;
  };
  let brushed = null;
  const onMove = (e) => {
    const hit = find(e);
    live.style.cursor = hit ? 'pointer' : '';
    // brushing past one sets it swinging (no sound: that's for a tap)
    if (hit && hit.b !== brushed) {
      hit.b.spin += (hit.x < hit.b.x ? 1 : -1) * 1.6;
      play();
    }
    brushed = hit?.b ?? null;
  };
  const onTap = (e) => {
    const hit = find(e);
    if (!hit) return;
    hit.b.spin += (hit.x < hit.b.x ? 1 : -1) * 3.5;
    chime(note, JINGLE);
    note += 1;
    play();
  };
  live.addEventListener('pointermove', onMove);
  live.addEventListener('pointerdown', onTap);

  // repaint when its size changes (a little after, not on every step)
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
    live.removeEventListener('pointermove', onMove);
    live.removeEventListener('pointerdown', onTap);
  };
}
