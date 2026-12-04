// Home's Christmas banner (Christmas season only: index.ts), a card under the
// greeting. The red night of the Christmas theme, painted live with its own art
// (engine/themes/christmasBanner.js: the Himalaya, the tree and the lodge on a
// snowy hill, pine boughs hanging in with baubles you can swing and chime),
// under a fine gold frame; the words on the left (below a laptop's width, on
// top): what it is, how long it's on, and a way straight into it.
"use client";

import { useEffect, useRef } from "react";
import NewGift from "../NewGift";
import { BASE } from "../styles";
import type { LimitedProps } from ".";

const GOLD = "#F3CF86";
const CREAM = "#FFF4E2";

// a small gold star, five points
function Star({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M12 1.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.7l7.1-.6z" fill="currentColor" />
    </svg>
  );
}

// the gold frame's corners: a little flourish in each
function Corner({ className }: { className: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className={`absolute ${className}`}>
      <path d="M1 21V9a8 8 0 0 1 8-8h12" fill="none" stroke={GOLD} strokeOpacity="0.7" strokeWidth="1" />
      <circle cx="6" cy="6" r="1.6" fill={GOLD} fillOpacity="0.85" />
    </svg>
  );
}

export default function ChristmasBanner({ name, daysLeft }: LimitedProps) {
  const box = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);

  // the picture: painted once the page is up (its code loads then, not with Home)
  useEffect(() => {
    let gone = false;
    let stop: (() => void) | undefined;
    import("@/engine/themes/christmasBanner").then(({ mountChristmasBanner }) => {
      if (gone || !box.current || !still.current || !live.current) return;
      stop = mountChristmasBanner({ still: still.current, live: live.current, box: box.current });
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  const left = daysLeft === 1 ? "Last day" : `${daysLeft} days left`;

  return (
    <section aria-label="Christmas gifts, for a limited time" className="relative h-[440px] overflow-hidden rounded-xl bg-[#5A0A14] shadow-[0_28px_60px_-30px_rgba(70,8,18,0.75)] sm:h-[400px] lg:h-[240px]">
      {/* the painted night (the baubles on the boughs can be swung and played) */}
      <div ref={box} aria-hidden className="absolute inset-0">
        <canvas ref={still} className="absolute inset-0 size-full" />
        <canvas ref={live} className="absolute inset-0 size-full touch-pan-y" />
      </div>
      {/* a fine gold frame, a flourish in each corner */}
      <div aria-hidden className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#F3CF86]/30">
        <Corner className="-top-px -left-px" />
        <Corner className="-top-px -right-px rotate-90" />
        <Corner className="-right-px -bottom-px rotate-180" />
        <Corner className="-bottom-px -left-px -rotate-90" />
      </div>

      <div className="pointer-events-none relative flex h-full max-w-[560px] flex-col px-7 pt-8 sm:px-12 sm:pt-10 lg:justify-center lg:pt-0">
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: GOLD }}>
          <Star />
          Limited edition
                    <span aria-hidden className="h-3 w-px bg-[#F3CF86]/40" />
          <span className="tracking-[0.14em]">{left}</span>
        </p>
        {/* (in Home's own font, like everything else on it: founder, 4 Dec 2026) */}
        <h2 className="mt-3 text-[26px] leading-[1.12] font-semibold tracking-[-0.02em] text-balance sm:text-[30px]" style={{ color: CREAM }}>
          A snowy night, <span className="block">to send this Christmas</span>
        </h2>
        <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <NewGift name={name} preset={{ start: "ready:christmas-night" }} className={`${BASE} gap-2 bg-[#FFF4E2] text-[#5A0A14] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] hover:bg-white`}>
            <Star className="text-[#C8262E]" />
            Make a Christmas gift
          </NewGift>
          <a href="/g/christmas" target="_blank" rel="noopener" className="rounded text-[15px] font-medium text-[#FFF4E2]/90 underline decoration-[#F3CF86]/60 underline-offset-4 transition-colors hover:text-white hover:decoration-[#F3CF86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3CF86]">
            See one
          </a>
        </div>
      </div>
    </section>
  );
}
