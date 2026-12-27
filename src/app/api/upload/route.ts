import { NextResponse } from "next/server";
import { handler } from "@/cms/server/api";
import { guard } from "@/cms/server/auth";
import { saveUpload } from "@/cms/server/media";

/** Used by the blog editor. Files also appear in the Media Library. */
export const POST = handler(async (req) => {
  await guard(req, ["media", "blogs"]);
  const item = await saveUpload(await req.formData());
  return NextResponse.json({ secure_url: item.url });
});
