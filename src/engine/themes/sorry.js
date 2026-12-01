// Sorry · माफ गर — "the rain window"
//
// Inside a Kathmandu house on a monsoon evening, waiting for the rain to stop
// (founder, 1 Dec 2026: light and dark together; the first two tries, a dark
// night and then a grey rainy sky, both felt flat). The room is light: a warm
// lime-washed wall lit by a diyo. The dark is outside: a carved wooden window
// onto blue rain over Patan's rooftops. An apology is the rain; being forgiven
// is the sun coming back, so the page ends at a second window where it has.
//
//   TOP     – the first screen: the carved window (on a computer, to the right
//             of the words), blue rain outside, drops running down the glass,
//             a lit brass diyo and a pot of jasmine on the sill, a sprig of
//             jasmine hanging over the corner.
//   MIDDLE  – grows with the page: the lime-washed wall, warm and calm, so
//             what the sender writes reads clearly.
//   BOTTOM  – always the last screen: a wider window, the rain over, golden
//             light on wet roofs and a faint rainbow; a cup of chiya steaming
//             and a folded paper boat on its sill; the red clay of the wall's
//             foot (Newari houses are white above, red below).
//
// Where they're drawn (see ThemeLayer.jsx for the canvases):
//   layers[0] – what's outside the windows (only seen through the glass)
//   layers[1] – lights outside, out of focus (nearer, so they slide more)
//   backdrop  – the room: the wall, the window frames with their glass cut
//               out, the sills and what stands on them
//   scene     – the rain on the glass, the fog, the flames, the steam, the boat.
//
// Easter eggs:
//   draw on the glass  – the fog on the window wipes away where your finger
//                        goes (write a name, or a heart); it slowly fogs over again
//   tap the diyo       – the flame flares up
//   tap the jasmine    – a few flowers fall
//   tap the paper boat – it rocks, and a small heart rises from it
//   every hidden message found (celebrate) – the rain stops, the fog clears,
//                        the sky outside turns gold and sunlight falls across the wall

import { glow, stamp, rand, seeded } from './draw';
import { paintedSky } from '../sections/texture';
import { printOnPaper } from '../sections/paper';
import { town } from '../sections/temple';
import { branch } from '../sections/garden/sky';

const TOP = 840; // the top scene's height
const BOTTOM = 760; // the bottom scene's height
const PAPER = 0.55; // how strongly the lokta paper shows
const OUTSIDE_DEPTH = 0.15; // the parallax depth of the world outside
const LIGHTS_DEPTH = 0.35; // …and of the blurred lights in it
const WALL = '#EEE4D3';
const WOOD = { base: '#5C3B26', dark: '#3A2416', light: '#86593A' };

// The two windows for a page `w` × `h`: where the glass is (x, y, gw, gh),
// how thick the frame is (F), its panes (cols × rows), and what's outside.
// On a computer the first sits to the right of the opening words.
function windowsOf(w, h) {
  const wide = w >= 900;
  const F = wide ? 26 : 20;
  const top = wide ? { gw: 340, gh: 400, y: 150 } : { gw: Math.min(300, w * 0.7), gh: 236, y: 70 };
  top.x = wide ? w * 0.78 - top.gw / 2 : (w - top.gw) / 2;
  const gw = wide ? 560 : Math.min(330, w * 0.74);
  const gh = wide ? 330 : 270;
  const bottom = { gw, gh, x: (w - gw) / 2, y: h - 250 - gh };
  return [
    { ...top, F, cols: 2, rows: 3, outside: 'rain' },
    { ...bottom, F, cols: 3, rows: 2, outside: 'clear' },
  ];
}

const MULLION = 6;
// the panes of glass between the window's bars
function panesOf(win) {
  const { x, y, gw, gh, cols, rows } = win;
  const pw = (gw - MULLION * (cols - 1)) / cols;
  const ph = (gh - MULLION * (rows - 1)) / rows;
  const panes = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) panes.push({ x: x + c * (pw + MULLION), y: y + r * (ph + MULLION), w: pw, h: ph });
  return panes;
}
const panesPath = (ctx, win) => {
  ctx.beginPath();
  for (const p of panesOf(win)) ctx.rect(p.x, p.y, p.w, p.h);
};

// The world outside slides with the parallax layer it's on; paint it where
// it'll be when its window is in the middle of the screen.
function shiftFor(win, h, screen, depth) {
  const scrolled = Math.min(Math.max(0, win.y + win.gh / 2 - screen / 2), Math.max(0, h - screen));
  return scrolled * 0.2 * (1 - depth);
}

// ── Outside ─────────────────────────────────────────────────────────────────

