"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Activity, Award, BarChart3, Bell, BookOpen, Boxes, Building2, Code2, CornerDownRight, ExternalLink, FileText, Files, HelpCircle, Home, Image as ImageIcon, Images, Inbox, Info, LayoutDashboard, LayoutGrid, LogOut, Menu, Package, PanelBottom, PanelTop, PenLine, Phone, Plug, Plus, Quote, Search, Settings, SlidersHorizontal, Users, Wrench, X, type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/(admin)/login/actions";
import type { NavGroup } from "./nav";
import { ConfirmHost } from "./ui";

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard, chart: BarChart3, activity: Activity, inbox: Inbox, home: Home, info: Info, book: BookOpen, award: Award, wrench: Wrench, file: FileText, grid: LayoutGrid, image: ImageIcon, quote: Quote, help: HelpCircle, phone: Phone, files: Files, header: PanelTop, footer: PanelBottom, pen: PenLine, boxes: Boxes, plus: Plus, package: Package, search: Search, code: Code2, redirect: CornerDownRight, sliders: SlidersHorizontal, images: Images, settings: Settings, building: Building2, plug: Plug, users: Users,
};

interface Props { user: { name: string; role: string }; groups: NavGroup[]; logo: string; newLeads: number | null; children: React.ReactNode }

export default function Shell({ user, groups, logo, newLeads, children }: Props) {
  const pathname = usePathname();
  const nav = useSearchParams().get("nav");
  const [menu, setMenu] = useState(false);

  // Longest matching address wins, so "Create Collection" does not also light up "All Collections"
  const all = groups.flatMap((g) => g.items);
  const byNav = nav ? all.find((i) => i.nav === nav) : undefined;
  const active = byNav ?? all.filter((i) => !i.nav && (pathname === i.href || pathname.startsWith(i.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0];

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {menu && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMenu(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col lg:w-64 bg-charcoal text-stone-300 transition-[translate,visibility] duration-200 lg:visible lg:translate-x-0 ${menu ? "visible translate-x-0" : "invisible -translate-x-full"}`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <Image src={logo} alt="" width={40} height={40} className="h-10 w-10 rounded-full border border-gold/60 object-cover" />
          <div className="min-w-0 flex-1">
            <p className="whitespace-nowrap font-serif text-[13px] tracking-[0.08em] text-white">MAKRANA PREMIUM</p>
            <p className="text-[10px] tracking-[0.28em] text-gold-light">ADMIN PANEL</p>
          </div>
          <button type="button" className="lg:hidden" onClick={() => setMenu(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-color:#57534e_transparent] [scrollbar-width:thin]">
          {groups.map((g) => (
            <div key={g.label} className="mb-5">
              <p className="mb-1.5 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-stone-400">{g.label}</p>
              {g.items.map((i) => {
                const I = ICONS[i.icon] ?? FileText;
                const on = i === active;
                return (
                  <Link key={i.href} href={i.href} prefetch={false} onClick={() => setMenu(false)} aria-current={on ? "page" : undefined} className={`mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${on ? "bg-white/10 text-white shadow-[inset_3px_0_0_var(--color-gold)]" : "hover:bg-white/5 hover:text-white"}`}>
                    <I className={`h-4 w-4 shrink-0 ${on ? "text-gold-light" : "text-stone-400"}`} />
                    <span className="flex-1">{i.label}</span>
                    {i.icon === "inbox" && !!newLeads && <span className="rounded-full bg-gold px-1.5 text-[11px] font-semibold text-charcoal">{newLeads}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-stone-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button type="button" className="rounded-lg p-2 hover:bg-stone-100 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <QuickFind groups={groups} />
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            <Link href="/" target="_blank" className="flex items-center gap-2 rounded-lg p-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-charcoal" aria-label="View website"><ExternalLink className="h-4 w-4" /><span className="hidden md:inline">View website</span></Link>
            {newLeads !== null && (
              <Link href="/admin/leads?status=new" className="relative rounded-lg p-2 text-stone-600 hover:bg-stone-100" aria-label={`${newLeads} new enquiries`}>
                <Bell className="h-5 w-5" />{newLeads > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-dark ring-2 ring-white" />}
              </Link>
            )}
            <div className="hidden text-right leading-tight sm:block"><p className="text-sm font-medium">{user.name}</p><p className="text-xs text-stone-500">{user.role}</p></div>
            <form action={logout}><button className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 hover:text-red-700" aria-label="Sign out" title="Sign out"><LogOut className="h-5 w-5" /></button></form>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </div>
      <ConfirmHost />
    </div>
  );
}

/** Jump to any screen by typing its name. */
function QuickFind({ groups }: { groups: NavGroup[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const hits = q.trim() ? groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label }))).filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 7) : [];
  return (
    <form className="relative w-full max-w-xs" onSubmit={(e) => { e.preventDefault(); if (hits[0]) { router.push(hits[0].href); setQ(""); } }}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
      <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} placeholder="Find a screen..." aria-label="Find a screen" className="h-10 w-full rounded-lg border border-stone-200 bg-ivory pl-9 pr-3 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/25" />
      {q.trim() && (
        <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-xl">
          {hits.length ? hits.map((i) => <Link key={i.href} href={i.href} onClick={() => setQ("")} className="flex justify-between px-4 py-2 text-sm hover:bg-ivory"><span>{i.label}</span><span className="text-xs text-stone-500">{i.group}</span></Link>) : <p className="px-4 py-3 text-sm text-stone-500">No screen with that name</p>}
        </div>
      )}
    </form>
  );
}
