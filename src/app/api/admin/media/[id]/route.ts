import { NextResponse } from "next/server";
import { handler, body, objectId } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { Media } from "@/cms/server/models";
import { mediaUsage, removeMedia } from "@/cms/server/media";
import { logActivity, plain } from "@/cms/server/store";

type Ctx = { params: Promise<{ id: string }> };
const load = async (id: string) => {
  const doc = await Media.findById(objectId(id)).lean<Parameters<typeof removeMedia>[0] & { url: string; filename: string }>();
  if (!doc) throw new HttpError(404, "This file no longer exists.");
  return doc;
};

export const GET = handler(async (req, { params }: Ctx) => {
  await guard(req, "media");
  return NextResponse.json({ usage: await mediaUsage((await load((await params).id)).url) });
});
export const PUT = handler(async (req, { params }: Ctx) => {
  await guard(req, "media");
  const b = await body(req);
  const doc = await Media.findByIdAndUpdate(objectId((await params).id), { $set: { title: String(b.title ?? "").slice(0, 200), alt: String(b.alt ?? "").slice(0, 300) } }, { returnDocument: "after" }).lean();
  return NextResponse.json({ item: plain(doc) });
});
export const DELETE = handler(async (req, { params }: Ctx) => {
  const user = await guard(req, "media");
  const doc = await load((await params).id);
  const usage = await mediaUsage(doc.url);
  if (usage.length) throw new HttpError(409, "This file is still used in: " + usage.slice(0, 5).join(", ") + ".");
  await removeMedia(doc);
  await logActivity(user, "deleted", "file", doc.filename);
  return NextResponse.json({ ok: true });
});
