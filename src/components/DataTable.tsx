// A table for lists of things, in the site's look (TanStack Table underneath:
// https://tanstack.com/table). Give it columns and rows:
//
//   <DataTable data={rows} columns={columns} getRowId={(row) => row.id}
//     onRowClick={(row) => router.push(…)} initialSort={[{ id: "edited", desc: true }]}
//     pageSize={8} empty="Nothing here yet." />
//
// Columns are TanStack's (`ColumnDef`), plus two optional `meta` fields:
//   meta.className  – on that column's cells and header ("hidden sm:table-cell"
//                     to hide it on phones, "text-right" for numbers)
//   meta.label      – the header's words for screen readers, when the header is empty
// A column with `enableSorting` (the default when it has an accessor) sorts
// when its header is clicked. A click on a row calls onRowClick, unless it was
// on a link or a button inside the row. With `pageSize`, the first rows show
// and "Show all" below them shows the rest. It doesn't scroll sideways (a
// menu in a row would be cut off): hide less important columns on narrow
// screens instead (meta.className). Column widths are fixed (give the narrow
// columns a width, "w-32"): the rest goes to the columns without one, whose
// long words are cut short with "…".
// Rows can be ticked (`selection` + `onSelectionChange`, by row id): give it a
// column that shows a tick box (`row.getIsSelected()`, `row.toggleSelected`;
// in the header `table.getIsAllRowsSelected()`, `table.toggleAllRowsSelected`).
// A ticked row is tinted. `edge`: the room at the row's two ends (Tailwind
// classes for the first and last cells), so a table can reach its card's edges
// with its words still lined up inside (Yours.tsx).
"use client";

import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type RowData, type RowSelectionState, type SortingState } from "@tanstack/react-table";
import { useState, type MouseEvent, type ReactNode } from "react";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    className?: string;
    label?: string;
  }
}

type Props<T> = {
  data: T[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<T, any>[];
  getRowId?: (row: T) => string;
  onRowClick?: (row: T) => void;
  initialSort?: SortingState;
  pageSize?: number;
  empty?: ReactNode;
  selection?: RowSelectionState;
  onSelectionChange?: (selection: RowSelectionState) => void;
  edge?: string;
};

// a click on a link, button or menu inside the row is that thing's, not the row's
const fromInside = (event: MouseEvent) => (event.target as HTMLElement).closest("a, button, input, label, dialog, [role=menu]") !== null;

function SortMark({ dir }: { dir: false | "asc" | "desc" }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={dir ? "text-ink" : "text-soft/40 opacity-0 transition-opacity group-hover:opacity-100"}>
      <path d={dir === "asc" ? "M5 2.5 8 6.5H2z" : "M5 7.5 2 3.5h6z"} fill="currentColor" />
    </svg>
  );
}

export default function DataTable<T>({ data, columns, getRowId, onRowClick, initialSort = [], pageSize, empty, selection, onSelectionChange, edge = "first:pl-0 last:pr-0" }: Props<T>) {
  "use no memo"; // (TanStack Table keeps its own state: React's compiler must leave it alone)
  const [sorting, setSorting] = useState<SortingState>(initialSort);
  const [all, setAll] = useState(false);
  // eslint-disable-next-line react-hooks/incompatible-library -- (see "use no memo" above)
  const table = useReactTable({
    data,
    columns,
    state: { sorting, rowSelection: selection ?? {} },
    onSortingChange: setSorting,
    enableRowSelection: Boolean(onSelectionChange),
    onRowSelectionChange: (change) => onSelectionChange?.(typeof change === "function" ? change(selection ?? {}) : change),
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;
  const shown = pageSize && !all ? rows.slice(0, pageSize) : rows;
  if (!rows.length) return <div className="py-10 text-center text-[15px] text-soft">{empty ?? "Nothing here yet."}</div>;

  return (
    <div>
      <div>
        <table className="w-full table-fixed border-collapse text-left text-[14px]">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id} className="border-b border-line">
                {group.headers.map((header) => {
                  const meta = header.column.columnDef.meta;
                  const sortable = header.column.getCanSort();
                  const dir = header.column.getIsSorted();
                  const words = header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext());
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : undefined}
                      className={`h-10 px-3 text-[12px] font-medium whitespace-nowrap text-soft ${edge} ${meta?.className ?? ""}`}
                    >
                      {meta?.label && !words ? <span className="sr-only">{meta.label}</span> : null}
                      {sortable ? (
                        <button type="button" onClick={header.column.getToggleSortingHandler()} className="group inline-flex cursor-pointer items-center gap-1.5 hover:text-ink">
                          {words}
                          <SortMark dir={dir} />
                        </button>
                      ) : (
                        words
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr
                key={row.id}
                onClick={onRowClick ? (event) => !fromInside(event) && onRowClick(row.original) : undefined}
                className={`border-b border-line/70 transition-colors last:border-0 ${row.getIsSelected() ? "bg-canvas" : ""} ${onRowClick ? "cursor-pointer hover:bg-canvas/70" : ""}`}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className={`h-[68px] px-3 align-middle ${edge} ${cell.column.columnDef.meta?.className ?? ""}`}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pageSize && rows.length > pageSize && (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => setAll(!all)} className="cursor-pointer rounded-lg px-4 py-2 text-[14px] font-medium text-soft transition-colors hover:bg-canvas hover:text-ink">
            {all ? "Show fewer" : `Show all ${rows.length}`}
          </button>
        </div>
      )}
    </div>
  );
}
