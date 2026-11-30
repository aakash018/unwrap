// The page of one gift or invitation (app/(site)/gifts/[id] and
// app/(site)/invitations/[id]; founder, 29 Nov 2026: "a separate page …
// status, analytics, and for a wedding how many viewed, RSVPs, blessings").
// Same lantern band as Home (the glass bar is the (account) layout's).
//
//   on the band   how it is (StatusMark), its name, what it is, the buttons
//   left card     its cover and the facts (for, the day, published, edited…)
//   right card    how it's going: the numbers in one plain row, the opens
//                 chart (only once there's enough to read: 5+ opens on 3+
//                 days), and what happened, newest first (opens grouped by
//                 day, replies, blessings)
//   under it, an invitation's blessings; then, full width, its RSVP card
//   (Replies.tsx)
// Before it's published: what publishing will show here.
//
// Kept plain on purpose (founder, 29 Nov 2026, after "what makes a website look
// AI generated"): no tiles of numbers, no pills, no chart of nothing.

import Link from "next/link";
import type { ReactNode } from "react";
import StatusMark, { type Tone } from "@/components/StatusMark";
import Banner from "@/components/home/Banner";
import Cover from "@/components/home/Cover";
import Replies from "@/components/home/Replies";
import { CARD, HEADING } from "@/components/home/styles";
import { fromToday, longDate, today } from "@/lib/dates";
import type { Details } from "@/lib/project-details";
import { templateName, themeName } from "@/lib/projects";
import { totalsOf } from "@/lib/rsvps";
import DetailActions from "./DetailActions";
import OpensChart from "./OpensChart";

const time = (iso: string) => new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(Date.parse(iso));
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(Date.parse(iso));
const dayOf = (iso: string) => longDate(today(Date.parse(iso)));
const ago = (iso: string) => {
  const words = fromToday(today(Date.parse(iso)), today());
  return words.charAt(0).toUpperCase() + words.slice(1);
};
const times = (n: number) => `${n} ${n === 1 ? "time" : "times"}`;

function statusOf(d: Details): { tone: Tone; words: string } {
  if (d.status === "draft") return { tone: "quiet", words: "Draft · not published" };
  if (d.status === "past") return { tone: "quiet", words: "Ended" };
  if (d.kind === "invitation") return { tone: "live", words: `Live${d.eventDay ? ` · the wedding is ${fromToday(d.eventDay, today())}` : ""}` };
  return d.opens.total ? { tone: "live", words: `Opened · ${fromToday(today(Date.parse(d.opens.last!)), today())}` } : { tone: "waiting", words: "Sent · not opened yet" };
}

// one number in the plain row at the top of "How it's going"
function Figure({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-soft">{label}</dt>
      <dd className="mt-0.5 text-[26px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">{value}</dd>
      {note && <dd className="text-[13px] text-soft">{note}</dd>}
    </div>
  );
}

type Event = { at: string; kind: "open" | "reply" | "blessing"; words: string };
const DOTS = { open: "bg-soft/40", reply: "bg-leaf", blessing: "bg-[#c99a4b]" };

// what happened, newest first: one line per day of opens, each reply, each blessing
function eventsOf(d: Details): Event[] {
  const byDay = new Map<string, string[]>();
  for (const at of d.opens.recent) byDay.set(today(Date.parse(at)), [...(byDay.get(today(Date.parse(at))) ?? []), at]);
  const opens = [...byDay.values()].map((list) => ({ at: list[0], kind: "open" as const, words: list.length > 1 ? `Opened ${times(list.length)}` : "Opened" }));
  const replies = d.replies.map((one) => {
    const people = Math.max(0, ...one.answers.map((a) => a.count));
    return { at: one.updated, kind: "reply" as const, words: `${one.name} replied: ${people ? `${people} coming` : "can't come"}` };
  });
  const blessings = d.blessings.map((one) => ({ at: one.at, kind: "blessing" as const, words: `${one.name} sent a blessing` }));
  return [...opens, ...replies, ...blessings].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 8);
}

