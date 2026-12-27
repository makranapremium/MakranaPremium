import "server-only";
import bcrypt from "bcrypt";
import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Category, Product } from "@/lib/models";
import { AdminUser, Faq, Page, Redirect, Testimonial } from "./models";
import { HttpError, type CurrentUser } from "./auth";
import { logActivity, plain, refreshSite } from "./store";
import { sanitize, toSlug, type Data } from "../fields";
import { SEO_FIELDS, parseSchema } from "../seo";
import { BLOCKS, type Section } from "../blocks";
import { RESOURCES } from "../resources";

export const MODELS: Record<string, any> = { collections: Category, products: Product, testimonials: Testimonial, faqs: Faq, redirects: Redirect, users: AdminUser };

/** Wraps a route handler: turns errors into clear JSON and hides internal details. */
export function handler<A extends unknown[]>(fn: (req: Request, ...args: A) => Promise<Response>) {
  return async (req: Request, ...args: A): Promise<Response> => {
    try {
      await connectDB();
      return await fn(req, ...args);
    } catch (e: any) {
      if (e instanceof HttpError) return NextResponse.json({ message: e.message }, { status: e.status });
      if (e?.code === 11000) return NextResponse.json({ message: `That ${Object.keys(e.keyPattern ?? { value: 1 })[0]} is already in use.` }, { status: 409 });
      console.error("[admin api]", e);
      return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function body(req: Request): Promise<Data> {
  try {
    const b = await req.json();
    if (b && typeof b === "object" && !Array.isArray(b)) return b;
  } catch { /* handled below */ }
  throw new HttpError(400, "Invalid request.");
}

export const objectId = (id: string) => {
  if (!isValidObjectId(id) || id.length !== 24) throw new HttpError(404, "Not found.");
  return id;
};
export const fail = (errors: string[]) => { if (errors.length) throw new HttpError(400, errors.slice(0, 5).join(" ")); };
export const rx = (q: string) => ({ $regex: q.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" });

/** Validates SEO input. Head scripts run on the live site, so only Super Admins may change them. */
export function cleanSeo(input: unknown, user: CurrentUser, existing: Data = {}): Data {
  const { data, errors } = sanitize(SEO_FIELDS, input);
  data.priority = Math.min(1, Math.max(0, data.priority));
  if (!/^[a-z0-9:,\s_-]*$/i.test(data.robotsExtra)) errors.push("Extra robots directives contain invalid characters.");
  errors.push(...parseSchema(data.customSchema).errors.map((e) => "Custom JSON-LD: " + e));
  if (user.role !== "superadmin") data.headScripts = existing?.headScripts ?? "";
  fail(errors);
  return data;
}

export function cleanSections(input: unknown, publishing: boolean): Section[] {
  const errors: string[] = [];
  const out = (Array.isArray(input) ? input : []).slice(0, 60).flatMap((s: any, i) => {
    const def = BLOCKS[s?.type];
    if (!def) return [];
    const r = sanitize(def.fields, s.data, publishing);
    r.errors.forEach((e) => errors.push(`${def.label}: ${e}`));
    return [{ id: String(s.id || i).replace(/[^\w-]/g, "").slice(0, 60), type: String(s.type), enabled: s.enabled !== false, data: r.data }];
  });
  fail(errors);
  return out;
}

const RESERVED = /^\/(admin|api|login|media|preview|products|collections|blogs|_next)(\/|$)/;
export function cleanPath(raw: unknown): string {
  const path = "/" + String(raw ?? "").split("/").map(toSlug).filter(Boolean).join("/");
  if (path === "/") throw new HttpError(400, "Please enter a web address for this page.");
  if (RESERVED.test(path)) throw new HttpError(400, `${path} is reserved by the website. Choose another address.`);
  return path;
}

/** Keeps old links and Google rankings working after an address changes. */
export async function moveUrl(from: string, to: string) {
  if (from === to) return;
  await Redirect.deleteMany({ from: to });
  await Redirect.updateMany({ to: from }, { $set: { to } });
  await Redirect.updateOne({ from }, { $set: { to, code: "301", active: true } }, { upsert: true });
}

export async function saveResource(name: string, id: string | null, input: Data, user: CurrentUser) {
  const res = RESOURCES[name];
  const M = MODELS[name];
  const old = id ? await M.findById(objectId(id)).lean() : null;
  if (id && !old) throw new HttpError(404, "This item no longer exists.");

  const { data, errors } = sanitize(res.fields, input, input.status !== "draft");
  fail(errors);
  if (res.seo) data.seo = cleanSeo(input.seo, user, old?.seo);

  if (name === "redirects") {
    data.from = "/" + String(data.from).replace(/^https?:\/\/[^/]+/, "").replace(/^\/+|\/+$/g, "").split(/[?#]/)[0];
    if (data.from === "/" || /^\/(admin|api|login)(\/|$)/.test(data.from)) throw new HttpError(400, "This address cannot be redirected.");
    if (data.from === data.to) throw new HttpError(400, "The old and new address are the same.");
    if (await Redirect.exists({ from: data.to, to: data.from, active: true })) throw new HttpError(400, "This would create an endless loop with another redirect.");
  }
  if (name === "users") await prepareUser(data, id, user);
  if (name === "testimonials") data.rating = Math.min(5, Math.max(0, Math.round(data.rating)));
  if (name === "products" && data.categoryId && !(await Category.exists({ _id: data.categoryId }))) throw new HttpError(400, "That collection no longer exists.");

  const doc = id
    ? await M.findByIdAndUpdate(id, name === "users" && data.passwordHash ? { $set: data, $inc: { tokenVersion: 1 } } : { $set: data }, { returnDocument: "after", runValidators: true }).lean()
    : (await M.create(data)).toObject();

  if (res.urlPrefix && old && old.slug !== doc.slug) await moveUrl(res.urlPrefix + old.slug, res.urlPrefix + doc.slug);
  if (res.urlPrefix && !old) await Redirect.deleteMany({ from: res.urlPrefix + doc.slug });
  await logActivity(user, id ? "updated" : "created", res.singular, doc[res.titleField]);
  refreshSite();
  const out = plain(doc);
  delete out.passwordHash;
  return out;
}

async function prepareUser(data: Data, id: string | null, me: CurrentUser) {
  data.username = String(data.username).toLowerCase();
  if (!/^[a-z0-9._-]{3,60}$/.test(data.username)) throw new HttpError(400, "Username: use 3 or more letters, numbers, dots or dashes.");
  if (!id && !data.password) throw new HttpError(400, "Please set a password.");
  if (data.password) {
    if (data.password.length < 10 || Buffer.byteLength(data.password) > 72) throw new HttpError(400, "Password must be 10 to 72 characters.");
    data.passwordHash = await bcrypt.hash(data.password, 12);
  }
  delete data.password;
  if (id && (data.role !== "superadmin" || !data.active)) await keepOneSuperAdmin(id, me);
}

async function keepOneSuperAdmin(id: string, me: CurrentUser) {
  if (id === me.id) throw new HttpError(400, "You cannot remove your own Super Admin access.");
  if (!(await AdminUser.exists({ _id: { $ne: id }, role: "superadmin", active: true }))) throw new HttpError(400, "At least one Super Admin must remain.");
}

export async function deleteResource(name: string, id: string, user: CurrentUser) {
  const res = RESOURCES[name];
  const M = MODELS[name];
  const old = await M.findById(objectId(id)).lean();
  if (!old) throw new HttpError(404, "This item no longer exists.");
  if (name === "users") await keepOneSuperAdmin(id, user);
  if (name === "collections") {
    const n = await Product.countDocuments({ categoryId: id });
    if (n) throw new HttpError(409, `This collection still has ${n} product${n > 1 ? "s" : ""}. Move or delete them first.`);
  }
  await M.deleteOne({ _id: id });
  await logActivity(user, "deleted", res.singular, old[res.titleField]);
  refreshSite();
}
