// Christmas · क्रिसमस — "a Christmas-card night" (a limited-time theme: only
// startable 1 Dec – 1 Jan, page/seasons.js; founder, 3 Dec 2026: "more red,
// like Christmas cards", "Santa on the reindeer wagon").
//
// Made like Love, Birthday and Anniversary: painted, printed on lokta paper,
// in three parts so it works for a page of any length.
//
//   TOP     – the first screen: a deep crimson sky, a big cream moon with
//             Santa's sleigh and reindeer crossing it, snowy pine boughs hung
//             with glass baubles and fairy lights reaching in from the corners.
//   MIDDLE  – grows with the page: the red night, gold stars, snow falling
//             past the words the whole way down.
//   BOTTOM  – always the last screen: snowy Himalaya under the red sky, a
//             forest, a snowfield; the big Christmas tree with presents under
//             it, a timber lodge with lit windows, a wreath on the door and
//             smoke from the chimney, lanterns up the path, sleigh tracks, a
//             Santa hat left on the lamp post, prayer flags in the snow.
//
// Where they're drawn (see ThemeLayer.jsx for the canvases):
//   layers[0] – the sky, its stars and the moon, far
//   layers[1] – faint far snow, nearer
//   backdrop  – the pine boughs at the top, and the whole last scene (pinned
//               to the page's end); drawn with the page so the live lights
//               sit exactly on them
//   scene     – snow, the fairy lights, the tree's star, the chimney smoke,
//               Santa's flight, and the easter eggs.
//
// Easter eggs (founder, 3 Dec 2026: "not interactable at all… no fun easter
// eggs… Christmas is about gifts and surprises"):
//   tap the baubles    – each swings and chimes the next note of "Jingle Bells"
//                        (chime.js), a gold note floating off it: play the song
//   tap the moon       – Santa flies across it, a gold trail behind
//   tap Santa          – a present falls out of his sack on a little parachute;
//                        tap it as it comes down and it bursts into gold
//   tap the chimney    – Santa's boots wiggle and slide down it, and then every
//                        window in the lodge lights up
//   tap the door       – it swings open, firelight spills out on the snow,
//                        and a little bell rings; it shuts again after a while
//   tap a window       – someone inside waves at you
//   tap the roof       – the snow on it slides off the eave and thumps down,
//                        leaving that side bare: dark shingles, which slowly
//                        snow over again (half a minute)
//   tap the tree       – its lights run up it in a wave, and the star flares
//   tap the star       – "21 sleeps till Christmas", in gold (on the day: Merry
//                        Christmas!)
//   tap a present      – its bow bursts into gold
//   tap the snowfield  – three taps build a snowman (in a Dhaka topi), who waves
//                        (only on open snow: not on the lodge, tree or lamps)
//   catch snowflakes   – ten, and the snow turns gold for a while
//   drag through the snow – it swirls round your finger
//   every hidden message found (celebrate) – the whole of Jingle Bells plays,
//                        every light flashing in time, Santa flies low over the
//                        lodge and presents come down on parachutes

import { glow, sprite, stamp, rand, seeded, shade, foil } from './draw';
import { paintedSky } from '../sections/texture';
import { printOnPaper } from '../sections/paper';
import { snowRange, hillRange } from './lake';
import { wrappedGift, lawnLantern } from './party';
import { chime, playSong, JINGLE } from './chime';

const TOP = 860; // the top scene's height
const BOTTOM = 900; // the bottom scene's height
const PAPER = 0.5; // how strongly the lokta paper shows
const NIGHT = '#3A060C'; // Santa against the moon, the darkest red
const SNOW = '#FBF4EC';
const SNOW_SHADE = '#E2CAC6';
const NEEDLES = ['#123A2B', '#1A4A37', '#23593F', '#2E6A4B', '#0E2F23'];
const BAUBLES = ['#E2B95A', '#F4E9D4', '#1F5A3F', '#C8262E', '#E2B95A'];
const LIGHT = '255, 214, 140'; // a fairy light's warm glow

// ── The sky ─────────────────────────────────────────────────────────────────

const moonOf = (w) => ({ x: w * (w >= 900 ? 0.74 : 0.7), y: w >= 900 ? 210 : 236, r: w >= 900 ? 84 : 66 });

