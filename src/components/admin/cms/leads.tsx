"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Mail, MessageCircle, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Data } from "@/cms/fields";
import { LEAD_STATUSES } from "@/cms/resources";
import { telHref, waHref } from "@/cms/settings";
import { api, Badge, confirm, Empty, Gold, inputClass, Loading, Pager, PageTitle, Panel, Primary, Problem, useApi, when } from "./ui";

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

export function LeadList({ initialStatus = "" }: { initialStatus?: string }) {
  const router = useRouter();
  const none = { q: "", status: "", product: "", source: "", from: "", to: "" };
  const [f, setF] = useState({ ...none, status: initialStatus });
  const [page, setPage] = useState(1);
  const query = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data, error, loading, reload } = useApi(`/api/admin/leads?${query}&page=${page}`);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); setPage(1); };

  const status = async (l: Data, s: string) => {
    try { await api(`/api/admin/leads/${l.id}`, { method: "PUT", body: { status: s } }); toast.success(`${l.leadId} marked as ${label(s).toLowerCase()}`); reload(); router.refresh(); } catch (e) { toast.error((e as Error).message); }
  };
  return (
    <>
      <PageTitle title="Enquiries" text="Every form on the website sends its enquiries here"><Button asChild variant="outline"><a href={`/api/admin/leads?${query}&export=csv`} download><Download />Export CSV</a></Button></PageTitle>
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_3px_rgba(28,26,23,0.05)]">
        <div className="grid grid-cols-2 gap-2 border-b border-stone-100 p-4 lg:grid-cols-6">
          <div className="relative col-span-2"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" /><input value={f.q} onChange={set("q")} placeholder="Name, phone, email, city or lead ID" aria-label="Search enquiries" className={inputClass + " pl-9"} /></div>
          <select value={f.status} onChange={set("status")} aria-label="Status" className={inputClass}><option value="">Any status</option>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
          <select value={f.product} onChange={set("product")} aria-label="Product" className={inputClass}><option value="">Any product</option>{data?.products.map((s: string) => <option key={s}>{s}</option>)}</select>
          <select value={f.source} onChange={set("source")} aria-label="Source" className={inputClass}><option value="">Any source</option>{data?.sources.map((s: string) => <option key={s}>{s}</option>)}</select>
          <Button variant="ghost" className="h-10" onClick={() => { setF(none); setPage(1); }}>Clear filters</Button>
          <label className="flex items-center gap-2 text-sm text-stone-600">From<input type="date" value={f.from} max={f.to || undefined} onChange={set("from")} className={inputClass + " min-w-0"} /></label>
          <label className="flex items-center gap-2 text-sm text-stone-600">To<input type="date" value={f.to} min={f.from || undefined} onChange={set("to")} className={inputClass + " min-w-0"} /></label>
        </div>
        {error ? <Problem message={error} retry={reload} /> : !data ? <Loading /> : !data.items.length ? (
          <Empty title={query ? "No enquiries match these filters" : "No enquiries yet"} text={query ? "Clear the filters to see everything." : "When someone fills in a form on your website, it appears here straight away."} />
        ) : (
          <div className={loading ? "opacity-60" : ""}>
            <ul>
              {data.items.map((l: Data) => (
                <li key={l.id} className="grid items-center gap-x-4 gap-y-2 border-b border-stone-100 px-5 py-4 last:border-0 hover:bg-ivory/60 md:grid-cols-[1.2fr_1.6fr_auto]">
                  <Link href={`/admin/leads/${l.id}`} className="min-w-0"><span className="block truncate text-sm font-medium">{l.name}</span><span className="block truncate text-xs text-stone-600">{l.phone}{l.city && `, ${l.city}`}</span><span className="block text-xs text-stone-500">{l.leadId} · {when(l.createdAt)}</span></Link>
                  <Link href={`/admin/leads/${l.id}`} className="min-w-0"><span className="block truncate text-sm">{l.product || l.collectionName || "General enquiry"}</span><span className="line-clamp-1 text-xs text-stone-600">{l.message}</span><span className="block text-xs text-stone-500">{l.source}</span></Link>
                  <div className="flex items-center gap-2"><Badge value={l.status} /><select value={l.status} onChange={(e) => status(l, e.target.value)} aria-label={`Change status of ${l.name}`} className={inputClass + " h-9 w-auto"}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div>
                </li>
              ))}
            </ul>
            <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
          </div>
        )}
      </div>
    </>
  );
}

