import type { Data, Field } from "./fields";
import { options } from "./fields";

/** SEO settings stored on every page, collection, product and blog post. */
export const SEO_FIELDS: Field[] = [
  { name: "metaTitle", label: "SEO title", type: "text", max: 200, group: "Search result", full: true },
  { name: "metaDescription", label: "Meta description", type: "textarea", max: 500, group: "Search result", full: true },
  { name: "focusKeyword", label: "Focus keyword", type: "text", max: 100, group: "Search result" },
  { name: "secondaryKeywords", label: "Secondary keywords", type: "tags", group: "Search result", help: "Press Enter after each keyword" },
  { name: "index", label: "Allow Google to index this page", type: "switch", default: true, group: "Indexing" },
  { name: "follow", label: "Let Google follow its links", type: "switch", default: true, group: "Indexing" },
  { name: "robotsExtra", label: "Extra robots directives", type: "text", max: 200, group: "Indexing", placeholder: "max-image-preview:large", default: "max-image-preview:large" },
  { name: "canonical", label: "Canonical URL", type: "url", group: "Indexing", help: "Leave empty to use the page's own address" },
  { name: "inSitemap", label: "Include in sitemap", type: "switch", default: true, group: "Indexing" },
  { name: "priority", label: "Sitemap priority (0 to 1)", type: "number", default: 0.7, group: "Indexing" },
  { name: "changefreq", label: "Sitemap change frequency", type: "select", default: "monthly", options: options("daily", "weekly", "monthly", "yearly"), group: "Indexing" },
  { name: "ogTitle", label: "Facebook / WhatsApp title", type: "text", max: 200, group: "Social sharing" },
  { name: "ogDescription", label: "Facebook / WhatsApp description", type: "textarea", max: 500, group: "Social sharing" },
  { name: "ogImage", label: "Sharing image", type: "image", group: "Social sharing" },
  { name: "ogImageAlt", label: "Sharing image alt text", type: "text", group: "Social sharing" },
  { name: "ogType", label: "Open Graph type", type: "select", default: "website", options: options("website", "article"), group: "Social sharing" },
  { name: "twitterCard", label: "X / Twitter card", type: "select", default: "summary_large_image", options: [{ value: "summary_large_image", label: "Large image" }, { value: "summary", label: "Small image" }], group: "Social sharing" },
  { name: "twitterTitle", label: "X / Twitter title", type: "text", max: 200, group: "Social sharing" },
  { name: "twitterDescription", label: "X / Twitter description", type: "textarea", max: 500, group: "Social sharing" },
  { name: "twitterImage", label: "X / Twitter image", type: "image", group: "Social sharing" },
  { name: "breadcrumbs", label: "Breadcrumbs", type: "switch", default: true, group: "Schema & scripts" },
  { name: "schemaEnabled", label: "Automatic schema markup", type: "switch", default: true, group: "Schema & scripts" },
  { name: "customSchema", label: "Custom JSON-LD", type: "code", group: "Schema & scripts", full: true, help: "Replaces the automatic schema of the same @type, so nothing is duplicated" },
  { name: "headScripts", label: "Custom head scripts (Super Admin only)", type: "code", group: "Schema & scripts", full: true, help: "<script>, <meta> and <link> tags only. Scripts run on the live site, so only paste code you trust." },
];

export const TITLE_RANGE = [30, 60] as const;
export const DESC_RANGE = [70, 160] as const;

export type SeoKind = "pages" | "collections" | "products" | "blogs";

export interface SeoAuto { title: string; description: string; url: string; image?: string }

export interface SeoRow { kind: SeoKind; id: string; name: string; url: string; live: boolean; indexed: boolean; issues: string[]; score: number; title: string; description: string }

