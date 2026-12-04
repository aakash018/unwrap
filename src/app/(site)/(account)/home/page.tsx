// /home: the signed-in home (Claude Design canvas "Unwrap dashboard", look 4;
// founder, 29 Nov 2026). Used once in a while (a gift for an occasion, a
// wedding once), so it isn't a wall of numbers. A short band of soft painted
// lanterns across the top (Banner.tsx; the glass bar on it is the layout's)
// with the greeting and the two ways to start in white; below it, on the
// off-white, white cards: on the left what's happening (Mood.tsx) and yours;
// on the right the special days coming up. On a phone the right side goes
// under. (30 Nov 2026, to look more professional: the band ends above the
// cards, fewer text sizes, and "Start something new" is gone: it repeated the
// two buttons at the top.) In a season, a limited-time banner sits under the
// greeting, above the cards, and the band may have the season's own look
// (components/home/limited: easy to add or pull).

import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Banner from "@/components/home/Banner";
import { limitedNow } from "@/components/home/limited";
import ComingUp from "@/components/home/ComingUp";
import Mood, { type MoodOf } from "@/components/home/Mood";
import MoveDrafts from "@/components/home/MoveDrafts";
import { NotYetProvider } from "@/components/home/NotYet";
import NewGift from "@/components/home/NewGift";
import NewInvitation from "@/components/home/NewInvitation";
import { BELOW_BAND, CARD, HOME_BAND, ON_DARK, ON_DARK_MAIN, PAGE_TITLE } from "@/components/home/styles";
import Yours from "@/components/home/Yours";
import type { Opens } from "@/components/home/YoursMenu";
import type { TemplateId, ThemeId } from "@/engine/page/types";
import { daysBetween, today, weekdayDate } from "@/lib/dates";
import { listProjects, type Listed } from "@/lib/project-store";
import { statusOf, type Gift, type Invitation } from "@/lib/projects";
import { replyTotals } from "@/lib/rsvp-store";
import { listSpecialDays, type SpecialDay } from "@/lib/special-days";
import { requireUser } from "@/lib/user";

export const metadata: Metadata = { title: "Home" };

const WEEK = 7 * 24 * 60 * 60 * 1000;

// The first name, to sign gifts with (a name may be missing: it's the email then).
const firstName = (name: string) => (name.includes("@") ? "" : name.split(" ")[0]);

// A project from the database, as Home shows it.
function asCard(one: Listed, now: string): (Invitation | Gift) & Opens {
  const common = {
    id: one.id,
    title: one.title,
    status: statusOf(one, now),
    edited: today(Date.parse(one.edited)),
    slug: one.slug,
    changed: one.changed,
    opens: one.opens,
    openedToday: one.openedToday,
    lastOpened: one.lastOpened,
    publishedAt: one.publishedAt,
  };
  if (one.kind === "invitation") return { kind: "invitation", ...common, template: one.design as TemplateId, eventDay: one.eventDay };
  return { kind: "gift", ...common, theme: one.design as ThemeId, toName: one.toName, background: one.background };
}

// What the top of Home is about: a live wedding, then a gift opened (or sent)
// this week, else a gentle push to make something (a special day near has no
// card here: Coming up shows it; founder, 2 Dec 2026).
function moodOf(cards: ((Invitation | Gift) & Opens)[], published: Map<string, string | undefined>): MoodOf {
  const now = Date.now();
  const wedding = cards.find((one): one is Invitation & Opens => one.kind === "invitation" && one.status === "live");
  if (wedding) return { kind: "wedding", one: wedding };
  const gifts = cards.filter((one): one is Gift & Opens => one.kind === "gift" && one.status === "live");
  const opened = gifts.filter((one) => one.lastOpened && now - Date.parse(one.lastOpened) < WEEK).sort((a, b) => Date.parse(b.lastOpened!) - Date.parse(a.lastOpened!))[0];
  if (opened) return { kind: "opened", one: opened };
  const sent = gifts.find((one) => !one.opens && now - Date.parse(published.get(one.id) ?? "0") < WEEK);
  if (sent) return { kind: "sent", one: sent };
  return { kind: "start" };
}

// The gift made for each special day that is today (TodayDay.tsx): one for that
// person (by name, as typed in "For"), made or changed in the last month, the
// latest. A gift from last year's birthday doesn't count.
function giftsForToday(days: SpecialDay[], cards: ((Invitation | Gift) & Opens)[], now: string) {
  const sameName = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
  const gifts: Record<string, Gift & Opens> = {};
  for (const day of days.filter((one) => one.inDays === 0)) {
    const gift = cards
      .filter((one): one is Gift & Opens => one.kind === "gift" && sameName(one.toName, day.person) && daysBetween(one.edited, now) <= 30)
      .sort((a, b) => b.edited.localeCompare(a.edited))[0];
    if (gift) gifts[day.id] = gift;
  }
  return gifts;
}

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const user = await requireUser("/home");
  const now = today();
  const [projects, days] = await Promise.all([listProjects(), listSpecialDays()]);
  // (the RSVP totals of published invitations)
  const replies = await replyTotals(projects.filter((one) => one.kind === "invitation" && one.slug).map((one) => one.id));
  const cards = projects.map((one) => ({ ...asCard(one, now), replies: replies.get(one.id) }));
  const mood = moodOf(cards, new Map(projects.map((one) => [one.id, one.publishedAt])));
  const name = firstName(user.name);
  const shown = (await searchParams).banner; // (?banner=christmas: one, before its season)
  const limited = limitedNow(typeof shown === "string" ? shown : undefined);
  const Band = limited?.Band ?? Banner; // (the season's own band, or the lanterns)

  return (
    <NotYetProvider>
      <Band {...HOME_BAND} />
      <main className="mx-auto max-w-[1200px] px-5 pt-9 pb-24 sm:px-8 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-5 text-white">
          <div>
            <p className="text-sm text-white/75">{weekdayDate(now)}</p>
            <h1 className={`mt-1 ${PAGE_TITLE}`}>{name ? `नमस्ते, ${name}` : "नमस्ते"}</h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <NewInvitation className={ON_DARK}>Wedding invitation</NewInvitation>
            <NewGift name={name} className={`${ON_DARK_MAIN} gap-2`}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              New gift
            </NewGift>
          </div>
        </div>

        {limited?.Banner && (
          <div className={`${BELOW_BAND} settle-in`}>
            <limited.Banner name={name} daysLeft={limited.daysLeft} />
          </div>
        )}

        <div className={`${limited?.Banner ? "mt-6" : BELOW_BAND} flex flex-wrap items-start gap-6`}>
          <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-6">
            <MoveDrafts owner={user.id} />
            {/* (settle-in: the cards rise into place one after another, globals.css) */}
            <div className="settle-in" style={{ "--i": 0 } as CSSProperties}>
              <Mood mood={mood} name={name} />
            </div>
            <div className="settle-in" style={{ "--i": 2 } as CSSProperties}>
              <Yours cards={cards} />
            </div>
          </div>
          <aside className={`${CARD} settle-in min-w-0 flex-[1_1_300px]`} style={{ "--i": 1 } as CSSProperties}>
            <ComingUp days={days} name={name} gifts={giftsForToday(days, cards, now)} />
          </aside>
        </div>
      </main>
    </NotYetProvider>
  );
}
