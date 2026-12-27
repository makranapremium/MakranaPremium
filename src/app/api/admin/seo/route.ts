import { NextResponse } from "next/server";
import { handler } from "@/cms/server/api";
import { guard } from "@/cms/server/auth";
import { seoOverview } from "@/cms/server/seo";

/** All URLs, or with ?check=1 only those sharing this title/description. */
export const GET = handler(async (req) => {
  await guard(req, ["seo", "content", "catalog"]);
  const p = new URL(req.url).searchParams;
  const rows = await seoOverview();
  if (!p.get("check")) return NextResponse.json({ rows });
  const same = (key: "title" | "description") => {
    const v = p.get(key)?.trim().toLowerCase();
    return v ? rows.filter((r) => r.url !== p.get("url") && r[key].toLowerCase() === v).map((r) => r.url) : [];
  };
  return NextResponse.json({ title: same("title"), description: same("description") });
});
