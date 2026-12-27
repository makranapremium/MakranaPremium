import { NextResponse } from "next/server";
import { handler, body, cleanPath, cleanSeo, moveUrl, objectId } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { SEO_MODELS } from "@/cms/server/seo";
import { logActivity, refreshSite } from "@/cms/server/store";
import type { SeoKind } from "@/cms/seo";
import { toSlug } from "@/cms/fields";

const PREFIX = { collections: "/collections/", products: "/products/", blogs: "/blogs/post/" };

export const PUT = handler(async (req, { params }: { params: Promise<{ kind: string; id: string }> }) => {
  const { kind, id } = await params;
  if (!Object.hasOwn(SEO_MODELS, kind)) throw new HttpError(404, "Not found.");
  const user = await guard(req, "seo");
  const M = SEO_MODELS[kind as SeoKind];
  const doc = await M.findById(objectId(id)).lean();
  if (!doc) throw new HttpError(404, "Not found.");
  const input = await body(req);
  const seo = cleanSeo(input.seo, user, doc.seo);
  const set: Record<string, unknown> = {};
  let slug = kind === "pages" ? String(doc.path).slice(1) : doc.slug;
  let moved: [string, string] | null = null;
  if (typeof input.slug === "string" && !(kind === "pages" && doc.system)) {
    if (kind === "pages") {
      const path = cleanPath(input.slug);
      if (path !== doc.path) {
        if (await M.exists({ path })) throw new HttpError(409, "Another page already uses this address.");
        set.path = path;
        if (doc.draft) set["draft.path"] = path;
        if (doc.status === "published") moved = [doc.path, path];
      }
      slug = path.slice(1);
    } else {
      slug = toSlug(input.slug);
      if (!slug) throw new HttpError(400, "Please enter a web address.");
      if (slug !== doc.slug) {
        const prefix = PREFIX[kind as keyof typeof PREFIX];
        set.slug = slug;
        moved = [prefix + doc.slug, prefix + slug];
      }
    }
  }
  // An open page draft carries its own copy, so publishing it later must not undo this
  await M.updateOne({ _id: id }, { $set: { ...set, seo, ...(doc.draft ? { "draft.seo": seo } : {}) } });
  if (moved) await moveUrl(...moved);
  await logActivity(user, "updated SEO of", kind, doc.title ?? doc.name);
  refreshSite();
  return NextResponse.json({ item: seo, slug });
});
