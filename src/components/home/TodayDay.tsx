// A special day that is today, at the top of "Coming up" (ComingUp.tsx), made
// to be acted on (founder, 30 Nov 2026: "push them to make a gift", then
// "once made, ask to publish and send"). It follows the gift for that person
// (`gift`, found by name on Home: home/page.tsx), one step at a time:
//   none            – the ready-made that fits the day, "Make a gift for Soni"
//                     (New gift opens with the name and that ready-made chosen)
//   draft           – its own cover, "Publish and send" (the Publish box: a code,
//                     then the link to copy), Edit · Preview under it
//   changed since   – "Publish changes", so they see the latest
//   sent            – amber "Not opened yet", Copy link again
//   opened          – green "Opened", Details
// No box around it (it's already inside a card): a hairline parts it from the rest.
"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { detailsUrl, editUrl, previewUrl, READY_MADE, READY_MADE_FOR, shareUrl, type Gift } from "@/lib/projects";
import type { SpecialDay } from "@/lib/special-days";
import StatusMark from "../StatusMark";
import Cover from "./Cover";
import Icon from "./Icon";
import NewGift from "./NewGift";
import Publish from "./Publish";
import { PRIMARY, SECONDARY } from "./styles";
import { statusOf, type Opens } from "./YoursMenu";

// "Soni's birthday", "Your anniversary with Prabin", "The day we met"
function whatDay(day: SpecialDay) {
  if (day.kind === "birthday") return `${day.person}'s birthday`;
  if (day.kind === "anniversary") return `Your anniversary with ${day.person}`;
  return day.label || `A special day with ${day.person}`;
}

// "Turns 27. ", "3 years together. "
function years(day: SpecialDay) {
  if (!day.turns) return "";
  if (day.kind === "birthday") return `Turns ${day.turns}. `;
  if (day.kind === "anniversary") return `${day.turns} ${day.turns === 1 ? "year" : "years"} together. `;
  return "";
}

const LINK = "underline decoration-line underline-offset-4 hover:text-ink hover:decoration-current";
const WIDE = "mt-4 w-full gap-2";

// the small words under the button, centred
const Under = ({ children }: { children: ReactNode }) => <p className="mt-2.5 text-center text-xs text-soft">{children}</p>;

const CopyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <rect x="5" y="5" width="9" height="9" rx="2" />
    <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
  </svg>
);

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
    <path d="M14 2 7 9M14 2l-4.5 12L7 9 2 6.5 14 2Z" />
  </svg>
);

type Props = { day: SpecialDay; name: string; gift?: Gift & Opens; onForget: () => void };

export default function TodayDay({ day, name, gift, onForget }: Props) {
  const publishBox = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const readyMade = READY_MADE_FOR[day.kind];
  const readyName = READY_MADE.find((one) => one.id === readyMade)?.name;
  const status = gift && statusOf(gift);

  const copy = async () => {
    await navigator.clipboard.writeText(new URL(shareUrl("gift", gift!.slug!), window.location.origin).toString());
    setCopied(true);
  };

  // what it says under the day's name, and what to do now
  let words: ReactNode;
  let next: ReactNode;
  if (!gift) {
    words = `${years(day)}A little gift from you would make their day.`;
    next = (
      <>
        <NewGift name={name} className={`${PRIMARY} ${WIDE}`} preset={{ to: day.person, start: `ready:${readyMade}` }}>
          <Icon name="gift" size={16} />
          Make a gift for {day.person}
        </NewGift>
        {readyName && <Under>Starts from &ldquo;{readyName}&rdquo;</Under>}
      </>
    );
  } else if (!gift.slug) {
    words = `Your gift is ready. Publish it and send ${day.person} the link today.`;
    next = (
      <>
        <button type="button" onClick={() => publishBox.current?.showModal()} className={`${PRIMARY} ${WIDE}`}>
          <SendIcon />
          Publish and send
        </button>
        <Under>
          <Link href={editUrl("gift", gift.id)} prefetch={false} className={LINK}>
            Edit
          </Link>
          <span aria-hidden className="mx-2">
            ·
          </span>
          <Link href={previewUrl("gift", gift.id)} prefetch={false} target="_blank" className={LINK}>
            Preview
          </Link>
        </Under>
      </>
    );
  } else if (gift.changed) {
    words = `You've changed it since you sent it. Publish the changes so ${day.person} sees the latest.`;
    next = (
      <button type="button" onClick={() => publishBox.current?.showModal()} className={`${PRIMARY} ${WIDE}`}>
        <SendIcon />
        Publish changes
      </button>
    );
  } else if (!gift.opens) {
    words = `Sent. You'll see here the moment ${day.person} opens it.`;
    next = (
      <button type="button" onClick={copy} className={`${SECONDARY} ${WIDE}`}>
        <CopyIcon />
        {copied ? "Copied" : "Copy the link again"}
      </button>
    );
  } else {
    words = `${day.person} opened your gift. That was a lovely thing to do.`;
    next = (
      <Link href={detailsUrl("gift", gift.id)} prefetch={false} className={`${SECONDARY} ${WIDE}`}>
        Details
      </Link>
    );
  }

  return (
    <li className="group relative border-b border-line px-2 pt-2 pb-5">
      <div className="flex gap-4">
        <div aria-hidden className="w-[68px] shrink-0 -rotate-2 self-start overflow-hidden rounded-lg shadow-[0_14px_26px_-14px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:rotate-0">
          {gift ? <Cover of={gift.theme} sizes="68px" background={gift.background} label={gift.title} /> : <Cover of={readyMade} sizes="68px" />}
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[13px] font-semibold text-wine">Today</p>
          <p className="mt-1 text-[17px] leading-snug font-semibold tracking-[-0.01em] text-balance">{whatDay(day)}</p>
          {status && (
            <p className="mt-1.5">
              {!gift.slug ? (
                <StatusMark tone="quiet">Draft · not sent yet</StatusMark>
              ) : gift.changed ? (
                <StatusMark tone="waiting">Sent · changes not sent yet</StatusMark>
              ) : (
                <StatusMark tone={status.tone}>{status.words}</StatusMark>
              )}
            </p>
          )}
          <p className="mt-1.5 text-[13px] leading-relaxed text-soft">{words}</p>
        </div>
      </div>

      {next}

      {/* (Publish: no "remember their day?" after, it's remembered already) */}
      {gift && <Publish ref={publishBox} kind="gift" id={gift.id} title={gift.title} slug={gift.slug} changed={gift.changed} />}

      <button type="button" onClick={onForget} aria-label={`Forget ${day.person}'s day`} className="absolute top-1 right-0 hidden size-7 cursor-pointer place-items-center rounded-md text-soft group-hover:grid group-focus-within:grid hover:bg-ink/5 hover:text-ink">
        <Icon name="close" size={14} />
      </button>
    </li>
  );
}
