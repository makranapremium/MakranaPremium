import Link from "next/link";
import { DayBars, RankBars } from "@/components/admin/cms/charts";
import Stat from "@/components/admin/cms/stat";
import { Badge, Empty, PageTitle, Panel } from "@/components/admin/cms/ui";
import type { Data } from "@/cms/fields";
import { can } from "@/cms/permissions";
import { requireUser } from "@/cms/server/auth";
import { ActivityLog } from "@/cms/server/models";
import { seoOverview } from "@/cms/server/seo";
import { contentStats, leadStats } from "@/cms/server/stats";
import { plain } from "@/cms/server/store";

const when = (d: string) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const may = (m: Parameters<typeof can>[1]) => can(user.role, m);
  const [{ denied }, content, leads, seo, activity] = await Promise.all([
    searchParams,
    contentStats(),
    may("leads") ? leadStats() : null,
    seoOverview(),
    may("activity") ? ActivityLog.find().sort({ at: -1 }).limit(7).lean() : null,
  ]);
  const issues = seo.filter((r) => r.issues.length).length;
  const link = (m: Parameters<typeof can>[1], href: string) => (may(m) ? href : undefined);
  const recent = plain<Data[]>(leads?.recent ?? []);
  const log = plain<Data[]>(activity ?? []);

  return (
    <>
      <PageTitle title={"Welcome, " + user.name} text="Here is what is happening on your website" />
      {denied && <p role="alert" className="mb-6 rounded-xl bg-[#f6ecd6] px-4 py-3 text-sm">Your role does not include that screen. Ask a Super Admin if you need it.</p>}

      {leads && (
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Total leads" value={leads.total} href="/admin/leads" />
          <Stat label="New leads" value={leads.new} note="Waiting for a reply" href="/admin/leads?status=new" />
          <Stat label="Contacted" value={leads.contacted} href="/admin/leads?status=contacted" />
          <Stat label="Converted" value={leads.converted} href="/admin/leads?status=converted" />
        </div>
      )}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Products" value={content.products} note={content.liveProducts + " published"} href={link("catalog", "/admin/products")} />
        <Stat label="Collections" value={content.collections} note={content.liveCollections + " published"} href={link("catalog", "/admin/collections")} />
        <Stat label="Pages" value={content.pages} note={content.livePages + " published, " + content.draftPages + " draft"} href={link("content", "/admin/pages")} />
        <Stat label="Addresses with SEO issues" value={issues} note={"of " + seo.length + " in total"} href={link("seo", "/admin/seo")} />
      </div>

      {leads && (
        <div className="mb-6 grid gap-6 lg:grid-cols-3">
          <Panel title="Enquiries" text="Last 30 days" className="lg:col-span-2">{leads.trend.some((d) => d.n) ? <DayBars data={leads.trend} unit="enquiries" /> : <Empty title="No enquiries in the last 30 days" text="The chart fills in as enquiries arrive." />}</Panel>
          <Panel title="Leads by source">{leads.sources.length ? <RankBars data={leads.sources} /> : <p className="text-sm text-stone-600">No enquiries yet.</p>}</Panel>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        {leads && (
          <Panel title="Recent enquiries" className="lg:col-span-2" action={<Link href="/admin/leads" className="text-sm text-gold-dark hover:underline">View all</Link>}>
            {recent.length ? <ul className="divide-y divide-stone-100">{recent.map((l) => <li key={l.id}><Link href={"/admin/leads/" + l.id} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-gold-dark"><span className="min-w-0"><span className="block truncate font-medium">{l.name}</span><span className="block truncate text-xs text-stone-600">{l.product || l.message}</span></span><span className="shrink-0 text-right"><Badge value={l.status} /><span className="mt-1 block text-xs text-stone-500">{when(l.createdAt)}</span></span></Link></li>)}</ul> : <p className="text-sm text-stone-600">Enquiries from your website forms will appear here.</p>}
          </Panel>
        )}
        {leads && <Panel title="Leads by product">{leads.products.length ? <RankBars data={leads.products} /> : <p className="text-sm text-stone-600">Shows which products people ask about, once enquiries come in from product pages.</p>}</Panel>}
        {activity && (
          <Panel title="Recent activity" className="lg:col-span-2" action={<Link href="/admin/activity" className="text-sm text-gold-dark hover:underline">View all</Link>}>
            {log.length ? <ul className="space-y-3 text-sm">{log.map((a) => <li key={a.id} className="flex justify-between gap-4"><span className="min-w-0 truncate"><b className="font-medium">{a.user}</b> {a.action} {a.entity}: {a.label}</span><span className="shrink-0 text-xs text-stone-500">{when(a.at)}</span></li>)}</ul> : <p className="text-sm text-stone-600">Changes made in this panel are listed here.</p>}
          </Panel>
        )}
        <Panel title="Website content">
          <dl className="space-y-3 text-sm">
            {[["Published pages", content.livePages], ["Draft pages", content.draftPages], ["Pages with unpublished edits", content.edits], ["Draft products", content.products - content.liveProducts], ["Draft collections", content.collections - content.liveCollections], ["Blog posts", content.blogs]].map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-stone-600">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
        </Panel>
      </div>
    </>
  );
}
