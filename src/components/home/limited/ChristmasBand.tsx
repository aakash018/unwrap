// Home's top band at Christmas (Christmas season only: index.ts), in place of
// the lantern band (Banner.tsx), with the same heights and the same calm: a
// deep wine-red night with soft fairy lights out of focus and a little snow
// (engine/themes/christmasBand.js). Just a touch (founder, 4 Dec 2026).
"use client";

import { useEffect, useRef } from "react";
import type { BandProps } from ".";

export default function ChristmasBand({ phone = "h-[340px]", desktop = "sm:h-[368px]" }: BandProps) {
  const box = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);

  // painted once the page is up (its code loads then, not with Home)
  useEffect(() => {
    let gone = false;
    let stop: (() => void) | undefined;
    import("@/engine/themes/christmasBand").then(({ mountChristmasBand }) => {
      if (gone || !box.current || !still.current || !live.current) return;
      stop = mountChristmasBand({ still: still.current, live: live.current, box: box.current });
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  // (the deep red shows until it's painted)
  return (
    <div ref={box} aria-hidden data-band className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden bg-[#3C0C15] ${desktop} ${phone}`}>
      <canvas ref={still} className="absolute inset-0 size-full" />
      <canvas ref={live} className="absolute inset-0 size-full" />
    </div>
  );
}
