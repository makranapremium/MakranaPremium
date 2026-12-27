"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Copy, Film, Loader2, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Data } from "@/cms/fields";
import { api, confirm, Empty, fileSize, Gold, inputClass, Loading, Pager, Primary, Problem, useApi, when } from "./ui";

/** Width and height are read in the browser before the upload. */
const measure = (file: File) => new Promise<{ width: number; height: number }>((done) => {
  if (!file.type.startsWith("image/")) return done({ width: 0, height: 0 });
  const url = URL.createObjectURL(file);
  const img = new window.Image();
  img.onload = () => { done({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
  img.onerror = () => { done({ width: 0, height: 0 }); URL.revokeObjectURL(url); };
  img.src = url;
});

type Kind = "image" | "video";
interface LibraryProps { /** picking mode: called when a file is chosen */ onPick?: (item: Data) => void; kind?: Kind }

export default function MediaLibrary({ onPick, kind: only }: LibraryProps) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<string>(only ?? "");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");
  const [selected, setSelected] = useState<Data | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { data, error, loading, reload } = useApi(`/api/admin/media?q=${encodeURIComponent(q)}&kind=${kind}&page=${page}`);

  const upload = async (files: FileList | null) => {
    const list = [...(files ?? [])];
    let done = 0;
    for (const file of list) {
      setBusy(`Uploading ${done + 1} of ${list.length}...`);
      try {
        const size = await measure(file);
        const form = new FormData();
        form.set("file", file);
        form.set("width", String(size.width));
        form.set("height", String(size.height));
        const { item } = await api("/api/admin/media", { method: "POST", body: form });
        done++;
        if (onPick && list.length === 1 && (!only || item.kind === only)) { setBusy(""); return onPick(item); }
      } catch (e) {
        toast.error(`${file.name}: ${(e as Error).message}`);
      }
    }
    setBusy("");
    if (input.current) input.current.value = "";
    if (done) { toast.success(done === 1 ? "File uploaded" : `${done} files uploaded`); setPage(1); reload(); }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name or alt text" aria-label="Search media" className={inputClass + " pl-9"} />
        </div>
        {!only && (
          <select value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }} aria-label="File type" className={inputClass + " w-auto"}>
            <option value="">All files</option><option value="image">Images</option><option value="video">Videos</option>
          </select>
        )}
        <input ref={input} type="file" multiple={!onPick} accept={only === "video" ? "video/mp4,video/webm" : only === "image" ? "image/jpeg,image/png,image/webp,image/avif,image/gif" : "image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm"} className="hidden" onChange={(e) => upload(e.target.files)} aria-label="Choose files to upload" />
        <Gold type="button" className="h-10" disabled={!!busy} onClick={() => input.current?.click()}>{busy ? <><Loader2 className="animate-spin" />{busy}</> : <><Upload />Upload</>}</Gold>
      </div>

      {error ? <Problem message={error} retry={reload} /> : !data ? <Loading rows={3} /> : !data.items.length ? (
        <Empty title={q || kind ? "No files match" : "No files yet"} text="Images up to 10 MB (JPG, PNG, WebP, AVIF, GIF) and MP4 or WebM videos up to 50 MB." />
      ) : (
        <div className={loading ? "opacity-60" : ""}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {data.items.map((m: Data) => (
              <button key={m.id} type="button" onClick={() => (onPick ? onPick(m) : setSelected(m))} className="group overflow-hidden rounded-xl border border-stone-200 bg-white text-left transition hover:border-gold hover:shadow-md">
                <Thumb item={m} />
                <span className="block truncate px-2.5 pt-2 text-xs font-medium">{m.title || m.filename}</span>
                <span className="block truncate px-2.5 pb-2 text-[11px] text-stone-500">{fileSize(m.size)}{m.width ? ` · ${m.width}×${m.height}` : ""}{m.kind === "image" && !m.alt ? " · no alt text" : ""}</span>
              </button>
            ))}
          </div>
          <div className="mt-4"><Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} /></div>
        </div>
      )}
      {selected && <Details item={selected} onClose={() => setSelected(null)} onChanged={reload} />}
    </div>
  );
}

