import "server-only";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { Blog, Category, Product } from "@/lib/models";
import { Page } from "./models";
import { getProducts } from "@/lib/actions";
import { getCollections, getFaqs, getSettings, plain } from "./store";
import { cleanFaqs, faqsFromContent, type FaqItem } from "../faq";
import type { Data } from "../fields";
import { autoSeo, cap, checkSeo, parseSchema, type SeoKind, type SeoRow } from "../seo";
import { digits, type Settings } from "../settings";

export const abs = (site: string, url: string) => (!url ? "" : /^https?:/.test(url) ? url : site + (url.startsWith("/") ? url : "/" + url));

export async function buildMetadata(kind: SeoKind, e: Data): Promise<Metadata> {
  const s = await getSettings();
  const site = s.general.siteUrl;
  const seo: Data = e.seo ?? {};
  const auto = autoSeo(kind, e);
  const title = seo.metaTitle || auto.title;
  const description = seo.metaDescription || auto.description || s.seo.defaultDescription;
  const image = abs(site, seo.ogImage || auto.image || s.seo.defaultImage);
  const index = s.seo.indexSite !== false && seo.index !== false;
  const follow = seo.follow !== false;
  const ogTitle = seo.ogTitle || title;
  const ogDescription = seo.ogDescription || description;
  const keywords = [seo.focusKeyword, ...(seo.secondaryKeywords ?? [])].filter(Boolean);

  return {
    title: { absolute: title },
    description,
    ...(keywords.length ? { keywords } : {}),
    alternates: { canonical: abs(site, seo.canonical || auto.url) },
    robots: [index ? "index" : "noindex", follow ? "follow" : "nofollow", seo.robotsExtra ?? "max-image-preview:large"].filter(Boolean).join(", "),
    openGraph: {
      title: ogTitle, description: ogDescription, url: abs(site, auto.url), siteName: s.general.siteName,
      type: (kind === "blogs" ? "article" : seo.ogType || "website") as "website",
      images: [{ url: image, alt: seo.ogImageAlt || e.imageAlt || ogTitle }],
      ...(kind === "blogs" && e.publishedAt ? { publishedTime: e.publishedAt, modifiedTime: e.updatedAt } : {}),
    },
    twitter: {
      card: (seo.twitterCard || "summary_large_image") as "summary_large_image",
      title: seo.twitterTitle || ogTitle, description: seo.twitterDescription || ogDescription,
      images: [abs(site, seo.twitterImage) || image],
    },
  };
}

const compact = (o: Data): Data => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

export interface Crumb { name: string; url: string }
export function crumbsFor(kind: SeoKind, e: Data): Crumb[] {
  const home = { name: "Home", url: "/" };
  const url = autoSeo(kind, e).url;
  if (kind === "collections") return [home, { name: "Collections", url: "/collections" }, { name: cap(e.name), url }];
  if (kind === "products") return [home, { name: "Collections", url: "/collections" }, ...(e.categoryId?.slug ? [{ name: cap(e.categoryId.name), url: `/collections/${e.categoryId.slug}` }] : []), { name: cap(e.name), url }];
  if (kind === "blogs") return [home, { name: "Blogs", url: "/blogs" }, { name: e.title, url }];
  return url === "/" ? [] : [home, ...(url.startsWith("/blogs/") ? [{ name: "Blogs", url: "/blogs" }] : []), { name: String(e.title).replace(/^Blog: /, ""), url }];
}

function businessNodes(s: Settings): Data[] {
  const { general: g, business: b, schema: c } = s;
  const site = g.siteUrl;
  const address = compact({ "@type": "PostalAddress", streetAddress: [b.street, b.street2].filter(Boolean).join(", "), addressLocality: b.city, addressRegion: b.state, postalCode: b.postcode, addressCountry: b.country === "India" ? "IN" : b.country });
  const shared = { name: b.name, url: site + "/", telephone: "+" + digits(b.phone), email: b.email, description: b.description, address, sameAs: (b.social ?? []).map((x: Data) => x.url) };
  const nodes: Data[] = [];
  if (c.organization) nodes.push(compact({ "@type": "Organization", "@id": site + "/#organization", ...shared, logo: abs(site, g.logo) }));
  if (c.localBusiness) nodes.push(compact({ "@type": "LocalBusiness", "@id": site + "/#localbusiness", ...shared, image: abs(site, g.logo), openingHours: b.hoursSchema, ...(c.organization ? { parentOrganization: { "@id": site + "/#organization" } } : {}) }));
  if (c.website) nodes.push(compact({ "@type": "WebSite", "@id": site + "/#website", name: g.siteName, url: site + "/", inLanguage: g.language, ...(c.organization ? { publisher: { "@id": site + "/#organization" } } : {}) }));
  return nodes;
}

/** The questions visitors can read on this page. */
async function faqsOf(kind: SeoKind, e: Data): Promise<FaqItem[]> {
  if (kind === "blogs") return faqsFromContent(e.content);
  if (kind === "collections") return cleanFaqs(e.faqs);
  if (kind !== "pages") return [];
  const sections = (e.sections ?? []).filter((x: Data) => x.enabled);
  const found = await Promise.all(sections.map((x: Data) =>
    x.type === "pageFaq" ? x.data.items
    : x.type === "faq" || x.type === "contactPage" ? getFaqs(x.data.category || x.data.faqCategory || "")
    : []));
  return cleanFaqs(found.flat());
}

