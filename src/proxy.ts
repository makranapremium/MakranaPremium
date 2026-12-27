import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "./lib/db";
import { decrypt } from "./lib/session";
import { Redirect } from "./cms/server/models";

type Rule = { from: string; to: string; code: string };
let rules = new Map<string, Rule>();
let loadedAt = 0;

async function findRedirect(path: string) {
  if (Date.now() - loadedAt > 10_000) {
    loadedAt = Date.now();
    try {
      await connectDB();
      const all = await Redirect.find({ active: true }).lean<Rule[]>();
      rules = new Map(all.map((r) => [r.from, r]));
    } catch (e) {
      console.error("[proxy] could not load redirects", e);
    }
  }
  return rules.get(path.length > 1 ? path.replace(/\/+$/, "") : path);
}

/** Quick check only. Pages and APIs verify the user and role again themselves. */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/(admin|preview)(\/|$)/.test(pathname)) {
    const session = await decrypt(req.cookies.get("session")?.value);
    if (!session?.userId) return NextResponse.redirect(new URL("/login", req.nextUrl));
    return NextResponse.next();
  }
  const hit = await findRedirect(pathname);
  if (hit) return NextResponse.redirect(new URL(hit.to, req.nextUrl), hit.code === "302" ? 302 : 301);
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/|media/|favicon.ico|robots.txt|sitemap.xml).*)"],
};
