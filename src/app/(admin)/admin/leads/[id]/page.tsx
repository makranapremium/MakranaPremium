import { LeadDetail } from "@/components/admin/cms/leads";
import { requireUser } from "@/cms/server/auth";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("leads");
  return <LeadDetail id={(await params).id} />;
}
