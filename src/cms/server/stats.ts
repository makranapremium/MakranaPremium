import "server-only";
import { Blog, Category, Product } from "@/lib/models";
import { Lead, Page, PageView } from "./models";
import { LIVE } from "./store";

const TZ = "Asia/Kolkata";
const dayOf = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
/** The last n calendar days in India, oldest first. */
export const lastDays = (n: number) => Array.from({ length: n }, (_, i) => dayOf(new Date(Date.now() - (n - 1 - i) * 86_400_000)));

type Group = { _id: string; n: number };
const fill = (days: string[], rows: Group[]) => { const m = new Map(rows.map((r) => [r._id, r.n])); return days.map((day) => ({ day, n: m.get(day) ?? 0 })); };
const top = (field: string) => Lead.aggregate<Group>([{ $match: { [field]: { $nin: ["", null] } } }, { $group: { _id: "$" + field, n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }, { $limit: 6 }]);
const labelled = (rows: Group[]) => rows.map((r) => ({ label: r._id, n: r.n }));

/** Everything here is counted from saved enquiries. */
export async function leadStats() {
  const days = lastDays(30);
  const [total, byStatus, perDay, products, sources, recent] = await Promise.all([
    Lead.countDocuments(),
    Lead.aggregate<Group>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    Lead.aggregate<Group>([{ $match: { createdAt: { $gte: new Date(days[0] + "T00:00:00+05:30") } } }, { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: TZ } }, n: { $sum: 1 } } }]),
    top("product"), top("source"),
    Lead.find().sort({ createdAt: -1 }).limit(5).select("name product message status createdAt").lean(),
  ]);
  const status = (s: string) => byStatus.find((b) => b._id === s)?.n ?? 0;
  return { total, new: status("new"), contacted: status("contacted"), converted: status("converted"), trend: fill(days, perDay), products: labelled(products), sources: labelled(sources), recent };
}

export async function contentStats() {
  const [products, liveProducts, collections, liveCollections, pages, livePages, edits, blogs] = await Promise.all([
    Product.countDocuments(), Product.countDocuments(LIVE), Category.countDocuments(), Category.countDocuments(LIVE),
    Page.countDocuments(), Page.countDocuments({ status: "published" }), Page.countDocuments({ status: "published", draft: { $ne: null } }), Blog.countDocuments(),
  ]);
  return { products, liveProducts, collections, liveCollections, pages, livePages, draftPages: pages - livePages, edits, blogs };
}

export async function viewStats() {
  const days = lastDays(30);
  const since = { $match: { day: { $gte: days[0] } } };
  const [perDay, pages] = await Promise.all([
    PageView.aggregate<Group>([since, { $group: { _id: "$day", n: { $sum: "$views" } } }]),
    PageView.aggregate<Group>([since, { $group: { _id: "$path", n: { $sum: "$views" } } }, { $sort: { n: -1, _id: 1 } }, { $limit: 10 }]),
  ]);
  const trend = fill(days, perDay);
  const sum = (l: { n: number }[]) => l.reduce((a, b) => a + b.n, 0);
  return { trend, pages: labelled(pages), total: sum(trend), week: sum(trend.slice(-7)), today: trend[29].n };
}
