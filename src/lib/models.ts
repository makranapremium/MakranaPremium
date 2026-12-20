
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
      required: true,
    },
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
      required: true,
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
      required: true,
    },

    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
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

    seo: {
      metaTitle: {
        type: String,
        trim: true,
        maxlength: 70,
        default: "",
      },

      metaDescription: {
        type: String,
        trim: true,
        maxlength: 160,
        default: "",
      },
    },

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
