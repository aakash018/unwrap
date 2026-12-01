// The top of Home, about what's happening (founder, 27 Nov 2026):
//   wedding – an invitation is live: a pulsing Live and days to go; its opens,
//             how many are coming and their meals (the RSVP), See replies
//   opened  – a gift was opened lately: "Soni opened your gift"
//   sent    – a gift is out, not opened yet: waiting, warmly
//   day     – a special day is near: "Soni's birthday is in 9 days" → make something
//   start   – nothing's happening: three ready-made gifts and a push to make one
// Which one is worked out on the server (app/(site)/home/page.tsx).
//
// A white card that rises over the lantern banner at the top of Home (Claude
// Design canvas "Unwrap dashboard", look 4; founder, 29 Nov 2026): the cover
// on the left, then a status line, the title, a sentence, a row of numbers,
// the buttons.
"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { ReadyMadeId, TemplateId, ThemeId } from "@/engine/page/types";
import { fromToday, longDate, today } from "@/lib/dates";
import { detailsUrl, editUrl, READY_MADE, READY_MADE_FOR, repliesUrl, shareUrl, type Gift, type Invitation } from "@/lib/projects";
import type { SpecialDay } from "@/lib/special-days";
import StatusMark from "../StatusMark";
import Cover from "./Cover";
import NewGift from "./NewGift";
import type { Opens } from "./YoursMenu";
import AddDay from "./AddDay";
import { CARD, CARD_PAD, CARD_TITLE, PICTURE, PRIMARY, SECONDARY } from "./styles";

export type MoodOf =
  | { kind: "wedding"; one: Invitation & Opens }
  | { kind: "opened"; one: Gift & Opens }
  | { kind: "sent"; one: Gift & Opens }
  | { kind: "day"; day: SpecialDay }
  | { kind: "start" };

const short = (day: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(`${day}T00:00:00Z`));
const shortIso = (iso: string) => short(today(Date.parse(iso)));
const ago = (iso: string) => {
  const words = fromToday(today(Date.parse(iso)), today());
  return words.charAt(0).toUpperCase() + words.slice(1);
};
const times = (count: number) => `${count} ${count === 1 ? "time" : "times"}`;

// a quiet word after a number: 20 veg, 5 today
const Unit = ({ children }: { children: ReactNode }) => <span className="text-[14px] font-medium tracking-normal text-soft">{children}</span>;

function CopyLink({ kind, slug }: { kind: "gift" | "invitation"; slug: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(new URL(shareUrl(kind, slug), window.location.origin).toString());
        setCopied(true);
      }}
      className={`${PRIMARY} gap-2`}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="5" y="5" width="9" height="9" rx="2" />
        <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
      </svg>
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

type Art = { of: TemplateId | ThemeId | ReadyMadeId; background?: string; label?: string };

