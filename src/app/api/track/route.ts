import { connectDB } from "@/lib/db";
import { PageView } from "@/cms/server/models";

const BOT = /bot|crawl|spider|slurp|bing|facebook|preview|headless|lighthouse/i;
const recent = new Map<string, number[]>();

/** Counts page views per day. No cookies, IP addresses or visitor details are stored. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  if (BOT.test(req.headers.get("user-agent") ?? "bot")) return done;
  const path = (await req.text().catch(() => "")).split(/[?#]/)[0].slice(0, 200);
  if (!/^\/[\w\-/]*$/.test(path) || /^\/(admin|login|preview|api)/.test(path)) return done;

  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= 40) return done;
  if (recent.size > 5000) recent.clear();
  recent.set(ip, [...hits, now]);

  await connectDB();
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  await PageView.updateOne({ day, path }, { $inc: { views: 1 } }, { upsert: true });
  return done;
}
