// Sorry · माफ गर — "autumn dusk"
//
// A feeling more than a place (founder, 1 Dec 2026: "a sad warm feel, to show
// the person really feels they were wrong"): an autumn evening, the sun going
// down, a tree letting its leaves go. Warm, but something is ending. Made like
// Love, Birthday and Anniversary: painted, printed on lokta paper, in three
// parts so it works for a page of any length. (It replaced a rainy theme that
// tried three times and never felt premium; mocked first on the design canvas,
// "Unwrap dashboard" › Sorry theme.)
//
//   TOP     – the first screen: a dusky mauve-rose sky with long clouds lit
//             gold from below, a dark tree on the left reaching a branch
//             across the top, full of amber, rust and gold leaves.
//   MIDDLE  – grows with the page: the sky warming to peach as you go down,
//             leaves falling past the words the whole way.
//   BOTTOM  – always the last screen: the sun low over layered rust hills, a
//             small house with one warm lit window and a path up to it, a
//             tree by it with its last leaves, leaves piled in front. Come home.
//
// Where they're drawn (see ThemeLayer.jsx for the canvases):
//   layers[0] – the sky and its clouds, far     layers[1] – far leaves, faint
//   layers[2] – the tree, nearest               backdrop  – the hills, the
//               house, the sun (pinned to the page's end)
//   scene     – the falling leaves, the window's light, and the easter eggs.
//
// Easter eggs:
//   tap a falling leaf  – you catch it: it stops, glows, and floats away
//   tap the tree        – it shakes, and a flurry of leaves comes down
//   tap or sweep a pile – the leaves fly up and settle again
//   drag across the sky – the falling leaves swirl round your finger
//   tap the lit window  – a second light comes on inside
//   every hidden message found (celebrate) – the sun breaks through, warm
//                         light over everything, and the tree comes into blossom

import { glow, sprite, stamp, rand, seeded } from './draw';
import { paintedSky } from '../sections/texture';
import { printOnPaper } from '../sections/paper';

const TOP = 844; // the top scene's height
const BOTTOM = 820; // the bottom scene's height
const PAPER = 0.6; // how strongly the lokta paper shows
const LEAVES = ['#D98A2E', '#B4532A', '#E7B04B', '#9C3A2C', '#C86A2C', '#7A3B24'];
const BARK = '#3A2320';

// ── Leaves ──────────────────────────────────────────────────────────────────

// One leaf, `size` from tip to stalk, centred on (0, 0) pointing up: an
// almond with a darker midrib.
function leafShape(ctx, size, color) {
  const h = size / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(h * 0.66, -h * 0.43, h * 0.66, h * 0.43, 0, h);
  ctx.bezierCurveTo(-h * 0.66, h * 0.43, -h * 0.66, -h * 0.43, 0, -h);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 24, 12, 0.35)';
  ctx.lineWidth = Math.max(0.6, size * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.8);
  ctx.lineTo(0, h * 1.1);
  ctx.stroke();
}

// A leaf as a sprite (cached), soft-focus when `blur` > 0 (the near ones).
const leafSprite = (color, size, blur = 0) =>
  sprite(`autumn-leaf-${color}-${size}-${blur}`, size + 8 + blur * 4, size + 8 + blur * 4, (ctx) => {
    if (blur) ctx.filter = `blur(${blur}px)`;
    leafShape(ctx, size, color);
  });

// Paint a leaf straight onto a canvas (for still layers).
function leaf(ctx, x, y, size, angle, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  leafShape(ctx, size, color);
  ctx.restore();
}

// ── The sky ─────────────────────────────────────────────────────────────────

