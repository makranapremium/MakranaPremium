"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { SeoRow } from "@/cms/seo";
import { Empty, inputClass, PageTitle } from "./ui";

const KINDS = { pages: "Page", collections: "Collection", products: "Product", blogs: "Blog post" };
const FILTERS: { id: string; label: string; test: (r: SeoRow) => boolean }[] = [
  { id: "all", label: "All addresses", test: () => true },
  { id: "issues", label: "With issues", test: (r) => r.issues.length > 0 },
  { id: "title", label: "Missing title", test: (r) => r.issues.some((i) => i.startsWith("SEO title missing")) },
  { id: "description", label: "Missing description", test: (r) => r.issues.some((i) => i.startsWith("Meta description missing")) },
  { id: "duplicate", label: "Duplicates", test: (r) => r.issues.some((i) => i.startsWith("Duplicate")) },
  { id: "hidden", label: "Not indexed", test: (r) => !r.indexed },
];

export default function SeoOverview({ rows }: { rows: SeoRow[] }) {
  const [filter, setFilter] = useState("all");
  const [kind, setKind] = useState("");
  const [q, setQ] = useState("");
  const [show, setShow] = useState(50);
  const list = rows.filter((r) => FILTERS.find((f) => f.id === filter)!.test(r) && (!kind || r.kind === kind) && `${r.name} ${r.url} ${r.title}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageTitle title="SEO Overview" text="Every address on your website and how ready it is for Google" />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setShow(50); }} className={`rounded-2xl border bg-white p-4 text-left ${filter === f.id ? "border-gold ring-2 ring-gold/25" : "border-stone-200/80 hover:border-gold"}`}>
            <span className="block font-serif text-2xl">{rows.filter(f.test).length}</span><span className="text-xs text-stone-600">{f.label}</span>
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_3px_rgba(28,26,23,0.05)]">
        <div className="flex flex-wrap gap-2 border-b border-stone-100 p-4">
          <div className="relative min-w-48 flex-1"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, address or title" aria-label="Search addresses" className={inputClass + " pl-9"} /></div>
          <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Type" className={inputClass + " w-auto"}><option value="">All types</option>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}s</option>)}</select>
        </div>
        {!list.length ? <Empty title="Nothing here" text="No address matches this filter." /> : (
          <ul>
            {list.slice(0, show).map((r) => (
              <li key={r.kind + r.id} className="border-b border-stone-100 last:border-0">
                <Link href={`/admin/seo/${r.kind}/${r.id}`} className="grid gap-x-5 gap-y-1 px-5 py-4 hover:bg-ivory/60 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_7rem] md:items-center">
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{r.name}</span><span className="block truncate text-xs text-stone-500">{KINDS[r.kind]} · {r.url}</span><span className="text-xs text-stone-600">{!r.live ? "Draft" : r.indexed ? "Indexable" : "Hidden from Google"}</span></span>
                  <span className="min-w-0 text-xs text-stone-600">{r.issues.length ? r.issues.slice(0, 2).join(". ") + (r.issues.length > 2 ? `, and ${r.issues.length - 2} more` : "") : "No problems found"}</span>
                  <span className="flex items-center gap-2 text-sm"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200"><span className="block h-full bg-gold-dark" style={{ width: `${r.score}%` }} /></span>{r.score}%</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {list.length > show && <button type="button" onClick={() => setShow(show + 50)} className="w-full border-t border-stone-100 py-3 text-sm text-gold-dark hover:bg-ivory">Show more</button>}
      </div>
    </>
  );
}
