import { NextResponse } from "next/server";
import { handler, objectId } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { schemaFor, SEO_MODELS } from "@/cms/server/seo";
import type { SeoKind } from "@/cms/seo";

/** The JSON-LD of one page, for the preview in the Schema Manager. */
export const GET = handler(async (req) => {
  await guard(req, "seo");
  const p = new URL(req.url).searchParams;
  const kind = p.get("kind") ?? "";
  if (!Object.hasOwn(SEO_MODELS, kind)) throw new HttpError(404, "Not found.");
  const out = await schemaFor(kind as SeoKind, objectId(p.get("id") ?? ""));
  if (!out) throw new HttpError(404, "Not found.");
  return NextResponse.json(out);
});
