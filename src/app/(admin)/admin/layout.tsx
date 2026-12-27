import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Shell from "@/components/admin/cms/shell";
import { NAV } from "@/components/admin/cms/nav";
import { can, ROLES } from "@/cms/permissions";
import { requireUser } from "@/cms/server/auth";
import { Lead } from "@/cms/server/models";
import { ensureSeed, getSettings } from "@/cms/server/store";

export const metadata: Metadata = { title: { absolute: "Admin Panel | Makrana Premium" }, robots: "noindex, nofollow" };

/** Every admin screen sits inside this shell. Each page also checks its own permission. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  await ensureSeed();
  const { general } = await getSettings();
  const newLeads = can(user.role, "leads") ? await Lead.countDocuments({ status: "new" }) : null;
  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => can(user.role, i.module)) })).filter((g) => g.items.length);
  return (
    <Suspense>
      <Shell user={{ name: user.name, role: ROLES.find((r) => r.value === user.role)!.label }} groups={groups} logo={general.logo} newLeads={newLeads}>
        {children}
      </Shell>
    </Suspense>
  );
}
