import { NextResponse } from "next/server";
import { Product } from "@/lib/models";
import { handler, body, MODELS, rx, saveResource } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { plain } from "@/cms/server/store";
import { RESOURCES } from "@/cms/resources";
import type { Data } from "@/cms/fields";

type Ctx = { params: Promise<{ resource: string }> };
const find = (name: string) => {
  if (!Object.hasOwn(RESOURCES, name)) throw new HttpError(404, "Not found.");
  return RESOURCES[name];
};

export const GET = handler(async (req, { params }: Ctx) => {
  const { resource } = await params;
  const res = find(resource);
  await guard(req, res.module);
  const p = new URL(req.url).searchParams;
  const filter: Data = {};
  const q = p.get("q")?.trim();
  if (q) filter.$or = res.search.map((f) => ({ [f]: rx(q) }));
  if (["published", "draft"].includes(p.get("status") ?? "")) filter.status = p.get("status");
  if (/^[a-f0-9]{24}$/.test(p.get("collection") ?? "") && resource === "products") filter.categoryId = p.get("collection");
  const page = Math.max(1, Number(p.get("page")) || 1);
  const limit = 20;
  const M = MODELS[resource];
  const query = M.find(filter).sort({ order: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit);
  if (resource === "products") query.select("-description -seo").populate("categoryId", "name");
  const [docs, total] = await Promise.all([query.lean(), M.countDocuments(filter)]);
  const items = plain<Data[]>(docs);
  if (resource === "collections") {
    const counts = await Product.aggregate([{ $group: { _id: "$categoryId", n: { $sum: 1 } } }]);
    const map = new Map(counts.map((c) => [String(c._id), c.n]));
    items.forEach((i) => (i.productCount = map.get(i.id) ?? 0));
  }
  return NextResponse.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const POST = handler(async (req, { params }: Ctx) => {
  const { resource } = await params;
  const user = await guard(req, find(resource).module);
  return NextResponse.json({ item: await saveResource(resource, null, await body(req), user) }, { status: 201 });
});
