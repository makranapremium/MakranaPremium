"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { blank, type Data } from "@/cms/fields";
import { parseSchema, type SeoRow } from "@/cms/seo";
import { DEFAULT_ROBOTS, SETTINGS } from "@/cms/settings";
import { api, inputClass, Loading, PageTitle, Panel, Primary, Problem, useApi, useUnsaved } from "./ui";
import { FieldPanels } from "./fields";
import { SchemaResult } from "./seo-editor";

/** One screen for every settings group: general, business, header, footer, SEO, schema, integrations. */
export default function SettingsForm({ name, value: initial, children }: { name: string; value: Data; children?: ReactNode }) {
  const def = SETTINGS[name];
  const router = useRouter();
  const start = { ...blank(def.fields), ...initial };
  const [value, setValue] = useState<Data>(start);
  const [saved, setSaved] = useState(() => JSON.stringify(start));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = JSON.stringify(value) !== saved;
  useUnsaved(dirty);

  const save = async () => {
    setBusy(true); setError("");
    try {
      const { item } = await api(`/api/admin/settings/${name}`, { method: "PUT", body: value });
      setValue(item); setSaved(JSON.stringify(item));
      toast.success("Saved: the website is updated");
      router.refresh();
    } catch (e) { setError((e as Error).message); toast.error((e as Error).message); }
    setBusy(false);
  };
  return (
    <>
      <PageTitle title={def.label} text={def.description}>
        {name === "seo" && <Button variant="outline" onClick={() => setValue({ ...value, robots: DEFAULT_ROBOTS })}>Reset robots.txt</Button>}
        <Primary busy={busy} disabled={!dirty} onClick={save}>Save changes</Primary>
      </PageTitle>
      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <FieldPanels fields={def.fields} value={value} onChange={setValue} title={def.label} extra={name === "schema" && value.custom ? { [def.label]: <SchemaResult {...parseSchema(value.custom)} /> } : undefined} />
      {children && <div className="mt-6">{children}</div>}
    </>
  );
}

/** Shows the exact JSON-LD a page sends to Google. */
export function SchemaPreview({ rows, siteUrl }: { rows: Pick<SeoRow, "kind" | "id" | "name" | "url">[]; siteUrl: string }) {
  const [pick, setPick] = useState(0);
  const row = rows[pick];
  return (
    <Panel title="Preview by page" text="Exactly what Google receives for each address, using your saved settings">
      <label className="mb-4 block text-sm font-medium">Page<select value={pick} onChange={(e) => setPick(Number(e.target.value))} className={inputClass + " mt-1.5 font-normal"}>{rows.map((r, i) => <option key={r.kind + r.id} value={i}>{r.name} ({r.url})</option>)}</select></label>
      {row && <SchemaOutput key={row.kind + row.id} row={row} siteUrl={siteUrl} />}
    </Panel>
  );
}

function SchemaOutput({ row, siteUrl }: { row: { kind: string; id: string; url: string }; siteUrl: string }) {
  const { data, error, reload } = useApi(`/api/admin/schema?kind=${row.kind}&id=${row.id}`);
  if (error) return <Problem message={error} retry={reload} />;
  if (!data) return <Loading rows={3} />;
  if (!data.schema) return <p className="text-sm text-stone-600">Schema markup is switched off for this page.</p>;
  const text = JSON.stringify(data.schema, null, 2);
  return (
    <>
      <SchemaResult {...parseSchema(text)} />
      <pre tabIndex={0} className="mt-4 max-h-96 overflow-auto rounded-xl bg-charcoal p-4 font-mono text-xs leading-5 text-stone-100">{text}</pre>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(text).then(() => toast.success("Copied"), () => toast.error("Could not copy"))}><Copy />Copy</Button>
        <Button asChild variant="outline" size="sm"><a href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(siteUrl + row.url)}`} target="_blank" rel="noopener noreferrer"><ExternalLink />Test the live page with Google</a></Button>
      </div>
    </>
  );
}
