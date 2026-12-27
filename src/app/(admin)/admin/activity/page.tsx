import Link from "next/link";
import { Empty, PageTitle, Panel, inputClass } from "@/components/admin/cms/ui";
import { Button } from "@/components/ui/button";
import type { Data } from "@/cms/fields";
import { rx } from "@/cms/server/api";
import { requireUser } from "@/cms/server/auth";
import { ActivityLog } from "@/cms/server/models";
import { plain } from "@/cms/server/store";

const SIZE = 40;

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireUser("activity");
  const p = await searchParams;
  const q = String(p.q ?? "").trim();
  const page = Math.max(1, Number(p.page) || 1);
  const filter = q ? { $or: ["user", "action", "entity", "label"].map((k) => ({ [k]: rx(q) })) } : {};
  const [docs, total] = await Promise.all([ActivityLog.find(filter).sort({ at: -1 }).skip((page - 1) * SIZE).limit(SIZE).lean(), ActivityLog.countDocuments(filter)]);
  const link = (n: number) => "/admin/activity?" + new URLSearchParams({ ...(q ? { q } : {}), page: String(n) });
  return (
    <>
      <PageTitle title="Website Activity" text="Who changed what, and when" />
      <Panel>
        <form className="mb-5 flex gap-2"><input name="q" defaultValue={q} placeholder="Search by person, action or item" aria-label="Search activity" className={inputClass} /><Button variant="outline" className="h-10">Search</Button></form>
        {!docs.length ? <Empty title={q ? "Nothing matches" : "No activity yet"} /> : (
          <ul className="divide-y divide-stone-100 text-sm">
            {plain<Data[]>(docs).map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-x-4 py-3"><span><b className="font-medium">{a.user}</b> {a.action} {a.entity}: {a.label}</span><span className="text-xs text-stone-500">{new Date(a.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</span></li>)}
          </ul>
        )}
        <div className="mt-4 flex justify-between text-sm">{page > 1 ? <Link href={link(page - 1)} className="text-gold-dark hover:underline">Newer</Link> : <span />}{page * SIZE < total && <Link href={link(page + 1)} className="text-gold-dark hover:underline">Older</Link>}</div>
      </Panel>
    </>
  );
}