// The sky from `y0` to `y1` for a page `h` tall: dusky mauve at the top,
// rose, then peach, gold low down where the sun is setting. Pinned to the top
// and bottom scenes, so the middle simply stretches.
function duskSky(ctx, w, y0, y1, h) {
  const at = (y) => Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  paintedSky(ctx, w, y0, y1, {
    stops: [
      [at(0), '#8F7186'],
      [at(TOP * 0.5), '#B78C95'],
      [at(TOP), '#CC9D99'],
      [at((TOP + h - BOTTOM) / 2), '#DCAA97'],
      [at(h - BOTTOM), '#E6B496'],
      [at(h - 440), '#F0BF88'],
      [at(h - 300), '#F6C97C'],
      [at(h), '#F6C97C'],
    ].sort((a, b) => a[0] - b[0]),
    strokes: ['122, 92, 112', '170, 126, 138', '206, 154, 148', '226, 172, 148', '240, 190, 140', '246, 204, 130'],
    count: Math.round((y1 - y0) * 1.4 * (w / 430)),
    seed: 113,
  });
  // the setting sun's warmth reaching up into the first screen
  if (y0 < TOP * 1.2) {
    const warm = ctx.createRadialGradient(w, TOP * 1.05, 0, w, TOP * 1.05, Math.max(w, TOP) * 0.9);
    warm.addColorStop(0, 'rgba(246, 197, 138, 0.7)');
    warm.addColorStop(0.5, 'rgba(234, 169, 133, 0.22)');
    warm.addColorStop(1, 'rgba(234, 169, 133, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, Math.max(y0, 0), w, TOP * 1.2);
  }
  // long thin clouds, rose above and lit gold from underneath
  const r = seeded(117);
  ctx.save();
  ctx.filter = 'blur(9px)';
  for (let y = 200 + r() * 60, i = 0; y < h - 260; y += 300 + r() * 240, i++) {
    const cx = (i % 2 ? 0.72 : 0.28) * w + (r() - 0.5) * w * 0.2;
    const rx = Math.min(w * 0.5, 170 + r() * 60) * Math.max(1, w / 700);
    if (y < y0 - 60 || y > y1 + 60) continue;
    const k = Math.min(1, y / h + 0.2); // lower down, warmer and brighter
    ctx.fillStyle = `rgba(${Math.round(167 + 40 * k)}, ${Math.round(127 + 30 * k)}, ${Math.round(140 - 10 * k)}, 0.6)`;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(248, 206, 156, 0.6)';
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.06, y + 12, rx * 0.82, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // two birds far off, heading home
  if (y0 < 400) {
    ctx.strokeStyle = 'rgba(91, 58, 62, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    for (const [x, y, s] of [[w * 0.76, 290, 1], [w * 0.83, 304, 0.8]]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 2.5 * s, y - 4 * s, x + 5 * s, y);
      ctx.quadraticCurveTo(x + 7.5 * s, y - 4 * s, x + 10 * s, y);
      ctx.stroke();
    }
  }
}

// ── The tree ────────────────────────────────────────────────────────────────

// How big the tree is drawn on a page `w` wide (it was designed at 390).
const treeScale = (w) => Math.min(1.4, Math.max(1, w / 430));
// The clumps of leaves in its crown: [x, y, radius] at its design size.
const CROWN = [[40, 120, 46], [92, 74, 44], [150, 52, 42], [208, 46, 40], [262, 58, 38], [320, 66, 32], [56, 206, 40], [24, 280, 34], [120, 120, 36], [176, 18, 30], [100, 230, 26], [70, 320, 22]];
const crownOf = (w) => CROWN.map(([x, y, rad]) => [x * treeScale(w), y * treeScale(w), rad * treeScale(w)]);
const inCrown = (w, x, y) => crownOf(w).some(([cx, cy, rad]) => Math.hypot(x - cx, (y - cy) / 0.75) < rad + 10);

// The tree on the left: its trunk up the edge of the first screen, a branch
// reaching across the top, and its crown of autumn leaves.
function tree(ctx, w) {
  const k = treeScale(w);
  ctx.save();
  ctx.scale(k, k);
  ctx.fillStyle = BARK;
  ctx.beginPath();
  // (it grows from off the page's left edge, so it never just stops)
  ctx.moveTo(-60, 700);
  ctx.bezierCurveTo(-10, 640, 26, 560, 34, 430);
  ctx.bezierCurveTo(30, 330, 44, 240, 78, 160);
  ctx.lineTo(60, 150);
  ctx.bezierCurveTo(26, 230, 12, 320, 10, 430);
  ctx.bezierCurveTo(4, 520, -20, 580, -60, 620);
  ctx.closePath();
  ctx.fill();
  // a little light down the bark's right side
  ctx.strokeStyle = 'rgba(160, 96, 70, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 640);
  ctx.bezierCurveTo(20, 580, 34, 520, 36, 430);
  ctx.stroke();
  ctx.strokeStyle = BARK;
  ctx.lineCap = 'round';
  for (const [width, ...p] of [
    [7, 66, 160, 140, 112, 222, 86, 338, 66],
    [3.5, 200, 92, 240, 70, 270, 64, 300, 40],
    [5, 78, 150, 100, 96, 140, 62, 196, 36],
    [4, 40, 250, 80, 238, 110, 218, 150, 206],
    [3, 30, 330, 56, 322, 78, 310, 100, 296],
    [3, 140, 60, 150, 40, 150, 20, 160, 0],
  ]) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
    ctx.stroke();
  }
  ctx.restore();
  // the crown: clumps of leaves
  const r = seeded(7);
  const SHADE = ['#7A3B24', '#8E3F27', '#6B3222', '#9C3A2C'];
  for (const [cx, cy, rad] of crownOf(w)) {
    for (let i = 0; i < 22; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * rad * 0.9;
      leaf(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75 + 4, (14 + r() * 8) * k, r() * Math.PI * 2, SHADE[Math.floor(r() * SHADE.length)], 0.9);
    }
  }
  for (const [cx, cy, rad] of crownOf(w)) {
    for (let i = 0; i < 40; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * rad;
      const color = LEAVES[Math.floor(r() * LEAVES.length)];
      leaf(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, (13 + r() * 8) * k, r() * Math.PI * 2, color, 0.85 + r() * 0.15);
    }
  }
}

