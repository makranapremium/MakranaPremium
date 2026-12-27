import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { SeoScreen } from "@/components/admin/cms/seo-editor";
import { blank } from "@/cms/fields";
import { autoSeo, SEO_FIELDS, type SeoKind } from "@/cms/seo";
import { requireUser } from "@/cms/server/auth";
import { SEO_MODELS } from "@/cms/server/seo";
import { getSettings, plain } from "@/cms/server/store";

export default async function SeoEditPage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const user = await requireUser("seo");
  const { kind, id } = await params;
  if (!Object.hasOwn(SEO_MODELS, kind) || !isValidObjectId(id)) notFound();
  const doc = plain(await SEO_MODELS[kind as SeoKind].findById(id).lean());
  if (!doc) notFound();
  const { general } = await getSettings();
  const slug = kind === "pages" ? (doc.system ? null : doc.path.slice(1)) : doc.slug;
  return <SeoScreen key={id} kind={kind as SeoKind} id={id} name={doc.name ?? doc.title} seo={{ ...blank(SEO_FIELDS), ...doc.seo }} auto={autoSeo(kind as SeoKind, doc)} slug={slug} siteUrl={general.siteUrl} isSuper={user.role === "superadmin"} />;
}
