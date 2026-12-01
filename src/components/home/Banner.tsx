// The band across the top of Home (and the Replies page): deep plum with the
// wedding invitation's painted sky lanterns, softened (a little blurred and
// dim), and a fine paper grain. No colour gradients (founder, 29 Nov 2026:
// they "look AI generated"). The glass bar, the greeting and the top of the
// first cards sit on it (Claude Design canvas "Unwrap dashboard", look 4).

import Image from "next/image";
import { COVERS } from "@/covers";

// (`phone`, `desktop`: its height, as Tailwind classes. Home's is short: only the
// bar and the greeting sit on it, the cards start below on the off-white;
// founder, 30 Nov 2026: the cards cut by the band's edge looked unprofessional.)
export default function Banner({ phone = "h-[340px]", desktop = "sm:h-[368px]" }: { phone?: string; desktop?: string }) {
  const lanterns = COVERS["hindu-wedding"];
  return (
    <div aria-hidden data-band className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden bg-[#2a1b2c] ${desktop} ${phone}`}>
      {lanterns && <Image src={lanterns} alt="" fill priority sizes="100vw" className="scale-105 object-cover object-[center_2%] opacity-60 mix-blend-screen blur-[3px]" />}
      <svg className="absolute inset-0 size-full opacity-[0.16] mix-blend-soft-light">
        <filter id="banner-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#banner-grain)" />
      </svg>
    </div>
  );
}
