"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronDown, Copy, ExternalLink, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BLOCKS, type Section } from "@/cms/blocks";
import { blank, toSlug, type Data } from "@/cms/fields";
import { autoSeo, SEO_FIELDS } from "@/cms/seo";
import { api, Badge, confirm, Empty, inputClass, Loading, PageTitle, Panel, Primary, Problem, Tabs, useApi, useUnsaved, when } from "./ui";
import { FieldGrid, Switch } from "./fields";
import SeoEditor from "./seo-editor";

export function PageList() {
  const router = useRouter();
  const { data, error, reload } = useApi("/api/admin/pages");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState<{ copyOf?: string; title: string } | null>(null);
  const items: Data[] = (data?.items ?? []).filter((p: Data) => `${p.title} ${p.path}`.toLowerCase().includes(q.trim().toLowerCase()));

  const remove = async (p: Data) => {
    if (!(await confirm({ title: "Delete this page?", text: `"${p.title}" (${p.path}) will be permanently deleted from the website.` }))) return;
    try { await api(`/api/admin/pages/${p.id}`, { method: "DELETE" }); toast.success("Page deleted"); reload(); } catch (e) { toast.error((e as Error).message); }
  };
  return (
    <>
      <PageTitle title="Pages" text="Create landing pages, or edit the pages your website already has"><Primary onClick={() => setCreating({ title: "" })}><Plus />New page</Primary></PageTitle>
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_3px_rgba(28,26,23,0.05)]">
        <div className="relative border-b border-stone-100 p-4"><Search className="pointer-events-none absolute left-7 top-7 h-4 w-4 text-stone-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" aria-label="Search pages" className={inputClass + " pl-9"} /></div>
        {error ? <Problem message={error} retry={reload} /> : !data ? <Loading /> : !items.length ? <Empty title="No pages match" /> : (
          <ul>
            {items.map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-b border-stone-100 px-5 py-3 last:border-0 hover:bg-ivory/60">
                <Link href={`/admin/pages/${p.id}`} className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.title}</span><span className="block truncate text-xs text-stone-500">{p.path} · edited {when(p.updatedAt)}</span></Link>
                {p.hasDraft && <span className="hidden sm:inline"><Badge value="Unpublished edits" /></span>}
                <Badge value={p.status} />
                <span className="flex">
                  {p.status === "published" && <Button asChild size="icon" variant="ghost" className="hidden sm:inline-flex"><Link href={p.path} target="_blank" aria-label={`Open ${p.title}`}><ExternalLink /></Link></Button>}
                  <Button asChild size="icon" variant="ghost"><Link href={`/admin/pages/${p.id}`} aria-label={`Edit ${p.title}`}><Pencil /></Link></Button>
                  <Button size="icon" variant="ghost" onClick={() => setCreating({ copyOf: p.id, title: p.title + " copy" })} aria-label={`Duplicate ${p.title}`}><Copy /></Button>
                  {!p.system && <Button size="icon" variant="ghost" className="hover:text-red-700" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}><Trash2 /></Button>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {creating && <NewPage start={creating} onClose={() => setCreating(null)} onDone={(id) => router.push(`/admin/pages/${id}`)} />}
    </>
  );
}

function NewPage({ start, onClose, onDone }: { start: { copyOf?: string; title: string }; onClose: () => void; onDone: (id: string) => void }) {
  const [title, setTitle] = useState(start.title);
  const [path, setPath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { const { item } = await api("/api/admin/pages", { method: "POST", body: { title, path: path ?? toSlug(title), copyOf: start.copyOf } }); toast.success("Draft page created"); onDone(item.id); }
    catch (x) { setError((x as Error).message); setBusy(false); }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-2xl">
        <DialogHeader><DialogTitle className="font-serif">{start.copyOf ? "Duplicate page" : "New page"}</DialogTitle><DialogDescription>It starts as a draft, so visitors cannot see it until you publish.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">Page title<input autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} className={inputClass + " mt-1.5 font-normal"} /></label>
          <label className="block text-sm font-medium">Web address<input required value={path ?? toSlug(title)} onChange={(e) => setPath(e.target.value)} className={inputClass + " mt-1.5 font-mono text-[13px] font-normal"} /></label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Primary type="submit" busy={busy} className="w-full">Create draft</Primary>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface Draft { title: string; path: string; sections: Section[]; seo: Data }
const newId = () => crypto.randomUUID().slice(0, 8);

export function PageEditor({ page, siteUrl, isSuper, focus }: { page: Data; siteUrl: string; isSuper: boolean; focus?: string }) {
  const router = useRouter();
  const start = (p: Data): Draft => {
    const src = p.draft ?? p;
    return { title: src.title, path: src.path, sections: (src.sections ?? []).filter((s: Section) => BLOCKS[s.type]).map((s: Section) => ({ ...s, data: { ...blank(BLOCKS[s.type].fields), ...s.data } })), seo: { ...blank(SEO_FIELDS), ...src.seo } };
  };
  const [doc, setDoc] = useState<Draft>(() => start(page));
  const [saved, setSaved] = useState(() => JSON.stringify(start(page)));
  const [live, setLive] = useState({ status: page.status as string, hasDraft: !!page.draft, path: page.path as string });
  const [tab, setTab] = useState("content");
  const [open, setOpen] = useState<string | null>(() => doc.sections.find((s) => s.type === focus)?.id ?? null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [round, setRound] = useState(0);
  const target = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(doc) !== saved;
  useUnsaved(dirty);
  useEffect(() => { target.current?.scrollIntoView({ block: "center" }); }, []);

  // Listing pages show one heading above an automatic list. Only /collections accepts an extra section: its FAQ
  const listing = doc.sections.some((s) => s.type === "listingHeader");
  const faqOnly = listing && page.path === "/collections";
  const setSections = (sections: Section[]) => setDoc({ ...doc, sections });
  const update = (id: string, patch: Partial<Section>) => setSections(doc.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const shift = (i: number, by: number) => { const l = [...doc.sections]; l.splice(i + by, 0, ...l.splice(i, 1)); setSections(l); };

  const run = async (action: "draft" | "publish" | "unpublish" | "discard") => {
    setBusy(action); setError("");
    try {
      const { item } = await api(`/api/admin/pages/${page.id}`, { method: "PUT", body: action === "draft" || action === "publish" ? { action, ...doc } : { action } });
      if (action !== "unpublish") {
        const next = start(item);
        setDoc(next); setSaved(JSON.stringify(next));
        if (action === "discard") setRound((r) => r + 1);
      }
      setLive({ status: item.status, hasDraft: !!item.draft, path: item.path });
      toast.success({ draft: "Draft saved", publish: "Published: the website is updated", unpublish: "Page taken off the website", discard: "Unpublished edits discarded" }[action]);
      router.refresh();
      return true;
    } catch (e) { setError((e as Error).message); toast.error((e as Error).message); return false; } finally { setBusy(""); }
  };
  const preview = async () => {
    const win = window.open("", "_blank"); // opened first, or the browser would block it as a pop-up
    if (dirty && !(await run("draft"))) return win?.close();
    if (win) win.location.href = `/preview/pages/${page.id}`;
  };

  return (
    <>
      <PageTitle title={doc.title || "Untitled page"} text={<span className="flex flex-wrap items-center gap-2">{siteUrl}{doc.path}<Badge value={live.status} />{(live.hasDraft || dirty) && <Badge value={dirty ? "Unsaved changes" : "Unpublished edits"} />}</span>}>
        <Button asChild variant="outline"><Link href="/admin/pages">All pages</Link></Button>
        {live.status === "published" && <Button asChild variant="outline"><Link href={live.path} target="_blank"><ExternalLink />View live</Link></Button>}
        <Button variant="outline" disabled={!!busy} onClick={preview}><Eye />Preview</Button>
        <Button variant="outline" disabled={!!busy || !dirty} onClick={() => run("draft")}>Save draft</Button>
        <Primary busy={busy === "publish"} disabled={!!busy || (!dirty && !live.hasDraft && live.status === "published")} onClick={() => run("publish")}>Publish</Primary>
      </PageTitle>
      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <Tabs tabs={[{ id: "content", label: "Content" }, { id: "seo", label: "SEO & sharing" }]} value={tab} onChange={setTab} />

      {tab === "seo" ? <SeoEditor value={doc.seo} onChange={(seo) => setDoc({ ...doc, seo })} auto={autoSeo("pages", doc)} siteUrl={siteUrl} isSuper={isSuper} /> : (
        <div className="space-y-4" key={round}>
          <Panel>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium">Page name<input value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} maxLength={160} className={inputClass + " mt-1.5 font-normal"} /></label>
              <label className="block text-sm font-medium">Web address<input value={doc.path} disabled={page.system} onChange={(e) => setDoc({ ...doc, path: e.target.value })} className={inputClass + " mt-1.5 font-mono text-[13px] font-normal"} />{page.system && <span className="mt-1 block text-xs font-normal text-stone-500">Built-in pages keep their address</span>}</label>
            </div>
          </Panel>
          {listing && <p className="rounded-xl bg-[#f6ecd6] px-4 py-3 text-sm">The list on this page fills itself automatically. Here you edit the heading above it.</p>}
          {!doc.sections.length && <Panel><Empty title="This page is empty" text="Add a section to start building it." /></Panel>}
          {doc.sections.map((s, i) => {
            const def = BLOCKS[s.type];
            const on = open === s.id;
            const name = `${def.label}${s.data.title ? `: ${s.data.title} ${s.data.highlight ?? ""}` : ""}`;
            return (
              <div key={s.id} ref={s.type === focus ? target : undefined} className={`scroll-mt-24 rounded-2xl border bg-white shadow-[0_1px_3px_rgba(28,26,23,0.05)] ${on ? "border-gold" : "border-stone-200/80"} ${s.enabled ? "" : "opacity-70"}`}>
                <div className="flex flex-wrap items-center gap-2 px-3 py-3 sm:px-5">
                  <button type="button" onClick={() => setOpen(on ? null : s.id)} aria-expanded={on} className="flex min-w-0 flex-1 basis-52 items-center gap-3 text-left">
                    <ChevronDown className={`h-4 w-4 shrink-0 text-stone-400 transition ${on ? "rotate-180" : ""}`} />
                    <span className="min-w-0"><span className="block truncate text-sm font-medium">{name}</span><span className="block truncate text-xs text-stone-500">{s.enabled ? def.description : "Hidden on the website"}</span></span>
                  </button>
                  <div className="flex items-center gap-1">
                    <Switch on={s.enabled} onChange={(enabled) => update(s.id, { enabled })} label={`Show ${def.label}`} />
                    <Button size="icon" variant="ghost" disabled={i === 0} onClick={() => shift(i, -1)} aria-label={`Move ${def.label} up`}><ArrowUp /></Button>
                    <Button size="icon" variant="ghost" disabled={i === doc.sections.length - 1} onClick={() => shift(i, 1)} aria-label={`Move ${def.label} down`}><ArrowDown /></Button>
                    {!def.internal && (
                      <>
                        <Button size="icon" variant="ghost" onClick={() => { const c = { ...structuredClone(s), id: newId() }; const l = [...doc.sections]; l.splice(i + 1, 0, c); setSections(l); setOpen(c.id); }} aria-label={`Duplicate ${def.label}`}><Copy /></Button>
                        <Button size="icon" variant="ghost" className="hover:text-red-700" onClick={async () => { if (await confirm({ title: "Remove this section?", text: `"${name}" and its text will be removed from this page when you save.`, action: "Remove" })) setSections(doc.sections.filter((x) => x.id !== s.id)); }} aria-label={`Remove ${def.label}`}><Trash2 /></Button>
                      </>
                    )}
                  </div>
                </div>
                {on && <div className="border-t border-stone-100 p-4 sm:p-6"><FieldGrid fields={def.fields} value={s.data} onChange={(data) => update(s.id, { data })} /></div>}
              </div>
            );
          })}
          {(!listing || faqOnly) && <Button variant="outline" className="h-12 w-full rounded-2xl border-dashed border-stone-300 bg-transparent" onClick={() => setAdding(true)}><Plus />Add section</Button>}
          <div className="flex flex-wrap justify-end gap-2 pt-4">
            {live.hasDraft && live.status === "published" && <Button variant="ghost" onClick={async () => { if (await confirm({ title: "Discard unpublished edits?", text: "The page goes back to what visitors see now.", action: "Discard" })) run("discard"); }}>Discard unpublished edits</Button>}
            {!page.system && live.status === "published" && <Button variant="ghost" className="text-red-700" onClick={async () => { if (await confirm({ title: "Take this page offline?", text: "Visitors will see a 'page not found' message until you publish it again.", action: "Take offline" })) run("unpublish"); }}>Take offline</Button>}
          </div>
        </div>
      )}

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
          <DialogHeader><DialogTitle className="font-serif">Add a section</DialogTitle><DialogDescription>It is added at the bottom. You can move it afterwards.</DialogDescription></DialogHeader>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(BLOCKS).filter(([type, d]) => !d.internal && (!faqOnly || type === "pageFaq")).map(([type, d]) => (
              <button key={type} type="button" className="rounded-xl border border-stone-200 p-4 text-left hover:border-gold hover:bg-ivory" onClick={() => { const s = { id: newId(), type, enabled: true, data: blank(d.fields) }; setSections([...doc.sections, s]); setOpen(s.id); setAdding(false); }}>
                <span className="block text-sm font-medium">{d.label}</span><span className="text-xs text-stone-600">{d.description}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
