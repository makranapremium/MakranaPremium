import { connectDB } from "@/lib/db";
import { Blog, Category, Product } from "@/lib/models";
import { Page } from "@/cms/server/models";
import { getSettings, LIVE, plain } from "@/cms/server/store";
import type { Data } from "@/cms/fields";
import { autoSeo, type SeoKind } from "@/cms/seo";

export const dynamic = "force-dynamic";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Every published page that Google is allowed to index. */
export async function GET() {
  const { seo: cfg, general } = await getSettings();
  if (!cfg.sitemapEnabled || cfg.indexSite === false) return new Response("Not found", { status: 404 });
  await connectDB();
  const pick = "path slug name title seo updatedAt";
  const [pages, collections, products, blogs] = await Promise.all([
    Page.find({ status: "published" }).select(pick).lean(),
    Category.find(LIVE).select(pick).lean(),
    cfg.sitemapProducts ? Product.find(LIVE).select(pick).lean() : [],
    cfg.sitemapBlogs ? Blog.find().select(pick).lean() : [],
  ]);
  const rows = ([["pages", pages], ["collections", collections], ["products", products], ["blogs", blogs]] as [SeoKind, unknown[]][]).flatMap(([kind, docs]) =>
    plain<Data[]>(docs)
      .filter((e) => e.seo?.index !== false && e.seo?.inSitemap !== false && !e.seo?.canonical)
      .map((e) => "<url><loc>" + esc(general.siteUrl + autoSeo(kind, e).url) + "</loc>" + (e.updatedAt ? "<lastmod>" + String(e.updatedAt).slice(0, 10) + "</lastmod>" : "") + "<changefreq>" + (e.seo?.changefreq || "monthly") + "</changefreq><priority>" + Number(e.seo?.priority ?? 0.7).toFixed(1) + "</priority></url>"));
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows.join("\n") + "\n</urlset>\n", { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