export default function DetailsPage({ details }: { details: Details }) {
  const d = details;
  const published = d.status !== "draft";
  const isInvite = d.kind === "invitation";
  const totals = totalsOf(d.replies);
  const status = statusOf(d);
  const what = isInvite
    ? `Wedding invitation · ${templateName(d.design as never)}`
    : d.toName
      ? `A gift for ${d.toName} · ${themeName(d.design as never)}`
      : `A gift · ${themeName(d.design as never)}`;
  const daysWithOpens = d.opens.days.filter((one) => one.count).length;
  const showChart = d.opens.total >= 5 && daysWithOpens >= 3;
  const events = eventsOf(d);

  const facts: [string, ReactNode][] = [
    ...(d.toName ? ([["For", d.toName]] as [string, ReactNode][]) : []),
    ...(d.eventDay ? ([["Wedding", `${longDate(d.eventDay)} · ${fromToday(d.eventDay, today())}`]] as [string, ReactNode][]) : []),
    ["Published", d.publishedAt ? dayOf(d.publishedAt) : "Not yet"],
    ["Last edited", `${ago(d.editedAt)}${d.changed ? " · not published yet" : ""}`],
    ["Made", dayOf(d.createdAt)],
    ...(d.slug
      ? ([
          [
            "Link",
            <span key="link" className="font-mono text-[13px]">
              /{isInvite ? "i" : "g"}/{d.slug}
            </span>,
          ],
        ] as [string, ReactNode][])
      : []),
  ];

  return (
    <>
      <Banner phone="h-[440px]" />
      <main className="mx-auto max-w-[1200px] px-5 pt-8 pb-24 sm:px-8 sm:pt-10">
        <div className="text-white">
          <Link href="/home" className="text-sm text-white/75 hover:text-white">
            ← Home
          </Link>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-0">
              <StatusMark tone={status.tone} pulse={isInvite && status.tone === "live"} onDark>
                {status.words}
              </StatusMark>
              <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.025em] sm:text-[40px]">{d.title}</h1>
              <p className="mt-1 text-[15px] text-white/75">{what}</p>
            </div>
            <DetailActions kind={d.kind} id={d.id} title={d.title} slug={d.slug} changed={d.changed} status={d.status} person={d.toName} />
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:mt-12 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* the cover and the facts */}
          <aside className={`${CARD} self-start p-5 sm:p-6`}>
            <div className="mx-auto w-36 overflow-hidden rounded-xl shadow-[0_16px_32px_-18px_rgba(0,0,0,0.55)] lg:w-full lg:max-w-[180px]">
              <Cover of={d.design} sizes="200px" background={d.background} label={d.title} />
            </div>
            <dl className="mt-6 divide-y divide-line">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-soft">{label}</dt>
                  <dd className="min-w-0 truncate text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>

          {/* how it's going, and a wedding's blessings under it */}
          <div className="flex min-w-0 flex-col gap-6">
            <section aria-label="How it's going" className={`${CARD} px-5 pt-5 pb-6 sm:px-6`}>
              <h2 className={HEADING}>How it&apos;s going</h2>
              {published ? (
                <>
                  <dl className={`mt-4 grid gap-x-6 gap-y-4 ${isInvite ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3"}`}>
                    <Figure label="Opened" value={times(d.opens.total)} note={d.opens.today ? `${d.opens.today} today` : undefined} />
                    {isInvite ? (
                      <>
                        <Figure label="Replied" value={totals.replies} note={totals.replies ? `${totals.veg} veg · ${totals.nonVeg} non-veg` : undefined} />
                        <Figure label="Coming" value={totals.people} />
                        <Figure label="Blessings" value={d.blessings.length} />
                      </>
                    ) : (
                      <>
                        <Figure label="Last opened" value={d.opens.last ? ago(d.opens.last) : "Not yet"} note={d.opens.last ? `at ${time(d.opens.last)}` : undefined} />
                        {d.opens.total > 1 && <Figure label="First opened" value={ago(d.opens.first!)} note={`at ${time(d.opens.first!)}`} />}
                      </>
                    )}
                  </dl>

                  {showChart && (
                    <div className="mt-7 border-t border-line pt-5">
                      <div className="mb-3 flex items-baseline justify-between">
                        <h3 className="text-[14px] font-medium">Opens each day</h3>
                        <span className="text-[13px] text-soft">Last 30 days</span>
                      </div>
                      <OpensChart days={d.opens.days} />
                    </div>
                  )}

                  <div className="mt-7 border-t border-line pt-5">
                    <h3 className="text-[14px] font-medium">What happened</h3>
                    {events.length ? (
                      <ol className="mt-2">
                        {events.map((one, i) => (
                          <li key={i} className="flex items-center gap-3 py-2 text-[14px]">
                            <span aria-hidden className={`size-2 shrink-0 rounded-full ${DOTS[one.kind]}`} />
                            <span className="min-w-0 flex-1 truncate">{one.words}</span>
                            <span className="shrink-0 text-[13px] text-soft">{when(one.at)}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-2 text-[14px] text-soft">Nothing yet. When someone opens the link, it shows up here.</p>
                    )}
                  </div>
                </>
              ) : (
                <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-soft">
                  Not published yet. Publish it to get its link; then you&apos;ll see here when it&apos;s opened{isInvite ? ", every RSVP, and the blessings guests send" : ""}.
                </p>
              )}
            </section>
            {published && isInvite && (
              <section aria-label="Blessings" className={`${CARD} px-5 pt-5 pb-4 sm:px-6`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className={HEADING}>Blessings</h2>
                  {d.blessings.length > 0 && <span className="text-[13px] text-soft">{d.blessings.length}</span>}
                </div>
                {d.blessings.length ? (
                  <ul className="mt-2 grid gap-x-10 sm:grid-cols-2">
                    {d.blessings.map((one) => (
                      <li key={one.id} className="border-b border-line py-3.5">
                        <p className="text-[15px] leading-relaxed">“{one.message}”</p>
                        <p className="mt-1 text-[13px] text-soft">
                          <span className="font-medium text-ink">{one.name}</span> · {when(one.at)}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 pb-3 text-[14px] leading-relaxed text-soft">Guests can light a lantern with a blessing at the end of the invitation. Theirs are kept here.</p>
                )}
              </section>
            )}
          </div>
        </div>

        {published && isInvite && (
          <div className="mt-6">
            <Replies replies={d.replies} ceremonies={d.ceremonies} title={d.title} slug={d.slug} />
          </div>
        )}
      </main>
    </>
  );
}
