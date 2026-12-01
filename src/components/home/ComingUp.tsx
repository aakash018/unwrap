// The special days you've asked to remember, the next first, in a card in
// Home's side column: a small calendar date, whose, which day, how soon.
// "Add" opens a small box (AddDay.tsx: a name, what kind, the date). Each can be
// forgotten again (its × shows on hover). A day that is today comes first, with
// a button to make a gift for it, then to send it (TodayDay.tsx; `gifts`: the
// gift for each of today's days, by the day's id). (lib/special-days.ts)
"use client";

import { useRouter } from "next/navigation";
import { forgetDay } from "@/app/projects/special-days";
import { longDate } from "@/lib/dates";
import type { Gift } from "@/lib/projects";
import type { SpecialDay } from "@/lib/special-days";
import AddDay, { KIND_NAMES } from "./AddDay";
import Icon from "./Icon";
import { CARD_PAD, HEADING, SECONDARY } from "./styles";
import TodayDay from "./TodayDay";
import type { Opens } from "./YoursMenu";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const soon = (days: number) => (days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`);

export default function ComingUp({ days, name, gifts }: { days: SpecialDay[]; name: string; gifts: Record<string, Gift & Opens> }) {
  const router = useRouter();

  const forget = async (day: SpecialDay) => {
    if (!window.confirm(`Stop remembering ${day.person}'s ${KIND_NAMES[day.kind].toLowerCase()}?`)) return;
    await forgetDay(day.id);
    router.refresh();
  };

  return (
    <section aria-label="Coming up" className={`${CARD_PAD} pb-3 sm:pb-4`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={HEADING}>Coming up</h2>
        <AddDay className={`${SECONDARY} h-8 gap-1.5 px-2.5 text-[13px]`}>
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden>
            <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          Add
        </AddDay>
      </div>

      {days.length ? (
        <ul className="-mx-2 mt-3">
          {days
            .filter((day) => day.inDays === 0)
            .map((day) => (
              <TodayDay key={day.id} day={day} name={name} gift={gifts[day.id]} onForget={() => forget(day)} />
            ))}
          {days
            .filter((day) => day.inDays > 0)
            .slice(0, 5)
            .map((day, i) => (
              <li key={day.id} className={`group flex items-center gap-3 rounded-lg p-2 hover:bg-hover ${i === 0 && days[0].inDays === 0 ? "mt-3" : ""}`}>
                <span aria-hidden className="flex h-[46px] w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-line/80 bg-white">
                  <span className="text-[10px] leading-none font-semibold tracking-[0.06em] text-soft uppercase">{MONTH.format(Date.parse(`${day.next}T00:00:00Z`))}</span>
                  <span className="mt-[3px] text-[17px] leading-none font-semibold">{Number(day.next.slice(8))}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{day.person}</span>
                  <span className="block truncate text-[13px] text-soft">
                    {day.kind === "day" ? day.label || "Special day" : KIND_NAMES[day.kind]}
                    {day.turns ? (day.kind === "birthday" ? ` · turns ${day.turns}` : day.kind === "anniversary" ? ` · ${day.turns} ${day.turns === 1 ? "year" : "years"}` : "") : ""}
                    <span className="sr-only">, {longDate(day.next)}</span>
                  </span>
                </span>
                <span className={`shrink-0 text-[13px] whitespace-nowrap group-hover:hidden group-focus-within:hidden ${day.inDays <= 14 ? "font-medium text-wine" : "text-soft"}`}>{soon(day.inDays)}</span>
                <button type="button" onClick={() => forget(day)} aria-label={`Forget ${day.person}'s day`} className="hidden size-7 shrink-0 cursor-pointer place-items-center rounded-md text-soft group-hover:grid group-focus-within:grid hover:bg-ink/5 hover:text-ink">
                  <Icon name="close" size={14} />
                </button>
              </li>
            ))}
        </ul>
      ) : (
        <p className="mt-2 pb-2 text-sm leading-relaxed text-soft">Add birthdays and anniversaries, and they&apos;ll show up here before they come round.</p>
      )}

    </section>
  );
}