// Deep crimson at the top, warmer red down the page, painted; gold stars.
function crimsonSky(ctx, w, y0, y1, h) {
  const at = (y) => Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  paintedSky(ctx, w, y0, y1, {
    stops: [
      [at(0), '#4A0710'],
      [at(TOP * 0.45), '#6A0D17'],
      [at(TOP), '#801320'],
      [at((TOP + h - BOTTOM) / 2), '#891722'],
      [at(h - BOTTOM), '#911B26'],
      [at(h - 420), '#9E222C'],
      [at(h), '#A4262F'],
    ].sort((a, b) => a[0] - b[0]),
    strokes: ['90, 10, 22', '120, 16, 30', '150, 26, 38', '170, 40, 48', '186, 56, 58'],
    count: Math.round((y1 - y0) * 1.5 * (w / 430)),
    seed: 211,
  });
  // stars, gold, more near the top
  const r = seeded(213);
  for (let i = 0; i < ((y1 - y0) * w) / 9000; i++) { // (few: founder, 5 Dec 2026, "too many dots")
    const y = y0 + r() * (y1 - y0);
    if (r() > (y < TOP ? 1 : 0.4)) continue;
    const x = r() * w;
    const s = 0.5 + r() * r() * 1.6;
    ctx.fillStyle = `rgba(255, 226, 160, ${0.35 + r() * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
    if (s > 1.4) stamp(ctx, glow(8, '255, 220, 150'), x, y, { alpha: 0.5 });
  }
  // the moon, cream and gold, with a wide soft halo
  const m = moonOf(w);
  if (m.y + m.r * 4 > y0 && m.y - m.r * 4 < y1) {
    const halo = ctx.createRadialGradient(m.x, m.y, m.r * 0.8, m.x, m.y, m.r * 3.6);
    halo.addColorStop(0, 'rgba(255, 228, 170, 0.45)');
    halo.addColorStop(0.4, 'rgba(240, 150, 100, 0.14)');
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
    // its seas, faint
    ctx.save();
    ctx.filter = `blur(${Math.round(m.r * 0.06)}px)`;
    for (const [dx, dy, rx, ry] of [[-0.25, -0.2, 0.3, 0.22], [0.2, 0.05, 0.22, 0.28], [-0.05, 0.35, 0.26, 0.14], [0.32, -0.35, 0.12, 0.1]]) {
      ctx.fillStyle = 'rgba(210, 176, 120, 0.2)';
      ctx.beginPath();
      ctx.ellipse(m.x + dx * m.r, m.y + dy * m.r, rx * m.r, ry * m.r, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// Far snow, painted once: soft pale specks down the page.
function farSnow(ctx, area, w) {
  const r = seeded(223);
  for (let i = 0; i < ((area.y1 - area.y0) * w) / 7000; i++) {
    ctx.fillStyle = `rgba(255, 240, 232, ${0.12 + r() * 0.22})`;
    ctx.beginPath();
    ctx.arc(r() * w, area.y0 + r() * (area.y1 - area.y0), 0.6 + r() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Pines ───────────────────────────────────────────────────────────────────

// A cluster of needles at (x, y), fanning out around `angle` (down = π/2).
function needles(ctx, r, x, y, angle, length, count) {
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = angle + (r() - 0.5) * 1.6;
    const len = length * (0.55 + r() * 0.6);
    ctx.strokeStyle = NEEDLES[Math.floor(r() * NEEDLES.length)];
    ctx.globalAlpha = 0.75 + r() * 0.25;
    ctx.lineWidth = 1.1 + r() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 - 1.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Snow lying along a line of points: soft lumps, lit on top, shaded under.
function snowAlong(ctx, r, points, size) {
  for (let i = 0; i < points.length; i += 1) {
    const [x, y] = points[i];
    if (r() < 0.35) continue;
    const s = size * (0.5 + r() * 0.8);
    ctx.fillStyle = SNOW_SHADE;
    ctx.beginPath();
    ctx.ellipse(x + 0.5, y + s * 0.25, s, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SNOW;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.05, s * 0.92, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A whole pine: tiers of drooping, needled boughs, snow on each, from `foot`
// up `height`. Returns where its tiers' tips are (for lights and baubles).
function pine(ctx, cx, foot, height, seed, { snow = 1 } = {}) {
  const r = seeded(seed);
  const tiers = Math.max(5, Math.round(height / 26));
  const tips = [];
  ctx.fillStyle = '#2E1A12';
  ctx.fillRect(cx - height * 0.025, foot - height * 0.1, height * 0.05, height * 0.12);
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const y = foot - height + height * 0.06 + t * height * 0.84;
    const half = height * (0.06 + t * 0.3);
    const droop = half * 0.42;
    // the bough's dark mass
    const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
    g.addColorStop(0, '#0C2A1F');
    g.addColorStop(0.55, '#15402F');
    g.addColorStop(1, '#0B261C');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, y - height * 0.07);
    ctx.quadraticCurveTo(cx - half * 0.5, y, cx - half, y + droop);
    for (let k = 0; k <= 8; k++) ctx.lineTo(cx - half + (k / 8) * half * 2, y + droop * (0.72 + (k % 2) * 0.28) + Math.sin((k / 8) * Math.PI) * droop * 0.25);
    ctx.quadraticCurveTo(cx + half * 0.5, y, cx, y - height * 0.07);
    ctx.fill();
    // needles all over it, hanging
    for (let k = 0; k < half * 0.6; k++) {
      const u = r() * 2 - 1;
      const px = cx + u * half * 0.95;
      const py = y + Math.abs(u) * droop * 0.7 + r() * droop * 0.5 - 4;
      needles(ctx, r, px, py, Math.PI / 2 + u * 0.7, 9 + r() * 6, 5);
    }
    // snow on its upper side
    if (snow) {
      const line = [];
      for (let k = -6; k <= 6; k++) {
        const u = k / 6;
        line.push([cx + u * half * 0.85, y - height * 0.04 + Math.abs(u) ** 1.4 * droop * 0.9]);
      }
      snowAlong(ctx, r, line, Math.min(5, Math.max(2.4, half * 0.06)));
    }
    tips.push({ y: y + droop * 0.8, half });
  }
  return tips;
}

// A pine bough reaching in from a corner of the page at (x, y), `length`
// long, towards `dir` (1: right, -1: left). Returns points along it.
function bough(ctx, x, y, length, dir, seed) {
  const r = seeded(seed);
  const at = (t) => [x + dir * length * 0.88 * Math.sin(t * 1.3), y + length * (0.1 * t + 0.42 * t * t)];
  const points = Array.from({ length: 41 }, (_, i) => at(i / 40));
  // the woody stem, tapering
  ctx.strokeStyle = '#3B2418';
  ctx.lineCap = 'round';
  for (let i = 1; i < points.length; i++) {
    ctx.lineWidth = 6 * (1 - i / points.length) + 1.2;
    ctx.beginPath();
    ctx.moveTo(...points[i - 1]);
    ctx.lineTo(...points[i]);
    ctx.stroke();
  }
  // side twigs, then needles all along stem and twigs
  const twigs = [];
  for (let t = 0.06; t < 0.98; t += 0.07 + r() * 0.04) {
    const [px, py] = at(t);
    for (const side of [-1, 1]) {
      if (r() < 0.2) continue;
      const a = Math.PI / 2 + side * (0.6 + r() * 0.5) - dir * 0.3;
      const len = (28 + r() * 26) * (1 - t * 0.5);
      twigs.push([px, py, a, len]);
    }
  }
  for (const [px, py, a, len] of twigs) {
    ctx.strokeStyle = '#3B2418';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
    ctx.stroke();
    for (let k = 0; k <= 1; k += 0.16) needles(ctx, r, px + Math.cos(a) * len * k, py + Math.sin(a) * len * k, a + 0.4 * Math.sign(Math.cos(a) || 1), 10 + r() * 5, 4);
  }
  for (const [px, py] of points) if (r() < 0.8) needles(ctx, r, px, py, Math.PI / 2, 12 + r() * 6, 5);
  // snow along the top of it
  snowAlong(ctx, r, points.filter((_, i) => i % 2 === 0).map(([px, py]) => [px, py - 4]), 4.2);
  return { points, twigs };
}

// The corner boughs of a page `w` wide: [x, y, length, dir, seed].
const BOUGHS = (w) => {
  const reach = Math.min(420, 210 + w * 0.13);
  return [
    [-16, -24, reach, 1, 31],
    [-30, 60, reach * 0.7, 1, 37],
    [w + 16, -20, reach * 0.55, -1, 41],
  ];
};

// A glass bauble hanging at (x, y) on a short thread, `size` across.
function bauble(ctx, x, y, size, color) {
  ctx.strokeStyle = 'rgba(240, 210, 150, 0.8)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x, y - size * 1.1);
  ctx.lineTo(x, y - size * 0.55);
  ctx.stroke();
  const g = ctx.createRadialGradient(x - size * 0.3, y - size * 0.3, size * 0.05, x, y, size * 0.55);
  g.addColorStop(0, shade(color, 0.55));
  g.addColorStop(0.45, color);
  g.addColorStop(1, shade(color, -0.45));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = foil(ctx, x - size * 0.16, 0, x + size * 0.16, 0);
  ctx.fillRect(x - size * 0.13, y - size * 0.62, size * 0.26, size * 0.14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.ellipse(x - size * 0.18, y - size * 0.18, size * 0.1, size * 0.06, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

// Where the baubles and the fairy lights go on the corner boughs.
function boughDecor(w) {
  const r = seeded(251);
  const baubles = [];
  const lights = [];
  BOUGHS(w).forEach(([x, y, length, dir], b) => {
    const at = (t) => [x + dir * length * 0.88 * Math.sin(t * 1.3), y + length * (0.1 * t + 0.42 * t * t)];
    for (let t = 0.22; t < 0.95; t += 0.16 + r() * 0.08) {
      const [px, py] = at(t);
      baubles.push({ x: px + (r() - 0.5) * 16, y: py + 22 + r() * 14, size: (12 + r() * 6) * (b === 2 ? 0.85 : 1), color: BAUBLES[Math.floor(r() * BAUBLES.length)] });
    }
    // a strand of lights swagged along it
    for (let t = 0.08; t < 0.98; t += 0.045) {
      const [px, py] = at(t);
      lights.push({ x: px, y: py + 10 + Math.sin(t * 22) * 5, phase: r() * 6.3 });
    }
  });
  return { baubles, lights };
}

// ── The last scene ──────────────────────────────────────────────────────────

// Where things are in it, for a page `w` × `h`.
function endOf(w, h) {
  const wide = w >= 900;
  const k = wide ? 1.35 : 1;
  return {
    k,
    field: h - 300, // the snowfield's far edge
    tree: { x: w * (wide ? 0.26 : 0.2), foot: h - 178, height: wide ? 380 : 262 },
    lodge: { x: w * (wide ? 0.68 : 0.74), foot: h - 182, k: k * (wide ? 1 : 0.8) },
    presents: [
      [-58, 46, 36, '#1F5A3F', '#C8262E'],
      [-14, 38, 30, '#E2B95A', '#8A1622'],
      [26, 44, 40, '#F4ECE0', '#C8262E'],
      [66, 32, 24, '#8A1622', '#E2B95A'],
      [-90, 28, 22, '#E2B95A', '#1F5A3F'],
    ], // [x from the tree, width, height, paper, silk]
    lanterns: wide ? [[0.86, h - 60], [0.82, h - 112], [0.78, h - 156]] : [[0.95, h - 46], [0.92, h - 100], [0.88, h - 150]],
    post: { x: w * (wide ? 0.46 : 0.47), foot: h - 184 },
  };
}

// A snowy field from `top` to the page's end, gently rolling, with shadows.
function snowfield(ctx, w, top, h) {
  const g = ctx.createLinearGradient(0, top, 0, h);
  g.addColorStop(0, '#F1DFD8');
  g.addColorStop(0.3, '#FBF2EA');
  g.addColorStop(1, '#F4E6DE');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-10, h + 2);
  for (let x = -10; x <= w + 10; x += 8) ctx.lineTo(x, top + Math.sin(x / (w * 0.3)) * 10 + Math.sin(x / 47) * 3);
  ctx.lineTo(w + 10, h + 2);
  ctx.fill();
  // soft blue-pink shadows of drifts
  const r = seeded(263);
  for (let i = 0; i < 18; i++) {
    const [x, y] = [r() * w, top + 30 + r() * (h - top - 30)];
    const s = 40 + r() * 90;
    const d = ctx.createRadialGradient(x, y, 0, x, y, s);
    d.addColorStop(0, 'rgba(196, 160, 170, 0.22)');
    d.addColorStop(1, 'rgba(196, 160, 170, 0)');
    ctx.fillStyle = d;
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // a sparkle of frost here and there
  for (let i = 0; i < (w * (h - top)) / 900; i++) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + r() * 0.5})`;
    ctx.fillRect(r() * w, top + 10 + r() * (h - top), 1, 1);
  }
}

