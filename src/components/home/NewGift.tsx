// "New gift": say who it's for, choose a ready-made gift (a row of cards,
// each named only by its occasion, a tick on the chosen one) or, folded away under
// "Or start blank on a theme", just a theme; and start. (Founder, 4 Dec 2026:
// with more themes it looked cluttered, and every theme but Plain already has
// a ready-made on it, so the themes no longer show by default; a seasonal
// one wears its end date as an ornament, like on Home.) Laid
// out like the new invitation box (Claude Design canvas "Unwrap dashboard").
// Its button can be anything (`children`, `className`), and it can open with
// who it's for and what to start from already chosen (`preset`: "Make
// something for Soni" for a birthday on Home).
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { startProgress, stopProgress } from "@/components/PageProgress";
import { useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { COVERS } from "@/covers";
import type { ReadyMadeId, ThemeId } from "@/engine/page/types";
import { startProject } from "@/app/projects/actions";
import { editUrl, READY_MADE, THEMES } from "@/lib/projects";
import { startableNow } from "@/engine/page/seasons";
import SeasonOrnament from "./limited/SeasonOrnament";
import Dialog, { DialogFooter } from "./Dialog";
import { INPUT, PRIMARY } from "./styles";

// the card around a choice: a dark border once it's chosen
const CHOICE =
  "block h-full rounded-[10px] border border-line/80 bg-white p-1.5 transition-shadow peer-checked:border-ink peer-checked:shadow-[0_0_0_1px_var(--color-ink)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-wine";
const LABEL = "mb-2 block text-[13px] font-medium";

function Tick() {
  return (
    <span aria-hidden className="absolute top-3 right-3 hidden size-6 place-items-center rounded-full bg-ink shadow-[0_0_0_2px_white] peer-checked:grid">
      <svg width="12" height="12" viewBox="0 0 12 12">
        <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

// "Love. Roses to unwrap, …" → "Love"
const occasion = (note: string) => note.split(".")[0];

type Props = { name: string; children?: ReactNode; className?: string; preset?: { to?: string; start?: string } };

export default function NewGift({ name, children, className, preset }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [state, setState] = useState<"" | "starting" | "failed">("");

  const start = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const word = (field: string) => String(form.get(field) ?? "").trim();
    const toName = word("to");
    const [from, choice] = word("start").split(":"); // "ready:love-sky" or "theme:love"
    setState("starting");
    startProgress(); // (now, not once it's made: making it takes a moment)
    try {
      const { startGift } = await import("@/engine/templates/start");
      const names = { toName, fromName: word("from") };
      const gift = from === "ready" ? startGift({ readyMadeId: choice as ReadyMadeId, ...names }) : startGift({ theme: choice as ThemeId, ...names });
      const made = await startProject(gift);
      if (!made.ok) {
        stopProgress();
        return setState("failed");
      }
      router.push(editUrl("gift", made.id));
    } catch (problem) {
      console.error("The gift wasn't made:", problem);
      stopProgress();
      setState("failed");
    }
  };

  return (
    <>
      <button type="button" onClick={() => box.current?.showModal()} className={className ?? PRIMARY}>
        {children ?? "New gift"}
      </button>
      <Dialog ref={box} title="New gift" note="Who it's for, and where to start. You can change everything later." wide>
        <form onSubmit={start}>
          <div className="px-6 pt-6 pb-7 sm:px-7">
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className={LABEL}>For</span>
                <input name="to" placeholder="Soni" maxLength={60} autoComplete="off" defaultValue={preset?.to} className={INPUT} />
              </label>
              <label>
                <span className={LABEL}>From</span>
                <input name="from" maxLength={60} autoComplete="off" defaultValue={name} className={INPUT} />
              </label>
            </div>

            <fieldset className="mt-6">
              <legend className={LABEL}>Start from a ready-made gift</legend>
              {/* (one row on a computer; with more than fit, it scrolls sideways) */}
              <div className="-mx-1 grid grid-cols-2 gap-2.5 px-1 pt-1 pb-2 sm:grid-flow-col sm:auto-cols-[minmax(108px,1fr)] sm:grid-cols-none sm:gap-3 sm:overflow-x-auto">
                {startableNow(READY_MADE).map(({ id, name, note, season }, i) => (
                  <label key={id} className="group relative cursor-pointer">
                    <input type="radio" name="start" value={`ready:${id}`} defaultChecked={preset?.start ? preset.start === `ready:${id}` : i === 0} className="peer sr-only" />
                    <span className={CHOICE}>
                      <span className="relative block h-24 overflow-hidden rounded-md sm:h-32">
                        {COVERS[id] && <Image src={COVERS[id]} alt="" fill sizes="14rem" placeholder="blur" className="object-cover object-[center_40%] transition-transform duration-500 group-hover:scale-[1.03]" />}
                      </span>
                      <span className="block truncate px-1.5 pt-2 pb-1 text-sm leading-snug font-semibold sm:px-2" title={name}>
                        {occasion(note)}
                      </span>
                    </span>
                    {season && (
                      <span className="pointer-events-none absolute top-1.5 left-1.5 block h-24 w-[calc(100%-12px)] sm:h-32">
                        <SeasonOrnament season={season} small />
                      </span>
                    )}
                    <Tick />
                  </label>
                ))}
              </div>
            </fieldset>

            {/* the themes, folded away: every one but Plain has a ready-made above */}
            <details className="group/themes mt-4" open={preset?.start?.startsWith("theme:")}>
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded text-[13px] font-medium text-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine [&::-webkit-details-marker]:hidden">
                Or start blank on a theme
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className="transition-transform group-open/themes:rotate-90">
                  <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <fieldset className="mt-3">
                <legend className="sr-only">A theme to start blank on</legend>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ "--n": startableNow(THEMES).length } as CSSProperties}>
                  {startableNow(THEMES).map(({ id, name }) => (
                    <label key={id} className="group relative cursor-pointer">
                      <input type="radio" name="start" value={`theme:${id}`} defaultChecked={preset?.start === `theme:${id}`} className="peer sr-only" />
                      <span className={`${CHOICE} rounded-lg! p-1!`}>
                        <span className="relative block h-10 overflow-hidden rounded-md bg-[#fbf7f0] ring-1 ring-ink/5 ring-inset">
                          {COVERS[id] && <Image src={COVERS[id]} alt="" fill sizes="8rem" className="object-cover object-[center_30%]" />}
                        </span>
                        <span className="block truncate px-1 pt-1 text-center text-xs font-medium">{name}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </details>
          </div>

          <DialogFooter note="Saved as a draft until you send it." problem={state === "failed" ? "That didn't work. Please try again." : undefined}>
            <button type="submit" disabled={state === "starting"} className={PRIMARY}>
              {state === "starting" ? "Starting…" : "Start gift"}
            </button>
          </DialogFooter>
        </form>
      </Dialog>
    </>
  );
}
