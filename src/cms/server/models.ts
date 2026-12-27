import "server-only";
import mongoose, { Schema, type Model } from "mongoose";

const { Mixed, ObjectId } = Schema.Types;
const make = (name: string, schema: Schema): Model<any> => mongoose.models[name] || mongoose.model(name, schema);
const text = { type: String, default: "" };

export const AdminUser = make("AdminUser", new Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: text, email: text,
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["superadmin", "content", "seo", "leads"], required: true },
  active: { type: Boolean, default: true },
  /** Raised when the password changes, which signs out old sessions */
  tokenVersion: { type: Number, default: 0 },
  lastLogin: Date,
}, { timestamps: true }));

/** `sections`/`seo` are live. `draft` holds unpublished edits to a live page. */
export const Page = make("Page", new Schema({
  path: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  status: { type: String, enum: ["published", "draft"], default: "draft", index: true },
  system: { type: Boolean, default: false },
  sections: { type: [Mixed], default: [] } as any,
  seo: { type: Mixed, default: {} },
  draft: { type: Mixed, default: null },
}, { timestamps: true, minimize: false }));

export const Testimonial = make("Testimonial", new Schema({
  name: text, role: text, text, product: text, image: text, rating: { type: Number, default: 0 },
  order: { type: Number, default: 0 }, status: { type: String, default: "draft", index: true },
}, { timestamps: true }));

export const Faq = make("Faq", new Schema({
  question: text, answer: text, category: text,
  order: { type: Number, default: 0 }, status: { type: String, default: "published", index: true },
}, { timestamps: true }));

export const Redirect = make("Redirect", new Schema({
  from: { type: String, required: true, unique: true }, to: { type: String, required: true },
  code: { type: String, default: "301" }, active: { type: Boolean, default: true },
}, { timestamps: true }));

export const Setting = make("Setting", new Schema({ _id: String, data: Mixed }, { timestamps: true, minimize: false }));

export const Media = make("Media", new Schema({
  url: { type: String, required: true, unique: true },
  kind: { type: String, enum: ["image", "video"], index: true },
  storage: { type: String, enum: ["cloudinary", "database"] },
  storageId: text, filename: text, title: text, alt: text, mime: text,
  size: { type: Number, default: 0 }, width: { type: Number, default: 0 }, height: { type: Number, default: 0 },
}, { timestamps: true }));

export const Lead = make("Lead", new Schema({
  leadId: { type: String, unique: true },
  name: text, phone: { type: String, default: "", index: true }, email: { type: String, default: "", index: true },
  city: text, state: text, country: text,
  product: { type: String, default: "", index: true }, collectionName: text, message: text,
  source: { type: String, default: "", index: true }, pageUrl: text,
  status: { type: String, default: "new", index: true },
  notes: [{ text: String, by: String, at: Date }],
  history: [{ status: String, by: String, at: Date }],
}, { timestamps: true }).index({ createdAt: -1 }));

export const ActivityLog = make("ActivityLog", new Schema({
  user: String, action: String, entity: String, label: String,
  at: { type: Date, default: Date.now, index: true },
}));

/** Anonymous daily page view totals. No visitor data is stored. */
export const PageView = make("PageView", new Schema({ day: String, path: String, views: { type: Number, default: 0 } }).index({ day: 1, path: 1 }, { unique: true }));

export const Counter = make("Counter", new Schema({ _id: String, value: { type: Number, default: 0 } }));
export const RateLimit = make("RateLimit", new Schema({ _id: String, count: Number, expiresAt: { type: Date, index: { expires: 0 } } }));
export const Migration = make("Migration", new Schema({ _id: String, at: Date }));

export { ObjectId };
