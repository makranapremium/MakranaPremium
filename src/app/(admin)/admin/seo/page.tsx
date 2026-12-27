import SeoOverview from "@/components/admin/cms/seo-overview";
import { requireUser } from "@/cms/server/auth";
import { seoOverview } from "@/cms/server/seo";

export default async function SeoPage() {
  await requireUser("seo");
  return <SeoOverview rows={await seoOverview()} />;
}
