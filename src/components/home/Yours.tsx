// Everything you've made, as a table in a white card (founder, 29 Nov 2026: a
// wall of covers "doesn't mean anything"): a small picture, the name and what
// it is, how it is, opens, when it was last edited, and the ··· menu. A row
// opens its own page (components/details: status, opens, RSVPs, blessings). All · Gifts ·
// Invitations narrows it down (only when you have both). Each row has a tick
// box, and the header one ticks them all; while any are ticked, a bar takes
// the tabs' place: "3 selected · Delete · Clear" (founder, 5 Dec 2026: "so I
// can delete multiple at once"). The table itself is components/DataTable.tsx.
"use client";

import { createColumnHelper, type RowSelectionState } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { removeProjects } from "@/app/projects/actions";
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

// a tick box in the site's look: a soft rounded square that fills with ink
// and draws its tick when ticked (in the header, some ticked shows a dash).
// Its look is inline (style and SVG attributes), so it can't come out
// unstyled; only the hover edge and the little pop are in the site's styles.
function Tick({ checked, some = false, onChange, label }: { checked: boolean; some?: boolean; onChange: () => void; label: string }) {
  const box = useRef<HTMLInputElement>(null);
  const dash = some && !checked;
  useEffect(() => {
    if (box.current) box.current.indeterminate = dash;
  }, [dash]);
  const on = checked || dash;
  return (
    <label className="group/tick relative grid size-[18px] cursor-pointer place-items-center">
      <input ref={box} type="checkbox" checked={checked} onChange={onChange} aria-label={label} className="peer absolute inset-0 m-0 cursor-pointer opacity-0" />
      <span
        aria-hidden
        className={`grid place-items-center transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-wine ${on ? "" : "group-hover/tick:border-ink/50!"} ${checked ? "tick-pop" : ""}`}
        // (its look inline, so it never comes out unstyled while the site's styles rebuild)
        style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${on ? "#17181a" : "rgba(23, 24, 26, 0.25)"}`, background: on ? "#17181a" : "#fff" }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          {dash ? (
            <path d="M3 6h6" />
          ) : (
            <path d="M2.5 6.2 5 8.5l4.5-5" strokeDasharray="11" strokeDashoffset={checked ? 0 : 11} style={{ transition: "stroke-dashoffset 220ms ease-out 50ms" }} />
          )}
        </svg>
      </span>
    </label>
  );
}

const column = createColumnHelper<One>();
const COLUMNS = [
  column.display({
    id: "select",
    header: ({ table }) => <Tick checked={table.getIsAllRowsSelected()} some={table.getIsSomeRowsSelected()} onChange={() => table.toggleAllRowsSelected()} label="Select all" />,
    cell: ({ row }) => <Tick checked={row.getIsSelected()} onChange={() => row.toggleSelected()} label={`Select ${row.original.title}`} />,
    meta: { className: "w-10" },
  }),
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
  // the ticked ones (only those still shown count: a new tab, or one deleted, drops them)
  const [selection, setSelection] = useState<RowSelectionState>({});
  const ticked = shown.filter((one) => selection[one.id]);
  const [deleting, setDeleting] = useState(false);

  const removeTicked = async () => {
    const live = ticked.filter((one) => one.status === "live").length;
    const many = ticked.length === 1 ? `"${ticked[0].title}"` : `these ${ticked.length}`;
    const links = !live ? "" : live === ticked.length ? ` ${live === 1 ? "Its link" : "Their links"} will stop working.` : live === 1 ? " 1 of them is live: its link will stop working." : ` ${live} of them are live: their links will stop working.`;
    if (!window.confirm(`Delete ${many}?${links} This can't be undone.`)) return;
    setDeleting(true);
    const done = await removeProjects(ticked.map((one) => one.id)).catch(() => ({ ok: false, problem: "That didn't work. Check your connection." }) as const);
    setDeleting(false);
    if (!done.ok) return window.alert(done.problem);
    setSelection({});
    router.refresh();
  };

  return (
    <section aria-label="Yours" className={`${CARD} ${CARD_PAD}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={HEADING}>
          Yours {cards.length > 0 && <span className="ml-1 font-medium text-soft">{cards.length}</span>}
        </h2>
        {ticked.length > 0 ? (
          // (while some are ticked: what to do with them, in the tabs' place)
          <div className="flex items-center gap-1" role="group" aria-label="Selected">
            <span className="mr-2 text-[14px] font-medium">{ticked.length} selected</span>
            <button type="button" onClick={removeTicked} disabled={deleting} className="cursor-pointer rounded-lg px-3 py-1.5 text-[14px] font-medium text-wine transition-colors hover:bg-wine/8 disabled:cursor-wait disabled:opacity-60">
              {deleting ? "Deleting…" : "Delete"}
            </button>
            <button type="button" onClick={() => setSelection({})} className="cursor-pointer rounded-lg px-3 py-1.5 text-[14px] font-medium text-soft transition-colors hover:bg-ink/5 hover:text-ink">
              Clear
            </button>
          </div>
        ) : both && (
          <div className="flex gap-5" role="group" aria-label="Show">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setSelection({});
                }}
                aria-pressed={tab === id}
                className={`-mb-px cursor-pointer border-b-2 pb-1.5 text-[14px] font-medium transition-colors ${tab === id ? "border-ink text-ink" : "border-transparent text-soft hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {/* (the rows reach the card's edges; their words stay lined up with the title) */}
      <div className="-mx-5 mt-3 sm:-mx-6">
        <DataTable
          edge="first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6"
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
          selection={selection}
          onSelectionChange={setSelection}
        />
      </div>
    </section>
  );
}
