import { DayBars, RankBars } from "@/components/admin/cms/charts";
import Stat from "@/components/admin/cms/stat";
import { Empty, PageTitle, Panel } from "@/components/admin/cms/ui";
import { can } from "@/cms/permissions";
import { requireUser } from "@/cms/server/auth";
import { viewStats } from "@/cms/server/stats";
import { getSettings } from "@/cms/server/store";
import { Visitor } from "@/lib/models";

export default async function AnalyticsPage() {
  const user = await requireUser("analytics");
  const [v, old, { integrations }] = await Promise.all([viewStats(), Visitor.countDocuments(), getSettings()]);
  return (
    <>
      <PageTitle title="Website Analytics" text="Page views counted by your own website, without cookies or personal data" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Views today" value={v.today} />
        <Stat label="Last 7 days" value={v.week} />
        <Stat label="Last 30 days" value={v.total} />
        <Stat label="Earlier visitor records" value={old} note="Saved by the previous version" />
      </div>
      {v.total ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Panel title="Page views" text="Last 30 days" className="lg:col-span-2"><DayBars data={v.trend} unit="views" /></Panel>
          <Panel title="Most viewed pages" text="Last 30 days"><RankBars data={v.pages} /></Panel>
        </div>
      ) : <Panel><Empty title="No page views recorded yet" text="Numbers appear here as people visit your website." /></Panel>}
      <p className="mt-6 text-sm text-stone-600">{integrations.gaId || integrations.gtmId ? "Google is also collecting statistics. Open Google Analytics for traffic sources and locations." : "For traffic sources, devices and locations, add your Google Analytics ID" + (can(user.role, "settings") ? " in Settings, Integrations." : ". A Super Admin can do this.")}</p>
    </>
  );
}
