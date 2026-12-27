import "server-only";
import { createHash } from "crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { decrypt } from "@/lib/session";
import { AdminUser, RateLimit } from "./models";
import { can, type Module, type Role } from "../permissions";

export interface CurrentUser { id: string; name: string; username: string; role: Role }

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Reads the user from the database on every request, so disabling someone works at once. */
export const currentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  const payload = await decrypt(token);
  if (!payload?.userId || !isValidObjectId(payload.userId)) return null;
  await connectDB();
  const u = await AdminUser.findById(payload.userId as string).lean<Record<string, never>>();
  if (!u || !u.active || u.tokenVersion !== payload.v) return null;
  return { id: String(u._id), name: u.name || u.username, username: u.username, role: u.role };
});

/** For pages: send away anyone who may not see this module. */
export async function requireUser(module: Module = "dashboard"): Promise<CurrentUser> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!can(user.role, module)) redirect("/admin/dashboard?denied=1");
  return user;
}

/** For APIs: login, role and (on writes) same-site check against CSRF. */
export async function guard(req: Request, module: Module | Module[]): Promise<CurrentUser> {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Please sign in again.");
  if (![module].flat().some((m) => can(user.role, m))) throw new HttpError(403, "Your role does not allow this.");
  if (req.method !== "GET") sameOrigin(req);
  return user;
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let ok = false;
  try { ok = !!origin && new URL(origin).host === host; } catch { /* malformed origin */ }
  if (!ok) throw new HttpError(403, "Request blocked: it did not come from this website.");
}

/** Shared across server instances. IP addresses are hashed, never stored. */
export async function rateLimit(name: string, who: string, max: number, seconds: number): Promise<boolean> {
  await connectDB();
  const slot = Math.floor(Date.now() / 1000 / seconds);
  const id = `${name}:${createHash("sha256").update(who).digest("hex").slice(0, 24)}:${slot}`;
  const r = await RateLimit.findOneAndUpdate(
    { _id: id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((slot + 2) * seconds * 1000) } },
    { upsert: true, returnDocument: "after" },
  );
  return r.count <= max;
}

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}
