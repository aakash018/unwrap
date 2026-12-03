// The snow inside the snow globe, done with real physics (founder, 3 Dec 2026:
// "let there be realistic particle physics inside the snow globe").
//
// The water: a little fluid simulation (a 28 × 28 grid, "stable fluids": the
// water is carried along by itself, slowly calms down, and can't be squeezed,
// so a push in the middle comes back round along the glass as two swirls). It
// flows around the cottage and through the tree, and stops at the glass and
// the snow mound. Shaking the globe stirs it; turning the globe leaves the
// water behind, so it swirls the other way.
//
// The snow: each flake sinks through the water at its own speed (big ones
// faster), is carried by the water's currents, and, being flat, flutters from
// side to side as it falls. Flakes lag behind when the globe is jerked (they're
// heavier than water). They land on the mound, on the tree's tiers and on the
// cottage roof, and rest there until a current is strong enough to lift them
// again. Gravity follows the globe's tilt, so tilt it and the snow drifts and
// slides. A few are glitter, which sparkles as it turns over.
//
// Everything is in the globe picture's px (400 × 450, public/presents/
// snow-globe.webp). y is down the picture; z is towards us. The picture is
// seen from a little above, so the snow mound's surface is lower in the
// picture the nearer it is (floorAt).

const C = { x: 200, y: 185 }; // the globe's middle
const INSIDE = 124; // the water's radius
// the tree: its trunk's x and depth, and each tier's top, rim and radius
const TREE = { x: 160, z: -14, tiers: [[100, 175, 56], [150, 203, 59], [178, 229, 59], [205, 256, 62]] };
// the cottage: its walls, and its roof (ridge running across, one slope facing us)
const HOUSE = { x0: 235, x1: 287, top: 241, foot: 272, z: 25, half: 18 };
const ROOF = { x0: 229, x1: 294, ridge: 223, eave: 241, half: 23 };
const floorAt = (x, z) => 270 + 0.12 * z + (10 * ((x - C.x) ** 2 + z * z)) / 10000;

const G = 80; // how hard a flake sinks (gravity, less the water holding it up: light, so it floats a while)
const HEAVY = 0.3; // how much more than the water a flake lags when the globe is jerked
const SNOW = 230;
const GLITTER = 70;

// ── the water ──
const N = 28;
const X0 = C.x - 128;
const Y0 = C.y - 128;
const CELL = 256 / N;
const at = (i, j) => i + j * N;
const cellX = (i) => X0 + (i + 0.5) * CELL;
const cellY = (j) => Y0 + (j + 0.5) * CELL;

