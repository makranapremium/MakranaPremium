import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/actions";

/** Public: published products, used by infinite scrolling on collection pages. */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId") ?? "";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    if (categoryId && !/^[a-f0-9]{24}$/i.test(categoryId)) return NextResponse.json({ message: "Invalid collection." }, { status: 400 });
    const { products } = await getProducts(categoryId || undefined, page);
    return NextResponse.json({ products });
  } catch (error) {
    console.error("[GET /api/products]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
