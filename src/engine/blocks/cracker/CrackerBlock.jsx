// Christmas cracker (a Christmas-only surprise: only to be added in the
// Christmas season, page/seasons.js). A render like the gift box
// (tools/presents/christmas.h): red foil paper, gold bands, frilled ends.
//   pull both ends apart (or just tap it) → it snaps with a bang and a burst
//   of gold, its two torn halves fly apart, a gold paper crown pops up, and
//   what the sender put inside unfolds on a slip of paper
//   tap the slip → it's whole again, to pull once more
//
// props:
//   message – what's inside: a joke, or a line for them

import { useEffect, useRef, useState } from 'react';
import Hint from '../shared/Hint';
import { pictureOf } from '../giftbox/pictures';
import { bang } from '../../themes/chime';

const W = 320; // drawn this wide (the pictures are 800 × 400; the crown 300 × 220)
const H = W / 2;
const PULL = 70; // px apart, and it snaps
const GOLD = ['#E8C877', '#F4DC9A', '#C99A4B', '#FFF1C8', '#C8262E'];

export default function CrackerBlock({ props }) {
  const [pull, setPull] = useState(0); // how far the ends are pulled apart (px)
  const [popped, setPopped] = useState(false);
  const held = useRef(null);
  const sparks = useRef(null);

  const pop = () => {
    if (popped) return;
    bang();
    setPopped(true);
    setPull(0);
    // gold confetti from the middle
    const layer = sparks.current;
    if (!layer) return;
    for (let i = 0; i < 46; i++) {
      const bit = document.createElement('span');
      const a = Math.random() * Math.PI * 2;
      const d = 60 + Math.random() * 120;
      Object.assign(bit.style, {
        position: 'absolute',
        left: `${W / 2}px`,
        top: `${H / 2 + 40}px`,
        width: `${3 + Math.random() * 4}px`,
        height: `${5 + Math.random() * 6}px`,
        background: GOLD[i % GOLD.length],
        borderRadius: '1px',
        transition: 'transform 1.1s cubic-bezier(0.15, 0.7, 0.3, 1), opacity 1.1s ease-in',
        transform: 'translate(-50%, -50%)',
      });
      layer.append(bit);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          bit.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.7 + 40}px) rotate(${Math.random() * 720}deg)`;
          bit.style.opacity = '0';
        }),
      );
      setTimeout(() => bit.remove(), 1200);
    }
  };

  // pulling it apart with a finger (or the mouse)
  const down = (e) => {
    if (popped) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    held.current = { x: e.clientX, moved: 0 };
  };
  const move = (e) => {
    if (!held.current) return;
    const d = Math.abs(e.clientX - held.current.x);
    held.current.moved = Math.max(held.current.moved, d);
    setPull(Math.min(PULL, d * 0.6));
    if (d * 0.6 >= PULL) {
      held.current = null;
      pop();
    }
  };
  const up = () => {
    if (!held.current) return;
    const tapped = held.current.moved < 6;
    held.current = null;
    if (tapped) {
      // a tap: it pulls itself, then snaps
      setPull(PULL * 0.6);
      setTimeout(pop, 260);
    } else setPull(0);
  };

  // a little tremble while it's being pulled
  const [tremble, setTremble] = useState(0);
  useEffect(() => {
    if (!pull || popped) return;
    const timer = setInterval(() => setTremble(Math.random() - 0.5), 60);
    return () => clearInterval(timer);
  }, [pull, popped]);

  const half = (side) => {
    const out = popped ? 120 : pull / 2;
    const turn = popped ? 16 : tremble * (pull / PULL) * 2;
    return { transform: `translateX(${side * out}px) rotate(${side * turn}deg) translateY(${popped ? 14 : 0}px)`, transition: popped ? 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)' : pull ? 'none' : 'transform 300ms ease-out' };
  };

  return (
    <div className="mx-auto flex w-[320px] flex-col items-center pt-2 pb-1">
      <div
        role="button"
        tabIndex={0}
        aria-label={popped ? 'The cracker, pulled. Tap the paper to pull it again' : 'A Christmas cracker. Pull both ends, or tap it'}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (popped ? setPopped(false) : pop())}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={`relative touch-pan-y select-none ${popped ? '' : 'cursor-grab active:cursor-grabbing'}`}
        style={{ width: W, height: H + 90 }}
      >
        {/* the crown, popping up out of it */}
        <img
          src={pictureOf('cracker-crown')}
          alt=""
          draggable={false}
          className="pointer-events-none absolute left-1/2 max-w-none"
          style={{ width: 170, top: 2, opacity: popped ? 1 : 0, transform: `translate(-50%, ${popped ? 0 : 60}px) scale(${popped ? 1 : 0.4}) rotate(${popped ? -6 : 0}deg)`, transition: 'transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1) 120ms, opacity 200ms ease-out 120ms' }}
        />
        {/* the light of the snap */}
        <span
          className="pointer-events-none absolute left-1/2 size-[220px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,150,0.9),rgba(255,200,110,0.3)_40%,transparent_70%)]"
          style={{ top: H / 2 - 20, opacity: popped ? 0 : pull / PULL / 3, transition: popped ? 'opacity 700ms ease-out' : 'none', animation: popped ? 'cracker-flash 600ms ease-out' : 'none' }}
        />
        <div className="absolute inset-x-0" style={{ top: 70, height: H }}>
          {popped || pull ? (
            <>
              <img src={pictureOf('cracker-left')} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full max-w-none" style={half(-1)} />
              <img src={pictureOf('cracker-right')} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full max-w-none" style={half(1)} />
            </>
          ) : (
            <img src={pictureOf('cracker')} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full max-w-none" />
          )}
        </div>
        <span ref={sparks} className="pointer-events-none absolute inset-0" />
        {/* what was inside, on a slip of paper */}
        {popped && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPopped(false);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-1/2 w-[196px] -translate-x-1/2 origin-top cursor-pointer rounded-[3px] bg-[#FBF5E8] px-4 py-3 text-center font-hand text-[17px] leading-snug whitespace-pre-line text-[#5A2A22] shadow-[0_10px_24px_-10px_rgba(40,10,10,0.6)]"
            style={{ top: 150, animation: 'cracker-slip 700ms cubic-bezier(0.22, 1, 0.36, 1) 250ms both' }}
          >
            {props.message || 'Merry Christmas!'}
          </button>
        )}
      </div>
      <Hint>{popped ? 'tap the paper to pull it again' : 'pull both ends'}</Hint>
    </div>
  );
}