/** All JSON-LD for one page as a single graph, with at most one node per @type. */
export async function buildSchema(kind: SeoKind, e: Data, listed: Data[] = []): Promise<Data | null> {
  const s = await getSettings();
  const c = s.schema;
  const seo: Data = e.seo ?? {};
  if (!c.enabled) return null;
  const site = s.general.siteUrl;
  const auto = autoSeo(kind, e);
  const url = abs(site, auto.url);
  const title = seo.metaTitle || auto.title;
  const description = seo.metaDescription || auto.description;
  const org = c.organization ? { "@id": site + "/#organization" } : { "@type": "Organization", name: s.business.name };
  const nodes = businessNodes(s);

  if (seo.schemaEnabled !== false) {
    const base = compact({ "@id": url + "#webpage", url, name: title, description, ...(c.website ? { isPartOf: { "@id": site + "/#website" } } : {}) });
    const itemList = (prefix: string) => listed.length ? { "@type": "ItemList", "@id": url + "#list", numberOfItems: listed.length, itemListElement: listed.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: cap(x.name), url: `${site}${prefix}${x.slug}` })) } : null;

    if (kind === "collections" || (kind === "pages" && e.path === "/collections")) {
      if (c.collection) {
        nodes.push({ "@type": "CollectionPage", ...base });
        const list = itemList(kind === "collections" ? "/products/" : "/collections/");
        if (list) nodes.push(list);
      }
    } else if (c.webPage) {
      nodes.push({ "@type": kind === "pages" && e.path === "/contact" ? "ContactPage" : kind === "pages" && e.path === "/about" ? "AboutPage" : "WebPage", ...base });
    }
    if (kind === "products" && c.product) {
      nodes.push(compact({
        "@type": "Product", "@id": url + "#product", name: cap(e.name), url, description, sku: e.sku, color: e.colour, material: e.marbleType, category: e.productType || e.categoryId?.name,
        image: [e.imageUrl, ...(e.gallery ?? []).map((g: Data) => g.url)].filter(Boolean).map((u: string) => abs(site, u)), brand: { "@type": "Brand", name: s.business.name },
        additionalProperty: [...(e.finish ? [{ label: "Finish", value: e.finish }] : []), ...(e.origin ? [{ label: "Origin", value: e.origin }] : []), ...(e.specifications ?? [])].map((x: Data) => ({ "@type": "PropertyValue", name: x.label, value: x.value })),
      }));
    }
    if (kind === "blogs" && c.article) {
      nodes.push(compact({ "@type": "BlogPosting", "@id": url + "#article", headline: e.title, description, url, image: abs(site, e.featuredImage), datePublished: e.publishedAt, dateModified: e.updatedAt, author: org, publisher: org, mainEntityOfPage: url }));
    }
    if (c.faq) {
      const faqs = await faqsOf(kind, e);
      if (faqs.length) nodes.push({ "@type": "FAQPage", "@id": url + "#faq", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) });
    }
    const crumbs = crumbsFor(kind, e);
    if (c.breadcrumb && seo.breadcrumbs !== false && crumbs.length > 1) {
      nodes.push({ "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: crumbs.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: abs(site, x.url) })) });
    }
  }

  const byType = new Map<string, Data>();
  const typeOf = (n: Data) => String([n["@type"]].flat()[0]);
  for (const n of [...nodes, ...parseSchema(c.custom).nodes, ...parseSchema(seo.customSchema).nodes]) byType.set(typeOf(n), n);
  const graph = [...byType.values()].map(({ "@context": _drop, ...n }) => n);
  return graph.length ? { "@context": "https://schema.org", "@graph": graph } : null;
}

export const SEO_MODELS: Record<SeoKind, any> = { pages: Page, collections: Category, products: Product, blogs: Blog };

/** Every URL on the site with its SEO health, including duplicates. */
export async function seoOverview(): Promise<SeoRow[]> {
  await connectDB();
  const s = await getSettings();
  const [pages, collections, products, blogs] = await Promise.all([
    Page.find().select("-draft").lean(),
    Category.find().lean(),
    Product.find().select("-description").populate("categoryId", "name slug").lean(),
    Blog.find().select("-content").lean(),
  ]);
  const rows = ([["pages", pages], ["collections", collections], ["products", products], ["blogs", blogs]] as [SeoKind, any[]][]).flatMap(([kind, docs]) =>
    plain<Data[]>(docs).map((e) => {
      const auto = autoSeo(kind, e);
      const seo: Data = e.seo ?? {};
      return { kind, id: e.id as string, name: String(e.name ?? e.title), url: auto.url, live: e.status !== "draft", indexed: e.status !== "draft" && seo.index !== false && s.seo.indexSite !== false, ...checkSeo(seo, auto, s.general.siteUrl) };
    }));
  const count = (key: "title" | "description") => {
    const m = new Map<string, number>();
    for (const r of rows) if (r[key]) m.set(r[key].toLowerCase(), (m.get(r[key].toLowerCase()) ?? 0) + 1);
    return m;
  };
  const titles = count("title"), descs = count("description");
  for (const r of rows) {
    if ((titles.get(r.title.toLowerCase()) ?? 0) > 1) { r.issues.unshift("Duplicate title"); r.score = Math.max(0, r.score - 15); }
    if (r.description && (descs.get(r.description.toLowerCase()) ?? 0) > 1) { r.issues.unshift("Duplicate description"); r.score = Math.max(0, r.score - 15); }
  }
  return rows;
}

/** One saved page with the items it lists, exactly as the public page builds its schema. */
export async function schemaFor(kind: SeoKind, id: string) {
  const doc = kind === "products" ? await Product.findById(id).populate("categoryId", "name slug").lean() : await SEO_MODELS[kind].findById(id).lean();
  if (!doc) return null;
  const e = plain<Data>(doc);
  const listed = kind === "collections" ? (await getProducts(id)).products : kind === "pages" && e.path === "/collections" ? await getCollections() : [];
  return { schema: await buildSchema(kind, e, listed as unknown as Data[]) };
}