function createWater() {
  const u = new Float32Array(N * N);
  const v = new Float32Array(N * N);
  const u0 = new Float32Array(N * N);
  const v0 = new Float32Array(N * N);
  const p = new Float32Array(N * N);
  const div = new Float32Array(N * N);
  const solid = new Uint8Array(N * N); // glass, the mound, the cottage
  const needles = new Uint8Array(N * N); // the tree: water goes through, slowly
  const fall = new Float32Array(N * N); // how far from the glass (1 in the middle, 0 at it)
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = cellX(i);
      const y = cellY(j);
      const r = Math.hypot(x - C.x, y - C.y);
      const k = at(i, j);
      solid[k] = r > INSIDE || y > floorAt(x, 0) + 4 || (x > HOUSE.x0 && x < HOUSE.x1 && y > HOUSE.top) ? 1 : 0;
      needles[k] = TREE.tiers.some(([top, rim, w]) => y > top && y < rim && Math.abs(x - TREE.x) < (w * (y - top)) / (rim - top)) ? 1 : 0;
      fall[k] = Math.max(0, 1 - (r / INSIDE) ** 2);
    }
  }

  // the water's speed at (x, y) (px/s), smoothly between the cells
  const sample = (field, x, y) => {
    const gx = Math.min(N - 1.001, Math.max(0, (x - X0) / CELL - 0.5));
    const gy = Math.min(N - 1.001, Math.max(0, (y - Y0) / CELL - 0.5));
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const fx = gx - i;
    const fy = gy - j;
    const a = field[at(i, j)];
    const b = field[at(i + 1, j)];
    const c = field[at(i, j + 1)];
    const d = field[at(i + 1, j + 1)];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };

  let fastest = 0; // the fastest the water moves anywhere (px/s), to know when it's calm

  return {
    at: (x, y) => [sample(u, x, y), sample(v, x, y)],
    get calm() {
      return fastest < 3;
    },
    // push it: a shove across it (px/s², strongest in the middle: the glass
    // holds the water at its edge), and a change in how fast it turns (rad/s)
    push(dt, ax, ay, turn) {
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const k = at(i, j);
          if (solid[k]) continue;
          u[k] += ax * fall[k] * dt - turn * (cellY(j) - C.y);
          v[k] += ay * fall[k] * dt + turn * (cellX(i) - C.x);
        }
      }
    },
    // a swirl somewhere, or a jet of water
    swirl(x, y, strength, size) {
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const k = at(i, j);
          if (solid[k]) continue;
          const dx = cellX(i) - x;
          const dy = cellY(j) - y;
          const f = (strength * Math.exp(-(dx * dx + dy * dy) / (size * size))) / size;
          u[k] += -dy * f;
          v[k] += dx * f;
        }
      }
    },
    jet(x, y, vx, vy, size) {
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const k = at(i, j);
          if (solid[k]) continue;
          const f = Math.exp(-((cellX(i) - x) ** 2 + (cellY(j) - y) ** 2) / (size * size));
          u[k] += vx * f;
          v[k] += vy * f;
        }
      }
    },
    step(dt) {
      // carried along by itself (each cell takes what was upstream of it)
      u0.set(u);
      v0.set(v);
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const k = at(i, j);
          if (solid[k]) continue;
          const x = cellX(i) - u0[k] * dt;
          const y = cellY(j) - v0[k] * dt;
          u[k] = sample(u0, x, y);
          v[k] = sample(v0, x, y);
        }
      }
      // calming down: it's thick (glycerine and water), stickier at the glass,
      // and slow going through the tree
      const thick = Math.exp(-dt / 3.5);
      const needly = Math.exp(-dt * 2.5);
      fastest = 0;
      for (let k = 0; k < N * N; k++) {
        if (solid[k]) {
          u[k] = 0;
          v[k] = 0;
          continue;
        }
        const f = thick * (needles[k] ? needly : 1) * (fall[k] < 0.15 ? Math.exp(-dt * 1.2) : 1);
        u[k] *= f;
        v[k] *= f;
      }
      // it can't be squeezed: whatever flows in has to flow out (the pressure
      // that does it, worked out a little closer each pass)
      for (let j = 1; j < N - 1; j++) {
        for (let i = 1; i < N - 1; i++) {
          const k = at(i, j);
          div[k] = solid[k] ? 0 : -0.5 * (u[k + 1] - u[k - 1] + v[k + N] - v[k - N]);
          p[k] = 0;
        }
      }
      for (let pass = 0; pass < 22; pass++) {
        for (let j = 1; j < N - 1; j++) {
          for (let i = 1; i < N - 1; i++) {
            const k = at(i, j);
            if (solid[k]) continue;
            let sum = 0;
            let open = 0;
            for (const n of [k - 1, k + 1, k - N, k + N]) {
              if (!solid[n]) {
                sum += p[n];
                open++;
              }
            }
            if (open) p[k] = (div[k] + sum) / open;
          }
        }
      }
      for (let j = 1; j < N - 1; j++) {
        for (let i = 1; i < N - 1; i++) {
          const k = at(i, j);
          if (solid[k]) continue;
          const side = (n) => (solid[n] ? p[k] : p[n]);
          u[k] -= 0.5 * (side(k + 1) - side(k - 1));
          v[k] -= 0.5 * (side(k + N) - side(k - N));
          fastest = Math.max(fastest, Math.abs(u[k]) + Math.abs(v[k]));
        }
      }
    },
  };
}

// ── the snow ──

