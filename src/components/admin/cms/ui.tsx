"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Inbox, Loader2 } from "lucide-react";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { Data } from "@/cms/fields";

/** Calls an admin API and turns every failure into a readable message. */
export async function api<T = Data>(url: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const isForm = options.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(url, {
      method: options.method ?? "GET",
      cache: "no-store",
      ...(options.body === undefined ? {} : { body: isForm ? (options.body as FormData) : JSON.stringify(options.body) }),
      ...(options.body === undefined || isForm ? {} : { headers: { "Content-Type": "application/json" } }),
    });
  } catch {
    throw new Error("No connection to the server. Please check your internet and try again.");
  }
  const json = await res.json().catch(() => null);
  if (res.status === 401) window.location.href = "/login";
  if (!res.ok) throw new Error(json?.message ?? (res.status === 413 ? "This file is too large." : "Something went wrong. Please try again."));
  return json as T;
}

export function useApi<T = Data>(url: string) {
  const [state, setState] = useState<{ url: string; data?: T; error?: string }>({ url: "" });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    api<T>(url).then((data) => live && setState({ url, data }), (e) => live && setState({ url, error: e.message }));
    return () => { live = false; };
  }, [url, version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: state.data, error: state.url === url ? state.error : undefined, loading: state.url !== url, reload };
}

/** Warns before the browser closes with unsaved changes. */
export function useUnsaved(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stop);
    return () => window.removeEventListener("beforeunload", stop);
  }, [dirty]);
}

/* ---------- confirmation dialog, used as: if (await confirm({...})) ---------- */
interface Ask { title: string; text: string; action?: string; danger?: boolean }
let open: ((a: Ask, done: (ok: boolean) => void) => void) | null = null;
export const confirm = (a: Ask) => new Promise<boolean>((done) => (open ? open(a, done) : done(false)));

export function ConfirmHost() {
  const [ask, setAsk] = useState<(Ask & { done: (ok: boolean) => void }) | null>(null);
  useEffect(() => {
    open = (a, done) => setAsk({ ...a, done });
    return () => { open = null; };
  }, []);
  const close = (ok: boolean) => { ask?.done(ok); setAsk(null); };
  return (
    <AlertDialog open={!!ask} onOpenChange={(o) => !o && close(false)}>
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif text-xl">{ask?.title}</AlertDialogTitle>
          <AlertDialogDescription>{ask?.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => close(true)} className={ask?.danger === false ? "bg-charcoal hover:bg-black" : "bg-red-700 text-white hover:bg-red-800"}>{ask?.action ?? "Delete"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ---------- layout pieces ---------- */
export function PageTitle({ title, text, children }: { title: string; text?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-serif text-2xl text-charcoal sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-sm text-stone-600">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, text, children, className = "", action }: { title?: string; text?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={`rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(28,26,23,0.05)] sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>{title && <h2 className="font-serif text-lg text-charcoal">{title}</h2>}{text && <p className="mt-0.5 text-sm text-stone-600">{text}</p>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Primary({ busy, children, ...props }: React.ComponentProps<typeof Button> & { busy?: boolean }) {
  return <Button {...props} disabled={busy || props.disabled} className={`rounded-lg bg-charcoal text-white hover:bg-black ${props.className ?? ""}`}>{props.asChild ? children : <>{busy && <Loader2 className="animate-spin" />}{children}</>}</Button>;
}
export function Gold({ busy, children, ...props }: React.ComponentProps<typeof Button> & { busy?: boolean }) {
  return <Button {...props} disabled={busy || props.disabled} className={`rounded-lg bg-gold-dark text-white hover:bg-[#6f5424] ${props.className ?? ""}`}>{props.asChild ? children : <>{busy && <Loader2 className="animate-spin" />}{children}</>}</Button>;
}

const TONES: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-800", yes: "bg-emerald-50 text-emerald-800", converted: "bg-emerald-50 text-emerald-800", connected: "bg-emerald-50 text-emerald-800",
  new: "bg-[#f6ecd6] text-gold-dark", interested: "bg-[#f6ecd6] text-gold-dark", "follow-up": "bg-sky-50 text-sky-800", contacted: "bg-sky-50 text-sky-800",
};
export const Badge = ({ value }: { value: string }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${TONES[value.toLowerCase()] ?? "bg-stone-100 text-stone-700"}`}>{value.replace(/-/g, " ")}</span>
);

export const Loading = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-3 p-5" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-stone-100" />)}</div>
);

export const Empty = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ivory text-gold-dark"><Inbox className="h-6 w-6" /></div>
    <p className="font-serif text-lg text-charcoal">{title}</p>
    {text && <p className="mt-1 max-w-sm text-sm text-stone-600">{text}</p>}
    {children && <div className="mt-5">{children}</div>}
  </div>
);

export const Problem = ({ message, retry }: { message: string; retry?: () => void }) => (
  <Empty title="This could not be loaded" text={message}>{retry && <Button variant="outline" onClick={retry}>Try again</Button>}</Empty>
);

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-stone-100 px-5 py-3 text-sm text-stone-600">
      <span>{total} in total</span>
      {pages > 1 && (
        <span className="flex items-center gap-2">
          <Button size="icon" variant="outline" className="h-8 w-8" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft /></Button>
          Page {page} of {pages}
          <Button size="icon" variant="outline" className="h-8 w-8" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight /></Button>
        </span>
      )}
    </div>
  );
}

export const inputClass = "h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-charcoal outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25 disabled:bg-stone-100";

export const when = (d?: string | Date) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "");
export const fileSize = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="mb-6 flex gap-6 overflow-x-auto overflow-y-hidden border-b border-stone-200">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium ${value === t.id ? "border-gold text-charcoal" : "border-transparent text-stone-500 hover:text-charcoal"}`}>{t.label}</button>
      ))}
    </div>
  );
}
