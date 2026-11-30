// /home: the signed-in home (Claude Design canvas "Unwrap dashboard", look 4;
// founder, 29 Nov 2026). Used once in a while (a gift for an occasion, a
// wedding once), so it isn't a wall of numbers. A band of soft painted
// lanterns across the top (Banner.tsx; the glass bar on it is the layout's),
// the greeting and the two ways to start in white, then white cards rising
// over the band's edge: on the left what's happening (Mood.tsx) and yours; on
// the right the special days coming up and "Start something new". On a phone
// the right side goes under.

import type { Metadata } from "next";
import Banner from "@/components/home/Banner";
import ComingUp from "@/components/home/ComingUp";
import Mood, { type MoodOf } from "@/components/home/Mood";
import MoveDrafts from "@/components/home/MoveDrafts";
import { NotYetProvider } from "@/components/home/NotYet";
import NewGift from "@/components/home/NewGift";
import NewInvitation from "@/components/home/NewInvitation";
import StartBanners from "@/components/home/StartBanners";
import { CARD, ON_DARK, ON_DARK_MAIN } from "@/components/home/styles";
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
const SOON = 30; // days: a special day this close is the top of Home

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
// this week, then a special day near, else a gentle push to make something.
function moodOf(cards: ((Invitation | Gift) & Opens)[], published: Map<string, string | undefined>, days: SpecialDay[]): MoodOf {
  const now = Date.now();
  const wedding = cards.find((one): one is Invitation & Opens => one.kind === "invitation" && one.status === "live");
  if (wedding) return { kind: "wedding", one: wedding };
  const gifts = cards.filter((one): one is Gift & Opens => one.kind === "gift" && one.status === "live");
  const opened = gifts.filter((one) => one.lastOpened && now - Date.parse(one.lastOpened) < WEEK).sort((a, b) => Date.parse(b.lastOpened!) - Date.parse(a.lastOpened!))[0];
  if (opened) return { kind: "opened", one: opened };
  const sent = gifts.find((one) => !one.opens && now - Date.parse(published.get(one.id) ?? "0") < WEEK);
  if (sent) return { kind: "sent", one: sent };
  if (days[0] && days[0].inDays <= SOON) return { kind: "day", day: days[0] };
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

export default async function HomePage() {
  const user = await requireUser("/home");
  const now = today();
  const [projects, days] = await Promise.all([listProjects(), listSpecialDays()]);
  // (the RSVP totals of published invitations)
  const replies = await replyTotals(projects.filter((one) => one.kind === "invitation" && one.slug).map((one) => one.id));
  const cards = projects.map((one) => ({ ...asCard(one, now), replies: replies.get(one.id) }));
  const mood = moodOf(cards, new Map(projects.map((one) => [one.id, one.publishedAt])), days);
  const name = firstName(user.name);

  return (
    <NotYetProvider>
      <Banner />
      <main className="mx-auto max-w-[1200px] px-5 pt-9 pb-24 sm:px-8 sm:pt-11">
        <div className="flex flex-wrap items-end justify-between gap-5 text-white">
          <div>
            <p className="text-sm text-white/75">{weekdayDate(now)}</p>
            <h1 className="mt-1.5 text-[32px] leading-tight font-semibold tracking-[-0.025em] sm:text-[40px]">{name ? `नमस्ते, ${name}` : "नमस्ते"}</h1>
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

        <div className="mt-8 flex flex-wrap items-start gap-6 sm:mt-16">
          <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-6">
            <MoveDrafts owner={user.id} />
            <Mood mood={mood} name={name} />
            <Yours cards={cards} />
          </div>
          {/* (one card for both: fewer boxes) */}
          <aside className={`${CARD} min-w-0 flex-[1_1_300px]`}>
            <ComingUp days={days} name={name} gifts={giftsForToday(days, cards, now)} />
            <StartBanners name={name} />
          </aside>
        </div>
      </main>
    </NotYetProvider>
  );
}
