// The app's name: "unwrap" and कोसेली ("a gift" in Nepali) after it, lighter
// (founder, 29 Nov 2026: the app is "Unwrap कोसेली"). `light`: white, on
// Home's dark banner.
//
// Every time a page loads (refreshes too; founder, 30 Nov 2026) a little gift box
// pops in, its lid flies off, the letters leap out of it one at a time, last
// letter first (`--j`: 0 for "p"), each landing in its place (`--from`: how
// far it is from the box), then the box takes a bow and shrinks away while
// कोसेली writes itself in from left to right. The steps
// are CSS (`.logo-intro` in app/(site)/globals.css). A small script in the
// site's layout marks <html data-logo-seen> once कोसेली has finished (its
// animation's end, not a timer: the logo can arrive late), so moving between
// pages inside the app doesn't replay it.

import type { CSSProperties } from "react";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`logo-intro relative inline-flex items-baseline gap-1.5 leading-none ${light ? "text-white" : "text-ink"}`}>
      {/* the gift it comes out of, just left of the word (gone once it has played) */}
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="box absolute -bottom-0.5 -left-[30px] overflow-visible">
        <rect x="4" y="11" width="14" height="8.5" rx="1.6" />
        <path d="M11 11v8.5" />
        <g className="lid">
          <rect x="3" y="8" width="16" height="3.2" rx="1" />
          <path d="M11 8c-1.2-2.3-4.3-2.6-4-0.6.2 1 2.4.9 4 .6zM11 8c1.2-2.3 4.3-2.6 4-0.6-.2 1-2.4.9-4 .6z" />
        </g>
      </svg>
      <span className="text-[22px] font-semibold tracking-[-0.04em]" aria-label="unwrap">
        {Array.from("unwrap").map((letter, i) => (
          <span key={i} aria-hidden className="letter" style={{ "--j": 5 - i, "--from": `${-25 - i * 12}px` } as CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
      <span className={`koseli text-[17px] font-medium ${light ? "text-white/75" : "text-wine"}`}>कोसेली</span>
    </span>
  );
}
