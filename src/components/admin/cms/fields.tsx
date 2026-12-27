"use client";

import { useId, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { blank, isImageUrl, toSlug, type Data, type Field } from "@/cms/fields";
import { MediaPicker } from "./media";
import { inputClass, Panel, useApi } from "./ui";

const BlogEditor = dynamic(() => import("@/components/blog/blog-editor"), { ssr: false, loading: () => <div className="h-48 animate-pulse rounded-xl bg-stone-100" /> });

type Change = (v: any) => void;

/** Panels by group. Used by every form in the admin panel. */
export function FieldPanels({ fields, value, onChange, title, extra }: { fields: Field[]; value: Data; onChange: (v: Data) => void; title: string; extra?: Record<string, ReactNode> }) {
  const groups = [...new Set(fields.map((f) => f.group ?? title))];
  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <Panel key={g} title={g}>
          <FieldGrid fields={fields.filter((f) => (f.group ?? title) === g)} value={value} onChange={onChange} />
          {extra?.[g]}
        </Panel>
      ))}
    </div>
  );
}

export function FieldGrid({ fields, value, onChange }: { fields: Field[]; value: Data; onChange: (v: Data) => void }) {
  return (
    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
      {fields.map((f) => <FieldInput key={f.name} field={f} value={value[f.name]} onChange={(v) => onChange({ ...value, [f.name]: v })} />)}
    </div>
  );
}

const STANDALONE = ["list", "images", "refs", "richtext", "tags", "image"];

export function FieldInput({ field: f, value, onChange }: { field: Field; value: any; onChange: Change }) {
  const id = useId();
  const wide = f.full || ["textarea", "code", "list", "images", "richtext"].includes(f.type);
  if (f.type === "switch") {
    return (
      <div className={`flex items-start justify-between gap-4 rounded-lg border border-stone-200 px-4 py-3 ${wide ? "sm:col-span-2" : ""}`}>
        <div><label htmlFor={id} className="text-sm font-medium">{f.label}</label>{f.help && <p className="mt-0.5 text-xs text-stone-500">{f.help}</p>}</div>
        <Switch id={id} on={value ?? f.default ?? false} onChange={onChange} />
      </div>
    );
  }
  const label = <>{f.label}{f.required && <span className="text-red-700" title={f.required === "publish" ? "Needed before publishing" : "Required"}> *</span>}</>;
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`} {...(STANDALONE.includes(f.type) ? { role: "group", "aria-labelledby": id + "-l" } : {})}>
      {STANDALONE.includes(f.type) ? <span id={id + "-l"} className="mb-1.5 block text-sm font-medium">{label}</span> : <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>}
      <Control id={id} field={f} value={value} onChange={onChange} />
      {f.help && <p className="mt-1 text-xs text-stone-500">{f.help}</p>}
    </div>
  );
}

export const Switch = ({ id, on, onChange, label }: { id?: string; on: boolean; onChange: (v: boolean) => void; label?: string }) => (
  <button id={id} type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${on ? "bg-gold-dark" : "bg-stone-300"}`}>
    <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

function Control({ id, field: f, value, onChange }: { id: string; field: Field; value: any; onChange: Change }) {
  const text = { id, value: value ?? "", placeholder: f.placeholder, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value) };
  switch (f.type) {
    case "textarea": return <><textarea {...text} rows={4} className={inputClass + " h-auto py-2 leading-6"} />{f.max && f.max <= 500 && <p className="mt-1 text-right text-xs text-stone-500">{String(value ?? "").length} / {f.max}</p>}</>;
    case "code": return <textarea {...text} rows={9} spellCheck={false} className={inputClass + " h-auto py-2 font-mono text-xs leading-5"} />;
    case "number": return <input {...text} type="number" step="any" className={inputClass} />;
    case "password": return <input {...text} type="password" autoComplete="new-password" className={inputClass} />;
    case "email": return <input {...text} type="email" className={inputClass} />;
    case "slug": return <input {...text} onBlur={(e) => onChange(toSlug(e.target.value))} className={inputClass + " font-mono text-[13px]"} spellCheck={false} />;
    case "select": return <select id={id} value={value ?? f.default ?? ""} onChange={(e) => onChange(e.target.value)} className={inputClass}>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    case "image": return <ImageInput value={value} onChange={onChange} />;
    case "video": return <VideoInput id={id} value={value} onChange={onChange} />;
    case "images": return <ImagesInput value={value ?? []} onChange={onChange} />;
    case "tags": return <TagsInput label={f.label} value={value ?? []} onChange={onChange} />;
    case "ref": return <RefInput id={id} field={f} value={value} onChange={onChange} />;
    case "refs": return <RefsInput field={f} value={value ?? []} onChange={onChange} />;
    case "list": return <ListInput field={f} value={value ?? []} onChange={onChange} />;
    case "richtext": return <div className="cms-richtext"><BlogEditor value={value} onChange={onChange} /></div>;
    default: return <input {...text} type="text" className={inputClass} />;
  }
}

