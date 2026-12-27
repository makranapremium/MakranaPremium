import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogCategory from "@/components/blog-category";
import { headerOf, PageHead, pageMetadata } from "@/components/cms-page";
import { getPage } from "@/cms/server/store";
import { getBlogsByCategory } from "@/lib/actions";
import { BLOG_CATEGORIES, type BlogRouteCategory } from "@/lib/types";

interface PageProps { params: Promise<{ category: string }> }

export const revalidate = 300;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return pageMetadata("/blogs/" + (await params).category);
}

export default async function BlogCategoryPage({ params }: PageProps) {
  const { category } = await params;
  const page = Object.hasOwn(BLOG_CATEGORIES, category) ? await getPage("/blogs/" + category) : null;
  if (!page) notFound();
  const info = BLOG_CATEGORIES[category as BlogRouteCategory];
  const heading = headerOf(page);
  const { blogs, total, hasMore } = await getBlogsByCategory(info.dbCategory);
  return (
    <>
      <PageHead kind="pages" entity={page} />
      <BlogCategory
        category={category as BlogRouteCategory}
        categoryInfo={{ dbCategory: info.dbCategory, title: heading.title || info.title, description: heading.text || info.description }}
        initialBlogs={blogs}
        total={total}
        hasMore={hasMore}
      />
    </>
  );
}
