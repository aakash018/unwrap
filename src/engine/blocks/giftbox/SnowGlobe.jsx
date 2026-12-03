// A snow globe, out of the gift box (a Christmas present: only to be chosen in
// the Christmas season, page/seasons.js). The globe is a render like the box
// (tools/presents/christmas.h: water in glass, a little pine and a cottage, a
// walnut base with gold bands); the snow inside it is live, with real physics
// (globeSnow.js: the water swirls, the flakes sink, flutter and settle).
//
// Once it's out it's drawn over the page (pageLayer.js, like the crane), so it
// can be taken anywhere (founder, 3 Dec 2026: "I must be able to move this
// snow globe anywhere once I open it"):
//   drag it  → it goes where you take it, tilting as it moves, and the snow
//              swirls from the shaking; let go and it stays there
//   tap it   → it gives a little shake, and the snow whirls up
// While it rises out of the box (or sinks back in) it's a picture inside the
// box, so the box's front hides it; once it's out it's on the sheet. Until
// it's been moved it rides with the box; when the box is closed, it goes back in.

import { useEffect, useRef } from 'react';
import { pictureOf } from './pictures';
import { calm, pageLayer } from './pageLayer';
import { createSnow } from './globeSnow';

const W = 232; // its size in the box's px (the picture is 400 × 450)
const H = W * (450 / 400);
const K = W / 400;

