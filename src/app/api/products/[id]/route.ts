import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models";
import { LIVE, plain } from "@/cms/server/store";

/** Public: one published product. Editing happens in /api/admin/products. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ message: "Not found" }, { status: 404 });
  await connectDB();
  const product = await Product.findOne({ _id: id, ...LIVE }).select("-seo").lean();
  return product ? NextResponse.json({ product: plain(product) }) : NextResponse.json({ message: "Not found" }, { status: 404 });
}
