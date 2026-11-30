// The ··· menu for one of yours on Home (Details, Edit, Preview, Replies for a published
// invitation's RSVPs, Publish, Share link, Delete; Publish.tsx is the box for
// publishing and its link), and the words for how it is (statusOf: "Opened ·
// 2 Nov", "Draft", "Live · 1 Dec"). Used by the Yours table (Yours.tsx).
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { removeProject } from "@/app/projects/actions";
import { fromToday, longDate, today } from "@/lib/dates";
import { detailsUrl, editUrl, previewUrl, repliesUrl, type Gift, type Invitation } from "@/lib/projects";
import type { Totals } from "@/lib/rsvps";
import Icon from "./Icon";
import Menu, { MENU_ITEM } from "./Menu";
import Publish from "./Publish";
import type { Tone } from "../StatusMark";

// (replies: an invitation's RSVP totals, once it's published)
export type Opens = { opens: number; openedToday: number; lastOpened?: string; publishedAt?: string; replies?: Totals };

// "2 Nov", "today", "yesterday"
const shortDay = (iso: string) => {
  const day = today(Date.parse(iso));
  const ago = fromToday(day, today());
  return Math.abs(Date.parse(iso) - Date.now()) < 2 * 86400000 ? ago : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(Date.parse(iso));
};

// how it is, and its colour: live (green), waiting (amber) or quiet (grey)
export type Status = { words: string; tone: Tone };

export function statusOf(one: (Gift | Invitation) & Opens): Status {
  if (one.status === "draft") return { words: one.edited === today() ? "Edited today" : "Draft", tone: "quiet" };
  if (one.kind === "invitation") {
    if (one.status === "past") return { words: "Ended", tone: "quiet" };
    return { words: one.eventDay ? `Live · ${longDate(one.eventDay).replace(/ \d{4}$/, "")}` : "Live", tone: "live" };
  }
  return one.lastOpened ? { words: `Opened · ${shortDay(one.lastOpened)}`, tone: "live" } : { words: "Not opened yet", tone: "waiting" };
}

export default function YoursMenu({ one }: { one: (Gift | Invitation) & Opens }) {
  const router = useRouter();
  const publishBox = useRef<HTMLDialogElement>(null);
  const { kind, id, title, slug, changed } = one;
  const past = one.status === "past";

  const remove = async () => {
    const live = one.status === "live" ? " Its link will stop working." : "";
    if (!window.confirm(`Delete "${title}"?${live} This can't be undone.`)) return;
    const done = await removeProject(id).catch(() => ({ ok: false, problem: "That didn't work. Check your connection." }) as const);
    if (!done.ok) window.alert(done.problem);
    router.refresh();
  };

  return (
    <>
        <Menu label={`More for ${title}`} button={<Icon name="more" />} buttonClass="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-soft hover:bg-ink/5 hover:text-ink">
          <Link href={detailsUrl(kind, id)} prefetch={false} className={MENU_ITEM}>
            Details
          </Link>
          {!past && (
            <Link href={editUrl(kind, id)} prefetch={false} className={MENU_ITEM}>
              Edit
            </Link>
          )}
          <Link href={previewUrl(kind, id)} prefetch={false} target="_blank" className={MENU_ITEM}>
            Preview
          </Link>
          {kind === "invitation" && slug && (
            <Link href={repliesUrl(id)} prefetch={false} className={MENU_ITEM}>
              Replies{one.replies?.replies ? ` (${one.replies.replies})` : ""}
            </Link>
          )}
          {(!slug || (changed && !past)) && (
            <button type="button" onClick={() => publishBox.current?.showModal()} className={MENU_ITEM}>
              {slug ? "Publish changes" : "Publish"}
            </button>
          )}
          {slug && (
            <button type="button" onClick={() => publishBox.current?.showModal()} className={MENU_ITEM}>
              Share link
            </button>
          )}
          <button type="button" onClick={remove} className={`${MENU_ITEM} text-wine`}>
            Delete
          </button>
        </Menu>
      <Publish ref={publishBox} kind={kind} id={id} title={title} slug={slug} changed={changed} person={one.kind === "gift" ? one.toName : undefined} />
    </>
  );
}
