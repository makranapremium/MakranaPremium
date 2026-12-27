"use client";

import { useState } from "react";

const INK = "#a8781c";
const short = (day: string) => new Date(day + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** One value per day. Hover, focus or tap shows the number; a table holds the same data. */
export function DayBars({ data, unit }: { data: { day: string; n: number }[]; unit: string }) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(1, ...data.map((d) => d.n));
  const max = top <= 4 ? top : Math.ceil(top / 4) * 4;
  const cur = at === null ? null : data[at];
  return (
    <figure>
      <div className="relative ml-8 h-44" onMouseLeave={() => setAt(null)}>
        {[1, 0.5, 0].map((f) => (max * f) % 1 === 0 && <div key={f} className="absolute inset-x-0 border-t border-stone-200" style={{ bottom: `${f * 100}%` }}><span className="absolute -left-8 -top-2 w-6 text-right text-[11px] text-stone-500">{max * f}</span></div>)}
        <div className="absolute inset-0 flex items-end">
          {data.map((d, i) => (
            <div key={d.day} onMouseEnter={() => setAt(i)} onClick={() => setAt(i)} className="flex h-full flex-1 items-end justify-center px-px">
              <div className="w-full max-w-5 rounded-t transition-opacity" style={{ height: `${(d.n / max) * 100}%`, background: INK, opacity: at === null || at === i ? 1 : 0.45 }} />
            </div>
          ))}
        </div>
        {cur && <div className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-charcoal px-3 py-1.5 text-xs text-white" style={{ left: `${Math.min(92, Math.max(8, ((at! + 0.5) / data.length) * 100))}%` }}>{short(cur.day)}: <b>{cur.n}</b> {unit}</div>}
      </div>
      <div className="ml-8 mt-2 flex justify-between text-[11px] text-stone-500"><span>{short(data[0].day)}</span><span>{short(data[Math.floor(data.length / 2)].day)}</span><span>{short(data[data.length - 1].day)}</span></div>
      <details className="mt-3 text-sm"><summary className="cursor-pointer text-xs text-stone-600">Show as table</summary><table className="mt-2 w-full text-left text-xs"><thead><tr><th className="py-1 font-medium">Day</th><th className="font-medium capitalize">{unit}</th></tr></thead><tbody>{data.filter((d) => d.n).map((d) => <tr key={d.day} className="border-t border-stone-100"><td className="py-1">{short(d.day)}</td><td>{d.n}</td></tr>)}</tbody></table></details>
    </figure>
  );
}

/** Ranked list with a bar and the number written beside it. */
export function RankBars({ data }: { data: { label: string; n: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-4"><span className="truncate">{d.label}</span><span className="font-medium">{d.n}</span></div>
          <div className="h-2 rounded bg-stone-100"><div className="h-full rounded" style={{ width: `${(d.n / max) * 100}%`, background: INK }} /></div>
        </li>
      ))}
    </ul>
  );
}
