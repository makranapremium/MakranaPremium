import { NextResponse } from "next/server";
import { handler, body, cleanPath, cleanSections, cleanSeo, objectId } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { Page } from "@/cms/server/models";
import { logActivity, plain } from "@/cms/server/store";

export const GET = handler(async (req) => {
  await guard(req, "content");
  const docs = await Page.find().select("path title status system draft updatedAt").sort({ system: -1, path: 1 }).lean();
  return NextResponse.json({ items: plain<Record<string, unknown>[]>(docs).map(({ draft, ...p }) => ({ ...p, hasDraft: !!draft })) });
});

/** New pages always start as drafts. Pass copyOf to duplicate a page. */
export const POST = handler(async (req) => {
  const user = await guard(req, "content");
  const input = await body(req);
  const title = String(input.title ?? "").trim().slice(0, 160);
  if (!title) throw new HttpError(400, "Please enter a page title.");
  let source = null;
  if (input.copyOf) {
    source = await Page.findById(objectId(String(input.copyOf))).lean<Record<string, never>>();
    if (!source) throw new HttpError(404, "The page to copy no longer exists.");
  }
  const src = (source?.draft ?? source) as Record<string, unknown> | null;
  const seo = cleanSeo(source ? { ...(src?.seo as object), metaTitle: "", canonical: "" } : {}, user);
  const page = await Page.create({ title, path: cleanPath(input.path || title), status: "draft", system: false, sections: cleanSections(src?.sections, false), seo });
  await logActivity(user, "created", "page", title);
  return NextResponse.json({ item: plain(page.toObject()) }, { status: 201 });
});