// Faint leaves far off, already falling, down the whole page (a far layer).
function farLeaves(ctx, area, w) {
  const r = seeded(131);
  for (let i = 0; i < ((area.y1 - area.y0) * w) / 16000; i++) {
    const [x, y] = [r() * w, area.y0 + r() * (area.y1 - area.y0)];
    leaf(ctx, x, y, 10 + r() * 5, r() * 6.3, LEAVES[Math.floor(r() * LEAVES.length)], 0.22 + r() * 0.18);
  }
}

// ── The ending ──────────────────────────────────────────────────────────────

// Where things are in the last scene of a page `w` × `h`.
function endOf(w, h) {
  const wide = w >= 900;
  const k = wide ? 1.3 : 1;
  return {
    sun: { x: w * (wide ? 0.68 : 0.7), y: h - 300, r: 26 * k },
    house: { x: w * (wide ? 0.6 : 0.64), y: h - 252, k }, // its ground line
    hill: h - 236, // the middle hill's line, about
    near: h - 180, // where the near hill starts
    piles: [
      [w * 0.1, h - 30, 60 * k],
      [w * 0.9, h - 36, 54 * k],
      [w * 0.3, h - 150, 34 * k],
      [w * 0.84, h - 140, 30 * k],
    ],
  };
}
const windowOf = (e) => ({ x: e.house.x - 17 * e.house.k, y: e.house.y - 26 * e.house.k, w: 12 * e.house.k, h: 14 * e.house.k });

// A ridge of hill from left to right around `y`, `rise` px of roll, filled down to `bottom`.
function ridge(ctx, w, y, bottom, rise, seed, fill) {
  rise *= Math.sqrt(Math.max(1, w / 430)); // rolling more across a wide screen
  const r = seeded(seed);
  const phase = r() * 6;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-10, bottom);
  for (let x = -10; x <= w + 10; x += 8) ctx.lineTo(x, y - Math.sin(x / (w * 0.45) + phase) * rise - Math.sin(x / (w * 0.17) + phase * 2) * rise * 0.3);
  ctx.lineTo(w + 10, bottom);
  ctx.closePath();
  ctx.fill();
}

