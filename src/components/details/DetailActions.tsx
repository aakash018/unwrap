// The buttons at the top of a gift's or invitation's own page, on the dark
// lantern band: Copy link (or Publish, before it has a link), Publish changes
// when it was edited since, Edit, Preview, and ··· with Delete.
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { removeProject } from "@/app/projects/actions";
import Icon from "@/components/home/Icon";
import Menu, { MENU_ITEM } from "@/components/home/Menu";
import Publish from "@/components/home/Publish";
import { startProgress } from "@/components/PageProgress";
import { ON_DARK, ON_DARK_MAIN } from "@/components/home/styles";
import { editUrl, previewUrl, shareUrl, type Kind, type Status } from "@/lib/projects";

type Props = { kind: Kind; id: string; title: string; slug?: string; changed: boolean; status: Status; person?: string };

export default function DetailActions({ kind, id, title, slug, changed, status, person }: Props) {
  const router = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const past = status === "past";

  const copy = async () => {
    await navigator.clipboard.writeText(new URL(shareUrl(kind, slug!), window.location.origin).toString());
    setCopied(true);
  };

  const remove = async () => {
    const live = status === "live" ? " Its link will stop working." : "";
    if (!window.confirm(`Delete "${title}"?${live} This can't be undone.`)) return;
    const done = await removeProject(id).catch(() => ({ ok: false, problem: "That didn't work. Check your connection." }) as const);
    if (!done.ok) return window.alert(done.problem);
    startProgress();
    router.push("/home");
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {slug ? (
        <button type="button" onClick={copy} className={`${ON_DARK_MAIN} gap-2`}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <rect x="5" y="5" width="9" height="9" rx="2" />
            <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
          </svg>
          {copied ? "Copied" : "Copy link"}
        </button>
      ) : (
        <button type="button" onClick={() => box.current?.showModal()} className={ON_DARK_MAIN}>
          Publish
        </button>
      )}
      {slug && changed && !past && (
        <button type="button" onClick={() => box.current?.showModal()} className={ON_DARK}>
          Publish changes
        </button>
      )}
      {!past && (
        <Link href={editUrl(kind, id)} prefetch={false} className={ON_DARK}>
          Edit
        </Link>
      )}
      <Link href={previewUrl(kind, id)} prefetch={false} target="_blank" className={ON_DARK}>
        Preview
      </Link>
      <Menu label={`More for ${title}`} button={<Icon name="more" />} buttonClass="grid size-10 cursor-pointer place-items-center rounded-lg border border-white/30 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20">
        {slug && (
          <button type="button" onClick={() => box.current?.showModal()} className={MENU_ITEM}>
            Share link
          </button>
        )}
        <button type="button" onClick={remove} className={`${MENU_ITEM} text-wine`}>
          Delete
        </button>
      </Menu>
      <Publish ref={box} kind={kind} id={id} title={title} slug={slug} changed={changed} person={person} onPublished={() => router.refresh()} />
    </div>
  );
}