const Thumb = ({ item }: { item: Data }) => (
  <span className="relative block aspect-square bg-stone-100">
    {item.kind === "image" ? <Image src={item.url} alt={item.alt || ""} fill sizes="200px" className="object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-stone-400"><Film className="h-8 w-8" /></span>}
  </span>
);

function Details({ item, onClose, onChanged }: { item: Data; onClose: () => void; onChanged: () => void }) {
  const [title, setTitle] = useState(item.title);
  const [alt, setAlt] = useState(item.alt);
  const [busy, setBusy] = useState(false);
  const { data } = useApi(`/api/admin/media/${item.id}`);
  const full = () => (item.url.startsWith("/") ? window.location.origin + item.url : item.url);

  const save = async () => {
    setBusy(true);
    try { await api(`/api/admin/media/${item.id}`, { method: "PUT", body: { title, alt } }); toast.success("Details saved"); onChanged(); onClose(); }
    catch (e) { toast.error((e as Error).message); setBusy(false); }
  };
  const remove = async () => {
    if (!(await confirm({ title: "Delete this file?", text: `"${item.title || item.filename}" will be permanently deleted.` }))) return;
    try { await api(`/api/admin/media/${item.id}`, { method: "DELETE" }); toast.success("File deleted"); onChanged(); onClose(); }
    catch (e) { toast.error((e as Error).message); }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader><DialogTitle className="font-serif">File details</DialogTitle><DialogDescription className="break-all">{item.filename}</DialogDescription></DialogHeader>
        <div className="grid gap-5 sm:grid-cols-2">
          {item.kind === "image" ? <div className="relative aspect-square overflow-hidden rounded-xl bg-stone-100"><Image src={item.url} alt={alt || ""} fill sizes="320px" className="object-contain" /></div> : <video src={item.url} controls className="w-full rounded-xl bg-black" />}
          <div className="space-y-4 text-sm">
            <label className="block"><span className="mb-1 block font-medium">Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} maxLength={200} /></label>
            <label className="block"><span className="mb-1 block font-medium">Alt text</span><input value={alt} onChange={(e) => setAlt(e.target.value)} className={inputClass} maxLength={300} placeholder="Describe what the image shows" /></label>
            <dl className="grid grid-cols-2 gap-y-1.5 text-stone-600">
              <dt>Size</dt><dd>{fileSize(item.size)}</dd>
              {!!item.width && <><dt>Dimensions</dt><dd>{item.width} × {item.height}</dd></>}
              <dt>Uploaded</dt><dd>{when(item.createdAt)}</dd>
            </dl>
            <p className="text-stone-600">{!data ? "Checking where it is used..." : data.usage.length ? `Used in: ${data.usage.join(", ")}` : "Not used anywhere yet"}</p>
            <div className="flex flex-wrap gap-2">
              <Primary type="button" busy={busy} onClick={save}>Save</Primary>
              <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(full()).then(() => toast.success("Link copied"), () => toast.error("Could not copy the link"))}><Copy />Copy link</Button>
              <Button type="button" variant="outline" className="text-red-700" disabled={!data || data.usage.length > 0} title={data?.usage.length ? "Files in use cannot be deleted" : undefined} onClick={remove}><Trash2 />Delete</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function MediaPicker({ kind, onPick, onClose }: { kind: Kind; onPick: (item: Data) => void; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto rounded-2xl sm:max-w-4xl">
        <DialogHeader><DialogTitle className="font-serif">Media Library</DialogTitle><DialogDescription>Choose {kind === "image" ? "an image" : "a video"}, or upload a new one.</DialogDescription></DialogHeader>
        <MediaLibrary kind={kind} onPick={(m) => { onPick(m); onClose(); }} />
      </DialogContent>
    </Dialog>
  );
}
