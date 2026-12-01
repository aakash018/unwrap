// Looks shared by Home's buttons, fields and cards (Claude Design canvas
// "Unwrap dashboard", look 4: white cards on a soft off-white). Corners are
// small and the same everywhere (founder, 30 Nov 2026: "the border radius is
// too much"): 12 px for cards and dialogs, 8 px for buttons, fields and pictures.

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine";
const BASE = `inline-flex h-10 cursor-pointer items-center justify-center rounded-lg px-5 text-[15px] font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

export const PRIMARY = `${BASE} bg-ink text-white hover:bg-ink/85`;
export const SECONDARY = `${BASE} border border-line bg-white hover:bg-hover`;
// …on the dark lantern banner at the top of Home
export const ON_DARK = `${BASE} border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20`;
export const ON_DARK_MAIN = `${BASE} bg-white text-[#2a1b2c] hover:bg-white/90`;
export const ROUND = `grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-soft transition-colors hover:bg-ink/5 hover:text-ink ${FOCUS}`;
export const INPUT = `h-11 w-full rounded-lg border border-line bg-white px-3 text-[15px] placeholder:text-soft/70 ${FOCUS}`;

// a white card on Home's off-white
export const CARD = "rounded-xl border border-white/90 bg-cream shadow-[0_20px_50px_-28px_rgba(30,20,50,0.35)]";

// The few text sizes on Home, largest first (founder, 30 Nov 2026: one clear
// order of importance; semibold only for titles):
//   PAGE_TITLE  the greeting
//   CARD_TITLE  the title in the card about what's happening
//   HEADING     every section heading on Home and the details pages
//   then body text (15 px, or 14 in tables and lists) and small text (13 px)
export const PAGE_TITLE = "text-[28px] leading-tight font-semibold tracking-[-0.02em] sm:text-[30px]";
export const CARD_TITLE = "text-[24px] leading-tight font-semibold tracking-[-0.02em]";
export const HEADING = "text-[18px] font-semibold tracking-[-0.015em]";

// Home's lantern band: short, ending above the cards (Banner.tsx)
export const HOME_BAND = { phone: "h-[260px]", desktop: "sm:h-[232px]" };
// …and the space from the greeting down to the cards, so they start below it
export const BELOW_BAND = "mt-[64px] sm:mt-[88px]";