// The card: the cover on the left (`art`; none: the words take the whole
// card), then a status line, the title, a sentence, a row of numbers or
// anything else (`below`), the buttons.
function Hero({ art, status, title, words, numbers, below, actions }: { art?: Art; status: ReactNode; title: string; words: ReactNode; numbers?: [string, ReactNode][]; below?: ReactNode; actions: ReactNode }) {
  return (
    <section aria-label={title} className={`${CARD} ${CARD_PAD} flex flex-col gap-6 sm:flex-row sm:gap-7`}>
      {art && (
        <div aria-hidden className={`w-28 shrink-0 self-start ${PICTURE} sm:w-[150px]`}>
          <Cover of={art.of} sizes="150px" background={art.background} label={art.label} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {status}
        <h2 className={`mt-2.5 ${CARD_TITLE}`}>{title}</h2>
        <div className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-pretty text-soft">{words}</div>
        {numbers && (
          // (a plain row, hairlines between: no box around it, founder 30 Nov 2026)
          <dl className="mt-5 flex divide-x divide-line">
            {numbers.map(([label, value]) => (
              <div key={label} className="min-w-0 px-5 first:pl-0 last:pr-0">
                <dt className="text-[13px] whitespace-nowrap text-soft">{label}</dt>
                <dd className="mt-0.5 truncate text-[20px] leading-tight font-semibold tracking-[-0.01em] tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {below}
        <div className="mt-auto flex flex-wrap gap-2.5 pt-5">{actions}</div>
      </div>
    </section>
  );
}

function Edit({ one }: { one: (Gift | Invitation) & Opens }) {
  return (
    <>
      <Link href={editUrl(one.kind, one.id)} prefetch={false} className={`${SECONDARY} max-sm:hidden`}>
        Edit
      </Link>
      <Link href={detailsUrl(one.kind, one.id)} prefetch={false} className={SECONDARY}>
        Details
      </Link>
    </>
  );
}

function dayTitle(day: SpecialDay) {
  const what = day.kind === "birthday" ? `${day.person}'s birthday` : day.kind === "anniversary" ? `Your anniversary with ${day.person}` : day.label || `A special day with ${day.person}`;
  return `${what} ${day.inDays === 0 ? "is today" : day.inDays === 1 ? "is tomorrow" : `is in ${day.inDays} days`}`;
}

export default function Mood({ mood, name }: { mood: MoodOf; name: string }) {
  if (mood.kind === "wedding") {
    const { one } = mood;
    const replies = one.replies ?? { replies: 0, people: 0, veg: 0, nonVeg: 0 };
    return (
      <Hero
        art={{ of: one.template }}
        status={
          <StatusMark tone="live" pulse>
            Live{one.eventDay ? ` · ${longDate(one.eventDay).replace(/ \d{4}$/, "")}, ${fromToday(one.eventDay, today())}` : ""}
          </StatusMark>
        }
        title={one.title}
        words={
          replies.replies
            ? `${replies.replies} ${replies.replies === 1 ? "family has" : "families have"} replied so far. Keep sending the link to guests who haven't.`
            : one.opens
              ? "People are opening it. Their RSVPs will show up here."
              : "Nobody has opened it yet. Send the link to your guests."
        }
        numbers={[
          [
            "Opens",
            <>
              {one.opens}
              {one.openedToday > 0 && <Unit> · {one.openedToday} today</Unit>}
            </>,
          ],
          ["Coming", <>{replies.people}</>],
          [
            "Meals",
            <>
              {replies.veg} <Unit>veg</Unit> · {replies.nonVeg} <Unit>non-veg</Unit>
            </>,
          ],
        ]}
        actions={
          <>
            {one.slug && <CopyLink kind="invitation" slug={one.slug} />}
            <Link href={repliesUrl(one.id)} prefetch={false} className={SECONDARY}>
              See replies
            </Link>
            {/* (the editor is for computers: not on a phone, where it made the buttons wrap) */}
            <Link href={editUrl("invitation", one.id)} prefetch={false} className={`${SECONDARY} max-sm:hidden`}>
              Edit
            </Link>
          </>
        }
      />
    );
  }

  if (mood.kind === "opened") {
    const { one } = mood;
    return (
      <Hero
        art={{ of: one.theme, background: one.background, label: one.title }}
        status={<StatusMark tone="live">Opened · {fromToday(today(Date.parse(one.lastOpened!)), today())}</StatusMark>}
        title={one.toName ? `${one.toName} opened your gift` : "Your gift was opened"}
        words={one.opens > 1 ? `Opened ${times(one.opens)} so far. That was a lovely thing to do.` : "That was a lovely thing to do."}
        numbers={[...(one.publishedAt ? ([["Sent", shortIso(one.publishedAt)]] as [string, string][]) : []), ["Opened", times(one.opens)], ["Last opened", ago(one.lastOpened!)]]}
        actions={
          <>
            <NewGift name={name} className={PRIMARY}>
              Make another
            </NewGift>
            <Edit one={one} />
          </>
        }
      />
    );
  }

  if (mood.kind === "sent") {
    const { one } = mood;
    return (
      <Hero
        art={{ of: one.theme, background: one.background, label: one.title }}
        status={<StatusMark tone="waiting">Sent · not opened yet</StatusMark>}
        title={one.title}
        words={<>It&apos;s waiting for {one.toName || "them"}. You&apos;ll see here the moment it&apos;s opened.</>}
        numbers={[...(one.publishedAt ? ([["Sent", shortIso(one.publishedAt)]] as [string, string][]) : []), ["Opened", "Not yet"], ...(one.toName ? ([["For", one.toName]] as [string, string][]) : [])]}
        actions={
          <>
            {one.slug && <CopyLink kind="gift" slug={one.slug} />}
            <Edit one={one} />
          </>
        }
      />
    );
  }

  if (mood.kind === "day") {
    const { day } = mood;
    const extra = day.turns ? (day.kind === "birthday" ? `${day.person} turns ${day.turns}. ` : day.kind === "anniversary" ? `${day.turns} ${day.turns === 1 ? "year" : "years"} together. ` : "") : "";
    return (
      <Hero
        art={{ of: READY_MADE_FOR[day.kind] }}
        status={<StatusMark tone="quiet">Coming up · {short(day.next)}</StatusMark>}
        title={dayTitle(day)}
        words={<>{extra}Make something they&apos;ll keep.</>}
        actions={
          <NewGift name={name} className={PRIMARY} preset={{ to: day.person, start: `ready:${READY_MADE_FOR[day.kind]}` }}>
            Make something for {day.person}
          </NewGift>
        }
      />
    );
  }

  // Nothing out (founder, 1 Dec 2026: its buttons repeated "New gift" and
  // "Wedding invitation" just above): the three ready-made gifts are the
  // buttons, each opening New gift with it chosen, and one quiet way to
  // remember a day, which brings Home back to life before it comes round.
  return (
    <Hero
      status={<StatusMark tone="quiet">Nothing out right now</StatusMark>}
      title="Who deserves a little surprise?"
      words="Pick one to start. Make it yours in about ten minutes, and they keep it forever."
      actions={
        <AddDay className="group inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-medium text-wine hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
          Remember a birthday or anniversary
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </AddDay>
      }
      below={
        // (as many columns as there are ready-made gifts; two a row on a phone)
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ "--n": READY_MADE.length } as CSSProperties}>
          {READY_MADE.map(({ id, name: title, note }) => (
            <NewGift key={id} name={name} preset={{ start: `ready:${id}` }} className="group cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
              <span className={`block ${PICTURE} transition-transform duration-300 group-hover:-translate-y-1`}>
                <Cover of={id} sizes="(min-width: 640px) 180px, 45vw" />
              </span>
              <span className="mt-3 block text-[14px] leading-snug font-medium">{title}</span>
              <span className="mt-0.5 block text-[13px] text-soft">{note.split(".")[0]}</span>
            </NewGift>
          ))}
        </div>
      }
    />
  );
}
