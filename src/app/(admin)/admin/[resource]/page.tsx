import { notFound } from "next/navigation";
import { ResourceList } from "@/components/admin/cms/resources";
import { RESOURCES } from "@/cms/resources";
import { requireUser } from "@/cms/server/auth";

/** Collections, testimonials, FAQ, redirects and users. */
export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!Object.hasOwn(RESOURCES, resource)) notFound();
  await requireUser(RESOURCES[resource].module);
  return <ResourceList key={resource} name={resource} />;
}
