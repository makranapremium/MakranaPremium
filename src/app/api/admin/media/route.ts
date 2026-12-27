import { NextResponse } from "next/server";
import { handler, rx } from "@/cms/server/api";
import { guard } from "@/cms/server/auth";
import { Media } from "@/cms/server/models";
import { saveUpload } from "@/cms/server/media";
import { logActivity, plain } from "@/cms/server/store";

export const GET = handler(async (req) => {
  await guard(req, "media");
  const p = new URL(req.url).searchParams;
  const filter: Record<string, unknown> = {};
  const q = p.get("q")?.trim();
  if (q) filter.$or = ["filename", "title", "alt"].map((f) => ({ [f]: rx(q) }));
  if (["image", "video"].includes(p.get("kind") ?? "")) filter.kind = p.get("kind");
  const page = Math.max(1, Number(p.get("page")) || 1);
  const [docs, total] = await Promise.all([Media.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 24).limit(24).lean(), Media.countDocuments(filter)]);
  return NextResponse.json({ items: plain(docs), total, page, pages: Math.max(1, Math.ceil(total / 24)) });
});

export const POST = handler(async (req) => {
  const user = await guard(req, "media");
  const item = await saveUpload(await req.formData());
  await logActivity(user, "uploaded", "file", item.filename);
  return NextResponse.json({ item }, { status: 201 });
});
