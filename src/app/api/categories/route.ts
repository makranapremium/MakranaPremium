import { NextResponse } from "next/server";
import { getCollections } from "@/cms/server/store";

export const dynamic = "force-dynamic";

/** Public: published collections. Editing happens in /api/admin/collections. */
export async function GET() {
  try {
    return NextResponse.json({ categories: (await getCollections()).map((c) => ({ ...c, seo: undefined })) });
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return NextResponse.json({ message: "Internal Database Error" }, { status: 500 });
  }
}