export const cap = (s: string) => String(s || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** The title, description and address used when the SEO fields are empty. */
export function autoSeo(kind: SeoKind, e: Data): SeoAuto {
  switch (kind) {
    case "collections": {
      const n = cap(e.name);
      return { title: `${n} | Premium Makrana Marble Collection`, description: e.description || `Explore our exclusive ${n} collection at Makrana Premium. Discover beautifully handcrafted Makrana marble products and premium marble handicrafts from Rajasthan, India.`, url: `/collections/${e.slug}`, image: e.bannerUrl || e.imageUrl };
    }
    case "products": {
      const n = cap(e.name);
      return { title: `${n} | Premium Makrana Marble Collection`, description: e.shortDescription || `Explore ${n} at Makrana Premium. Discover beautifully handcrafted Makrana marble products and premium marble handicrafts from Rajasthan, India.`, url: `/products/${e.slug}`, image: e.imageUrl };
    }
    case "blogs":
      return { title: `${e.title} | Makrana Premium`, description: `${e.title}. Discover expert insights, detailed guides, design inspiration, and useful information about Makrana marble.`, url: `/blogs/post/${e.slug}`, image: e.featuredImage };
    default: {
      const first = (e.sections ?? []).find((s: Data) => s.data?.text || s.data?.image)?.data ?? {};
      return { title: `${e.title} | Makrana Premium`, description: String(first.text || "").replace(/\*\*/g, "").slice(0, 160), url: e.path, image: first.image };
    }
  }
}

export function checkSeo(seo: Data, auto: SeoAuto, siteUrl = "") {
  const issues: string[] = [];
  const title = seo.metaTitle || auto.title;
  const desc = seo.metaDescription || auto.description;
  const kw = String(seo.focusKeyword || "").toLowerCase();

  if (!seo.metaTitle) issues.push("SEO title missing (an automatic one is used)");
  if (title.length < TITLE_RANGE[0]) issues.push("Title is short");
  if (title.length > TITLE_RANGE[1]) issues.push("Title may be cut off in Google");
  if (!seo.metaDescription) issues.push(desc ? "Meta description missing (an automatic one is used)" : "Meta description missing");
  if (desc && desc.length < DESC_RANGE[0]) issues.push("Description is short");
  if (desc.length > DESC_RANGE[1]) issues.push("Description may be cut off in Google");
  if (!kw) issues.push("Focus keyword missing");
  else {
    if (!title.toLowerCase().includes(kw)) issues.push("Focus keyword is not in the title");
    if (!desc.toLowerCase().includes(kw)) issues.push("Focus keyword is not in the description");
  }
  if (!seo.ogImage && !auto.image) issues.push("Sharing image missing");
  if (seo.canonical && siteUrl && !String(seo.canonical).startsWith(siteUrl)) issues.push("Canonical URL points to another website");
  if (seo.index !== false && seo.canonical && siteUrl && seo.canonical !== siteUrl + auto.url) issues.push("Canonical differs from this page's address");
  return { issues, score: Math.max(0, 100 - issues.length * 12), title, description: desc };
}

export const SCHEMA_TYPES = ["Organization", "LocalBusiness", "WebSite", "WebPage", "AboutPage", "BreadcrumbList", "Product", "CollectionPage", "ItemList", "Article", "BlogPosting", "FAQPage", "ContactPage", "VideoObject", "Service", "ImageObject"];

/** Accepts one object, an array, or an @graph. Used by the editor and the API. */
export function parseSchema(text: string): { nodes: Data[]; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!text?.trim()) return { nodes: [], errors, warnings };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    return { nodes: [], errors: ["This is not valid JSON: " + (e as Error).message], warnings };
  }
  const top = json as Data;
  const nodes: Data[] = Array.isArray(json) ? json : Array.isArray(top?.["@graph"]) ? top["@graph"] : [top];
  const seen = new Set<string>();
  nodes.forEach((n, i) => {
    if (!n || typeof n !== "object" || Array.isArray(n)) return void errors.push(`Item ${i + 1} is not an object`);
    const type = [n["@type"]].flat()[0];
    if (!type) return void errors.push(`Item ${i + 1} has no "@type"`);
    if (!SCHEMA_TYPES.includes(type)) warnings.push(`"${type}" is not one of the types this site normally uses`);
    if (seen.has(type)) errors.push(`"${type}" appears more than once`);
    seen.add(type);
    const flat = JSON.stringify(n);
    if (/"(aggregateRating|review)"/.test(flat)) warnings.push("Contains reviews or ratings: only publish genuine ones, or Google may penalise the site");
    if (/"(price|offers|availability)"/.test(flat)) warnings.push("Contains price or availability: it must match what the page shows");
  });
  return { nodes: errors.length ? [] : nodes, errors, warnings };
}
