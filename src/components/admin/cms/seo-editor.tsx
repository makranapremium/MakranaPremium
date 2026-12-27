"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Data } from "@/cms/fields";
import { toSlug } from "@/cms/fields";
import { checkSeo, DESC_RANGE, parseSchema, SEO_FIELDS, TITLE_RANGE, type SeoAuto, type SeoKind } from "@/cms/seo";
import { api, inputClass, PageTitle, Panel, Primary, useUnsaved } from "./ui";
import { FieldPanels } from "./fields";

const Meter = ({ label, n, range }: { label: string; n: number; range: readonly [number, number] }) => {
  const ok = n >= range[0] && n <= range[1];
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span>{label}</span><span className={ok ? "text-emerald-800" : "text-red-700"}>{n} characters, aim for {range[0]} to {range[1]}</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-stone-200"><div className={`h-full rounded-full ${ok ? "bg-emerald-600" : "bg-red-600"}`} style={{ width: `${Math.min(100, (n / range[1]) * 100)}%` }} /></div>
    </div>
  );
};

/** SEO fields with live previews and checks. Used by pages, products, collections and the SEO Manager. */
export default function SeoEditor({ value, onChange, auto, siteUrl, isSuper }: { value: Data; onChange: (v: Data) => void; auto: SeoAuto; siteUrl: string; isSuper: boolean }) {
  const { title, description, issues, score } = checkSeo(value, auto, siteUrl);
  const [dupes, setDupes] = useState<{ title: string[]; description: string[] }>({ title: [], description: [] });
  useEffect(() => {
    const t = setTimeout(() => {
      api<{ title: string[]; description: string[] }>(`/api/admin/seo?check=1&title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}&url=${encodeURIComponent(auto.url)}`).then(setDupes, () => {});
    }, 700);
    return () => clearTimeout(t);
  }, [title, description, auto.url]);

  const all = [
    ...(dupes.title.length ? [`Same title as ${dupes.title.slice(0, 3).join(", ")}`] : []),
    ...(dupes.description.length ? [`Same description as ${dupes.description.slice(0, 3).join(", ")}`] : []),
    ...issues,
  ];
  const total = Math.max(0, score - (dupes.title.length ? 15 : 0) - (dupes.description.length ? 15 : 0));
  const schema = parseSchema(value.customSchema);
  const image = value.ogImage || auto.image;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="order-2 min-w-0 xl:order-1">
        <FieldPanels
          title="SEO" fields={isSuper ? SEO_FIELDS : SEO_FIELDS.filter((f) => f.name !== "headScripts")} value={value} onChange={onChange}
          extra={value.customSchema ? { "Schema & scripts": <SchemaResult {...schema} /> } : undefined}
        />
      </div>
      <aside className="order-1 space-y-6 xl:sticky xl:top-24 xl:order-2 xl:self-start">
        <Panel title="Google preview">
          <div className="space-y-1 rounded-xl border border-stone-200 p-4 font-sans">
            <p className="truncate text-xs text-stone-600">{siteUrl.replace(/^https?:\/\//, "")}{auto.url === "/" ? "" : auto.url.replace(/\//g, " › ")}</p>
            <p className="line-clamp-2 text-lg leading-6 text-[#1a0dab]">{title}</p>
            <p className="line-clamp-3 text-sm leading-5 text-stone-700">{description || "No description yet"}</p>
          </div>
          <div className="mt-4 space-y-3"><Meter label="Title" n={title.length} range={TITLE_RANGE} /><Meter label="Description" n={description.length} range={DESC_RANGE} /></div>
        </Panel>
        <Panel title="Sharing preview">
          <div className="overflow-hidden rounded-xl border border-stone-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {image ? <img src={image} alt="" className="aspect-[1.91/1] w-full bg-stone-100 object-cover" /> : <div className="flex aspect-[1.91/1] items-center justify-center bg-stone-100 text-xs text-stone-500">The default sharing image is used</div>}
            <div className="bg-ivory p-3"><p className="line-clamp-1 text-sm font-medium">{value.ogTitle || title}</p><p className="line-clamp-2 text-xs text-stone-600">{value.ogDescription || description}</p></div>
          </div>
        </Panel>
        <Panel title={`Completeness: ${total}%`}>
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-gold-dark" style={{ width: `${total}%` }} /></div>
          <p className="mb-3 text-sm">{value.index === false ? "Hidden from Google" : "Google may index this page"}</p>
          {all.length ? <ul className="space-y-2 text-sm">{all.map((i) => <li key={i} className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />{i}</li>)}</ul> : <p className="flex gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-emerald-700" />No problems found</p>}
        </Panel>
      </aside>
    </div>
  );
}

export const SchemaResult = ({ nodes, errors, warnings }: { nodes: Data[]; errors: string[]; warnings: string[] }) => (
  <div className="mt-4 space-y-1.5 text-sm" role="status">
    {errors.map((e) => <p key={e} className="flex gap-2 text-red-700"><AlertTriangle className="h-4 w-4 shrink-0" />{e}</p>)}
    {!errors.length && <p className="flex gap-2 text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />Valid: {nodes.map((n) => String([n["@type"]].flat()[0])).join(", ")}</p>}
    {warnings.map((w) => <p key={w} className="flex gap-2 text-gold-dark"><AlertTriangle className="h-4 w-4 shrink-0" />{w}</p>)}
  </div>
);

/** Stand-alone SEO screen for one URL. */
export function SeoScreen({ kind, id, name, seo, auto, slug, siteUrl, isSuper }: { kind: SeoKind; id: string; name: string; seo: Data; auto: SeoAuto; slug: string | null; siteUrl: string; isSuper: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(seo);
  const [address, setAddress] = useState(slug);
  const [saved, setSaved] = useState(JSON.stringify([seo, slug]));
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify([value, address]) !== saved;
  useUnsaved(dirty);
  const save = async () => {
    setBusy(true);
    try {
      const { item, slug: s } = await api(`/api/admin/seo/${kind}/${id}`, { method: "PUT", body: { seo: value, ...(slug !== null ? { slug: address } : {}) } });
      setValue(item); setAddress(s); setSaved(JSON.stringify([item, s]));
      toast.success("SEO saved and live on the website");
      router.refresh();
    } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  };
  return (
    <>
      <PageTitle title={name} text={siteUrl + auto.url}>
        <Button asChild variant="outline"><Link href="/admin/seo">Back</Link></Button>
        <Button asChild variant="outline"><Link href={auto.url} target="_blank"><ExternalLink />Open page</Link></Button>
        <Primary busy={busy} disabled={!dirty} onClick={save}>Save SEO</Primary>
      </PageTitle>
      {address !== null && (
        <Panel className="mb-6">
          <label htmlFor="seo-slug" className="mb-1.5 block text-sm font-medium">Web address (slug)</label>
          <input id="seo-slug" value={address} onChange={(e) => setAddress(e.target.value)} onBlur={() => setAddress((a) => (a ?? "").split("/").map(toSlug).filter(Boolean).join("/"))} className={inputClass + " font-mono text-[13px]"} spellCheck={false} />
          <p className="mt-1 text-xs text-stone-500">Changing this adds a 301 redirect from the old address, so existing links keep working.</p>
        </Panel>
      )}
      <SeoEditor value={value} onChange={setValue} auto={auto} siteUrl={siteUrl} isSuper={isSuper} />
    </>
  );
}
