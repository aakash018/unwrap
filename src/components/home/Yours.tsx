// Everything you've made, as a table in a white card (founder, 29 Nov 2026: a
// wall of covers "doesn't mean anything"): a small picture, the name and what
// it is, how it is, opens, when it was last edited, and the ··· menu. A row
// opens its own page (components/details: status, opens, RSVPs, blessings). All · Gifts ·
// Invitations narrows it down (only when you have both). The table itself is
// components/DataTable.tsx.
"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import DataTable from "@/components/DataTable";
import { startProgress } from "@/components/PageProgress";
import { daysBetween, fromToday, today } from "@/lib/dates";
import { detailsUrl, templateName, themeName, type Gift, type Invitation } from "@/lib/projects";
import Cover from "./Cover";
import StatusMark from "../StatusMark";
import YoursMenu, { statusOf, type Opens } from "./YoursMenu";
import { CARD, CARD_PAD, HEADING, PICTURE_SMALL } from "./styles";

type One = (Gift | Invitation) & Opens;
const TABS = [
  ["all", "All"],
  ["gift", "Gifts"],
  ["invitation", "Invitations"],
] as const;

// "Today", "Yesterday", "3 days ago" within a week, else "2 Nov"
const edited = (day: string) => {
  if (daysBetween(day, today()) < 7) {
    const words = fromToday(day, today());
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(`${day}T00:00:00Z`));
};

const what = (one: One) => (one.kind === "invitation" ? `Wedding invitation · ${templateName(one.template)}` : one.toName ? `Gift for ${one.toName}` : `Gift · ${themeName(one.theme)}`);

const column = createColumnHelper<One>();
const COLUMNS = [
  column.accessor("title", {
    header: "Name",
    cell: ({ row: { original: one } }) => (
      <span className="flex min-w-0 items-center gap-3.5">
        <span className={`w-9 shrink-0 ${PICTURE_SMALL}`}>
          <Cover of={one.kind === "gift" ? one.theme : one.template} sizes="36px" background={one.kind === "gift" ? one.background : undefined} />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium">{one.title}</span>
          <span className="block truncate text-[13px] text-soft">{what(one)}</span>
        </span>
      </span>
    ),
  }),
  column.display({
    id: "status",
    header: "Status",
    cell: ({ row: { original: one } }) => {
      const status = statusOf(one);
      return <StatusMark tone={status.tone}>{status.words}</StatusMark>;
    },
    meta: { className: "hidden w-40 sm:table-cell" },
  }),
  column.accessor((one) => (one.slug ? one.opens : -1), {
    id: "opens",
    header: "Opens",
    cell: ({ getValue }) => <span className="tabular-nums">{getValue() < 0 ? <span className="text-soft/60">–</span> : getValue()}</span>,
    meta: { className: "hidden w-24 lg:table-cell" },
  }),
  column.accessor("edited", {
    header: "Edited",
    cell: ({ getValue }) => <span className="whitespace-nowrap text-soft">{edited(getValue())}</span>,
    meta: { className: "hidden md:table-cell w-32" },
  }),
  column.display({
    id: "menu",
    header: () => null,
    cell: ({ row: { original: one } }) => (
      <span className="flex justify-end">
        <YoursMenu one={one} />
      </span>
    ),
    meta: { className: "w-11", label: "More" },
  }),
];

export default function Yours({ cards }: { cards: One[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all");
  const both = cards.some((one) => one.kind === "gift") && cards.some((one) => one.kind === "invitation");
  const shown = useMemo(() => (tab === "all" ? cards : cards.filter((one) => one.kind === tab)), [cards, tab]);

  return (
    <section aria-label="Yours" className={`${CARD} ${CARD_PAD}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={HEADING}>
          Yours {cards.length > 0 && <span className="ml-1 font-medium text-soft">{cards.length}</span>}
        </h2>
        {both && (
          <div className="flex gap-5" role="group" aria-label="Show">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-pressed={tab === id}
                className={`-mb-px cursor-pointer border-b-2 pb-1.5 text-[14px] font-medium transition-colors ${tab === id ? "border-ink text-ink" : "border-transparent text-soft hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-3">
        <DataTable
          data={shown}
          columns={COLUMNS}
          getRowId={(one) => one.id}
          onRowClick={(one) => {
            startProgress(); // (the line at the top: code moves here, not a link)
            router.push(detailsUrl(one.kind, one.id));
          }}
          initialSort={[{ id: "edited", desc: true }]}
          pageSize={8}
          empty="What you make shows up here."
        />
      </div>
    </section>
  );
}
