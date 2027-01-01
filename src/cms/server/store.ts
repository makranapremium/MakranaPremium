import "server-only";
import { cache } from "react";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { Blog, Category, Product } from "@/lib/models";
import { ActivityLog, Faq, Migration, Page, Redirect, Setting, Testimonial } from "./models";
import { blank, type Data } from "../fields";
import { SETTINGS, type Settings } from "../settings";
import { DEFAULT_FAQS, DEFAULT_PAGES, DEFAULT_TESTIMONIALS } from "../defaults";
import type { CurrentUser } from "./auth";

export const LIVE = { status: { $ne: "draft" } } as const;
const MIGRATION = "cms-v1";

/** Plain JSON with `id`, safe to hand to client components. */
export function plain<T = any>(doc: any): T {
  const fix = (v: any): any => {
    if (Array.isArray(v)) return v.map(fix);
    if (v && typeof v === "object") {
      const o: Data = {};
      for (const [k, x] of Object.entries(v)) if (k !== "_id" && k !== "__v") o[k] = fix(x);
      if (v._id) o.id = String(v._id);
      return o;
    }
    return v;
  };
  return fix(JSON.parse(JSON.stringify(doc ?? null)));
}

/**
 * During `next build` the database may be unreachable, so fall back to the
 * original content. At runtime errors are thrown, which keeps the last good page.
 */
async function db<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    await connectDB();
    return await run();
  } catch (e) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn("[cms] database unavailable during build, using default content");
      return fallback;
    }
    throw e;
  }
}

const settingDefaults = (): Settings => Object.fromEntries(Object.entries(SETTINGS).map(([k, d]) => [k, blank(d.fields)]));

export const getSettings = cache(async (): Promise<Settings> => {
  const all = settingDefaults();
  const docs = await db(() => Setting.find().lean<any[]>(), []);
  for (const d of docs) if (all[d._id]) all[d._id] = { ...all[d._id], ...plain(d.data) };
  all.general.siteUrl = String(all.general.siteUrl).replace(/\/+$/, "");
  return all;
});

export const isSeeded = cache(() => db(async () => !!(await Migration.exists({ _id: MIGRATION })), false));

export const getPage = cache(async (path: string): Promise<Data | null> => {
  const doc = await db(() => Page.findOne({ path }).lean<any>(), null);
  if (doc) return doc.status === "published" ? plain(doc) : null;
  const def = DEFAULT_PAGES.find((p) => p.path === path);
  return def && def.status === "published" && !(await isSeeded()) ? (def as unknown as Data) : null;
});

export const getTestimonials = cache(async (): Promise<Data[]> =>
  (await isSeeded()) ? plain(await Testimonial.find({ status: "published" }).sort({ order: 1, createdAt: -1 }).lean()) : DEFAULT_TESTIMONIALS);

export const getFaqs = cache(async (category = ""): Promise<Data[]> => {
  const all: Data[] = (await isSeeded()) ? plain(await Faq.find({ status: "published" }).sort({ order: 1, createdAt: 1 }).lean()) : DEFAULT_FAQS;
  return category ? all.filter((f) => String(f.category).toLowerCase() === category.toLowerCase()) : all;
});

export const getCollections = cache(async (): Promise<Data[]> =>
  db(async () => plain(await Category.find(LIVE).select("-faqs").sort({ order: 1, createdAt: -1 }).lean()), []));

export async function getProductCards(filter: Data = {}, limit = 8): Promise<Data[]> {
  return db(async () => plain(await Product.find({ ...LIVE, ...filter }).select("-description").sort({ order: 1, createdAt: -1 }).limit(Math.min(Math.max(limit, 1), 48)).populate("categoryId", "name slug").lean()), []);
}

export async function logActivity(user: CurrentUser | string, action: string, entity: string, label: string) {
  await ActivityLog.create({ user: typeof user === "string" ? user : user.name, action, entity, label: String(label).slice(0, 200) });
}

/** Rebuild every public page on its next visit. */
export const refreshSite = () => revalidatePath("/", "layout");

/**
 * One-time setup. Only ever inserts missing records and fills missing fields;
 * existing products, categories and blogs are never overwritten or deleted.
 */
let seeding: Promise<void> | null = null;
export function ensureSeed() {
  seeding ??= seed().catch((e) => { seeding = null; throw e; });
  return seeding;
}
async function seed() {
  await connectDB();
  if (await Migration.exists({ _id: MIGRATION })) return;
  await Promise.all([Page.init(), Redirect.init()]);
  for (const p of DEFAULT_PAGES) await Page.updateOne({ path: p.path }, { $setOnInsert: p }, { upsert: true });
  if (!(await Testimonial.estimatedDocumentCount())) await Testimonial.insertMany(DEFAULT_TESTIMONIALS);
  if (!(await Faq.estimatedDocumentCount())) await Faq.insertMany(DEFAULT_FAQS);
  for (const M of [Category, Product, Blog] as any[]) {
    await M.updateMany({ status: { $exists: false } }, { $set: { status: "published" } }, { timestamps: false });
    await M.updateMany({ order: { $exists: false } }, { $set: { order: 0 } }, { timestamps: false });
  }
  await Category.updateMany({ inMenu: { $exists: false } }, { $set: { inMenu: true } }, { timestamps: false });
  await Migration.updateOne({ _id: MIGRATION }, { $setOnInsert: { at: new Date() } }, { upsert: true });
  refreshSiteSafely();
}
function refreshSiteSafely() {
  // revalidatePath is not allowed while a page renders; pages refresh by themselves within 5 minutes
  try { refreshSite(); } catch { /* see above */ }
}
