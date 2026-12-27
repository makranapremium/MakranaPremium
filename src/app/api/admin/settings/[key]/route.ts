import { NextResponse } from "next/server";
import { handler, body, fail } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { Setting } from "@/cms/server/models";
import { logActivity, refreshSite } from "@/cms/server/store";
import { sanitize } from "@/cms/fields";
import { parseSchema } from "@/cms/seo";
import { SETTINGS } from "@/cms/settings";

export const PUT = handler(async (req, { params }: { params: Promise<{ key: string }> }) => {
  const { key } = await params;
  if (!Object.hasOwn(SETTINGS, key)) throw new HttpError(404, "Not found.");
  const def = SETTINGS[key];
  const user = await guard(req, def.module);
  const { data, errors } = sanitize(def.fields, await body(req));
  if (key === "general" && !/^https?:\/\/[^/\s]+\/?$/.test(data.siteUrl)) errors.push("Website address must look like https://www.example.com");
  if (key === "integrations") {
    if (data.gaId && !/^G-[A-Z0-9]+$/i.test(data.gaId)) errors.push("Google Analytics ID must look like G-XXXXXXXXXX.");
    if (data.gtmId && !/^GTM-[A-Z0-9]+$/i.test(data.gtmId)) errors.push("Tag Manager ID must look like GTM-XXXXXXX.");
  }
  if (key === "business" && data.mapEmbed && !data.mapEmbed.startsWith("https://www.google.com/maps/embed")) errors.push("The map link must be a Google Maps embed link.");
  if (key === "business" && data.gst) {
    data.gst = data.gst.replace(/\s/g, "").toUpperCase();
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(data.gst)) errors.push("GST number must be 15 characters, like 08ABCDE1234F1Z5.");
  }
  if (key === "schema") errors.push(...parseSchema(data.custom).errors.map((e) => "Custom JSON-LD: " + e));
  fail(errors);
  await Setting.updateOne({ _id: key }, { $set: { data } }, { upsert: true });
  await logActivity(user, "updated", "settings", def.label);
  refreshSite();
  return NextResponse.json({ item: data });
});
