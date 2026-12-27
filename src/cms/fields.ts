/**
 * Field definitions shared by the admin forms (client) and the API (server).
 * The same definition draws the input AND validates what is stored, so a form
 * can never drift from its validation.
 */
export type FieldType =
  | "text" | "textarea" | "number" | "switch" | "select" | "url" | "slug" | "email" | "password"
  | "image" | "video" | "images" | "richtext" | "tags" | "list" | "ref" | "refs" | "code";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  placeholder?: string;
  /** true = always required, "publish" = only required when publishing */
  required?: boolean | "publish";
  options?: { value: string; label: string }[];
  fields?: Field[];
  default?: unknown;
  max?: number;
  ref?: "collections" | "products";
  itemLabel?: string;
  full?: boolean;
  group?: string;
}

export type Data = Record<string, any>;

export const options = (...values: string[]) =>
  values.map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1).replace(/-/g, " ") }));

export const toSlug = (s: string) =>
  String(s || "").toLowerCase().trim().replace(/&/g, " and ").replace(/[^a-z0-9\s-]/g, "").replace(/[\s-]+/g, "-").replace(/^-|-$/g, "");

/** Only hosts allowed in next.config.mjs: anything else would crash next/image. */
export const isImageUrl = (s: string) =>
  /^\/(?!\/)[^\s"'<>]*$/.test(s) || /^https:\/\/(res\.cloudinary\.com|img\.freepik\.com)\/[^\s"'<>]+$/.test(s);

export const isSafeUrl = (s: string) =>
  /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))[^\s"<>]*$/i.test(s);

const DEFAULT_MAX: Partial<Record<FieldType, number>> = { text: 300, slug: 120, url: 1000, textarea: 5000, code: 30000, email: 150, password: 200 };

export function blank(fields: Field[]): Data {
  const out: Data = {};
  for (const f of fields) {
    out[f.name] =
      f.default !== undefined ? structuredClone(f.default)
      : ["list", "tags", "images", "refs"].includes(f.type) ? []
      : f.type === "switch" ? false
      : f.type === "number" ? 0
      : f.type === "richtext" ? { type: "doc", content: [] }
      : f.type === "select" ? (f.options?.[0]?.value ?? "")
      : "";
  }
  return out;
}

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** Keeps known fields only, coerces types, and reports problems per field. */
export function sanitize(fields: Field[], input: unknown, publishing = true): { data: Data; errors: string[] } {
  const src: Data = input && typeof input === "object" ? (input as Data) : {};
  const data: Data = {};
  const errors: string[] = [];

  for (const f of fields) {
    const raw = src[f.name];
    const need = f.required === true || (f.required === "publish" && publishing);
    let v: any;

    switch (f.type) {
      case "number": {
        const n = Number(raw);
        v = Number.isFinite(n) ? n : (f.default ?? 0);
        break;
      }
      case "switch":
        v = raw === undefined ? Boolean(f.default) : raw === true;
        break;
      case "select":
        v = f.options?.some((o) => o.value === raw) ? raw : (f.default ?? f.options?.[0]?.value ?? "");
        break;
      case "tags":
        v = (Array.isArray(raw) ? raw : []).map((x) => String(x).trim().slice(0, 300)).filter(Boolean).slice(0, 60);
        break;
      case "images":
        v = (Array.isArray(raw) ? raw : []).slice(0, 60)
          .map((x: any) => ({ url: String(x?.url ?? "").trim(), alt: String(x?.alt ?? "").trim().slice(0, 300) }))
          .filter((x) => x.url);
        if (v.some((x: any) => !isImageUrl(x.url))) errors.push(`${f.label}: choose images from the Media Library.`);
        break;
      case "list": {
        const items = (Array.isArray(raw) ? raw : []).slice(0, 100);
        v = items.map((item, i) => {
          const r = sanitize(f.fields ?? [], item, publishing);
          r.errors.forEach((e) => errors.push(`${f.label} ${i + 1}: ${e}`));
          return r.data;
        });
        break;
      }
      case "ref":
        v = OBJECT_ID.test(String(raw ?? "")) ? String(raw) : null;
        break;
      case "refs":
        v = (Array.isArray(raw) ? raw : []).map(String).filter((x) => OBJECT_ID.test(x)).slice(0, 24);
        break;
      case "richtext":
        v = raw && typeof raw === "object" && (raw as any).type === "doc" && Array.isArray((raw as any).content)
          ? { type: "doc", content: (raw as any).content }
          : { type: "doc", content: [] };
        if (JSON.stringify(v).length > 400_000) errors.push(`${f.label} is too long.`);
        break;
      default: {
        v = typeof raw === "string" || typeof raw === "number" ? String(raw) : "";
        if (f.type !== "password") v = v.trim();
        const max = f.max ?? DEFAULT_MAX[f.type] ?? 1000;
        if (v.length > max) errors.push(`${f.label} is too long (maximum ${max} characters).`);
        if (f.type === "slug") v = toSlug(v);
        if (v && f.type === "image" && !isImageUrl(v)) errors.push(`${f.label}: choose an image from the Media Library.`);
        if (v && (f.type === "url" || f.type === "video") && !isSafeUrl(v)) errors.push(`${f.label} must start with https:// or /`);
        if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors.push(`${f.label} is not a valid email.`);
      }
    }

    const empty = v === "" || v === null || (Array.isArray(v) && v.length === 0);
    if (need && empty) errors.push(`${f.label} is required.`);
    data[f.name] = v;
  }
  return { data, errors };
}
