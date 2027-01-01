
import mongoose, { Schema, Document, models, model } from "mongoose";
import { Model } from "mongoose";

// ==========================================
// Tiptap Rich Text Interfaces
// ==========================================

export interface ITiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface ITiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  text?: string;
  marks?: ITiptapMark[];
  content?: ITiptapNode[];
}

export interface ITiptapContent {
  type: "doc";
  content: ITiptapNode[];
}

// ==========================================
// Category Interface
// ==========================================

export interface ICategory extends Document {
  name: string;
  imageUrl: string;
  slug: string;
  description?: string;
  faqs?: { question: string; answer: string }[];
  imageAlt?: string;
  bannerUrl?: string;
  status?: "published" | "draft";
  order?: number;
  featured?: boolean;
  inMenu?: boolean;
  seo?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// Product Interface
// ==========================================

export interface IProduct extends Document {
  name: string;
  imageUrl: string;
  slug: string;

  // Optional short description for product listings
  shortDescription?: string;

  // Rich text Tiptap JSON description
  description: ITiptapContent;

  categoryId: mongoose.Types.ObjectId;

  sku?: string;
  productType?: string;
  imageAlt?: string;
  gallery?: { url: string; alt: string }[];
  videoUrl?: string;
  marbleType?: string;
  colour?: string;
  finish?: string;
  origin?: string;
  sizes?: string[];
  specifications?: { label: string; value: string }[];
  related?: mongoose.Types.ObjectId[];
  status?: "published" | "draft";
  order?: number;
  featured?: boolean;
  seo?: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// Visitor Interface
// ==========================================

export interface IVisitor extends Document {
  visitorId: string;
  firstVisit: Date;
  lastSeen: Date;
}

// ==========================================
// Tiptap Mongoose Schemas
// ==========================================

const TiptapMarkSchema = new Schema<ITiptapMark>(
  {
    type: {
      type: String,
      required: true,
    },

    attrs: {
      type: Schema.Types.Mixed,
      default: undefined,
    },
  },
  {
    _id: false,
  },
);

const TiptapNodeSchema = new Schema<ITiptapNode>(
  {
    type: {
      type: String,
      required: true,
    },

    attrs: {
      type: Schema.Types.Mixed,
      default: undefined,
    },

    text: {
      type: String,
      default: undefined,
    },

    marks: {
      type: [TiptapMarkSchema],
      default: undefined,
    },

    content: {
      type: [Schema.Types.Mixed],
      default: undefined,
    },
  },
  {
    _id: false,
  },
);

const TiptapContentSchema = new Schema<ITiptapContent>(
  {
    type: {
      type: String,
      required: true,
      enum: ["doc"],
    },

    content: {
      type: [TiptapNodeSchema],
      default: [],
    },
  },
  {
    _id: false,
  },
);

// ==========================================
// Category Schema
// ==========================================

const CategorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    // CMS fields. All optional, so existing records stay valid.
    description: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    bannerUrl: { type: String, default: "" },
    status: { type: String, enum: ["published", "draft"], default: "published", index: true },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    inMenu: { type: Boolean, default: true },
    faqs: { type: [{ _id: false, question: String, answer: String }], default: [] },
    seo: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        const { _id, __v, ...category } = ret;

        return {
          ...category,
          id: _id.toString(),
        };
      },
    },
  },
);

// ==========================================
// Product Schema
// ==========================================

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    shortDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    // Rich text description using Tiptap JSON
    description: {
      type: TiptapContentSchema,
      default: () => ({ type: "doc", content: [] }),
    },

    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },

    // CMS fields. All optional, so existing records stay valid.
    sku: { type: String, default: "" },
    productType: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    gallery: { type: [{ _id: false, url: String, alt: String }], default: [] },
    videoUrl: { type: String, default: "" },
    marbleType: { type: String, default: "" },
    colour: { type: String, default: "" },
    finish: { type: String, default: "" },
    origin: { type: String, default: "" },
    sizes: { type: [String], default: [] },
    specifications: { type: [{ _id: false, label: String, value: String }], default: [] },
    related: { type: [{ type: Schema.Types.ObjectId, ref: "Product" }], default: [] },
    status: { type: String, enum: ["published", "draft"], default: "published", index: true },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false, index: true },
    seo: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        const { _id, __v, ...product } = ret;

        return {
          ...product,
          id: _id.toString(),
        };
      },
    },
  },
);

// ==========================================
// Visitor Schema
// ==========================================

const VisitorSchema = new Schema<IVisitor>(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
    },

    firstVisit: {
      type: Date,
      required: true,
    },

    lastSeen: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: false,
  },
);

// ==========================================
// Blog Schema
// ==========================================

const BlogSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["marble-slab", "article"],
      index: true,
    },

    featuredImage: {
      type: String,
      required: true,
      trim: true,
    },

    publishedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    // Same shape as src/cms/seo.ts; lengths are checked there
    seo: { type: Schema.Types.Mixed, default: {} },

    status: { type: String, enum: ["published", "draft"], default: "published" },

    content: {
      type: TiptapContentSchema,
      required: true,
    },
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        const { _id, __v, ...blog } = ret;

        return {
          ...blog,
          id: _id.toString(),
        };
      },
    },
  },
);

// Blog index for category filtering and newest-first sorting
BlogSchema.index({
  category: 1,
  publishedAt: -1,
});

// ==========================================
// Export Models
// ==========================================

export const Category: Model<ICategory> =
  (models.Category as Model<ICategory>) ||
  model<ICategory>("Category", CategorySchema);

export const Product: Model<IProduct> =
  (models.Product as Model<IProduct>) ||
  model<IProduct>("Product", ProductSchema);

export const Visitor: Model<IVisitor> =
  (models.Visitor as Model<IVisitor>) ||
  model<IVisitor>("Visitor", VisitorSchema);

export const Blog =
  models.Blog || model("Blog", BlogSchema);