// The last screen: the sun going down, hills, the house with its lit window,
// the path up to it, its tree, piles of leaves. Pinned to `h`.
function homecoming(ctx, w, h) {
  const e = endOf(w, h);
  // the sun, low, with a wide soft halo
  const { x: sx, y: sy, r: sr } = e.sun;
  const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 300);
  halo.addColorStop(0, 'rgba(255, 243, 210, 1)');
  halo.addColorStop(0.1, 'rgba(255, 227, 166, 0.9)');
  halo.addColorStop(0.35, 'rgba(249, 197, 124, 0.45)');
  halo.addColorStop(1, 'rgba(249, 197, 124, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 300, sy - 300, 600, 600);
  ctx.fillStyle = '#FFF4D8';
  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fill();
  // three hills: hazy far, rust middle (the house's), dark near
  ctx.save();
  ctx.filter = 'blur(1.5px)';
  ridge(ctx, w, h - 284, h, 18, 3, 'rgba(215, 154, 134, 0.9)');
  ctx.restore();
  ridge(ctx, w, e.hill, h, 13, 5, '#B06E5E');
  // the house: walls under a sloping roof, a chimney, a door, one window lit
  const { x: hx, y: hy, k } = e.house;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(k, k);
  ctx.fillStyle = '#7E4A3E';
  ctx.fillRect(-29, -36, 58, 40);
  ctx.fillStyle = '#4C2A26';
  ctx.beginPath();
  ctx.moveTo(-37, -34);
  ctx.lineTo(0, -60);
  ctx.lineTo(37, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-7, -56, 6, 10);
  ctx.fillStyle = '#5A3029';
  ctx.fillRect(11, -22, 10, 26);
  ctx.restore();
  const win = windowOf(e);
  const [wx, wy] = [win.x + win.w / 2, win.y + win.h / 2];
  const lit = ctx.createRadialGradient(wx, wy, 0, wx, wy, 30 * k);
  lit.addColorStop(0, 'rgba(255, 216, 144, 0.9)');
  lit.addColorStop(1, 'rgba(255, 216, 144, 0)');
  ctx.fillStyle = lit;
  ctx.fillRect(wx - 30 * k, wy - 30 * k, 60 * k, 60 * k);
  ctx.fillStyle = '#FFD27E';
  ctx.fillRect(win.x, win.y, win.w, win.h);
  ctx.fillStyle = '#7E4A3E';
  ctx.fillRect(wx - 0.6, win.y, 1.2, win.h);
  // its tree, with the last few leaves
  const [tx, ty] = [hx + 60 * k, hy + 2];
  ctx.strokeStyle = '#4A2824';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4 * k;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.bezierCurveTo(tx + 2 * k, ty - 26 * k, tx - 2 * k, ty - 48 * k, tx + 4 * k, ty - 70 * k);
  ctx.stroke();
  ctx.lineWidth = 2 * k;
  for (const [a, b, c, d] of [[3, -48, 30, -66], [1, -36, -24, -58], [4, -60, 16, -84]]) {
    ctx.beginPath();
    ctx.moveTo(tx + a * k, ty + b * k);
    ctx.quadraticCurveTo(tx + ((a + c) / 2) * k, ty + ((b + d) / 2 - 6) * k, tx + c * k, ty + d * k);
    ctx.stroke();
  }
  const r = seeded(137);
  for (let i = 0; i < 22; i++) leaf(ctx, tx + (r() - 0.5) * 56 * k, ty - (56 + r() * 30) * k, (8 + r() * 5) * k, r() * 6.3, LEAVES[Math.floor(r() * LEAVES.length)], 0.9);
  // the near hill, dark, and the path winding up to the door
  const near = ctx.createLinearGradient(0, e.near - 20, 0, h);
  near.addColorStop(0, '#6E3A32');
  near.addColorStop(1, '#4A2622');
  ridge(ctx, w, e.near, h, 11, 9, near);
  ctx.fillStyle = 'rgba(166, 100, 76, 0.75)';
  ctx.beginPath();
  ctx.moveTo(w * 0.38, h + 4);
  ctx.bezierCurveTo(w * 0.44, h - 60, hx - 10 * k, h - 110, hx + 14 * k, hy + 4);
  ctx.lineTo(hx + 20 * k, hy + 4);
  ctx.bezierCurveTo(hx + 10 * k, h - 100, w * 0.56, h - 60, w * 0.56, h + 4);
  ctx.closePath();
  ctx.fill();
  // leaves piled in front
  for (const [cx, cy, rad] of e.piles) {
    for (let i = 0; i < rad * 0.9; i++) leaf(ctx, cx + (r() - 0.5) * rad * 2, cy + (r() - 0.5) * rad * 0.5, 12 + r() * 8, r() * 6.3, LEAVES[Math.floor(r() * LEAVES.length)], 0.8 + r() * 0.2);
  }
}

// Print the lokta paper into a canvas that's just been painted.
const print = (ctx) => printOnPaper(ctx.canvas, ctx.getTransform().a, PAPER);

