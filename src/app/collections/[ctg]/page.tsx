import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import FaqSection from "@/components/faq-section";
import Products from "@/components/products";
import { PageHead } from "@/components/cms-page";
import { buildMetadata } from "@/cms/server/seo";
import { getCategory, getCategoryBySlug, getProducts } from "@/lib/actions";
import type { Data } from "@/cms/fields";

interface PageProps { params: Promise<{ ctg: string }> }

export const revalidate = 300;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).ctg);
  if (!category) return { title: { absolute: "Category Not Found | Makrana Premium" }, robots: "noindex, nofollow" };
  return buildMetadata("collections", category as unknown as Data);
}

export default async function CategoryPage({ params }: PageProps) {
  const { ctg } = await params;
  const category = await getCategoryBySlug(ctg);
  if (!category) {
    // Old links used the collection ID
    const byId = await getCategory(ctg);
    if (byId) permanentRedirect(`/collections/${byId.slug}`);
    notFound();
  }
  const id = String(category.id);
  const { products, productCount } = await getProducts(id);
  return (
    <>
      <PageHead kind="collections" entity={category as unknown as Data} listed={products as unknown as Data[]} />
      <Products category={{ ...category, faqs: undefined }} categoryId={id} initialProducts={products} productCount={productCount} />
      <FaqSection items={category.faqs} />
    </>
  );
}