export function LeadDetail({ id }: { id: string }) {
  const router = useRouter();
  const { data, error, reload } = useApi(`/api/admin/leads/${id}`);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (error) return <Panel><Problem message={error} retry={reload} /></Panel>;
  if (!data) return <Panel><Loading /></Panel>;
  const l: Data = data.item;

  const save = async (body: Data, done: string) => {
    setBusy(true);
    try { await api(`/api/admin/leads/${id}`, { method: "PUT", body }); toast.success(done); setNote(""); reload(); router.refresh(); } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  };
  const remove = async () => {
    if (!(await confirm({ title: "Delete this enquiry?", text: `The enquiry from ${l.name} (${l.leadId}), including its notes, will be permanently deleted.` }))) return;
    try { await api(`/api/admin/leads/${id}`, { method: "DELETE" }); toast.success("Enquiry deleted"); router.push("/admin/leads"); } catch (e) { toast.error((e as Error).message); }
  };
  const facts = [["Email", l.email], ["City", l.city], ["State", l.state], ["Country", l.country], ["Product", l.product], ["Collection", l.collectionName], ["Form", l.source], ["Page", l.pageUrl], ["Received", when(l.createdAt)]].filter(([, v]) => v);
  const timeline = [
    { at: l.createdAt, text: "Enquiry received", by: "" },
    ...l.history.map((h: Data) => ({ at: h.at, text: `Marked as ${label(h.status).toLowerCase()}`, by: h.by })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));

  return (
    <>
      <PageTitle title={l.name} text={`${l.leadId} · ${l.phone}`}>
        <Button asChild variant="outline"><Link href="/admin/leads">Back</Link></Button>
        <Button asChild variant="outline"><a href={telHref(l.phone)}><Phone />Call</a></Button>
        <Button asChild variant="outline"><a href={waHref(l.phone, `Hello ${l.name}, thank you for your enquiry with Makrana Premium.`)} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button>
        {l.email && <Button asChild variant="outline"><a href={`mailto:${l.email}`}><Mail />Email</a></Button>}
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Panel title="Message"><p className="whitespace-pre-wrap break-words text-sm leading-7">{l.message}</p></Panel>
          <Panel title="Internal notes" text="Only your team sees these">
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={3000} aria-label="New note" placeholder="For example: called, wants a sample in Jaipur" className={inputClass + " h-auto py-2"} />
            <Gold className="mt-2" busy={busy} disabled={!note.trim()} onClick={() => save({ note }, "Note added")}>Add note</Gold>
            <ul className="mt-5 space-y-4">{[...l.notes].reverse().map((n: Data) => <li key={n.id} className="border-l-2 border-gold pl-4"><p className="whitespace-pre-wrap text-sm">{n.text}</p><p className="mt-1 text-xs text-stone-500">{n.by}, {when(n.at)}</p></li>)}</ul>
          </Panel>
          {data.others.length > 0 && (
            <Panel title="Other enquiries from this customer"><ul className="divide-y divide-stone-100">{data.others.map((o: Data) => <li key={o.id}><Link href={`/admin/leads/${o.id}`} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-gold-dark"><span className="min-w-0"><span className="block truncate">{o.product || o.message}</span><span className="text-xs text-stone-500">{o.leadId} · {when(o.createdAt)}</span></span><Badge value={o.status} /></Link></li>)}</ul></Panel>
          )}
        </div>
        <div className="space-y-6">
          <Panel title="Status"><select value={l.status} disabled={busy} onChange={(e) => save({ status: e.target.value }, "Status updated")} aria-label="Lead status" className={inputClass}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></Panel>
          <Panel title="Details"><dl className="space-y-3 text-sm">{facts.map(([k, v]) => <div key={k}><dt className="text-xs text-stone-500">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl></Panel>
          <Panel title="History"><ul className="space-y-3 text-sm">{timeline.map((h, i) => <li key={i}><p>{h.text}</p><p className="text-xs text-stone-500">{h.by && `${h.by}, `}{when(h.at)}</p></li>)}</ul></Panel>
          <Primary className="w-full bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50" onClick={remove}><Trash2 />Delete enquiry</Primary>
        </div>
      </div>
    </>
  );
}
