// How often it was opened, each day of the last 30: thin plum bars on a
// quiet baseline, the highest count marked on the left, a few dates under it.
// Hovering (or focusing) a day shows its count. One series, so no legend; a
// hidden table says the same for screen readers.
"use client";

import { useState } from "react";

type Day = { day: string; count: number };

const short = (day: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(`${day}T00:00:00Z`));
const opens = (n: number) => `${n} ${n === 1 ? "open" : "opens"}`;

export default function OpensChart({ days }: { days: Day[] }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(1, ...days.map((one) => one.count));
  const total = days.reduce((sum, one) => sum + one.count, 0);

  return (
    <figure>
      <figcaption className="sr-only">Opens each day, the last 30 days: {opens(total)} in all.</figcaption>
      <div className="relative">
        <span aria-hidden className="absolute top-0 left-0 text-[11px] text-soft tabular-nums">
          {most}
        </span>
        <div aria-hidden className="absolute inset-x-0 top-[7px] border-t border-dashed border-line" />
        <div className="flex h-40 items-end gap-[3px] pl-6" onMouseLeave={() => setAt(null)}>
          {days.map((one, i) => (
            <button
              key={one.day}
              type="button"
              tabIndex={-1}
              aria-hidden
              onMouseEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
              className="group relative flex h-full flex-1 cursor-default items-end"
            >
              <span
                className={`block w-full rounded-t-[4px] transition-colors ${one.count ? (at === i ? "bg-wine" : "bg-wine/75") : "bg-line"}`}
                style={{ height: one.count ? `${Math.max(6, (one.count / most) * 100)}%` : 2 }}
              />
              {at === i && (
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-[12px] whitespace-nowrap text-white shadow-lg">
                  <span className="font-semibold tabular-nums">{opens(one.count)}</span>
                  <span className="text-white/65"> · {short(one.day)}</span>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex justify-between pl-6 text-[11px] text-soft">
        <span>{short(days[0].day)}</span>
        <span>{short(days[Math.floor(days.length / 2)].day)}</span>
        <span>Today</span>
      </div>
      <table className="sr-only">
        <thead>
          <tr>
            <th>Day</th>
            <th>Opens</th>
          </tr>
        </thead>
        <tbody>
          {days.map((one) => (
            <tr key={one.day}>
              <td>{short(one.day)}</td>
              <td>{one.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
