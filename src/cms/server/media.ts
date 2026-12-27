import "server-only";
import { randomUUID } from "crypto";
import { Readable } from "stream";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { connectDB } from "@/lib/db";
import { Blog, Category, Product } from "@/lib/models";
import { Faq, Media, Page, Setting, Testimonial } from "./models";
import { HttpError } from "./auth";
import { plain } from "./store";

const MB = 1024 * 1024;
export const cloudinaryReady = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
export const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db!, { bucketName: "mediaFiles" });

/** Trusts the file's own bytes, not the browser's label. SVG is refused: it can carry scripts. */
function detect(b: Buffer): { mime: string; ext: string; kind: "image" | "video" } | null {
  const hex = b.subarray(0, 12).toString("hex");
  const ascii = b.subarray(0, 16).toString("latin1");
  if (hex.startsWith("ffd8ff")) return { mime: "image/jpeg", ext: "jpg", kind: "image" };
  if (hex.startsWith("89504e470d0a1a0a")) return { mime: "image/png", ext: "png", kind: "image" };
  if (ascii.startsWith("GIF8")) return { mime: "image/gif", ext: "gif", kind: "image" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return { mime: "image/webp", ext: "webp", kind: "image" };
  if (ascii.slice(4, 8) === "ftyp") return /avif|avis/.test(ascii) ? { mime: "image/avif", ext: "avif", kind: "image" } : { mime: "video/mp4", ext: "mp4", kind: "video" };
  if (hex.startsWith("1a45dfa3")) return { mime: "video/webm", ext: "webm", kind: "video" };
  return null;
}

export async function saveUpload(form: FormData) {
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) throw new HttpError(400, "Please choose a file.");
  if (file.size > 50 * MB) throw new HttpError(413, "Files can be up to 50 MB.");
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = detect(buffer);
  if (!type) throw new HttpError(415, "Use a JPG, PNG, WebP, AVIF or GIF image, or an MP4 or WebM video.");
  if (type.kind === "image" && file.size > 10 * MB) throw new HttpError(413, "Images can be up to 10 MB.");

  await connectDB();
  const filename = file.name.replace(/[^\w.\- ]/g, "").slice(0, 120) || "file." + type.ext;
  const num = (k: string) => Math.min(20000, Math.max(0, Math.round(Number(form.get(k)) || 0)));
  const doc = { kind: type.kind, filename, title: filename.replace(/\.[^.]+$/, ""), alt: String(form.get("alt") ?? "").slice(0, 300), mime: type.mime, size: file.size, width: num("width"), height: num("height") };

  if (cloudinaryReady()) {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    const r = await cloudinary.uploader.upload(`data:${type.mime};base64,${buffer.toString("base64")}`, { upload_preset: "makrana-premium", folder: "makrana-premium", resource_type: type.kind });
    return plain(await Media.create({ ...doc, storage: "cloudinary", storageId: r.public_id, url: r.secure_url, width: r.width || doc.width, height: r.height || doc.height }).then((d) => d.toObject()));
  }
  // No Cloudinary account configured: keep the file in the website's own database.
  const name = `${randomUUID()}.${type.ext}`;
  await new Promise((ok, no) => Readable.from([buffer]).pipe(bucket().openUploadStream(name, { metadata: { mime: type.mime } })).on("finish", ok).on("error", no));
  return plain(await Media.create({ ...doc, storage: "database", storageId: name, url: `/media/${name}` }).then((d) => d.toObject()));
}

/** Where a file is used, so nothing on the website breaks when it is deleted. */
export async function mediaUsage(url: string): Promise<string[]> {
  const sources = await Promise.all([
    Page.find().lean(), Category.find().lean(), Product.find().lean(), Blog.find().lean(), Testimonial.find().lean(), Faq.find().lean(), Setting.find().lean(),
  ]);
  const needle = JSON.stringify(url).slice(1, -1);
  return (sources.flat() as Record<string, unknown>[]).filter((d) => JSON.stringify(d).includes(needle)).map((d) => String(d.title ?? d.name ?? d.question ?? d._id));
}

export async function removeMedia(doc: { _id: unknown; storage: string; storageId: string; kind: string }) {
  if (doc.storage === "database") {
    const [f] = await bucket().find({ filename: doc.storageId }).toArray();
    if (f) await bucket().delete(f._id);
  } else if (cloudinaryReady()) {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    await cloudinary.uploader.destroy(doc.storageId, { resource_type: doc.kind });
  }
  await Media.deleteOne({ _id: doc._id });
}
