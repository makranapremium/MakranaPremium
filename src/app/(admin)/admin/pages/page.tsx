import { PageList } from "@/components/admin/cms/pages";
import { requireUser } from "@/cms/server/auth";

export default async function PagesPage() {
  await requireUser("content");
  return <PageList />;
}
