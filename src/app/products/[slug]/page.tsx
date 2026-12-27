import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductView from "@/components/product-view";
import { buildMetadata } from "@/cms/server/seo";
import type { Data } from "@/cms/fields";
import { getProductBySlug } from "@/lib/actions";

interface PageProps { params: Promise<{ slug: string }> }

export const revalidate = 300;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: { absolute: "Product Not Found | Makrana Premium" }, robots: "noindex, nofollow" };
  return buildMetadata("products", product as unknown as Data);
}

export default async function ProductPage({ params }: PageProps) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  return <ProductView product={product} />;
}
