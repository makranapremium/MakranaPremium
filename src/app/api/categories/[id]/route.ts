import { NextResponse } from "next/server";
import { Product } from "@/lib/models";
import { getCollections, LIVE } from "@/cms/server/store";

/** Public: one published collection. Editing happens in /api/admin/collections. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = (await getCollections()).find((c) => c.id === id);
  if (!found) return NextResponse.json({ message: "Category not found" }, { status: 404 });
  return NextResponse.json({ category: { ...found, seo: undefined, productCount: await Product.countDocuments({ categoryId: id, ...LIVE }) } });
}