function makeFlake(glitter) {
  const r = glitter ? 0.8 + Math.random() * 0.6 : 1.3 + Math.random() * 1.6;
  const seed = Math.random();
  return {
    x: C.x,
    y: C.y,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    r,
    glitter,
    gold: glitter && seed < 0.45,
    tau: glitter ? 0.13 : 0.06 + 0.03 * r, // how quickly it takes the water's speed (s)
    phase: seed * 6.283, // its flutter
    wobble: 2.2 + Math.random() * 1.6,
    side: Math.random() * 6.283, // which way it flutters
    turn: seed * 6.283, // how it's turned (glitter sparkles when it faces us)
    spin: 2 + Math.random() * 5,
    lift: 12 + seed * 20, // how strong a current it takes to lift it once it's lying
    seed,
    resting: false,
  };
}

// a point in the water, above the mound
function somewhere() {
  for (;;) {
    const x = C.x + (Math.random() * 2 - 1) * INSIDE;
    const y = C.y + (Math.random() * 2 - 1) * INSIDE;
    const z = (Math.random() * 2 - 1) * INSIDE;
    if (Math.hypot(x - C.x, y - C.y, z) < INSIDE - 6 && y < floorAt(x, z) - 6) return { x, y, z };
  }
}

// is it behind the tree or the cottage (so it can't be seen)?
function hidden(f) {
  if (f.z < TREE.z - 3) {
    if (f.y > 255 && f.y < 272 && Math.abs(f.x - TREE.x + 3) < 6) return true;
    for (const [top, rim, w] of TREE.tiers) if (f.y > top && f.y < rim && Math.abs(f.x - TREE.x) < (0.95 * w * (f.y - top)) / (rim - top)) return true;
  }
  return f.z < HOUSE.z - ROOF.half && f.x > ROOF.x0 && f.x < ROOF.x1 && f.y > ROOF.ridge + 2 && f.y < HOUSE.foot;
}

// the little pictures each flake is drawn with
let sprites = null;
function spritesOf() {
  if (sprites) return sprites;
  const make = (paint) => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    paint(c.getContext('2d'));
    return c;
  };
  const dot = (inner, outer) =>
    make((g) => {
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, inner);
      grad.addColorStop(0.55, inner);
      grad.addColorStop(1, outer);
      g.fillStyle = grad;
      g.fillRect(0, 0, 32, 32);
    });
  sprites = {
    snow: dot('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
    silver: dot('rgba(240,246,255,1)', 'rgba(220,232,255,0)'),
    gold: dot('rgba(255,226,150,1)', 'rgba(255,200,90,0)'),
    // the glint of a sparkle: a soft cross
    glint: make((g) => {
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(15, 0, 2, 32);
      g.fillRect(0, 15, 32, 2);
      g.beginPath();
      g.arc(16, 16, 4, 0, Math.PI * 2);
      g.fill();
    }),
  };
  return sprites;
}

