import { LeadList } from "@/components/admin/cms/leads";
import { requireUser } from "@/cms/server/auth";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireUser("leads");
  const { status = "" } = await searchParams;
  return <LeadList key={status} initialStatus={status} />;
}