function ImageInput({ value, onChange }: { value?: string; onChange: Change }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => setOpen(true)} className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-stone-300 bg-ivory text-stone-400 hover:border-gold" aria-label={value ? "Change image" : "Choose image"}>
        {value && isImageUrl(value) ? <Image src={value} alt="" fill sizes="80px" className="object-cover" /> : <ImagePlus className="h-6 w-6" />}
      </button>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>{value ? "Change" : "Choose image"}</Button>
        {value && <Button type="button" size="sm" variant="ghost" className="text-stone-600" onClick={() => onChange("")}>Remove</Button>}
      </div>
      {open && <MediaPicker kind="image" onClose={() => setOpen(false)} onPick={(m) => onChange(m.url)} />}
    </div>
  );
}

function VideoInput({ id, value, onChange }: { id: string; value?: string; onChange: Change }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex gap-2">
      <input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className={inputClass} />
      <Button type="button" variant="outline" className="h-10" onClick={() => setOpen(true)}>Choose uploaded</Button>
      {open && <MediaPicker kind="video" onClose={() => setOpen(false)} onPick={(m) => onChange(m.url)} />}
    </div>
  );
}

const move = <T,>(list: T[], from: number, to: number) => { const l = [...list]; l.splice(to, 0, ...l.splice(from, 1)); return l; };

function Order({ i, n, onMove, onRemove, what }: { i: number; n: number; onMove: (to: number) => void; onRemove: () => void; what: string }) {
  const b = "rounded p-1.5 text-stone-500 hover:bg-stone-100 hover:text-charcoal disabled:opacity-30";
  return (
    <span className="flex shrink-0">
      <button type="button" className={b} disabled={i === 0} onClick={() => onMove(i - 1)} aria-label={`Move ${what} up`}><ArrowUp className="h-4 w-4" /></button>
      <button type="button" className={b} disabled={i === n - 1} onClick={() => onMove(i + 1)} aria-label={`Move ${what} down`}><ArrowDown className="h-4 w-4" /></button>
      <button type="button" className={b + " hover:text-red-700"} onClick={onRemove} aria-label={`Remove ${what}`}><Trash2 className="h-4 w-4" /></button>
    </span>
  );
}

function ImagesInput({ value, onChange }: { value: { url: string; alt: string }[]; onChange: Change }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      {value.map((g, i) => (
        <div key={g.url + i} className="flex items-center gap-3 rounded-xl border border-stone-200 p-2">
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">{isImageUrl(g.url) && <Image src={g.url} alt="" fill sizes="56px" className="object-cover" />}</span>
          <input value={g.alt} onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, alt: e.target.value } : x)))} placeholder="Alt text: describe the photo" aria-label={`Alt text for photo ${i + 1}`} className={inputClass} />
          <Order i={i} n={value.length} what={`photo ${i + 1}`} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}><Plus />Add photo</Button>
      {open && <MediaPicker kind="image" onClose={() => setOpen(false)} onPick={(m) => onChange([...value, { url: m.url, alt: m.alt ?? "" }])} />}
    </div>
  );
}

function TagsInput({ value, onChange, label }: { value: string[]; onChange: Change; label: string }) {
  const [text, setText] = useState("");
  const add = () => { const t = text.trim(); if (t && !value.includes(t)) onChange([...value, t]); setText(""); };
  return (
    <div className="rounded-lg border border-stone-300 bg-white p-2 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/25">
      <div className="flex flex-wrap items-center gap-1.5">
        {value.map((t, i) => <span key={t + i} className="flex items-center gap-1 rounded-md bg-ivory px-2 py-1 text-sm">{t}<button type="button" onClick={() => onChange(value.filter((_, n) => n !== i))} aria-label={`Remove ${t}`}><X className="h-3.5 w-3.5 text-stone-500 hover:text-red-700" /></button></span>)}
        <input value={text} onChange={(e) => setText(e.target.value)} onBlur={add} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1)); }} placeholder="Type and press Enter" aria-label={`Add to ${label}`} className="h-8 min-w-36 flex-1 px-1 text-sm outline-none" />
      </div>
    </div>
  );
}

