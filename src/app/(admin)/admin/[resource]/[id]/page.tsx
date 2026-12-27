import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { ResourceForm } from "@/components/admin/cms/resources";
import { RESOURCES } from "@/cms/resources";
import { MODELS } from "@/cms/server/api";
import { requireUser } from "@/cms/server/auth";
import { getSettings, plain } from "@/cms/server/store";

export default async function ResourceEditPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!Object.hasOwn(RESOURCES, resource)) notFound();
  const user = await requireUser(RESOURCES[resource].module);
  let item = null;
  if (id !== "new") {
    item = isValidObjectId(id) ? plain(await MODELS[resource].findById(id).lean()) : null;
    if (!item) notFound();
  }
  const { general } = await getSettings();
  return <ResourceForm key={resource + id} name={resource} item={item} siteUrl={general.siteUrl} isSuper={user.role === "superadmin"} />;
}
