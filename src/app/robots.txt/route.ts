import { getSettings } from "@/cms/server/store";

export const dynamic = "force-dynamic";

/** Edited in Admin > SEO Settings. */
export async function GET() {
  const { seo, general } = await getSettings();
  const text = seo.indexSite === false ? "User-agent: *\nDisallow: /" : seo.robots + (seo.sitemapEnabled ? "\n\nSitemap: " + general.siteUrl + "/sitemap.xml" : "");
  return new Response(text + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