export default {
  id: 'sorry',
  label: 'Sorry',
  nepali: 'माफ गर',
  dark: false,
  ink: '#33201D', // headings
  inkSoft: '#4A2E2A', // body text and hints
  // older versions' text colours (it was rain at night, a grey sky, then a room)
  oldInks: { '#EEF1F7': '#33201D', '#C8D0DE': '#4A2E2A', '#26303F': '#33201D', '#4A5568': '#4A2E2A', '#2D2823': '#33201D', '#5C5249': '#4A2E2A' },
  background: '#CC9D99', // under everything, until the sky is painted
  minHeight: TOP + BOTTOM,

  // far → near; each slides a little as you scroll and with the pointer
  layers: [
    {
      depth: 0.05, // the sky, farthest
      paint(ctx, area, w, h) {
        duskSky(ctx, w, area.y0, area.y1, h);
        print(ctx);
      },
    },
    {
      depth: 0.35, // leaves far off, faint
      paint(ctx, area, w) {
        farLeaves(ctx, area, w);
      },
    },
    {
      depth: 0.9, // the tree, nearest
      paint(ctx, area, w) {
        tree(ctx, w);
      },
    },
  ],

  createScene(world, { calm }) {
    const W = world.width;
    const end = () => endOf(W, world.height);
    let sunOut = 0; // the sun breaking through after everything's found, 0 … 1
    let lamp = 0; // the second light in the house, 0 … 1 (tap the window)
    let lampOn = false;
    const blossoms = []; // the tree coming into blossom { x, y, size, at }
    const flying = []; // leaves thrown up from a pile, or shaken off the tree
    const caught = []; // leaves you caught, floating away
    // leaves falling through the screen; x in page px, y as a share of the screen
    const count = Math.round(Math.min(30, 11 * Math.max(1, W / 430)));
    const newLeaf = (top = false) => ({
      x: rand(-20, W + 20),
      y: top ? rand(-0.15, -0.02) : rand(0, 1),
      fall: rand(0.035, 0.07), // screens a second
      sway: rand(18, 34),
      phase: rand(0, 6.3),
      spin: rand(-1.4, 1.4),
      a: rand(0, 6.3),
      size: Math.round(rand(14, 22)),
      color: LEAVES[Math.floor(rand(0, LEAVES.length))],
      near: Math.random() < 0.12, // a few big, out of focus, close to the eye
      push: 0,
    });
    const falling = Array.from({ length: count }, () => newLeaf());
    const view = { top: 0, height: 844 };
    const where = (l, time) => [l.x + Math.sin(time * 0.9 + l.phase) * l.sway + l.push, view.top + l.y * view.height];
    const toss = (x, y, n, up) => {
      for (let i = 0; i < n; i++) {
        flying.push({
          x: x + rand(-26, 26),
          y: y + rand(-14, 14),
          vx: rand(-80, 80),
          vy: up ? rand(-260, -140) : rand(-60, 10),
          spin: rand(-5, 5),
          a: rand(0, 6.3),
          size: Math.round(rand(10, 16)),
          color: LEAVES[Math.floor(rand(0, LEAVES.length))],
          age: 0,
        });
      }
    };
    // a little gust from (x, y): the falling leaves near it are pushed away
    const gust = (x, y, strength) => {
      for (const l of falling) {
        const [lx, ly] = where(l, world.time);
        const d = Math.hypot(lx - x, ly - y);
        if (d < 130) l.push += (Math.sign(lx - x) || 1) * (130 - d) * 0.5 * strength;
      }
    };
    const onPile = (x, y, slack = 20) => end().piles.some(([cx, cy, rad]) => Math.abs(x - cx) < rad + slack && Math.abs(y - cy) < rad * 0.5 + slack);

    return {
      backdrop(ctx, w, h) {
        homecoming(ctx, w, h);
        print(ctx);
      },

      update(time, dt) {
        if (sunOut > 0) sunOut = Math.min(1, sunOut + dt * 0.3);
        lamp += ((lampOn ? 1 : 0) - lamp) * Math.min(1, dt * 3);
        if (!calm) {
          for (const l of falling) {
            l.y += l.fall * dt * (1 - 0.5 * sunOut);
            l.a += l.spin * dt;
            l.push *= 1 - Math.min(1, dt * 0.8);
            if (l.y > 1.08) Object.assign(l, newLeaf(true));
          }
        }
        for (const f of flying) {
          f.vy += 260 * dt;
          f.vx *= 1 - dt * 0.6;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.a += f.spin * dt;
          f.age += dt;
        }
        for (const c of caught) {
          c.age += dt;
          c.y -= 22 * dt;
          c.a += 0.6 * dt;
        }
        for (const [list, life] of [[flying, 2.6], [caught, 3]]) for (let i = list.length - 1; i >= 0; i--) if (list[i].age > life) list.splice(i, 1);
      },

      // a tap: one of the easter eggs
      burst(x, y) {
        for (const l of falling) {
          const [lx, ly] = where(l, world.time);
          if (Math.hypot(x - lx, y - ly) < 28) {
            caught.push({ x: lx, y: ly, a: l.a, size: l.size, color: l.color, age: 0 });
            Object.assign(l, newLeaf(true));
            return;
          }
        }
        const win = windowOf(end());
        if (Math.abs(x - (win.x + win.w / 2)) < 40 && Math.abs(y - (win.y + win.h / 2)) < 36) {
          lampOn = !lampOn;
          return;
        }
        if (y < TOP && inCrown(W, x, y)) return toss(x, y, 12, false);
        if (onPile(x, y)) return toss(x, y, 14, true);
        gust(x, y, 1);
      },

      // a finger or the mouse drawn across: leaves swirl; through a pile, they fly
      brush(x, y, dx, dy) {
        const speed = Math.hypot(dx, dy);
        if (speed < 2) return;
        gust(x, y, Math.min(1, speed / 20));
        if (onPile(x, y, 0) && Math.random() < 0.5) toss(x, y, 2, true);
      },

      // every hidden message found: the sun breaks through and the tree blossoms
      celebrate() {
        if (sunOut > 0) return;
        sunOut = 0.001;
        const r = seeded(151);
        for (const [cx, cy, rad] of crownOf(W)) {
          for (let i = 0; i < 9; i++) {
            const a = r() * Math.PI * 2;
            const d = Math.sqrt(r()) * rad;
            blossoms.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.75, size: 3 + r() * 2.5, at: r() * 3 });
          }
        }
      },

      draw(ctx, time) {
        Object.assign(view, this.view ?? {});
        // the sun breaking through: warm light over everything
        if (sunOut > 0) stamp(ctx, glow(Math.round(Math.max(W, view.height) * 0.7), '255, 214, 150'), W * 0.8, view.top + view.height * 0.85, { alpha: 0.55 * sunOut });
        // the second light in the house
        const win = windowOf(end());
        if (lamp > 0.01 && win.y > view.top - 100 && win.y < view.top + view.height + 100) {
          stamp(ctx, glow(70, '255, 210, 130'), win.x + win.w / 2, win.y + win.h / 2, { alpha: 0.8 * lamp });
          ctx.fillStyle = `rgba(255, 232, 170, ${lamp})`;
          ctx.fillRect(win.x, win.y, win.w, win.h);
        }
        // blossom on the tree, opening one by one
        for (const b of blossoms) {
          const k = Math.min(1, Math.max(0, sunOut * 4 - b.at));
          if (!k || b.y > view.top + view.height + 20) continue;
          ctx.fillStyle = 'rgba(255, 236, 236, 0.95)';
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(b.x + Math.cos(a) * b.size * 0.6 * k, b.y + Math.sin(a) * b.size * 0.6 * k, b.size * 0.5 * k, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(232, 150, 160, 0.9)';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 0.25 * k, 0, Math.PI * 2);
          ctx.fill();
        }
        // leaves thrown up from a pile, or shaken off the tree
        for (const f of flying) stamp(ctx, leafSprite(f.color, f.size), f.x, f.y, { angle: f.a, alpha: Math.min(1, (2.6 - f.age) / 0.6) });
        // caught leaves, glowing as they float away
        for (const c of caught) {
          const k = c.age / 3;
          stamp(ctx, glow(26, '255, 222, 160'), c.x, c.y, { alpha: 0.9 * (1 - k) });
          stamp(ctx, leafSprite(c.color, c.size), c.x, c.y, { angle: c.a, scale: 1 + k * 0.3, alpha: 1 - k });
        }
        // the leaves falling past, turning over as they go
        if (!calm) {
          for (const l of falling) {
            const [x, y] = where(l, time);
            const turn = 0.35 + 0.65 * Math.abs(Math.cos(time * 1.7 + l.phase));
            stamp(ctx, leafSprite(l.color, l.near ? l.size * 2 : l.size, l.near ? 2 : 0), x, y, { angle: l.a, alpha: l.near ? 0.85 : 0.95, flip: turn });
          }
        }
      },
    };
  },
};
