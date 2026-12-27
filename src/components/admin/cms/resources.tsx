"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { blank, isImageUrl, toSlug, type Data } from "@/cms/fields";
import { RESOURCES } from "@/cms/resources";
import { autoSeo, SEO_FIELDS } from "@/cms/seo";
import { api, Badge, confirm, Empty, inputClass, Loading, Pager, PageTitle, Primary, Problem, Tabs, useApi, useUnsaved } from "./ui";
import { FieldPanels } from "./fields";
import SeoEditor from "./seo-editor";

const cell = (item: Data, name: string) => {
  const v = item[name];
  if (name === "status") return <Badge value={String(v ?? "published")} />;
  if (typeof v === "boolean") return v ? <Badge value="Yes" /> : <span className="text-stone-500">No</span>;
  if (name === "role") return RESOURCES.users.fields.find((f) => f.name === "role")?.options?.find((o) => o.value === v)?.label ?? String(v ?? "");
  if (v && typeof v === "object") return v.name ?? "";
  return v === undefined || v === null || v === "" ? <span className="text-stone-400">None</span> : String(v);
};

/** List screen shared by collections, products, testimonials, FAQs, redirects and users. */
export function ResourceList({ name, initialStatus = "" }: { name: string; initialStatus?: string }) {
  const res = RESOURCES[name];
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [collection, setCollection] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(`/api/admin/${name}?q=${encodeURIComponent(q)}&status=${status}&collection=${collection}&page=${page}`);
  const hasStatus = res.fields.some((f) => f.name === "status");
  const filtered = !!(q || status || collection);

  const remove = async (item: Data) => {
    if (!(await confirm({ title: `Delete this ${res.singular}?`, text: `"${item[res.titleField]}" will be permanently deleted. This cannot be undone.` }))) return;
    try { await api(`/api/admin/${name}/${item.id}`, { method: "DELETE" }); toast.success("Deleted"); reload(); } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <>
      <PageTitle title={res.label} text={res.description}><Primary asChild><Link href={`/admin/${name}/new`}><Plus />Add {res.singular}</Link></Primary></PageTitle>
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_3px_rgba(28,26,23,0.05)]">
        <div className="flex flex-wrap gap-2 border-b border-stone-100 p-4">
          <div className="relative min-w-48 flex-1"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`Search ${res.label.toLowerCase()}`} aria-label={`Search ${res.label}`} className={inputClass + " pl-9"} /></div>
          {hasStatus && <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status" className={inputClass + " w-auto"}><option value="">Any status</option><option value="published">Published</option><option value="draft">Draft</option></select>}
          {name === "products" && <CollectionFilter value={collection} onChange={(v) => { setCollection(v); setPage(1); }} />}
        </div>
        {error ? <Problem message={error} retry={reload} /> : !data ? <Loading /> : !data.items.length ? (
          <Empty title={filtered ? "Nothing matches your search" : `No ${res.label.toLowerCase()} yet`} text={filtered ? "Try different words or clear the filters." : res.description}>
            {!filtered && <Primary asChild><Link href={`/admin/${name}/new`}><Plus />Add {res.singular}</Link></Primary>}
          </Empty>
        ) : (
          <div className={loading ? "opacity-60" : ""}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-stone-100 text-xs text-stone-500"><th className="px-5 py-3 font-medium">{res.fields.find((f) => f.name === res.titleField)?.label}</th>{res.columns.map((c) => <th key={c.name} className="hidden px-3 py-3 font-medium sm:table-cell">{c.label}</th>)}<th className="px-5 py-3"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {data.items.map((item: Data) => (
                    <tr key={item.id} className="border-b border-stone-100 last:border-0 hover:bg-ivory/60">
                      <td className="px-5 py-3">
                        <Link href={`/admin/${name}/${item.id}`} className="flex items-center gap-3 font-medium hover:text-gold-dark">
                          {res.imageField && <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-stone-100">{item[res.imageField] && isImageUrl(item[res.imageField]) && <Image src={item[res.imageField]} alt="" fill sizes="44px" className="object-cover" />}</span>}
                          <span className="line-clamp-2">{item[res.titleField]}</span>
                        </Link>
                      </td>
                      {res.columns.map((c) => <td key={c.name} className="hidden max-w-60 truncate px-3 py-3 text-stone-700 sm:table-cell">{cell(item, c.name)}</td>)}
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        {res.urlPrefix && item.status !== "draft" && <Button asChild size="icon" variant="ghost"><Link href={res.urlPrefix + item.slug} target="_blank" aria-label={`Open ${item[res.titleField]} on the website`}><ExternalLink /></Link></Button>}
                        <Button asChild size="icon" variant="ghost"><Link href={`/admin/${name}/${item.id}`} aria-label={`Edit ${item[res.titleField]}`}><Pencil /></Link></Button>
                        <Button size="icon" variant="ghost" className="hover:text-red-700" onClick={() => remove(item)} aria-label={`Delete ${item[res.titleField]}`}><Trash2 /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
          </div>
        )}
      </div>
    </>
  );
}

function CollectionFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { data } = useApi<{ options: { value: string; label: string }[] }>("/api/admin/options?ref=collections");
  return <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Collection" className={inputClass + " w-auto max-w-52"}><option value="">All collections</option>{data?.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
}

/** Create and edit screen. The same field list validates the data on the server. */
export function ResourceForm({ name, item, siteUrl, isSuper }: { name: string; item: Data | null; siteUrl: string; isSuper: boolean }) {
  const res = RESOURCES[name];
  const router = useRouter();
  const start = () => ({ ...blank(res.fields), ...item, ...(res.seo ? { seo: { ...blank(SEO_FIELDS), ...item?.seo } } : {}) }) as Data;
  const [value, setValue] = useState<Data>(start);
  const [saved, setSaved] = useState(() => JSON.stringify(start()));
  const [tab, setTab] = useState("details");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [slugTouched, setSlugTouched] = useState(!!item);
  const dirty = JSON.stringify(value) !== saved;
  useUnsaved(dirty);
  const hasSlug = !!res.urlPrefix;

  const change = (next: Data) => {
    if (hasSlug && next.slug !== value.slug) setSlugTouched(true);
    else if (hasSlug && !slugTouched && next[res.titleField] !== value[res.titleField]) next = { ...next, slug: toSlug(next[res.titleField]) };
    setValue(next);
  };

  const save = async (status?: string) => {
    setBusy(true);
    setError("");
    try {
      const body = status ? { ...value, status } : value;
      const { item: out } = await api(item ? `/api/admin/${name}/${item.id}` : `/api/admin/${name}`, { method: item ? "PUT" : "POST", body });
      const next = { ...value, ...out, ...(name === "users" ? { password: "" } : {}) };
      setValue(next);
      setSaved(JSON.stringify(next));
      toast.success(hasSlug ? (next.status === "draft" ? "Saved as draft" : "Saved and live on the website") : "Saved");
      if (!item) router.replace(`/admin/${name}/${out.id}`);
      else router.refresh();
    } catch (e) {
      setError((e as Error).message);
      toast.error((e as Error).message);
    }
    setBusy(false);
  };
  const remove = async () => {
    if (!item || !(await confirm({ title: `Delete this ${res.singular}?`, text: `"${item[res.titleField]}" will be permanently deleted. This cannot be undone.` }))) return;
    try { await api(`/api/admin/${name}/${item.id}`, { method: "DELETE" }); toast.success("Deleted"); router.push(`/admin/${name}`); } catch (e) { toast.error((e as Error).message); }
  };

  const publishable = res.fields.some((f) => f.name === "status");
  const isDraft = value.status === "draft";
  return (
    <>
      <PageTitle title={item ? String(value[res.titleField] || res.singular) : `New ${res.singular}`} text={hasSlug && value.slug ? `${siteUrl}${res.urlPrefix}${value.slug}` : res.description}>
        <Button asChild variant="outline"><Link href={`/admin/${name}`}>Back</Link></Button>
        {item && hasSlug && <Button asChild variant="outline"><Link href={`/preview/${name}/${item.id}`} target="_blank" title={dirty ? "Shows the last saved version" : undefined}><Eye />Preview</Link></Button>}
        {publishable && (isDraft || !item) && <Button variant="outline" disabled={busy || (!dirty && !!item)} onClick={() => save("draft")}>Save draft</Button>}
        {publishable && (isDraft || !item) ? <Primary busy={busy} onClick={() => save("published")}>Publish</Primary> : <Primary busy={busy} disabled={!dirty} onClick={() => save()}>{item ? "Save changes" : "Create"}</Primary>}
      </PageTitle>
      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {res.seo && <Tabs tabs={[{ id: "details", label: "Details" }, { id: "seo", label: "SEO & sharing" }]} value={tab} onChange={setTab} />}
      {tab === "seo" && res.seo
        ? <SeoEditor value={value.seo} onChange={(seo) => setValue({ ...value, seo })} auto={autoSeo(res.seo, value)} siteUrl={siteUrl} isSuper={isSuper} />
        : <FieldPanels fields={res.fields} value={value} onChange={change} title="Main information" />}
      {item && <div className="mt-8 flex justify-end"><Button variant="ghost" className="text-red-700 hover:bg-red-50 hover:text-red-800" onClick={remove}><Trash2 />Delete {res.singular}</Button></div>}
    </>
  );
}