const useOptions = (ref?: string) => useApi<{ options: { value: string; label: string }[] }>(`/api/admin/options?ref=${ref}`).data?.options;

function RefInput({ id, field, value, onChange }: { id: string; field: Field; value?: string | null; onChange: Change }) {
  const list = useOptions(field.ref);
  return (
    <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} className={inputClass}>
      <option value="">{list ? "Choose..." : "Loading..."}</option>
      {list?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function RefsInput({ field, value, onChange }: { field: Field; value: string[]; onChange: Change }) {
  const list = useOptions(field.ref);
  return (
    <div className="space-y-2">
      {value.length > 0 && <div className="flex flex-wrap gap-1.5">{value.map((v) => { const name = list?.find((o) => o.value === v)?.label ?? "..."; return <span key={v} className="flex items-center gap-1 rounded-md bg-ivory px-2 py-1 text-sm">{name}<button type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Remove ${name}`}><X className="h-3.5 w-3.5" /></button></span>; })}</div>}
      <select value="" onChange={(e) => e.target.value && onChange([...value, e.target.value])} aria-label={`Add to ${field.label}`} className={inputClass}>
        <option value="">Add...</option>
        {list?.filter((o) => !value.includes(o.value)).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

let nextKey = 0;
function ListInput({ field, value, onChange }: { field: Field; value: Data[]; onChange: Change }) {
  // Keys follow each item when it moves, so text editors keep their own content
  const [keys, setKeys] = useState<number[]>(() => value.map(() => nextKey++));
  const [open, setOpen] = useState<number | null>(null);
  const what = field.itemLabel ?? "item";
  const fields = field.fields ?? [];
  const simple = fields.length <= 2 && fields.every((f) => ["text", "url"].includes(f.type));
  const nameOf = (item: Data) => fields.filter((f) => ["text", "url"].includes(f.type)).map((f) => item[f.name]).filter(Boolean).slice(0, 2).join(" · ");
  return (
    <div className="space-y-2">
      {value.map((item, i) => {
        const key = keys[i] ?? -i - 1;
        const set = (v: Data) => onChange(value.map((x, n) => (n === i ? v : x)));
        const order = <Order i={i} n={value.length} what={`${what} ${i + 1}`} onMove={(to) => { onChange(move(value, i, to)); setKeys(move(keys, i, to)); }} onRemove={() => { onChange(value.filter((_, n) => n !== i)); setKeys(keys.filter((_, n) => n !== i)); }} />;
        if (simple) {
          return (
            <div key={key} className="flex items-center gap-2">
              {fields.map((f) => <input key={f.name} value={item[f.name] ?? ""} onChange={(e) => set({ ...item, [f.name]: e.target.value })} placeholder={f.label} aria-label={`${what} ${i + 1}: ${f.label}`} className={inputClass + " min-w-0"} />)}
              {order}
            </div>
          );
        }
        return (
          <div key={key} className="rounded-xl border border-stone-200 bg-ivory/50">
            <div className="flex items-center gap-2 py-1.5 pl-4 pr-2">
              <button type="button" onClick={() => setOpen(open === key ? null : key)} aria-expanded={open === key} className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left text-sm">
                <ChevronDown className={`h-4 w-4 shrink-0 text-stone-400 transition ${open === key ? "rotate-180" : ""}`} />
                <span className="truncate">{nameOf(item) || <span className="capitalize text-stone-500">{what} {i + 1}</span>}</span>
              </button>
              {order}
            </div>
            {open === key && <div className="border-t border-stone-200 bg-white p-4"><FieldGrid fields={fields} value={item} onChange={set} /></div>}
          </div>
        );
      })}
      <Button type="button" variant="outline" size="sm" onClick={() => { const k = nextKey++; onChange([...value, blank(fields)]); setKeys([...keys, k]); setOpen(k); }}><Plus />Add {what}</Button>
    </div>
  );
}
