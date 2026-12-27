import { ResourceList } from "@/components/admin/cms/resources";
import { requireUser } from "@/cms/server/auth";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireUser("catalog");
  const { status = "" } = await searchParams;
  return <ResourceList key={status} name="products" initialStatus={status} />;
}
