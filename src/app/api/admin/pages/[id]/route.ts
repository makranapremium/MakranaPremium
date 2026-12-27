import { NextResponse } from "next/server";
import { handler, body, cleanPath, cleanSections, cleanSeo, moveUrl, objectId } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { Page, Redirect } from "@/cms/server/models";
import { logActivity, plain, refreshSite } from "@/cms/server/store";

type Ctx = { params: Promise<{ id: string }> };

/**
 * action "draft"     keeps the live page as it is and stores the edits beside it
 * action "publish"   makes the edits live
 * action "unpublish" takes the page off the website
 * action "discard"   throws the stored edits away
 */
export const PUT = handler(async (req, { params }: Ctx) => {
  const user = await guard(req, "content");
  const page = await Page.findById(objectId((await params).id));
  if (!page) throw new HttpError(404, "This page no longer exists.");
  const input = await body(req);
  const action = String(input.action);

  if (action === "unpublish") {
    if (page.system) throw new HttpError(400, "Built-in pages cannot be taken offline. Switch off sections instead.");
    page.status = "draft";
  } else if (action === "discard") {
    page.draft = null;
  } else if (action === "draft" || action === "publish") {
    const title = String(input.title ?? "").trim().slice(0, 160);
    if (!title) throw new HttpError(400, "Please enter a page title.");
    const next = {
      title,
      path: page.system ? page.path : cleanPath(input.path),
      sections: cleanSections(input.sections, action === "publish"),
      seo: cleanSeo(input.seo, user, page.seo),
    };
    if (next.path !== page.path && (await Page.exists({ path: next.path, _id: { $ne: page._id } }))) throw new HttpError(409, "Another page already uses this address.");
    if (action === "publish" || page.status === "draft") {
      const oldPath = page.path;
      const wasLive = page.status === "published";
      Object.assign(page, next, { draft: null });
      if (action === "publish") page.status = "published";
      await page.save();
      if (wasLive) await moveUrl(oldPath, next.path);
      else if (action === "publish") await Redirect.deleteMany({ from: next.path });
    } else {
      page.draft = next;
    }
  } else throw new HttpError(400, "Unknown action.");

  page.markModified("draft");
  await page.save();
  await logActivity(user, { draft: "saved draft of", publish: "published", unpublish: "unpublished", discard: "discarded draft of" }[action]!, "page", page.title);
  refreshSite();
  return NextResponse.json({ item: plain(page.toObject()) });
});

export const DELETE = handler(async (req, { params }: Ctx) => {
  const user = await guard(req, "content");
  const page = await Page.findById(objectId((await params).id));
  if (!page) throw new HttpError(404, "This page no longer exists.");
  if (page.system) throw new HttpError(400, "Built-in pages cannot be deleted.");
  await page.deleteOne();
  await logActivity(user, "deleted", "page", page.title);
  refreshSite();
  return NextResponse.json({ ok: true });
});
