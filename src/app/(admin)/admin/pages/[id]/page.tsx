import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { PageEditor } from "@/components/admin/cms/pages";
import { requireUser } from "@/cms/server/auth";
import { Page } from "@/cms/server/models";
import { getSettings, plain } from "@/cms/server/store";

export default async function EditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ section?: string }> }) {
  const user = await requireUser("content");
  const [{ id }, { section }] = await Promise.all([params, searchParams]);
  const page = isValidObjectId(id) ? plain(await Page.findById(id).lean()) : null;
  if (!page) notFound();
  const { general } = await getSettings();
  return <PageEditor key={id + (section ?? "")} page={page} siteUrl={general.siteUrl} isSuper={user.role === "superadmin"} focus={section} />;
}