// The timber lodge, its foot at (x, foot), `k` times its size.
function lodge(ctx, x, foot, k) {
  ctx.save();
  ctx.translate(x, foot);
  ctx.scale(k, k);
  // its shadow on the snow
  ctx.fillStyle = 'rgba(150, 110, 120, 0.3)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 120, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // chimney (behind the roof)
  ctx.fillStyle = '#6E5650';
  ctx.fillRect(38, -178, 20, 50);
  ctx.fillStyle = SNOW;
  ctx.fillRect(35, -182, 26, 7);
  // walls: stone foot, then logs
  ctx.fillStyle = '#7C6A66';
  ctx.fillRect(-96, -22, 192, 22);
  const r = seeded(271);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '60, 46, 44' : '160, 146, 140'}, 0.35)`;
    ctx.beginPath();
    ctx.ellipse(-92 + r() * 184, -18 + r() * 16, 6 + r() * 5, 3 + r() * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = -110, i = 0; y < -22; y += 11, i++) {
    const g = ctx.createLinearGradient(0, y, 0, y + 11);
    g.addColorStop(0, '#7A4A30');
    g.addColorStop(0.5, '#5E3624');
    g.addColorStop(1, '#3E2216');
    ctx.fillStyle = g;
    ctx.fillRect(-92, y, 184, 11);
    ctx.fillStyle = '#8A5A3E'; // the log ends
    for (const ex of [-96, 92]) {
      ctx.beginPath();
      ctx.ellipse(ex, y + 5.5, 4.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // the roof, deep in snow, icicles at its edge
  ctx.fillStyle = '#3A2420';
  ctx.beginPath();
  ctx.moveTo(-118, -104);
  ctx.lineTo(0, -168);
  ctx.lineTo(118, -104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SNOW_SHADE;
  ctx.beginPath();
  ctx.moveTo(-124, -100);
  ctx.lineTo(0, -176);
  ctx.lineTo(124, -100);
  ctx.quadraticCurveTo(124, -92, 112, -94);
  for (let ix = 112; ix > -112; ix -= 14) ctx.quadraticCurveTo(ix - 7, -88 - (ix % 28 ? 2 : 6), ix - 14, -94);
  ctx.quadraticCurveTo(-124, -92, -124, -100);
  ctx.fill();
  ctx.fillStyle = SNOW;
  ctx.beginPath();
  ctx.moveTo(-120, -104);
  ctx.lineTo(0, -177);
  ctx.lineTo(120, -104);
  ctx.lineTo(110, -100);
  ctx.lineTo(0, -166);
  ctx.lineTo(-110, -100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(230, 240, 250, 0.85)';
  for (let ix = -104; ix < 104; ix += 9 + r() * 8) {
    const len = 4 + r() * 10;
    ctx.beginPath();
    ctx.moveTo(ix - 1.5, -94);
    ctx.lineTo(ix + 1.5, -94);
    ctx.lineTo(ix, -94 + len);
    ctx.fill();
  }
  // two windows, warm, with a candle each
  for (const wx of [-62, 32]) {
    const glowing = ctx.createRadialGradient(wx + 15, -66, 0, wx + 15, -66, 52);
    glowing.addColorStop(0, 'rgba(255, 210, 130, 0.55)');
    glowing.addColorStop(1, 'rgba(255, 210, 130, 0)');
    ctx.fillStyle = glowing;
    ctx.fillRect(wx - 40, -120, 110, 110);
    const pane = ctx.createLinearGradient(0, -86, 0, -46);
    pane.addColorStop(0, '#FFE6A8');
    pane.addColorStop(1, '#FFB860');
    ctx.fillStyle = pane;
    ctx.fillRect(wx, -86, 30, 38);
    ctx.fillStyle = '#3A2018';
    ctx.fillRect(wx + 14, -86, 2, 38);
    ctx.fillRect(wx, -68, 30, 2);
    ctx.strokeStyle = '#2A160E';
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, -86, 30, 38);
    ctx.fillStyle = SNOW;
    ctx.fillRect(wx - 4, -48, 38, 5);
  }
  // the door, a wreath on it
  ctx.fillStyle = '#2E1A12';
  ctx.fillRect(-12, -70, 30, 70);
  ctx.fillStyle = '#E2B95A';
  ctx.beginPath();
  ctx.arc(12, -34, 1.6, 0, Math.PI * 2);
  ctx.fill();
  const wr = seeded(277);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2;
    needles(ctx, wr, 3 + Math.cos(a) * 9, -50 + Math.sin(a) * 9, a + Math.PI / 2, 6, 3);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    ctx.fillStyle = '#C8262E';
    ctx.beginPath();
    ctx.arc(3 + Math.cos(a) * 9, -50 + Math.sin(a) * 9, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#C8262E';
  ctx.beginPath();
  ctx.moveTo(3, -42);
  ctx.lineTo(-3, -36);
  ctx.lineTo(1, -40);
  ctx.lineTo(3, -34);
  ctx.lineTo(5, -40);
  ctx.lineTo(9, -36);
  ctx.closePath();
  ctx.fill();
  // a step of snow at the door
  ctx.fillStyle = SNOW;
  ctx.beginPath();
  ctx.ellipse(3, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Where the lodge's chimney top and eave lights are (page px).
const chimneyOf = (l) => ({ x: l.x + 48 * l.k, y: l.foot - 182 * l.k });
const eaveLights = (l) => Array.from({ length: 15 }, (_, i) => {
  const u = i / 14;
  const side = u < 0.5 ? -1 : 1;
  const d = Math.abs(u - 0.5) * 2; // 0 at the ridge … 1 at the eave
  return { x: l.x + side * d * 116 * l.k, y: l.foot + (-168 + d * 70) * l.k, phase: i * 0.7 };
});

// Prayer flags on a string from (x0, y0) to (x1, y1), sagging, snow on them.
function prayerFlags(ctx, x0, y0, x1, y1) {
  const colors = ['#3F6FB5', '#F1EDE2', '#B23A3A', '#3F8A5A', '#D9B23F'];
  const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 16));
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 26];
  ctx.strokeStyle = 'rgba(80, 50, 40, 0.6)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, ...at(i / 20));
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(i * 1.7) * 0.08);
    ctx.fillStyle = colors[i % 5];
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-4.5, 0, 9, 12);
    ctx.globalAlpha = 1;
    ctx.fillStyle = SNOW;
    ctx.fillRect(-4.5, -0.5, 9, 2);
    ctx.restore();
  }
}

// The whole last scene, pinned to `h`.
function christmasEve(ctx, w, h) {
  const e = endOf(w, h);
  const wide = Math.max(1, w / 430);
  // the Himalaya, snowy under the red sky
  const peak = w * 0.62;
  snowRange(ctx, w, e.field - 70, {
    seed: 9,
    peaks: [
      [peak, 250 * Math.min(1.3, wide), 200], [peak + 30, 236, 180], [peak - 190, 170, 200], [peak + 220, 182, 220],
      [peak - 380, 150, 260], [peak + 420, 140, 260], [peak - 600, 190, 300], [peak + 640, 170, 280],
    ],
    cool: ['#D2AFB2', '#B98F98', '#DCBDBF'],
    warm: ['#FFF4E8', '#FFE6D2', '#FBD8C8', '#FFF0E2'],
    rock: '#7A3E46',
    haze: '150, 34, 44',
  });
  hillRange(ctx, w, e.field + 18, { height: 110, seed: 14, color: '#1C3A2E', light: '#2B5241', haze: '140, 30, 40' });
  // a line of small snowy pines at the far edge of the field
  const r = seeded(281);
  for (let x = -20; x < w + 20; x += 22 + r() * 30) pine(ctx, x, e.field + 14 + r() * 8, 46 + r() * 40, 300 + Math.round(x));
  snowfield(ctx, w, e.field, h);
  // sleigh tracks curving in from the side to the lodge
  ctx.strokeStyle = 'rgba(170, 130, 135, 0.45)';
  ctx.lineWidth = 2;
  for (const off of [0, 12]) {
    ctx.beginPath();
    ctx.moveTo(w + 20, h - 40 + off);
    ctx.bezierCurveTo(w * 0.8, h - 60 + off, e.lodge.x + 70, e.lodge.foot + 40, e.lodge.x + 40, e.lodge.foot + 6 + off * 0.3);
    ctx.stroke();
  }
  prayerFlags(ctx, e.tree.x + 40, e.tree.foot - e.tree.height * 0.42, e.lodge.x - 100 * e.lodge.k, e.lodge.foot - 96 * e.lodge.k);
  lodge(ctx, e.lodge.x, e.lodge.foot, e.lodge.k);
  // the big tree, its baubles and a gold bead garland
  const tips = pine(ctx, e.tree.x, e.tree.foot, e.tree.height, 401);
  const br = seeded(409);
  tips.slice(1).forEach(({ y, half }, i) => {
    // garland: a swag of gold beads across the tier
    for (let u = -0.85; u <= 0.85; u += 0.08) {
      const bx = e.tree.x + u * half;
      const by = y - 6 + (1 - u * u) * 7 + u * 4;
      ctx.fillStyle = foil(ctx, bx - 2, 0, bx + 2, 0);
      ctx.beginPath();
      ctx.arc(bx, by, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let j = 0; j < 2 + i * 0.6; j++) bauble(ctx, e.tree.x + (br() - 0.5) * half * 1.5, y - 4 + br() * 8, 11 + br() * 6, BAUBLES[Math.floor(br() * BAUBLES.length)]);
  });
  // presents under it
  for (const [dx, pw, ph, paper, silk] of e.presents) wrappedGift(ctx, e.tree.x + dx * e.k, e.tree.foot + 8, pw * e.k, ph * e.k, paper, silk);
  // lanterns up the path, and the lamp post with Santa's hat
  for (const [u, y] of e.lanterns) lawnLantern(ctx, w * u, y, 34 * e.k);
  const { x: px, foot: pf } = e.post;
  ctx.fillStyle = '#2A2226';
  ctx.fillRect(px - 2.5, pf - 96, 5, 96);
  lawnLantern(ctx, px, pf - 92, 40);
  ctx.save();
  ctx.translate(px + 2, pf - 150);
  ctx.rotate(0.25);
  ctx.fillStyle = '#C8262E';
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.quadraticCurveTo(-6, -18, 14, -16);
  ctx.quadraticCurveTo(8, -6, 14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SNOW;
  ctx.fillRect(-16, 4, 32, 7);
  ctx.beginPath();
  ctx.arc(16, -15, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ── Santa ───────────────────────────────────────────────────────────────────

// Santa in his sleigh with four reindeer, flying right, as one dark
// silhouette (`size`: the whole team's length).
const SLEIGH_W = 300;
const sleighSprite = (color) =>
  sprite(`christmas-sleigh-${color}`, SLEIGH_W, 120, (ctx) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(-70, 18);
    // the runner, curling up at the front
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-46, 12);
    ctx.lineTo(18, 12);
    ctx.quadraticCurveTo(32, 12, 32, 2);
    ctx.quadraticCurveTo(32, -6, 25, -5);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    for (const sx of [-34, -6]) {
      ctx.beginPath();
      ctx.moveTo(sx, 12);
      ctx.lineTo(sx + 2, 4);
      ctx.stroke();
    }
    // the sleigh's body, with a scrolled back
    ctx.beginPath();
    ctx.moveTo(-48, -22);
    ctx.quadraticCurveTo(-56, -14, -46, -10);
    ctx.lineTo(-42, 5);
    ctx.lineTo(14, 5);
    ctx.quadraticCurveTo(24, 2, 22, -10);
    ctx.lineTo(10, -8);
    ctx.lineTo(-30, -8);
    ctx.lineTo(-36, -24);
    ctx.closePath();
    ctx.fill();
    // the sack of presents behind him, tied at the top, presents poking out
    ctx.beginPath();
    ctx.moveTo(-50, -8);
    ctx.quadraticCurveTo(-56, -26, -44, -34);
    ctx.quadraticCurveTo(-36, -38, -30, -32);
    ctx.quadraticCurveTo(-24, -20, -28, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-46, -44, 9, 10);
    ctx.save();
    ctx.translate(-36, -40);
    ctx.rotate(0.35);
    ctx.fillRect(-4, -5, 8, 9);
    ctx.restore();
    // Santa, leaning forward into the wind: his back and shoulders, his arm
    // out to the reins, his head and beard, the hat flopping back to its pompom
    ctx.beginPath();
    ctx.moveTo(-28, -8);
    ctx.quadraticCurveTo(-30, -26, -20, -32);
    ctx.quadraticCurveTo(-10, -36, -4, -28);
    ctx.quadraticCurveTo(2, -18, 4, -8);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.quadraticCurveTo(2, -24, 11, -27);
    ctx.stroke();
    ctx.beginPath(); // mitten
    ctx.arc(12, -27, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // head, a little forward of the shoulders
    ctx.arc(-9, -39, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // the beard, full, blown back a little
    ctx.moveTo(-6, -39);
    ctx.quadraticCurveTo(2, -36, 1, -30);
    ctx.quadraticCurveTo(-2, -24, -9, -26);
    ctx.quadraticCurveTo(-12, -32, -6, -39);
    ctx.fill();
    ctx.beginPath(); // the hat's fur brim
    ctx.ellipse(-10, -44, 8, 2.8, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // the hat, flopping back
    ctx.moveTo(-17, -45);
    ctx.quadraticCurveTo(-12, -58, -3, -46);
    ctx.quadraticCurveTo(-14, -52, -24, -46);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); // its pompom
    ctx.arc(-25, -45, 3.4, 0, Math.PI * 2);
    ctx.fill();
    // the reins, out to the reindeer
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(13, -27);
    ctx.quadraticCurveTo(70, -36, 176, -58);
    ctx.stroke();
    // four reindeer, in pairs, galloping up through the air
    [[56, -26], [92, -38], [128, -50], [164, -62]].forEach(([dx, dy], i) => {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(-0.28);
      ctx.beginPath(); // body
      ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath(); // neck and head
      ctx.moveTo(8, -3);
      ctx.lineTo(15, -11);
      ctx.lineTo(21, -12);
      ctx.lineTo(22, -9);
      ctx.lineTo(16, -6);
      ctx.lineTo(12, 1);
      ctx.fill();
      ctx.lineWidth = 1.1; // antlers
      ctx.beginPath();
      ctx.moveTo(16, -12);
      ctx.lineTo(13, -20);
      ctx.moveTo(14, -16);
      ctx.lineTo(10, -19);
      ctx.moveTo(18, -12);
      ctx.lineTo(19, -20);
      ctx.moveTo(18.6, -17);
      ctx.lineTo(23, -19);
      ctx.stroke();
      ctx.lineWidth = 1.6; // legs, front reaching, back kicking
      const stride = i % 2 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(8, 3);
      ctx.lineTo(15, 7 + stride);
      ctx.moveTo(5, 3);
      ctx.lineTo(10, 10);
      ctx.moveTo(-8, 3);
      ctx.lineTo(-15, 8 - stride);
      ctx.moveTo(-10, 2);
      ctx.lineTo(-19, 4);
      ctx.stroke();
      ctx.beginPath(); // tail
      ctx.moveTo(-12, -2);
      ctx.lineTo(-16, -5);
      ctx.stroke();
      ctx.restore();
    });
  });

// A soft snowflake: a little glowing dot (blurred for the near ones).
const flakeSprite = (size, soft, gold = false) =>
  sprite(`christmas-flake-${size}-${soft}-${gold}`, size * 4, size * 4, (ctx) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * (soft ? 2 : 1.2));
    const rgb = gold ? '255, 220, 140' : '255, 248, 242';
    g.addColorStop(0, gold ? 'rgba(255, 240, 200, 1)' : 'rgba(255, 252, 248, 1)');
    g.addColorStop(soft ? 0.25 : 0.55, `rgba(${rgb}, 0.85)`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, size * 2, 0, Math.PI * 2);
    ctx.fill();
  });

// Print the lokta paper into a canvas that's just been painted.
const print = (ctx) => printOnPaper(ctx.canvas, ctx.getTransform().a, PAPER);

// The painters, for other pictures made with this theme's art (Home's
// Christmas banner: themes/christmasBanner.js).
export const art = { pine, bough, bauble, lodge, snowfield, prayerFlags, SNOW, BAUBLES, LIGHT };

export default {
  id: 'christmas',
  label: 'Christmas',
  nepali: 'क्रिसमस',
  season: 'christmas', // only startable 1 Dec – 1 Jan (page/seasons.js)
  dark: true,
  ink: '#FFF4E2', // headings
  inkSoft: '#F6DCCF', // body text and hints
  background: '#7A111C', // under everything, until the sky is painted
  minHeight: TOP + BOTTOM,

  // far → near; each slides a little as you scroll and with the pointer
  layers: [
    {
      depth: 0.05, // the sky, its stars and the moon
      paint(ctx, area, w, h) {
        crimsonSky(ctx, w, area.y0, area.y1, h);
        print(ctx);
      },
    },
    {
      depth: 0.3, // far snow
      paint(ctx, area, w) {
        farSnow(ctx, area, w);
      },
    },
  ],

  createScene(world, { calm }) {
    const W = world.width;
    const decor = boughDecor(W);
    // the corner baubles hang live, so they can swing (and play)
    const baubles = decor.baubles.map((b) => ({ ...b, angle: 0, spin: 0 }));
    const end = () => endOf(W, world.height);
    const moon = moonOf(W);
    // snow, in the part of the page on screen (x page px; y 0 … 1 down the view)
    const view = { top: 0, height: 844 };
    const flakes = Array.from({ length: Math.round(Math.min(95, (W * 844) / 7000)) }, () => ({
      x: rand(0, W),
      y: rand(0, 1),
      size: Math.random() < 0.08 ? 4 : Math.random() < 0.4 ? 2 : 1.4,
      fall: rand(0.04, 0.09),
      sway: rand(6, 18),
      phase: rand(0, 6.3),
      push: 0,
    }));
    flakes.forEach((f) => (f.soft = f.size === 4));
    let flight = -1; // seconds into Santa's crossing (-1: not flying)
    let low = false; // the celebration's low pass over the lodge
    let nextFlight = 4; // he crosses the moon now and then on his own
    let wave = -1; // the tree's lights running up it (seconds since tapped)
    let bright = 0; // every light up bright, after everything's found
    let beat = 0; // a flash of every light, on each note of the song
    let note = 0; // the next note of Jingle Bells the baubles will play
    let caught = 0; // snowflakes caught
    let goldUntil = -1; // the snow is gold until then
    let boots = -1; // seconds since Santa went down the chimney
    let countdown = -1; // seconds since the star was tapped
    let clock = 0;
    const sparks = []; // gold: bows bursting, Santa's trail, the celebration's glitter
    const smoke = []; // puffs from the chimney
    const notes = []; // gold music notes floating off the baubles
    const drops = []; // presents falling on parachutes { x, y, color, silk, age, sway }
    const snowmen = []; // { x, y (its foot), stage 1 … 4, age }
    let door = -1; // seconds since the lodge's door was opened (-1: shut)
    const waving = [-1, -1]; // seconds since someone came to each window to wave
    const clumps = []; // snow sliding off the roof { x, y, vx, vy, r, floor }
    const bare = [0, 0]; // how bare each side of the roof is (left, right): 1 just slid off, 0 snowed over

    const startFlight = (isLow = false) => {
      if (flight >= 0) return;
      flight = 0;
      low = isLow;
    };
    // where Santa is at `s` seconds into a crossing (page px), and how big
    const flightAt = (s) => {
      const t = s / 9;
      if (low) {
        const l = end().lodge;
        return { x: -SLEIGH_W + t * (W + SLEIGH_W * 2), y: l.foot - 300 * l.k - Math.sin(t * Math.PI) * 60, k: Math.min(1.1, W / 520) };
      }
      const k = Math.min(1.5, 0.95 + W * 0.0007);
      return { x: -SLEIGH_W * k + t * (W + SLEIGH_W * k * 2), y: moon.y + 60 - (t - 0.5) * 170, k };
    };
    const burstGold = (x, y, n = 26, up = 60) => {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(40, 140);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, age: 0, life: rand(0.8, 1.6) });
      }
    };
    const PAPERS = [['#C8262E', '#E2B95A'], ['#1F5A3F', '#C8262E'], ['#E2B95A', '#8A1622'], ['#F4ECE0', '#C8262E']];
    const dropPresent = (x, y) => {
      const [color, silk] = PAPERS[Math.floor(rand(0, PAPERS.length))];
      drops.push({ x, y, color, silk, age: 0, sway: rand(0, 6.3) });
    };
    // where a dropped present is now
    const dropAt = (d) => [d.x + Math.sin(d.age * 1.3 + d.sway) * 22, d.y + d.age * 46];
    // the lodge's windows (page px)
    const windowsOf = (l) => [-62, 32].map((wx) => ({ x: l.x + wx * l.k, y: l.foot - 86 * l.k, w: 30 * l.k, h: 38 * l.k }));
    // Nepal's date, and the words the star spells
    const starWords = () => {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', month: 'numeric', day: 'numeric' }).formatToParts(Date.now());
      const [month, day] = ['month', 'day'].map((type) => Number(parts.find((p) => p.type === type).value));
      if (month === 12 && day < 25) return `${25 - day} ${25 - day === 1 ? 'sleep' : 'sleeps'} till Christmas`;
      if (month === 12 && day === 25) return 'Merry Christmas!';
      return 'Happy holidays!';
    };

    return {
      backdrop(ctx, w, h) {
        christmasEve(ctx, w, h);
        // the pine boughs at the top (their baubles are live: they swing)
        for (const [x, y, length, dir, seed] of BOUGHS(w)) bough(ctx, x, y, length, dir, seed);
        print(ctx);
      },

      update(time, dt) {
        clock = time;
        bright = Math.max(0, bright - dt * 0.05);
        beat = Math.max(0, beat - dt * 4);
        if (!calm) {
          for (const f of flakes) {
            f.y += f.fall * dt * (f.soft ? 1.4 : 1);
            f.push *= 1 - Math.min(1, dt * 0.9);
            if (f.y > 1.05) Object.assign(f, { y: -0.04, x: rand(0, W) });
          }
          if (flight < 0 && time > nextFlight) {
            startFlight();
            nextFlight = time + 28 + rand(0, 10);
          }
        }
        for (const b of baubles) {
          b.spin += (-14 * Math.sin(b.angle)) * dt;
          b.spin *= 1 - dt * 1.2;
          b.angle += b.spin * dt;
        }
        if (flight >= 0) {
          flight += dt;
          const p = flightAt(flight);
          if (Math.random() < dt * 40) sparks.push({ x: p.x - 70 * p.k + rand(-6, 6), y: p.y + 30 * p.k + rand(-4, 4), vx: rand(-20, 0), vy: rand(10, 30), age: 0, life: 1.6 });
          // on the low pass, he drops presents over the lodge
          if (low && Math.random() < dt * 1.6) dropPresent(p.x - 40 * p.k, p.y + 20);
          if (flight > 9) flight = -1;
        }
        if (wave >= 0) wave = wave > 3 ? -1 : wave + dt;
        if (boots >= 0) boots = boots > 9 ? -1 : boots + dt;
        if (countdown >= 0) countdown = countdown > 6 ? -1 : countdown + dt;
        // the chimney's smoke
        if (!calm && Math.random() < dt * 1.5) {
          const c = chimneyOf(end().lodge);
          smoke.push({ x: c.x, y: c.y, age: 0 });
        }
        for (const s of smoke) s.age += dt;
        for (const s of sparks) {
          s.vy += 30 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.age += dt;
        }
        for (const n of notes) n.age += dt;
        for (const d of drops) d.age += dt;
        for (const m of snowmen) m.age += dt;
        if (door >= 0) door = door > 7 ? -1 : door + dt;
        waving.forEach((t, i) => (waving[i] = t < 0 || t > 3.6 ? -1 : t + dt));
        for (let i = 0; i < 2; i++) bare[i] = Math.max(0, bare[i] - dt / 30); // (snowing over again)
        for (const c of clumps) {
          c.vy += 420 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
        }
        for (let i = clumps.length - 1; i >= 0; i--) if (clumps[i].y > clumps[i].floor) clumps.splice(i, 1);
        for (const [list, life] of [[smoke, 7], [notes, 2.4], [drops, 14]]) for (let i = list.length - 1; i >= 0; i--) if (list[i].age > life) list.splice(i, 1);
        for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].age > sparks[i].life) sparks.splice(i, 1);
      },

      // a tap: one of the easter eggs
      burst(x, y) {
        // a bauble: it swings, and plays the next note
        for (const b of baubles) {
          const pivot = b.y - b.size * 1.1;
          const [bx, by] = [b.x + Math.sin(b.angle) * b.size * 1.1, pivot + Math.cos(b.angle) * b.size * 1.1];
          if (Math.hypot(x - bx, y - by) < b.size * 0.9 + 6) {
            b.spin += (x < bx ? 1 : -1) * 3.5;
            chime(note, JINGLE);
            note += 1;
            notes.push({ x: bx, y: by - b.size, age: 0, tilt: rand(-0.3, 0.3) });
            return;
          }
        }
        // a present on its way down: it bursts
        for (let i = drops.length - 1; i >= 0; i--) {
          const [dx, dy] = dropAt(drops[i]);
          if (Math.hypot(x - dx, y - (dy + 16)) < 30) {
            burstGold(dx, dy + 16, 40, 80);
            drops.splice(i, 1);
            return;
          }
        }
        // Santa, flying: a present falls out of his sack
        if (flight >= 0) {
          const p = flightAt(flight);
          if (Math.abs(x - p.x) < 150 * p.k && Math.abs(y - p.y) < 60 * p.k) return dropPresent(p.x - 40 * p.k, p.y + 10);
        }
        if (Math.hypot(x - moon.x, y - moon.y) < moon.r * 1.3) return startFlight();
        const e = end();
        const t = e.tree;
        // the star: how many sleeps till Christmas
        if (Math.hypot(x - t.x, y - (t.foot - t.height + 4)) < 26) {
          countdown = 0;
          return;
        }
        // the chimney: Santa goes down it
        const c = chimneyOf(e.lodge);
        if (Math.abs(x - c.x) < 22 * e.lodge.k && y > c.y - 30 && y < c.y + 50 * e.lodge.k) {
          if (boots < 0) boots = 0;
          return;
        }
        // the lodge: its door, its windows, its roof (in the lodge's own px)
        const l = e.lodge;
        const [lx, ly] = [(x - l.x) / l.k, (y - l.foot) / l.k];
        if (lx > -16 && lx < 22 && ly > -74 && ly < 4) {
          if (door < 0 || door > 5) {
            door = 0;
            chime(9);
          }
          return;
        }
        const pane = [-62, 32].findIndex((wx) => lx > wx - 6 && lx < wx + 36 && ly > -92 && ly < -42);
        if (pane >= 0) {
          if (waving[pane] < 0) waving[pane] = 0;
          return;
        }
        if (ly > -180 && ly < -88 && Math.abs(lx) < (128 * (ly + 180)) / 80) {
          // the snow slides off the side that was tapped
          const side = lx < 0 ? -1 : 1;
          const snow = 1 - bare[side < 0 ? 0 : 1]; // (only what's there to slide)
          bare[side < 0 ? 0 : 1] = 1;
          for (let i = 0; i < Math.round(4 + 22 * snow); i++) {
            const along = rand(0.15, 1);
            clumps.push({ x: l.x + side * (20 + along * 104) * l.k, y: l.foot + (-150 + along * 52) * l.k, vx: side * rand(30, 90), vy: rand(-20, 20), r: rand(2, 5.5) * l.k, floor: l.foot + rand(2, 22) * l.k });
          }
          return;
        }
        if (Math.abs(x - t.x) < t.height * 0.36 && y < t.foot && y > t.foot - t.height) {
          wave = 0;
          return;
        }
        for (const [dx, pw, ph] of e.presents) {
          const px = t.x + dx * e.k;
          if (Math.abs(x - px) < (pw * e.k) / 2 + 6 && y > t.foot + 8 - ph * e.k - 22 && y < t.foot + 14) return burstGold(px, t.foot - ph * e.k - 6);
        }
        // the snowfield: build a snowman (tap near one to add to it). Only on
        // open snow: not in front of the lodge, the tree, the lamp post or the
        // lanterns (founder, 4 Dec 2026: one was built in the lodge's window)
        const open =
          y > e.field + 40 &&
          y < world.height - 10 &&
          !(Math.abs(x - l.x) < 150 * l.k && y < l.foot + 40) &&
          !(Math.abs(x - t.x) < t.height * 0.45 + 30 && y < t.foot + 50) &&
          !(Math.abs(x - e.post.x) < 30 && y < e.post.foot + 50) &&
          !e.lanterns.some(([fx, ly]) => Math.abs(x - W * fx) < 30 && y > ly - 60 && y < ly + 50);
        if (open) {
          const near = snowmen.find((m) => m.stage < 4 && Math.abs(m.x - x) < 50 && Math.abs(m.y - y) < 60);
          if (near) {
            near.stage += 1;
            near.age = 0;
          } else if (snowmen.length < 4) snowmen.push({ x, y, stage: 1, age: 0 });
          return;
        }
        // a snowflake: caught (ten, and the snow turns gold)
        for (const f of flakes) {
          const fx = f.x + Math.sin(clock * 0.7 + f.phase) * f.sway + f.push;
          const fy = view.top + f.y * view.height;
          if (!f.soft && Math.hypot(x - fx, y - fy) < 18) {
            burstGold(fx, fy, 8, 20);
            Object.assign(f, { y: -0.04, x: rand(0, W) });
            caught += 1;
            if (caught % 10 === 0) goldUntil = clock + 10;
            return;
          }
        }
        // anywhere else: a puff of snow pushed away
        this.brush(x, y, 1, 0, 1.4);
      },

      // a finger or the mouse drawn across: the snow swirls round it
      brush(x, y, dx, dy, strength = 1) {
        for (const f of flakes) {
          const fy = view.top + f.y * view.height;
          const d = Math.hypot(f.x - x, fy - y);
          if (d < 110) f.push += (Math.sign(f.x - x) || 1) * (110 - d) * 0.35 * strength + dx * 0.4;
        }
      },

      // every hidden message found: the whole song, the lights in time, and
      // Santa low over the lodge with presents
      celebrate() {
        bright = 1;
        flight = -1;
        startFlight(true);
        playSong((i, delay) => setTimeout(() => (beat = 1), delay * 1000), JINGLE);
        for (let i = 0; i < 90; i++) sparks.push({ x: rand(0, W), y: view.top + rand(-0.2, 0.6) * view.height, vx: rand(-10, 10), vy: rand(20, 60), age: rand(-2, 0), life: 4 });
        for (let i = 0; i < 4; i++) dropPresent(rand(W * 0.15, W * 0.85), view.top + rand(-0.1, 0.2) * view.height);
      },

      draw(ctx, time) {
        Object.assign(view, this.view ?? {});
        const seen = (y, reach = 120) => y > view.top - reach && y < view.top + view.height + reach;
        const lightAt = (l, boost = 0) => {
          const k = 0.65 + 0.35 * Math.sin(time * 2.2 + l.phase) + boost + bright * 0.4 + beat * 0.8;
          stamp(ctx, glow(16, LIGHT), l.x, l.y, { alpha: Math.min(1, 0.55 * k) });
          ctx.fillStyle = `rgba(255, 244, 214, ${Math.min(1, 0.7 + 0.3 * k)})`;
          ctx.beginPath();
          ctx.arc(l.x, l.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        };
        // the boughs: their lights, and their baubles, swinging
        if (seen(0, 500)) {
          for (const l of decor.lights) if (seen(l.y)) lightAt(l);
          for (const b of baubles) {
            const pivot = b.y - b.size * 1.1;
            ctx.save();
            ctx.translate(b.x, pivot);
            ctx.rotate(-b.angle);
            bauble(ctx, 0, b.size * 1.1, b.size, b.color);
            ctx.restore();
          }
        }
        // gold music notes floating off them
        for (const n of notes) {
          const k = n.age / 2.4;
          ctx.save();
          ctx.translate(n.x + Math.sin(n.age * 3) * 8, n.y - n.age * 34);
          ctx.rotate(n.tilt);
          ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.15));
          ctx.fillStyle = '#F3CF86';
          ctx.strokeStyle = '#F3CF86';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.2, 3.2, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(3.8, -1);
          ctx.lineTo(3.8, -15);
          ctx.quadraticCurveTo(8, -12, 9, -7);
          ctx.stroke();
          ctx.restore();
        }
        // Santa
        if (flight >= 0) {
          const p = flightAt(flight);
          if (seen(p.y, 200)) stamp(ctx, sleighSprite(NIGHT), p.x, p.y, { scale: p.k });
        }
        // presents coming down on parachutes
        for (const d of drops) {
          const [x, y] = dropAt(d);
          if (!seen(y)) continue;
          const swing = Math.sin(d.age * 1.3 + d.sway) * 0.18;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(swing);
          ctx.globalAlpha = Math.min(1, d.age * 3, (14 - d.age) / 1.5);
          // the canopy: red and white panels
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = i % 2 ? '#F7EFE6' : '#C8262E';
            ctx.beginPath();
            ctx.moveTo(0, -26);
            ctx.arc(0, -10, 22, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
            ctx.closePath();
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(250, 240, 230, 0.8)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          for (const sx of [-21, -8, 8, 21]) {
            ctx.moveTo(sx, -10);
            ctx.lineTo(0, 12);
          }
          ctx.stroke();
          // the present under it
          ctx.fillStyle = d.color;
          ctx.fillRect(-9, 12, 18, 15);
          ctx.fillStyle = d.silk;
          ctx.fillRect(-1.6, 12, 3.2, 15);
          ctx.fillRect(-9, 17.5, 18, 3);
          ctx.beginPath();
          ctx.ellipse(-3.5, 10.5, 3.6, 2.2, -0.5, 0, Math.PI * 2);
          ctx.ellipse(3.5, 10.5, 3.6, 2.2, 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // the last scene's lights: the tree (in a wave when tapped), the eaves, the star
        const e = end();
        if (seen(e.field, 200)) {
          const t = e.tree;
          const r = seeded(419);
          for (let i = 0; i < 46; i++) {
            const u = i / 45; // bottom → top
            const y = t.foot - 30 - u * (t.height - 70);
            const half = t.height * (0.06 + (1 - u) * 0.28);
            const x = t.x + (r() * 2 - 1) * half * 0.9;
            const boost = wave >= 0 ? Math.max(0, 1 - Math.abs(wave * 1.2 - u) * 4) * 1.5 : 0;
            lightAt({ x, y, phase: i * 1.3 }, boost);
          }
          for (const l of eaveLights(e.lodge)) lightAt(l);
          const starPulse = 0.75 + 0.25 * Math.sin(time * 1.6) + (wave >= 0 || countdown >= 0 ? 0.6 : 0) + bright * 0.4 + beat * 0.5;
          const [sx, sy] = [t.x, t.foot - t.height + 4];
          stamp(ctx, glow(Math.round(34 + starPulse * 20), '255, 220, 140'), sx, sy, { alpha: Math.min(1, 0.6 * starPulse) });
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = foil(ctx, -10, -10, 10, 10);
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const rr = i % 2 ? 5 : 12;
            ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          // how many sleeps till Christmas, written in gold over the tree
          if (countdown >= 0) {
            const k = Math.min(1, countdown * 2, (6 - countdown) * 1.5);
            ctx.save();
            ctx.globalAlpha = Math.max(0, k);
            // (up in the red sky over the peaks, where it reads)
            ctx.font = `italic 400 ${Math.round(34 * e.k)}px "Instrument Serif", serif`;
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(255, 196, 100, 0.95)';
            ctx.shadowBlur = 18;
            ctx.fillStyle = '#FFE9AE';
            ctx.fillText(starWords(), W / 2, e.field - 380 - countdown * 5);
            ctx.restore();
          }
          // the lodge's windows: all lit up, once Santa's down the chimney
          const lit = boots > 2.2 ? Math.min(1, (boots - 2.2) * 2, (9 - boots) * 0.8) : 0;
          if (lit > 0) {
            for (const wdw of windowsOf(e.lodge)) {
              stamp(ctx, glow(Math.round(46 * e.lodge.k), '255, 214, 130'), wdw.x + wdw.w / 2, wdw.y + wdw.h / 2, { alpha: lit });
              ctx.fillStyle = `rgba(255, 246, 210, ${0.8 * lit})`;
              ctx.fillRect(wdw.x, wdw.y, wdw.w, wdw.h);
            }
          }
          // a side of the roof the snow slid off: dark shingles, a lip of snow
          // left at the ridge, and new snow settling on it until it's white again
          bare.forEach((b, i) => {
            if (b <= 0) return;
            const side = i ? 1 : -1;
            const r = seeded(613 + i);
            // the bare patch, in the lodge's px: under the ridge's lip, down to the eave
            const along = (u, inset) => [side * (124 * u - inset * 0.6), -176 + 76 * u + inset];
            const patch = [];
            for (let u = 0.06; u <= 0.93; u += 0.06) patch.push(along(u, 6 + r() * 3));
            patch.push([side * (112 + r() * 3), -97 - r() * 2]);
            for (let x = 104; x > 8; x -= 12) patch.push([side * x, -96 - r() * 3]);
            // (up the middle, a little snow left where the two sides meet)
            for (let y = -100; y > -164; y -= 16) patch.push([side * (3 + r() * 3), y]);
            ctx.save();
            ctx.translate(e.lodge.x, e.lodge.foot);
            ctx.scale(e.lodge.k, e.lodge.k);
            ctx.beginPath();
            patch.forEach(([px, py], j) => (j ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
            ctx.closePath();
            ctx.clip();
            ctx.globalAlpha = Math.min(1, b * 1.8); // (the last of it fades as the snow closes over)
            ctx.fillStyle = '#2A1712'; // (the gaps between shingles)
            ctx.fillRect(-130, -180, 260, 90);
            // rows of shingles, each a little different, every other row offset
            const sr = seeded(641 + i);
            for (let row = 0, y = -176; y < -94; row++, y += 6) {
              for (let x = -130 + (row % 2) * 5.5; x < 130; x += 11) {
                const tone = sr();
                ctx.fillStyle = `rgb(${70 + tone * 26}, ${42 + tone * 16}, ${32 + tone * 10})`;
                ctx.beginPath();
                ctx.roundRect(x + 0.5, y + 0.5, 10, 6.2, [0, 0, 2.5, 2.5]);
                ctx.fill();
              }
            }
            // wet sheen where the snow was, lighter towards the ridge
            const sheen = ctx.createLinearGradient(0, -176, 0, -96);
            sheen.addColorStop(0, 'rgba(255, 236, 226, 0.16)');
            sheen.addColorStop(1, 'rgba(255, 236, 226, 0.02)');
            ctx.fillStyle = sheen;
            ctx.fillRect(-130, -180, 260, 90);
            // new snow settling on it: fine flecks, more of them, joining into a
            // thin white layer as it fills in
            ctx.globalAlpha = 1;
            const fill = 1 - b;
            ctx.fillStyle = `rgba(251, 247, 244, ${0.75 * fill ** 1.6})`;
            ctx.fillRect(-130, -180, 260, 90);
            ctx.fillStyle = '#FBF7F4';
            const fr = seeded(631 + i);
            for (let j = 0; j < 260; j++) {
              const [fx, fy] = [side * (16 + fr() * 104), -172 + fr() * 78];
              const size = 0.5 + fr() * 1.1;
              if (fr() > fill * 1.25) continue;
              ctx.beginPath();
              ctx.arc(fx, fy, size * (0.6 + fill * 0.8), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          });
          // the lodge's door, open: firelight inside, and spilling on the snow
          if (door >= 0) {
            const o = Math.max(0, Math.min(1, door * 2.5, (7 - door) * 1.5));
            const flicker = 0.85 + 0.15 * Math.sin(time * 13) * Math.sin(time * 7.3);
            ctx.save();
            ctx.translate(e.lodge.x, e.lodge.foot);
            ctx.scale(e.lodge.k, e.lodge.k);
            const spill = ctx.createLinearGradient(0, 0, 0, 46);
            spill.addColorStop(0, `rgba(255, 200, 110, ${0.55 * o * flicker})`);
            spill.addColorStop(1, 'rgba(255, 200, 110, 0)');
            ctx.fillStyle = spill;
            ctx.beginPath();
            ctx.moveTo(-12, 0);
            ctx.lineTo(18, 0);
            ctx.lineTo(70, 46);
            ctx.lineTo(-50, 46);
            ctx.closePath();
            ctx.fill();
            const inside = ctx.createLinearGradient(0, -70, 0, 0);
            inside.addColorStop(0, '#8A4A22');
            inside.addColorStop(0.55, '#F2A550');
            inside.addColorStop(1, '#FFD98E');
            ctx.globalAlpha = o;
            ctx.fillStyle = inside;
            ctx.fillRect(-12, -70, 30, 70);
            ctx.globalAlpha = 1;
            // the door itself, swung in on its hinge (narrower as it opens)
            const wide = 30 * (1 - 0.82 * o);
            ctx.fillStyle = '#2E1A12';
            ctx.beginPath();
            ctx.moveTo(-12, -70);
            ctx.lineTo(-12 + wide, -70 - 4 * o);
            ctx.lineTo(-12 + wide, 4 * o);
            ctx.lineTo(-12, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            stamp(ctx, glow(Math.round(40 * e.lodge.k), '255, 200, 120'), e.lodge.x + 3 * e.lodge.k, e.lodge.foot - 30 * e.lodge.k, { alpha: 0.7 * o * flicker });
          }
          // someone at a window, waving
          waving.forEach((t, i) => {
            if (t < 0) return;
            const wx = [-62, 32][i];
            const o = Math.max(0, Math.min(1, t * 3, (3.6 - t) * 3));
            const rise = (1 - Math.min(1, t * 2.5)) * 14; // (stepping up to the glass)
            ctx.save();
            ctx.translate(e.lodge.x, e.lodge.foot);
            ctx.scale(e.lodge.k, e.lodge.k);
            ctx.beginPath();
            ctx.rect(wx + 1.5, -84.5, 27, 35);
            ctx.clip();
            ctx.globalAlpha = 0.8 * o;
            ctx.fillStyle = '#5A2A16';
            ctx.beginPath();
            ctx.arc(wx + 13, -66 + rise, 5.5, 0, Math.PI * 2); // head
            ctx.ellipse(wx + 13, -50 + rise, 11, 9, 0, 0, Math.PI * 2); // shoulders
            ctx.fill();
            // the waving arm
            const swing = Math.sin(t * 9) * 0.45;
            ctx.strokeStyle = '#5A2A16';
            ctx.lineWidth = 3.4;
            ctx.lineCap = 'round';
            const [ex, ey] = [wx + 21, -56 + rise];
            const [hx, hy] = [ex + Math.sin(0.35 + swing) * 12, ey - Math.cos(0.35 + swing) * 12];
            ctx.beginPath();
            ctx.moveTo(ex - 2, ey + 4);
            ctx.lineTo(ex, ey);
            ctx.lineTo(hx, hy);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(hx, hy, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
          // snow sliding off the roof
          ctx.fillStyle = '#FBF7F4';
          for (const c of clumps) {
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fill();
          }
          // Santa's boots in the chimney, wiggling, then gone
          if (boots >= 0 && boots < 2.4) {
            const c = chimneyOf(e.lodge);
            const down = Math.max(0, boots - 1.4) * 34; // sliding in
            const wiggle = Math.sin(boots * 22) * 0.35 * (boots < 1.4 ? 1 : 0.3);
            ctx.save();
            ctx.beginPath();
            ctx.rect(c.x - 40, c.y - 80, 80, 80); // (only above the chimney's top)
            ctx.clip();
            for (const side of [-1, 1]) {
              ctx.save();
              ctx.translate(c.x + side * 4 * e.lodge.k, c.y + down);
              ctx.rotate(wiggle * side);
              ctx.scale(e.lodge.k, e.lodge.k);
              ctx.fillStyle = '#C8262E'; // trousers
              ctx.fillRect(-3.5, -24, 7, 20);
              ctx.fillStyle = '#F4EFE8'; // fur cuff
              ctx.fillRect(-4.5, -27, 9, 4);
              ctx.fillStyle = '#1A1210'; // boot
              ctx.beginPath();
              ctx.moveTo(-4, -27);
              ctx.lineTo(4, -27);
              ctx.lineTo(4, -36);
              ctx.quadraticCurveTo(side * 12, -38, side * 11, -32);
              ctx.lineTo(-4 * side, -32);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          }
          // chimney smoke
          for (const s of smoke) {
            const k = s.age / 7;
            stamp(ctx, glow(Math.round(8 + s.age * 5), '246, 230, 224'), s.x + Math.sin(s.age * 0.8) * 10 + s.age * 6, s.y - s.age * 18, { alpha: 0.5 * (1 - k) * Math.min(1, s.age * 2) });
          }
        }
        // snowmen, built a ball at a time
        for (const m of snowmen) {
          if (!seen(m.y)) continue;
          const grow = (stage) => (m.stage > stage ? 1 : m.stage === stage ? Math.min(1, m.age * 3) : 0);
          const balls = [[0, 18], [-27, 13.5], [-48, 10]]; // [height of its middle, radius]
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.fillStyle = 'rgba(160, 120, 130, 0.3)';
          ctx.beginPath();
          ctx.ellipse(3, 2, 22, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          balls.forEach(([cy, rr], i) => {
            const k = grow(i + 1);
            if (!k) return;
            const g = ctx.createRadialGradient(-rr * 0.35, cy - rr * 0.4, rr * 0.1, 0, cy, rr * k);
            g.addColorStop(0, '#FFFFFF');
            g.addColorStop(0.7, '#F1E6E2');
            g.addColorStop(1, '#D2BCC0');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, cy - rr * (1 - k), rr * k, 0, Math.PI * 2);
            ctx.fill();
          });
          if (m.stage >= 4) {
            const k = Math.min(1, m.age * 2.5);
            ctx.globalAlpha = k;
            // coal eyes and buttons, a carrot nose
            ctx.fillStyle = '#231A18';
            for (const [x, y, s] of [[-3.5, -51, 1.4], [3.5, -51, 1.4], [0, -30, 1.6], [0, -23, 1.6], [0, -8, 1.8]]) {
              ctx.beginPath();
              ctx.arc(x, y, s, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = '#E07A2A';
            ctx.beginPath();
            ctx.moveTo(0, -48);
            ctx.lineTo(11, -46.5);
            ctx.lineTo(0, -45);
            ctx.fill();
            // a red scarf, its end hanging
            ctx.fillStyle = '#C8262E';
            ctx.fillRect(-10, -40, 20, 5);
            ctx.fillRect(4, -38, 5, 13);
            // a Dhaka topi
            ctx.fillStyle = '#7A1E22';
            ctx.beginPath();
            ctx.moveTo(-8.5, -56);
            ctx.lineTo(-7, -66);
            ctx.quadraticCurveTo(0, -69, 8, -64);
            ctx.lineTo(8.5, -56);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#E2B95A';
            for (let i = 0; i < 4; i++) ctx.fillRect(-6 + i * 4, -63 + (i % 2) * 3, 2, 2);
            ctx.fillStyle = '#1F5A3F';
            ctx.fillRect(-4 + 2, -60, 2, 2);
            // stick arms, one waving
            ctx.strokeStyle = '#4A2E1E';
            ctx.lineWidth = 1.6;
            ctx.lineCap = 'round';
            const waveArm = Math.sin(time * 6) * 0.5;
            ctx.beginPath();
            ctx.moveTo(-12, -28);
            ctx.lineTo(-28, -34);
            ctx.moveTo(12, -28);
            ctx.lineTo(12 + Math.cos(-0.9 + waveArm) * 18, -28 + Math.sin(-0.9 + waveArm) * 18);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.restore();
        }
        // gold sparks
        for (const s of sparks) {
          if (s.age < 0) continue;
          const k = 1 - s.age / s.life;
          ctx.fillStyle = `rgba(255, 222, 150, ${k})`;
          ctx.fillRect(s.x - 1, s.y - 1, 2.2, 2.2);
        }
        // snow, over everything (gold for a while, after ten are caught)
        if (!calm) {
          const gold = time < goldUntil;
          for (const f of flakes) {
            const x = f.x + Math.sin(time * 0.7 + f.phase) * f.sway + f.push;
            const y = view.top + f.y * view.height;
            stamp(ctx, flakeSprite(f.size, f.soft, gold), x, y, { alpha: f.soft ? 0.7 : 0.9 });
          }
        }
      },
    };
  },
};
