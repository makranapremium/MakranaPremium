import { NextResponse } from "next/server";
import { handler } from "@/cms/server/api";
import { guard } from "@/cms/server/auth";
import { leadFilter } from "@/cms/server/leads";
import { Lead } from "@/cms/server/models";
import { logActivity, plain } from "@/cms/server/store";

// Text starting with = + - @ would run as a formula in Excel
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return '"' + (/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"';
};

export const GET = handler(async (req) => {
  const user = await guard(req, "leads");
  const p = new URL(req.url).searchParams;
  const filter = leadFilter(p);

  if (p.get("export") === "csv") {
    const all = await Lead.find(filter).sort({ createdAt: -1 }).limit(20000).lean();
    const date = (d: Date, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...o });
    const rows = all.map((l) => [l.leadId, l.name, l.phone, l.email, l.city, l.state, l.country, l.product, l.collectionName, l.message, l.source, l.pageUrl, date(l.createdAt, { dateStyle: "medium" }), date(l.createdAt, { timeStyle: "short" }), l.status, (l.notes ?? []).map((n: { text: string }) => n.text).join(" | ")]);
    const head = ["Lead ID", "Name", "Phone", "Email", "City", "State", "Country", "Product", "Collection", "Message", "Source", "Page", "Date", "Time", "Status", "Notes"];
    await logActivity(user, "exported", "leads", all.length + " leads");
    return new Response("\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="makrana-leads-' + new Date().toISOString().slice(0, 10) + '.csv"', "Cache-Control": "no-store" },
    });
  }
  const page = Math.max(1, Number(p.get("page")) || 1);
  const [docs, total, products, sources] = await Promise.all([
    Lead.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(), Lead.countDocuments(filter), Lead.distinct("product"), Lead.distinct("source"),
  ]);
  return NextResponse.json({ items: plain(docs), total, page, pages: Math.max(1, Math.ceil(total / 20)), products: products.filter(Boolean), sources: sources.filter(Boolean) });
});