// swirling: as if it's just been shaken (else lying settled)
export function createSnow({ swirling }) {
  const water = createWater();
  const flakes = [...Array.from({ length: SNOW }, () => makeFlake(false)), ...Array.from({ length: GLITTER }, () => makeFlake(true))];
  let time = 0;
  let asleep = false;

  const lift = (f, up) => {
    f.resting = false;
    f.vx += (Math.random() - 0.5) * up * 0.8;
    f.vy -= up * (0.5 + Math.random());
    f.vz += (Math.random() - 0.5) * up * 0.8;
  };

  // one small step of everything; gx, gy: which way is down in the globe (its
  // tilt), ax, ay: how the globe is being jerked (px/s²), turn: how fast it's
  // turning (the change in rad/s since the last step)
  function step(dt, { gx, gy, ax, ay, turn }) {
    time += dt;
    // the globe jerked one way: the water (and the snow, a little more) goes the other
    water.push(dt, -ax * 0.25, -ay * 0.25, -turn);
    // but a shake mostly churns it: the water crashing into the glass breaks
    // into swirls (turning either way, near the glass), and the snow on the
    // bottom is kicked up
    const jolt = Math.hypot(ax, ay);
    if (jolt > 200) {
      const a = Math.random() * Math.PI * 2;
      const d = 40 + Math.random() * 60;
      water.swirl(C.x + Math.cos(a) * d, C.y + Math.sin(a) * d * 0.8, (Math.random() < 0.5 ? -1 : 1) * jolt * dt * 4, 30 + Math.random() * 20);
      water.jet(C.x + (Math.random() - 0.5) * 120, C.y + 70, -ax * dt * 0.3, -jolt * dt * 0.6, 45);
    }
    water.step(dt);
    let moving = false;

    for (const f of flakes) {
      const [ux, uy] = water.at(f.x, f.y);
      const current = Math.hypot(ux, uy);
      if (f.resting) {
        // lifted by a strong enough current, any jolt (the harder, the surer), or (tilted far over) sliding
        if (current > f.lift || Math.random() < (dt * jolt) / 150 || (Math.abs(gx) > 0.25 && Math.random() < dt * 3)) lift(f, 20 + current * 0.6 + jolt * 0.01);
        else continue;
      }
      moving = true;
      // the water's depth-wise stirring, which a 2D grid can't hold: churned in
      // proportion to how fast it's flowing there
      const uz = current * 0.5 * Math.sin(time * 0.9 + f.seed * 6.283);
      // falling through the water (along "down"), and fluttering across it
      const sink = Math.max(0, (f.vx - ux) * gx + (f.vy - uy) * gy);
      f.phase += dt * f.wobble;
      const flutter = (f.glitter ? 6 : 4) * (sink + 4) * Math.cos(f.phase);
      const across = flutter * Math.cos(f.side);
      const fx = G * gx - ax * HEAVY - gy * across;
      const fy = G * gy - ay * HEAVY + gx * across;
      const fz = flutter * Math.sin(f.side);
      // it takes the water's speed, plus its own sinking, quickly (drag)
      const k = Math.exp(-dt / f.tau);
      f.vx = ux + f.tau * fx + (f.vx - ux - f.tau * fx) * k;
      f.vy = uy + f.tau * fy + (f.vy - uy - f.tau * fy) * k;
      f.vz = uz + f.tau * fz + (f.vz - uz - f.tau * fz) * k;
      const before = f.y;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      f.turn += dt * f.spin * (1 + sink * 0.05);

      // ── what it bumps into ──
      let landed = false;
      // the glass
      {
        const dx = f.x - C.x;
        const dy = f.y - C.y;
        const d = Math.hypot(dx, dy, f.z);
        const limit = INSIDE - f.r;
        if (d > limit) {
          const [nx, ny, nz] = [dx / d, dy / d, f.z / d];
          f.x = C.x + nx * limit;
          f.y = C.y + ny * limit;
          f.z = nz * limit;
          const out = f.vx * nx + f.vy * ny + f.vz * nz;
          if (out > 0) {
            f.vx = (f.vx - nx * out) * 0.7;
            f.vy = (f.vy - ny * out) * 0.7;
            f.vz = (f.vz - nz * out) * 0.7;
          }
          if (ny > 0.3) landed = true; // (low down, the glass holds it up)
        }
      }
      // the snow mound
      const floor = floorAt(f.x, f.z) - f.r * 0.4;
      if (f.y > floor) {
        f.y = floor;
        if (f.vy > 0) f.vy = 0;
        f.vx *= 0.8;
        f.vz *= 0.8;
        landed = true;
      }
      // the tree's tiers: it lands on the needles, or is pushed out of the branches
      const d = Math.hypot(f.x - TREE.x, f.z - TREE.z);
      for (const [top, rim, w] of TREE.tiers) {
        if (f.y <= top || f.y >= rim) continue;
        const edge = (w * (f.y - top)) / (rim - top);
        if (d >= edge) continue;
        const surface = top + ((rim - top) * d) / w;
        if (before <= surface + 2) {
          f.y = surface - f.r * 0.3;
          if (f.vy > 0) f.vy *= 0.2;
          f.vx *= 0.5;
          f.vz *= 0.5;
          landed = true;
        } else {
          const [nx, nz] = d > 0.01 ? [(f.x - TREE.x) / d, (f.z - TREE.z) / d] : [1, 0];
          f.x = TREE.x + nx * (edge + 0.5);
          f.z = TREE.z + nz * (edge + 0.5);
          const into = f.vx * nx + f.vz * nz;
          if (into < 0) {
            f.vx -= nx * into;
            f.vz -= nz * into;
          }
        }
        break;
      }
      // the cottage: its roof, and its walls
      if (f.x > ROOF.x0 && f.x < ROOF.x1 && Math.abs(f.z - HOUSE.z) < ROOF.half) {
        const back = f.z < HOUSE.z;
        const roof = ROOF.ridge + (back ? 5 : ROOF.eave - ROOF.ridge) * (Math.abs(f.z - HOUSE.z) / ROOF.half);
        if (f.y > roof && f.y < HOUSE.foot && before <= roof + 2) {
          f.y = roof - f.r * 0.3;
          if (f.vy > 0) f.vy = 0;
          f.vx *= 0.5;
          f.vz *= 0.5;
          landed = true;
        } else if (f.y > HOUSE.top && f.x > HOUSE.x0 && f.x < HOUSE.x1 && Math.abs(f.z - HOUSE.z) < HOUSE.half) {
          // out through the nearest wall
          const out = [
            [HOUSE.x0 - f.x, 0],
            [HOUSE.x1 - f.x, 0],
            [0, HOUSE.z - HOUSE.half - f.z],
            [0, HOUSE.z + HOUSE.half - f.z],
          ].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
          f.x += out[0];
          f.z += out[1];
          if (out[0]) f.vx = 0;
          else f.vz = 0;
        }
      }
      // lying still now?
      if (landed && Math.hypot(f.vx, f.vy, f.vz) < 6 && current < f.lift * 0.6) {
        f.resting = true;
        f.vx = f.vy = f.vz = 0;
      }
    }
    asleep = !moving && water.calm;
  }

  function draw(ctx) {
    const { snow, silver, gold, glint } = spritesOf();
    for (const f of flakes) {
      if (hidden(f)) continue;
      const near = (f.z + INSIDE) / (2 * INSIDE); // 0 at the back, 1 at the front
      const s = f.r * (0.75 + 0.45 * near);
      const fade = 0.55 + 0.45 * near;
      if (!f.glitter) {
        ctx.globalAlpha = fade * (f.resting ? 0.8 : 0.95);
        if (f.resting) ctx.drawImage(snow, f.x - s * 1.7, f.y - s * 1.1, s * 3.4, s * 2.2);
        else ctx.drawImage(snow, f.x - s * 1.6, f.y - s * 1.6, s * 3.2, s * 3.2);
        continue;
      }
      // glitter: dull when it's edge-on, bright when it faces us, and a glint
      const face = Math.abs(Math.cos(f.turn)) ** (f.resting ? 1 : 10);
      ctx.globalAlpha = fade * (0.35 + 0.65 * face);
      ctx.drawImage(f.gold ? gold : silver, f.x - s * 1.5, f.y - s * 1.5, s * 3, s * 3);
      if (face > 0.75 && !f.resting) {
        ctx.globalAlpha = fade * ((face - 0.75) / 0.25);
        ctx.drawImage(glint, f.x - s * 4, f.y - s * 4, s * 8, s * 8);
      }
    }
    ctx.globalAlpha = 1;
  }

  // a shake by hand (a tap): the snow on the bottom thrown up, the water churned
  function shake() {
    asleep = false;
    const dir = Math.random() < 0.5 ? -1 : 1;
    water.jet(C.x, C.y + 60, dir * 50, -230, 75);
    // and churned all through: a few swirls, turning either way
    for (let i = 0; i < 4; i++) water.swirl(C.x + (Math.random() - 0.5) * 140, C.y + (Math.random() - 0.3) * 120, (Math.random() < 0.5 ? -1 : 1) * (6000 + Math.random() * 6000), 35 + Math.random() * 25);
    for (const f of flakes) if (f.resting && Math.random() < 0.85) lift(f, 60 + Math.random() * 90);
  }

  // where everything starts
  if (swirling) {
    for (const f of flakes) Object.assign(f, somewhere(), { vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60 });
    water.swirl(C.x, C.y, 30000, 90);
    water.jet(C.x, C.y + 50, 0, -120, 60);
  } else {
    // settled already: let it all fall (out of sight, before it's drawn)
    for (const f of flakes) Object.assign(f, somewhere());
    for (let i = 0; i < 450 && !asleep; i++) step(1 / 15, { gx: 0, gy: 1, ax: 0, ay: 0, turn: 0 });
  }

  return {
    step,
    draw,
    shake,
    get asleep() {
      return asleep;
    },
    wake() {
      asleep = false;
    },
  };
}
