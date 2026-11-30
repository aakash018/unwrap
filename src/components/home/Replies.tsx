// An invitation's RSVP, in one card on its own page (components/details):
// how many are coming to each ceremony, then every reply in the shared table
// (components/DataTable.tsx), which also downloads as a spreadsheet (CSV).
// The totals (replies, coming, meals) are in "How it's going" above it.
"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { useMemo } from "react";
import DataTable from "@/components/DataTable";
import type { Ceremony } from "@/engine/sections/details/rsvp";
import { peopleIn, type Reply } from "@/lib/rsvps";
import { CARD, HEADING, SECONDARY } from "./styles";

const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(Date.parse(iso));
const countOf = (reply: Reply, id: string) => reply.answers.find((one) => one.event === id)?.count ?? 0;

// a cell for a spreadsheet: quoted, and never read as a formula
const cell = (value: string | number) => {
  const text = String(value);
  return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

function download(title: string, ceremonies: Ceremony[], replies: Reply[]) {
  const head = ["Name", "Phone", ...ceremonies.map((c) => c.name), "Veg", "Non-veg", "Note", "Replied"];
  const rows = replies.map((one) => [one.name, one.phone ?? "", ...ceremonies.map((c) => countOf(one, c.id)), one.veg, one.nonVeg, one.note ?? "", when(one.updated)]);
  const text = [head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
  link.download = `${title.replace(/[^\p{L}\p{N} &-]/gu, "").trim() || "Invitation"} – replies.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

const column = createColumnHelper<Reply>();

function columnsFor(ceremonies: Ceremony[]) {
  const known = new Set(ceremonies.map((c) => c.id));
  return [
    column.accessor("name", {
      header: "Name",
      cell: ({ row: { original: one } }) => {
        const people = peopleIn(one);
        const gone = one.answers.some((a) => a.count > 0 && !known.has(a.event)); // (answered a ceremony since removed)
        return (
          <span className="block min-w-0">
            <span className="block truncate font-medium">{one.name}</span>
            <span className="block truncate text-[13px] text-soft">{[people ? `${people} ${people === 1 ? "person" : "people"}` : "Can't come", one.phone].filter(Boolean).join(" · ")}</span>
            {gone && <span className="block truncate text-[12px] text-soft">Also replied to a ceremony that&apos;s no longer listed</span>}
          </span>
        );
      },
    }),
    ...ceremonies.map((c) =>
      column.accessor((one) => countOf(one, c.id), {
        id: c.id,
        header: c.name,
        cell: ({ getValue }) => <span className={`tabular-nums ${getValue() ? "font-medium" : "text-soft/60"}`}>{getValue() || "–"}</span>,
        meta: { className: "hidden w-28 lg:table-cell" },
      }),
    ),
    column.display({
      id: "meals",
      header: "Meals",
      cell: ({ row: { original: one } }) => <span className="whitespace-nowrap text-soft">{peopleIn(one) ? [one.veg && `${one.veg} veg`, one.nonVeg && `${one.nonVeg} non-veg`].filter(Boolean).join(" · ") : "–"}</span>,
      meta: { className: "hidden w-40 md:table-cell" },
    }),
    column.accessor((one) => one.note ?? "", {
      id: "note",
      header: "Note",
      enableSorting: false,
      cell: ({ getValue }) => <span className="line-clamp-2 text-soft">{getValue()}</span>,
      meta: { className: "hidden xl:table-cell" },
    }),
    column.accessor("updated", {
      header: "Replied",
      cell: ({ getValue }) => <span className="whitespace-nowrap text-soft">{when(getValue())}</span>,
      meta: { className: "w-32" },
    }),
  ];
}

export default function Replies({ replies, ceremonies, title }: { replies: Reply[]; ceremonies: Ceremony[]; title: string; slug?: string }) {
  const columns = useMemo(() => columnsFor(ceremonies), [ceremonies]);

  return (
    <section id="replies" aria-label="RSVP" className={`${CARD} scroll-mt-6 px-5 pt-5 pb-4 sm:px-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={HEADING}>
          RSVP {replies.length > 0 && <span className="ml-1 font-medium text-soft">{replies.length}</span>}
        </h2>
        {replies.length > 0 && (
          <button type="button" onClick={() => download(title, ceremonies, replies)} className={`${SECONDARY} h-9 gap-2 px-3.5 text-sm`}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
            </svg>
            Download the guest list (CSV)
          </button>
        )}
      </div>

      {replies.length === 0 ? (
        <p className="mt-2 pb-2 text-[14px] leading-relaxed text-soft">No replies yet. Guests tap RSVP at the end of the invitation; their answers, meals and notes will show up here.</p>
      ) : (
        <>
          {ceremonies.length > 0 && (
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {ceremonies.map((c) => {
                const coming = replies.filter((one) => countOf(one, c.id) > 0);
                const people = coming.reduce((sum, one) => sum + countOf(one, c.id), 0);
                return (
                  <li key={c.id} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-[14px]">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{c.name}</span>
                      {c.when && <span className="block truncate text-[12px] text-soft">{c.when}</span>}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      <span className="font-semibold">{people}</span> <span className="text-soft">coming</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-4">
            <DataTable data={replies} columns={columns} getRowId={(one) => one.id} initialSort={[{ id: "updated", desc: true }]} pageSize={10} />
          </div>
        </>
      )}
    </section>
  );
}