export default function SnowGlobe() {
  const anchor = useRef(null);

  useEffect(() => {
    const layer = pageLayer(anchor.current);
    if (!layer) return;
    // only ever one globe for this box: one left behind (the editor reloading
    // this code while the box was open) goes now
    const box = anchor.current.parentElement;
    box.globeSheet?.remove();
    box.globeSheet = layer.el;
    const still = calm();

    // the globe, on the sheet over the page: its picture, and the snow on top
    const el = document.createElement('div');
    Object.assign(el.style, { position: 'absolute', left: '0', top: '0', width: `${W}px`, height: `${H}px`, transformOrigin: '0 0', pointerEvents: 'auto', touchAction: 'none', cursor: 'grab', userSelect: 'none' });
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'A snow globe. Shake it, or take it anywhere');
    const body = document.createElement('div'); // (tilts about its foot)
    Object.assign(body.style, { position: 'absolute', inset: '0', transformOrigin: '50% 92%' });
    const img = document.createElement('img');
    img.src = pictureOf('snow-globe');
    img.alt = '';
    img.draggable = false;
    Object.assign(img.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', maxWidth: 'none', pointerEvents: 'none' });
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
    body.append(img, canvas);
    el.append(body);
    layer.el.append(el);
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1) * 1.5;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr * K, 0, 0, dpr * K, 0, 0); // (drawn in the picture's px)

    // the snow: it comes out of the box swirling
    const snow = createSnow({ swirling: !still });
    let drawn = false;

    let place = null; // { x, y } on the page, once it's been moved (else it rides with the box)
    let scale = 1; // page px for each of its own
    let tilt = 0; // degrees
    let tiltAim = 0;
    let wobble = 0; // the shake after a tap, 1 … 0
    let settle = 0; // the little bounce when it's put down, 1 … 0
    let held = null; // { dx, dy, lastX, at, moved } while dragged
    let frame;
    let last = performance.now();
    // how it's moving, to shake the water: where it was, how fast (picture px), how it was turned
    let was = null;
    let speed = [0, 0];
    let jerk = [0, 0];
    let turned = 0;
    let spinning = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // where it is: with the box, or where it was put
      const home = layer.rectOf(anchor.current);
      scale = home.w / W || 1;
      // (still coming out of the box, or going back in: the picture in the box shows)
      const inBox = !place && Boolean(anchor.current.closest('.animate-present, .animate-sink'));
      el.style.visibility = inBox ? 'hidden' : 'visible';
      anchor.current.style.visibility = inBox ? 'visible' : 'hidden';
      const [x, y] = place ? [place.x, place.y] : [home.x, home.y];
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      // tilting, shaking, settling
      wobble = Math.max(0, wobble - dt * 1.6);
      settle = Math.max(0, settle - dt * 2.4);
      tilt += (tiltAim - tilt) * Math.min(1, dt * 10);
      tiltAim *= 1 - Math.min(1, dt * (held ? 3 : 5));
      const shake = Math.sin(now / 38) * 7 * wobble;
      const bounce = Math.sin(settle * Math.PI * 2) * settle * 0.05;
      body.style.transform = `rotate(${(tilt + shake).toFixed(2)}deg) scale(${(1 + (held ? 0.05 : 0) + bounce).toFixed(3)})`;
      el.style.filter = held ? 'drop-shadow(0 22px 18px rgba(40, 6, 12, 0.45))' : 'none';
      // the snow: which way is down inside (it's tilted), and how it's being
      // jerked about (in the picture's px), then a step of the physics
      const angle = ((tilt + shake) * Math.PI) / 180;
      const pos = [x / (scale * K), y / (scale * K)];
      if (was && dt > 0) {
        const v = [(pos[0] - was[0]) / dt, (pos[1] - was[1]) / dt];
        jerk = jerk.map((j, i) => j * 0.5 + Math.max(-6000, Math.min(6000, (v[i] - speed[i]) / dt)) * 0.5);
        speed = v;
      }
      was = pos;
      const spin = dt > 0 ? (angle - turned) / dt : 0;
      turned = angle;
      const turn = Math.max(-3, Math.min(3, spin - spinning)) * 0.8;
      spinning = spin;
      const stirred = Math.hypot(...jerk) > 40 || Math.abs(turn) > 0.02;
      if (stirred) snow.wake();
      if (!snow.asleep && dt > 0) {
        for (let i = 0, n = Math.ceil(dt / 0.017); i < n; i++) snow.step(dt / n, { gx: Math.sin(angle), gy: Math.cos(angle), ax: jerk[0], ay: jerk[1], turn: i ? 0 : turn });
        drawn = false;
      }
      if (!drawn) {
        ctx.clearRect(0, 0, 400, 450);
        ctx.save();
        ctx.beginPath();
        ctx.arc(200, 185, 126, 0, Math.PI * 2);
        ctx.clip();
        snow.draw(ctx);
        ctx.restore();
        drawn = true;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // taking it, and putting it down
    const down = (e) => {
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      const [px, py] = layer.toPage(e.clientX, e.clientY);
      const at = place ?? (() => {
        const home = layer.rectOf(anchor.current);
        return { x: home.x, y: home.y };
      })();
      held = { dx: px - at.x, dy: py - at.y, lastX: px, lastY: py, at: performance.now(), since: performance.now(), moved: 0 };
      el.style.cursor = 'grabbing';
    };
    const move = (e) => {
      if (!held) return;
      const [px, py] = layer.toPage(e.clientX, e.clientY);
      const now = performance.now();
      const v = (px - held.lastX) / Math.max(1, now - held.at); // page px per ms
      held.moved += Math.hypot(px - held.lastX, py - held.lastY); // (up and down counts too)
      held.lastX = px;
      held.lastY = py;
      held.at = now;
      if (held.moved < 12) return; // (still a tap: a finger wobbles a little)
      // anywhere on the page, but not off it
      const w = W * scale;
      place = { x: Math.max(-w * 0.3, Math.min(layer.width() - w * 0.7, px - held.dx)), y: Math.max(0, py - held.dy) };
      tiltAim = Math.max(-24, Math.min(24, v * 26)); // (the water feels the move itself: tick)
    };
    const up = () => {
      if (!held) return;
      // a tap: barely moved, or a quick poke (a finger on a phone slides a bit)
      if (held.moved < 12 || (performance.now() - held.since < 250 && held.moved < 28)) {
        wobble = 1;
        snow.shake();
      } else settle = 1;
      held = null;
      el.style.cursor = 'grab';
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame);
      if (box.globeSheet === layer.el) box.globeSheet = null;
      layer.remove();
    };
  }, []);

  // (its place in the box: the globe itself is on the sheet over the page)
  return (
    <span ref={anchor} className="pointer-events-none relative block" style={{ width: W, height: H }}>
      <img src={pictureOf('snow-globe')} alt="" draggable={false} className="absolute inset-0 size-full max-w-none" />
    </span>
  );
}
