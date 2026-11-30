// How a gift or invitation is, written the same way everywhere (Home's card,
// the Yours table, its own page): a small dot and the words, in the status's
// colour; no pill around it (founder, 29 Nov 2026: labels as pills are an "AI
// generated" tell). One colour per meaning:
//   live     green  – people can open it, or it was opened
//   waiting  amber  – sent, not opened yet
//   quiet    grey   – a draft, or ended
// `onDark`: lighter shades of the same colours, for the lantern band.

import type { ReactNode } from "react";

export type Tone = "live" | "waiting" | "quiet";

const ON_LIGHT: Record<Tone, string> = { live: "text-leaf", waiting: "text-[#9a5b12]", quiet: "text-soft" };
const ON_DARK: Record<Tone, string> = { live: "text-[#8fdcb0]", waiting: "text-[#f0c27a]", quiet: "text-white/70" };

export default function StatusMark({ tone, pulse = false, onDark = false, children }: { tone: Tone; pulse?: boolean; onDark?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap ${(onDark ? ON_DARK : ON_LIGHT)[tone]}`}>
      <span className="relative flex size-2" aria-hidden>
        {pulse && <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-50" />}
        <span className="relative inline-flex size-2 rounded-full bg-current" />
      </span>
      {children}
    </span>
  );
}