// Blue rain over the rooftops, seen through window `win`, `dy` up the page.
function rainyEvening(ctx, w, win, dy) {
  const [top, bottom] = [win.y - dy - 140, win.y + win.gh - dy + 160];
  paintedSky(ctx, w, top, bottom, {
    stops: [
      [0, '#26324B'],
      [0.45, '#3C4C6B'],
      [0.7, '#56678A'],
      [1, '#4A5A7C'],
    ],
    strokes: ['40, 52, 78', '64, 80, 112', '92, 108, 140', '70, 86, 118'],
    count: Math.round(((bottom - top) * w) / 260),
    seed: 71,
  });
  // the far rooftops in the mist, then the near ones, windows lit
  const base = win.y + win.gh - dy;
  town(ctx, w, base - win.gh * 0.22, bottom, { seed: 7, color: '#4A5A78', lit: 0.04 });
  const haze = ctx.createLinearGradient(0, base - win.gh * 0.6, 0, base);
  haze.addColorStop(0, 'rgba(120, 138, 170, 0)');
  haze.addColorStop(1, 'rgba(120, 138, 170, 0.45)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, base - win.gh * 0.6, w, win.gh * 0.6);
  town(ctx, w, base + 40, bottom, { seed: 3, color: '#222B40', lit: 0.12 });
}

// The rain over: a clearing sky, the low sun, wet roofs in gold, a faint rainbow.
function goldenMorning(ctx, w, win, dy) {
  const [top, bottom] = [win.y - dy - 160, win.y + win.gh - dy + 160];
  paintedSky(ctx, w, top, bottom, {
    stops: [
      [0, '#9DB4CC'],
      [0.35, '#D7D6CC'],
      [0.62, '#F4D7A6'],
      [1, '#F2BE7E'],
    ],
    strokes: ['150, 172, 196', '220, 214, 200', '248, 214, 160', '242, 186, 120'],
    count: Math.round(((bottom - top) * w) / 260),
    seed: 73,
  });
  const [sx, sy] = [win.x + win.gw * 0.72, win.y - dy + win.gh * 0.3];
  const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 240);
  halo.addColorStop(0, 'rgba(255, 248, 226, 0.95)');
  halo.addColorStop(0.18, 'rgba(255, 232, 186, 0.55)');
  halo.addColorStop(1, 'rgba(255, 220, 160, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 240, sy - 240, 480, 480);
  ctx.fillStyle = 'rgba(255, 252, 238, 0.95)';
  ctx.beginPath();
  ctx.arc(sx, sy, 22, 0, Math.PI * 2);
  ctx.fill();
  // a faint rainbow, high on the left
  const [cx, cy, R] = [win.x + win.gw * 0.15, win.y - dy + win.gh * 1.1, win.gw * 0.75];
  ['230, 110, 100', '240, 170, 90', '236, 212, 110', '130, 190, 130', '110, 160, 220', '160, 130, 210'].forEach((rgb, i) => {
    ctx.strokeStyle = `rgba(${rgb}, 0.16)`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, R - i * 5, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
  });
  const base = win.y + win.gh - dy;
  town(ctx, w, base + 20, bottom, { seed: 9, color: '#CDAA8E', lit: 0 });
  town(ctx, w, base + 80, bottom, { seed: 12, color: '#9C7660', lit: 0 });
  // the wet roofs catching the light
  const shine = ctx.createLinearGradient(0, base - win.gh * 0.4, 0, base + 40);
  shine.addColorStop(0, 'rgba(255, 214, 150, 0)');
  shine.addColorStop(1, 'rgba(255, 214, 150, 0.35)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, base - win.gh * 0.4, w, win.gh * 0.4 + 40);
}

// Out-of-focus lights: warm windows and lamps in the rain, glints in the sun.
function outsideLights(ctx, win, dy) {
  const r = seeded(win.outside === 'rain' ? 79 : 83);
  const rain = win.outside === 'rain';
  for (let i = 0; i < (rain ? 16 : 8); i++) {
    const x = win.x - 30 + r() * (win.gw + 60);
    const y = win.y - dy + win.gh * (rain ? 0.35 + r() * 0.75 : 0.55 + r() * 0.5);
    const size = rain ? 10 + r() * 22 : 8 + r() * 14;
    stamp(ctx, glow(size, rain ? (r() < 0.75 ? '255, 196, 120' : '255, 232, 200') : '255, 240, 210'), x, y, { alpha: rain ? 0.35 + r() * 0.45 : 0.4 + r() * 0.3 });
  }
}

// ── The room ────────────────────────────────────────────────────────────────

// Wood: a flat piece with a little grain, lit from above.
function wood(ctx, x, y, w, h, seed, { across = w > h } = {}) {
  ctx.fillStyle = WOOD.base;
  ctx.fillRect(x, y, w, h);
  const r = seeded(seed);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < (across ? h : w) / 2.2; i++) {
    ctx.strokeStyle = r() < 0.5 ? `rgba(30, 16, 8, ${0.12 + r() * 0.18})` : `rgba(150, 104, 70, ${0.08 + r() * 0.14})`;
    ctx.beginPath();
    if (across) {
      const gy = y + r() * h;
      ctx.moveTo(x, gy);
      ctx.bezierCurveTo(x + w * 0.3, gy + (r() - 0.5) * 3, x + w * 0.7, gy + (r() - 0.5) * 3, x + w, gy + (r() - 0.5) * 2);
    } else {
      const gx = x + r() * w;
      ctx.moveTo(gx, y);
      ctx.bezierCurveTo(gx + (r() - 0.5) * 3, y + h * 0.3, gx + (r() - 0.5) * 3, y + h * 0.7, gx + (r() - 0.5) * 2, y + h);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 220, 180, 0.12)'; // lit top edge
  ctx.fillRect(x, y, w, 1.5);
  ctx.fillStyle = 'rgba(20, 10, 4, 0.3)'; // shaded bottom edge
  ctx.fillRect(x, y + h - 1.5, w, 1.5);
}

// A row of small carved beads, like the borders of Newari window frames.
function beadRow(ctx, x0, y0, x1, y1, size) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.floor(length / (size * 2.3));
  for (let i = 0; i <= n; i++) {
    const [x, y] = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n];
    ctx.fillStyle = WOOD.dark;
    ctx.beginPath();
    ctx.arc(x + 0.6, y + 0.8, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = WOOD.light;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 180, 0.35)';
    ctx.beginPath();
    ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The carved window's wood: frame, lintel with its carved ends, bars, sill.
function carvedWindow(ctx, win, seed) {
  const { x, y, gw, gh, F, cols, rows } = win;
  const [ox, oy, ow, oh] = [x - F, y - F, gw + F * 2, gh + F * 2];
  const L = F * 1.1; // the lintel's height
  const E = F * 1.2; // how far the lintel and sill reach past the frame
  // its shadow on the wall
  ctx.save();
  ctx.shadowColor = 'rgba(70, 44, 24, 0.35)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = WOOD.base;
  ctx.fillRect(ox, oy - L, ow, oh + L + 18);
  ctx.restore();
  // the frame: four pieces, a carved bead border down the middle of each
  wood(ctx, ox, oy, ow, F, seed);
  wood(ctx, ox, y + gh, ow, F, seed + 1);
  wood(ctx, ox, oy, F, oh, seed + 2);
  wood(ctx, x + gw, oy, F, oh, seed + 3);
  const b = F * 0.5;
  const bead = Math.max(2, F * 0.13);
  beadRow(ctx, ox + b, oy + b, ox + ow - b, oy + b, bead);
  beadRow(ctx, ox + b, oy + oh - b, ox + ow - b, oy + oh - b, bead);
  beadRow(ctx, ox + b, oy + b, ox + b, oy + oh - b, bead);
  beadRow(ctx, ox + ow - b, oy + b, ox + ow - b, oy + oh - b, bead);
  // the inner moulding round the glass
  ctx.strokeStyle = WOOD.dark;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 1, y - 1, gw + 2, gh + 2);
  // the lintel: a beam over the top, its ends carved into curls, teeth under it
  wood(ctx, ox - E, oy - L, ow + E * 2, L, seed + 4);
  for (const [ex, dir] of [[ox - E, -1], [ox + ow + E, 1]]) {
    ctx.fillStyle = WOOD.base;
    ctx.beginPath();
    ctx.arc(ex, oy - L / 2, L / 2, Math.PI / 2, (Math.PI * 3) / 2, dir > 0);
    ctx.fill();
    ctx.strokeStyle = WOOD.dark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ex, oy - L / 2, L / 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tooth = Math.max(4, F * 0.28);
  for (let tx = ox + 4; tx < ox + ow - 4; tx += tooth * 1.8) {
    ctx.fillStyle = WOOD.dark;
    ctx.fillRect(tx, oy - 3, tooth, 4);
  }
  beadRow(ctx, ox - E + L * 0.5, oy - L * 0.5, ox + ow + E - L * 0.5, oy - L * 0.5, bead * 0.9);
  // the bars between the panes
  const pw = (gw - MULLION * (cols - 1)) / cols;
  const ph = (gh - MULLION * (rows - 1)) / rows;
  for (let c = 1; c < cols; c++) wood(ctx, x + c * pw + (c - 1) * MULLION, y, MULLION, gh, seed + 5 + c);
  for (let r = 1; r < rows; r++) wood(ctx, x, y + r * ph + (r - 1) * MULLION, gw, MULLION, seed + 9 + r);
  // the sill: deeper, its top face catching the light, a shadow under it
  const sy = y + gh + F;
  const shade = ctx.createLinearGradient(0, sy + 16, 0, sy + 60);
  shade.addColorStop(0, 'rgba(70, 44, 24, 0.28)');
  shade.addColorStop(1, 'rgba(70, 44, 24, 0)');
  ctx.save();
  ctx.filter = 'blur(10px)'; // soft at the ends too, not a box
  ctx.fillStyle = shade;
  ctx.fillRect(ox - E + 16, sy + 16, ow + E * 2 - 32, 44);
  ctx.restore();
  wood(ctx, ox - E * 0.7, sy - 6, ow + E * 1.4, 22, seed + 13);
  ctx.fillStyle = WOOD.light;
  ctx.fillRect(ox - E * 0.7, sy - 6, ow + E * 1.4, 6);
  ctx.fillStyle = 'rgba(255, 226, 190, 0.25)';
  ctx.fillRect(ox - E * 0.7, sy - 6, ow + E * 1.4, 1.5);
}

// The glass, once the panes are cut out: a faint cool tint and a sheen.
function glass(ctx, win) {
  ctx.save();
  panesPath(ctx, win);
  ctx.clip();
  ctx.fillStyle = win.outside === 'rain' ? 'rgba(190, 206, 230, 0.08)' : 'rgba(255, 240, 220, 0.06)';
  ctx.fillRect(win.x, win.y, win.gw, win.gh);
  const sheen = ctx.createLinearGradient(win.x, win.y, win.x + win.gw, win.y + win.gh);
  sheen.addColorStop(0.18, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.26, 'rgba(255, 255, 255, 0.13)');
  sheen.addColorStop(0.32, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.58, 'rgba(255, 255, 255, 0.08)');
  sheen.addColorStop(0.61, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(win.x, win.y, win.gw, win.gh);
  ctx.restore();
}

// Where things stand on a window's sill: the sill's top, and spots along it.
const sillOf = (win) => win.y + win.gh + win.F - 6;
const diyoAt = (win) => ({ x: win.x + win.gw * 0.2, y: sillOf(win) });
const jasmineAt = (win) => ({ x: win.x + win.gw * 0.82, y: sillOf(win) });
const cupAt = (win) => ({ x: win.x + win.gw * 0.22, y: sillOf(win) });
const boatAt = (win) => ({ x: win.x + win.gw * 0.62, y: sillOf(win) });
const lampAt = (win) => ({ x: win.x + win.gw * 0.9, y: sillOf(win) }); // the second diyo

// A brass diyo: a shallow bowl on a little foot (its flame is drawn live).
function brassDiyo(ctx, x, y) {
  const g = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
  g.addColorStop(0, '#8A6424');
  g.addColorStop(0.4, '#E3BE6E');
  g.addColorStop(1, '#7A5418');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 8, 3, 0, 0, Math.PI * 2); // foot
  ctx.fill();
  ctx.fillRect(x - 3, y - 7, 6, 6);
  ctx.beginPath(); // bowl
  ctx.moveTo(x - 17, y - 12);
  ctx.quadraticCurveTo(x, y + 2, x + 17, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5E3E12';
  ctx.beginPath();
  ctx.ellipse(x, y - 12, 17, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

// One jasmine flower: five white petals, turned `spin`.
function flower(ctx, x, y, size, spin = 0, alpha = 1) {
  ctx.fillStyle = `rgba(255, 253, 246, ${alpha})`;
  for (let k = 0; k < 5; k++) {
    const a = spin + (k / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * size * 0.55, y + Math.sin(a) * size * 0.55, size * 0.55, size * 0.3, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = `rgba(226, 196, 120, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

// A small brass pot with a spray of jasmine in it.
function jasminePot(ctx, x, y, seed) {
  const r = seeded(seed);
  ctx.lineCap = 'round';
  const flowers = [];
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6;
    const len = 30 + r() * 34;
    const [ex, ey] = [x + Math.cos(a) * len, y - 22 + Math.sin(a) * len];
    ctx.strokeStyle = '#4C6143';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 20);
    ctx.quadraticCurveTo(x + (ex - x) * 0.3, ey + 10, ex, ey);
    ctx.stroke();
    ctx.fillStyle = r() < 0.5 ? '#3F5A3B' : '#5C7A4E'; // a leaf
    ctx.beginPath();
    ctx.ellipse((x + ex) / 2 + 4, (y - 20 + ey) / 2, 6, 2.6, a + 0.8, 0, Math.PI * 2);
    ctx.fill();
    flowers.push([ex, ey]);
  }
  for (const [fx, fy] of flowers) flower(ctx, fx, fy, 4.2, r() * 6);
  const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
  g.addColorStop(0, '#80601E');
  g.addColorStop(0.4, '#DDB866');
  g.addColorStop(1, '#6E4E14');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 22);
  ctx.lineTo(x + 6, y - 22);
  ctx.bezierCurveTo(x + 18, y - 16, x + 16, y, x + 8, y);
  ctx.lineTo(x - 8, y);
  ctx.bezierCurveTo(x - 16, y, x - 18, y - 16, x - 6, y - 22);
  ctx.fill();
  ctx.fillStyle = '#5E3E12';
  ctx.fillRect(x - 7, y - 24, 14, 3);
}

// A clay cup (kulhad) of chiya.
function kulhad(ctx, x, y) {
  const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
  g.addColorStop(0, '#8E4A2C');
  g.addColorStop(0.45, '#C7774C');
  g.addColorStop(1, '#7A3E24');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 30);
  ctx.lineTo(x + 14, y - 30);
  ctx.lineTo(x + 10, y);
  ctx.lineTo(x - 10, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#B36A43';
  ctx.beginPath();
  ctx.ellipse(x, y - 30, 14, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#A0704A'; // the chiya
  ctx.beginPath();
  ctx.ellipse(x, y - 29.5, 11, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The wall, top to bottom: warm lime-wash, the diyos' light, a few marks of
// age, and the red clay at its foot.
function wall(ctx, w, h, windows) {
  paintedSky(ctx, w, 0, h, {
    stops: [
      [0, '#E9DFCD'],
      [0.5, '#F1E8D8'],
      [1, '#EADCC5'],
    ],
    strokes: ['214, 198, 172', '236, 226, 208', '248, 242, 230', '226, 210, 186'],
    count: Math.min(16000, Math.round((h * w) / 330)),
    seed: 61,
  });
  for (const win of windows) {
    for (const d of [diyoAt(win), ...(win.outside === 'clear' ? [lampAt(win)] : [])]) {
      const warm = ctx.createRadialGradient(d.x, d.y - 20, 0, d.x, d.y - 20, 340);
      warm.addColorStop(0, 'rgba(255, 206, 140, 0.4)');
      warm.addColorStop(1, 'rgba(255, 206, 140, 0)');
      ctx.fillStyle = warm;
      ctx.fillRect(d.x - 340, d.y - 360, 680, 680);
    }
  }
  // damp patches and hairline cracks, faint
  const r = seeded(67);
  const middle = Math.max(1, h - TOP - BOTTOM);
  for (let i = 0; i < Math.round(h / 700); i++) {
    const [x, y, s] = [r() * w, TOP + r() * middle, 60 + r() * 120];
    const damp = ctx.createRadialGradient(x, y, 0, x, y, s);
    damp.addColorStop(0, 'rgba(170, 150, 120, 0.07)');
    damp.addColorStop(1, 'rgba(170, 150, 120, 0)');
    ctx.fillStyle = damp;
    ctx.fillRect(x - s, y - s, s * 2, s * 2);
  }
  ctx.strokeStyle = 'rgba(120, 100, 80, 0.16)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < Math.round(h / 1200) + 1; i++) {
    let [x, y] = [r() < 0.5 ? r() * 40 : w - r() * 40, TOP + r() * middle];
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) ctx.lineTo((x += (r() - 0.5) * 22), (y += 6 + r() * 14));
    ctx.stroke();
  }
  // the red clay at the foot of the wall
  const foot = h - 64;
  ctx.fillStyle = '#A3553C';
  ctx.fillRect(0, foot, w, 64);
  const edge = ctx.createLinearGradient(0, foot - 6, 0, foot + 10);
  edge.addColorStop(0, 'rgba(163, 85, 60, 0)');
  edge.addColorStop(0.4, 'rgba(163, 85, 60, 0.5)');
  edge.addColorStop(1, 'rgba(110, 50, 32, 0.6)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, foot - 6, w, 16);
}

// A folded paper boat, `k` times its size, its bottom at (0, 0).
function paperBoat(ctx, k) {
  ctx.save();
  ctx.scale(k, k);
  const shape = (points, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };
  shape([[-34, -14], [34, -14], [22, 0], [-22, 0]], '#FBF7EE'); // the hull
  shape([[-34, -14], [-22, 0], [-12, -14]], '#DCD3C0');
  shape([[-16, -14], [0, -42], [0, -14]], '#FFFDF7'); // the sail, folded in two
  shape([[0, -42], [16, -14], [0, -14]], '#E6DECB');
  ctx.strokeStyle = 'rgba(110, 96, 76, 0.4)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(0, -14);
  ctx.moveTo(-34, -14);
  ctx.lineTo(34, -14);
  ctx.stroke();
  ctx.restore();
}

// A small heart, `size` across, at (0, 0).
function heart(ctx, size) {
  const k = size / 18;
  ctx.beginPath();
  ctx.moveTo(0, 4 * k);
  ctx.bezierCurveTo(-9 * k, -3 * k, -5 * k, -11 * k, 0, -6 * k);
  ctx.bezierCurveTo(5 * k, -11 * k, 9 * k, -3 * k, 0, 4 * k);
  ctx.fill();
}

// A diyo's flame at (x, y), flickering with `t`; `flare` 0 … 1 makes it taller.
function flame(ctx, x, y, t, flare) {
  const tall = 13 + Math.sin(t * 9) * 1.2 + Math.sin(t * 23) * 0.8 + flare * 12;
  const lean = Math.sin(t * 3.1) * 1.6;
  stamp(ctx, glow(46 + flare * 30, '255, 196, 110'), x, y - tall * 0.4, { alpha: 0.75 });
  const g = ctx.createLinearGradient(0, y - tall, 0, y);
  g.addColorStop(0, 'rgba(255, 236, 170, 0.9)');
  g.addColorStop(0.6, 'rgba(255, 190, 80, 0.95)');
  g.addColorStop(1, 'rgba(230, 110, 40, 0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + lean, y - tall);
  ctx.bezierCurveTo(x + 5, y - tall * 0.45, x + 5, y, x, y);
  ctx.bezierCurveTo(x - 5, y, x - 5, y - tall * 0.45, x + lean, y - tall);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 252, 235, 0.9)';
  ctx.beginPath();
  ctx.ellipse(x, y - 3.5, 1.6, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A raindrop on glass: a dark rim, a lighter body, a white glint.
function drop(ctx, x, y, size, alpha) {
  ctx.fillStyle = `rgba(30, 40, 60, ${0.35 * alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.15, size * 0.85, size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(210, 222, 240, ${0.45 * alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.65, size * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * alpha})`;
  ctx.fillRect(x - size * 0.35, y - size * 0.45, 1, 1);
}

// Print the lokta paper into a canvas that's just been painted.
const print = (ctx) => printOnPaper(ctx.canvas, ctx.getTransform().a, PAPER);

export default {
  id: 'sorry',
  label: 'Sorry',
  nepali: 'माफ गर',
  dark: false,
  ink: '#2D2823', // headings
  inkSoft: '#5C5249', // body text and hints
  // older versions' text colours (it was a dark night, then a grey sky)
  oldInks: { '#EEF1F7': '#2D2823', '#C8D0DE': '#5C5249', '#26303F': '#2D2823', '#4A5568': '#5C5249' },
  background: WALL, // under everything, until the wall is painted
  minHeight: TOP + BOTTOM,

  // far → near; each slides a little as you scroll and with the pointer.
  // Only seen through the windows' glass (the wall is in front of them).
  layers: [
    {
      depth: OUTSIDE_DEPTH, // the world outside
      paint(ctx, area, w, h, screen = 800) {
        const [rainy, clear] = windowsOf(w, h);
        rainyEvening(ctx, w, rainy, shiftFor(rainy, h, screen, OUTSIDE_DEPTH));
        goldenMorning(ctx, w, clear, shiftFor(clear, h, screen, OUTSIDE_DEPTH));
        print(ctx);
      },
    },
    {
      depth: LIGHTS_DEPTH, // lights outside, out of focus
      paint(ctx, area, w, h, screen = 800) {
        for (const win of windowsOf(w, h)) outsideLights(ctx, win, shiftFor(win, h, screen, LIGHTS_DEPTH));
      },
    },
  ],

  createScene(world, { calm }) {
    const W = world.width;
    const windows = () => windowsOf(W, world.height);
    let rain = 1; // how hard it's raining, 1 … 0 (it stops when everything is found)
    let clearing = 0; // the sun out after the rain, 0 … 1
    const flares = [0, 0]; // each diyo tapped, 1 … 0
    let bob = 0; // the boat rocking, 1 … 0
    const hearts = []; // little hearts rising from the boat
    const falling = []; // jasmine flowers falling { x, y, vx, vy, spin, age }
    const running = []; // drops running down the rain window { x, y, from, speed, size }
    const outsideRain = Array.from({ length: 46 }, () => ({ x: rand(0, 1), y: rand(0, 1), len: rand(10, 22), speed: rand(1.4, 2.2), alpha: rand(0.12, 0.3) }));

    // drops resting on the glass (many on the rain window, a few on the other)
    const beadsOf = (win, seed, count) => {
      const r = seeded(seed);
      return Array.from({ length: count }, () => ({ x: win.x + r() * win.gw, y: win.y + r() * win.gh, size: 0.9 + r() * r() * 3 }));
    };
    let beads = null;
    let beadsFor = 0;

    // the fog on the rain window's glass, which a finger wipes away
    let fog = null;
    let fogFull = null;
    const fogFor = (win) => {
      if (fog && fog.width === Math.round(win.gw)) return fog;
      const make = () => {
        const c = document.createElement('canvas');
        c.width = Math.round(win.gw);
        c.height = Math.round(win.gh);
        return c;
      };
      fogFull = make();
      const f = fogFull.getContext('2d');
      const g = f.createLinearGradient(0, 0, 0, win.gh);
      g.addColorStop(0, 'rgba(232, 236, 242, 0)');
      g.addColorStop(0.35, 'rgba(232, 236, 242, 0.12)');
      g.addColorStop(1, 'rgba(232, 236, 242, 0.5)');
      f.fillStyle = g;
      f.fillRect(0, 0, win.gw, win.gh);
      fog = make();
      fog.getContext('2d').drawImage(fogFull, 0, 0);
      return fog;
    };
    const wipe = (win, x, y, dx = 0, dy = 0) => {
      const f = fogFor(win).getContext('2d');
      f.save();
      f.globalCompositeOperation = 'destination-out';
      f.lineCap = 'round';
      f.lineWidth = 16;
      f.strokeStyle = 'rgba(0, 0, 0, 0.9)';
      f.beginPath();
      f.moveTo(x - win.x - dx, y - win.y - dy);
      f.lineTo(x - win.x, y - win.y);
      f.stroke();
      f.restore();
    };
    const onGlass = (win, x, y) => x > win.x && x < win.x + win.gw && y > win.y && y < win.y + win.gh;
    const near = (p, x, y, rx, ry) => Math.abs(x - p.x) < rx && y < p.y + 8 && y > p.y - ry;

    return {
      backdrop(ctx, w, h) {
        const wins = windowsOf(w, h);
        wall(ctx, w, h, wins);
        wins.forEach((win, i) => carvedWindow(ctx, win, 100 + i * 20));
        print(ctx);
        // cut the glass out, so the world outside shows through
        for (const win of wins) {
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = '#000'; // fully: how much is cut is the fill's opacity
          panesPath(ctx, win);
          ctx.fill();
          ctx.restore();
          glass(ctx, win);
        }
        const [rainy, clear] = wins;
        // jasmine growing over the rain window's top corner
        const reach = Math.min(170, rainy.gw * 0.55);
        branch(ctx, rainy.x - rainy.F * 2.2, rainy.y - rainy.F * 2.1, reach, 1, 13, ['white', 'white', 'white']);
        branch(ctx, rainy.x - rainy.F * 1.2, rainy.y - rainy.F * 2.1, reach * 0.6, 1, 15, ['white', 'white']);
        // what stands on the sills
        brassDiyo(ctx, diyoAt(rainy).x, diyoAt(rainy).y);
        jasminePot(ctx, jasmineAt(rainy).x, jasmineAt(rainy).y, 21);
        kulhad(ctx, cupAt(clear).x, cupAt(clear).y);
        brassDiyo(ctx, lampAt(clear).x, lampAt(clear).y);
      },

      update(time, dt) {
        const [rainy] = windows();
        if (clearing > 0) {
          rain = Math.max(0, rain - dt * 0.35);
          clearing = Math.min(1, clearing + dt * 0.25);
        }
        bob = Math.max(0, bob - dt * 0.5);
        flares.forEach((f, i) => (flares[i] = Math.max(0, f - dt * 0.6)));
        if (!calm) for (const d of outsideRain) d.y = (d.y + d.speed * dt * rain) % 1.1;
        // now and then a drop gathers and runs down the glass
        if (!calm && rain > 0.2 && Math.random() < dt * 1.6 * rain && running.length < 14) {
          const x = rainy.x + rand(4, rainy.gw - 4);
          const y = rainy.y + rand(0, rainy.gh * 0.6);
          running.push({ x, y, from: y, speed: rand(30, 90), size: rand(1.8, 3) });
        }
        for (const d of running) {
          d.y += d.speed * dt * (0.6 + Math.random() * 0.8);
          d.x += (Math.random() - 0.5) * 0.6;
        }
        for (let i = running.length - 1; i >= 0; i--) if (running[i].y > rainy.y + rainy.gh) running.splice(i, 1);
        // the fog slowly comes back (and lifts once the sun is out)
        if (fog) {
          const f = fog.getContext('2d');
          if (clearing > 0) {
            f.save();
            f.globalCompositeOperation = 'destination-out';
            f.fillStyle = `rgba(0, 0, 0, ${Math.min(1, dt * 0.8)})`;
            f.fillRect(0, 0, fog.width, fog.height);
            f.restore();
          } else {
            f.globalAlpha = Math.min(1, dt * 0.06);
            f.drawImage(fogFull, 0, 0);
            f.globalAlpha = 1;
          }
        }
        for (const p of falling) {
          p.vy += 60 * dt;
          p.x += (p.vx + Math.sin(p.age * 3) * 14) * dt;
          p.y += p.vy * dt;
          p.age += dt;
        }
        for (const h of hearts) h.age += dt;
        for (const [list, life] of [[hearts, 3.6], [falling, 4]]) for (let i = list.length - 1; i >= 0; i--) if (list[i].age > life) list.splice(i, 1);
      },

      // a tap: one of the easter eggs
      burst(x, y) {
        const wins = windows();
        const [rainy, clear] = wins;
        const boat = boatAt(clear);
        if (near(boat, x, y, 44, 60)) {
          bob = 1;
          hearts.push({ x: boat.x + rand(-6, 6), y: boat.y - 56, age: 0 });
          return;
        }
        for (const [i, d] of [diyoAt(rainy), lampAt(clear)].entries()) if (near(d, x, y, 26, 50)) return void (flares[i] = 1);
        const j = jasmineAt(rainy);
        const corner = { x: rainy.x - rainy.F, y: rainy.y - rainy.F };
        if (near(j, x, y, 40, 80) || (x < corner.x + 120 && x > corner.x - 60 && y > corner.y - 40 && y < corner.y + 160)) {
          for (let i = 0; i < 6; i++) falling.push({ x: x + rand(-20, 20), y: y + rand(-14, 14), vx: rand(-20, 20), vy: rand(-30, 10), spin: rand(0, 6), age: rand(-0.4, 0) });
          return;
        }
        if (onGlass(rainy, x, y)) wipe(rainy, x, y, 0.1, 0.1);
      },

      // a finger or the mouse drawn across: wipe the fog off the rain window
      brush(x, y, dx, dy) {
        const [rainy] = windows();
        if (onGlass(rainy, x, y)) wipe(rainy, x, y, dx, dy);
      },

      // every hidden message found: the rain stops and the sun comes out
      celebrate() {
        clearing = Math.max(clearing, 0.001);
      },

      draw(ctx, time) {
        const view = this.view ?? { top: 0, height: 900 };
        const [rainy, clear] = windows();
        if (!beads || beadsFor !== world.height) {
          beads = [beadsOf(rainy, 87, Math.round((rainy.gw * rainy.gh) / 900)), beadsOf(clear, 89, Math.round((clear.gw * clear.gh) / 4000))];
          beadsFor = world.height;
        }
        const seen = (win) => win.y + win.gh + 200 > view.top && win.y - 200 < view.top + view.height;

        if (seen(rainy)) {
          ctx.save();
          panesPath(ctx, rainy);
          ctx.clip();
          // once the rain stops, the sky outside turns gold
          if (clearing > 0) {
            ctx.fillStyle = `rgba(255, 206, 140, ${0.4 * clearing})`;
            ctx.fillRect(rainy.x, rainy.y, rainy.gw, rainy.gh);
          }
          // the rain outside
          if (rain > 0.01) {
            ctx.lineWidth = 1;
            ctx.lineCap = 'round';
            for (const d of outsideRain) {
              const x = rainy.x + d.x * (rainy.gw + 30);
              const y = rainy.y + d.y * rainy.gh - 20;
              ctx.strokeStyle = `rgba(200, 214, 236, ${d.alpha * rain})`;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x - d.len * 0.15, y + d.len);
              ctx.stroke();
            }
          }
          ctx.drawImage(fogFor(rainy), rainy.x, rainy.y, rainy.gw, rainy.gh);
          // drops resting on the glass, and drops running down, each leaving a trail
          const fade = 1 - 0.7 * clearing;
          for (const b of beads[0]) drop(ctx, b.x, b.y, b.size, fade);
          for (const d of running) {
            ctx.strokeStyle = `rgba(220, 230, 245, ${0.22 * fade})`;
            ctx.lineWidth = d.size * 0.9;
            ctx.beginPath();
            ctx.moveTo(d.x, d.from);
            ctx.lineTo(d.x, d.y);
            ctx.stroke();
            drop(ctx, d.x, d.y, d.size, fade);
          }
          ctx.restore();
          flame(ctx, diyoAt(rainy).x, diyoAt(rainy).y - 13, time, flares[0]);
          // sunlight through the window, falling across the wall
          if (clearing > 0) {
            ctx.save();
            ctx.fillStyle = `rgba(255, 214, 150, ${0.22 * clearing})`;
            ctx.filter = 'blur(18px)';
            ctx.beginPath();
            ctx.moveTo(rainy.x, rainy.y);
            ctx.lineTo(rainy.x + rainy.gw, rainy.y);
            ctx.lineTo(rainy.x + rainy.gw - 160, rainy.y + rainy.gh + 520);
            ctx.lineTo(rainy.x - 160, rainy.y + rainy.gh + 520);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        if (seen(clear)) {
          ctx.save();
          panesPath(ctx, clear);
          ctx.clip();
          for (const b of beads[1]) drop(ctx, b.x, b.y, b.size, 0.8);
          ctx.restore();
          flame(ctx, lampAt(clear).x, lampAt(clear).y - 13, time + 2, flares[1]);
          // steam from the chiya
          const cup = cupAt(clear);
          ctx.lineCap = 'round';
          ctx.lineWidth = 2.4;
          for (let i = 0; i < 3; i++) {
            const k = (time * 0.35 + i / 3) % 1;
            const [x0, y0] = [cup.x + (i - 1) * 5, cup.y - 34 - k * 40];
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.4 * Math.sin(Math.PI * k)})`;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.bezierCurveTo(x0 + 7 * Math.sin(time + i), y0 - 12, x0 - 7 * Math.sin(time * 1.3 + i), y0 - 22, x0, y0 - 32);
            ctx.stroke();
          }
          // the paper boat on the sill, rocking when tapped
          const boat = boatAt(clear);
          ctx.save();
          ctx.translate(boat.x, boat.y);
          ctx.rotate(Math.sin(time * 5) * 0.14 * bob);
          paperBoat(ctx, Math.min(1.25, 0.85 + W * 0.0004));
          ctx.restore();
          for (const h of hearts) {
            const k = h.age / 3.6;
            ctx.save();
            ctx.translate(h.x + Math.sin(h.age * 2.2) * 8, h.y - k * 120);
            ctx.fillStyle = `rgba(206, 84, 96, ${0.85 * Math.sin(Math.PI * Math.min(1, k * 1.2))})`;
            heart(ctx, 18 * (0.9 + k * 0.4));
            ctx.restore();
          }
        }

        for (const p of falling) if (p.age > 0) flower(ctx, p.x, p.y, 4.2, p.spin + p.age * 2, Math.min(1, (4 - p.age) / 1.2));
      },
    };
  },
};
