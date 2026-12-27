import "server-only";
import { apiDefaults } from "@/lib/constant";
import { connectDB } from "@/lib/db";
import { Blog, Category, Product } from "@/lib/models";
import type { CategoryType, IBlog, ProductType } from "@/lib/types";
import { LIVE, plain } from "@/cms/server/store";

export async function getProductBySlug(slug: string): Promise<ProductType | null> {
  await connectDB();
  return plain(await Product.findOne({ slug, ...LIVE }).populate("categoryId", "name slug").lean());
}

export async function getProducts(categoryId?: string, page = 1): Promise<{ products: ProductType[]; productCount: number }> {
  await connectDB();
  const filter = { ...LIVE, ...(categoryId ? { categoryId } : {}) };
  const [products, productCount] = await Promise.all([
    Product.find(filter).select("-description -seo").sort({ order: 1, createdAt: -1, _id: 1 }).skip((page - 1) * apiDefaults.limit).limit(apiDefaults.limit).populate("categoryId", "name slug").lean(),
    Product.countDocuments(filter),
  ]);
  return { products: plain(products), productCount };
}

export async function getCategory(id: string): Promise<CategoryType | null> {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  await connectDB();
  return plain(await Category.findOne({ _id: id, ...LIVE }).lean());
}

export async function getCategoryBySlug(slug: string): Promise<CategoryType | null> {
  await connectDB();
  return plain(await Category.findOne({ slug, ...LIVE }).lean());
}

export async function getBlogsByCategory(category: "marble-slab" | "article", page = 1, limit = 12) {
  await connectDB();
  const skip = (page - 1) * limit;
  const [blogs, total] = await Promise.all([
    Blog.find({ category }).select("-content -seo").sort({ publishedAt: -1 }).skip(skip).limit(limit).lean(),
    Blog.countDocuments({ category }),
  ]);
  return { blogs: plain(blogs), total, page, limit, hasMore: skip + blogs.length < total };
}

export async function getBlogBySlug(slug: string): Promise<IBlog | null> {
  await connectDB();
  return plain(await Blog.findOne({ slug: slug.toLowerCase() }).lean());
}
