import { NextResponse } from "next/server";
import { Category, Product } from "@/lib/models";
import { handler } from "@/cms/server/api";
import { guard } from "@/cms/server/auth";

/** Choices for "pick a collection / product" fields. */
export const GET = handler(async (req) => {
  await guard(req, ["catalog", "content"]);
  const M = new URL(req.url).searchParams.get("ref") === "products" ? Product : Category;
  const docs = await (M as typeof Category).find().select("name").sort({ name: 1 }).limit(1000).lean();
  return NextResponse.json({ options: docs.map((d) => ({ value: String(d._id), label: d.name })) });
});
