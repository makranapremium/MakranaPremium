import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import Blocks from "@/components/blocks";
import CollectionsList from "@/components/collections-list";
import { headerOf, ListingFaqs } from "@/components/cms-page";
import FaqSection from "@/components/faq-section";
import ProductView from "@/components/product-view";
import Products from "@/components/products";
import { requireUser } from "@/cms/server/auth";
import { Page } from "@/cms/server/models";
import { getCollections, getSettings, plain } from "@/cms/server/store";
import { getProducts } from "@/lib/actions";
import { Category, Product } from "@/lib/models";
import type { CategoryType, ProductType } from "@/lib/types";

export const metadata: Metadata = { title: { absolute: "Preview | Makrana Premium" }, robots: "noindex, nofollow" };
export const dynamic = "force-dynamic";

/** Saved but unpublished content, visible to signed-in staff only. */
export default async function PreviewPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  await requireUser(type === "pages" ? "content" : "catalog");
  const view = isValidObjectId(id) ? await render(type, id) : null;
  if (!view) notFound();
  return (
    <>
      {view}
      <p className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-charcoal px-5 py-2 text-sm text-white shadow-xl">Preview: only you can see this version</p>
    </>
  );
}

async function render(type: string, id: string) {
  if (type === "products") {
    const doc = await Product.findById(id).populate("categoryId", "name slug").lean();
    return doc && <ProductView product={plain<ProductType>(doc)} />;
  }
  if (type === "collections") {
    const doc = await Category.findById(id).lean();
    if (!doc) return null;
    const { products, productCount } = await getProducts(id);
    const category = plain<CategoryType>(doc);
    return <><Products category={category} categoryId={id} initialProducts={products} productCount={productCount} /><FaqSection items={category.faqs} /></>;
  }
  if (type !== "pages") return null;
  const doc = plain(await Page.findById(id).lean());
  if (!doc) return null;
  const page = { ...doc, ...doc.draft };
  if (doc.path === "/collections") {
    const { business } = await getSettings();
    return <><CollectionsList categories={(await getCollections()) as unknown as CategoryType[]} heading={headerOf(page)} phone={business.phone} whatsapp={business.whatsapp} /><ListingFaqs page={page} /></>;
  }
  const heading = headerOf(page);
  if (heading.title) return <section className="bg-gray-900 px-6 pb-20 pt-36 text-center text-white"><p className="text-sm text-amber-300">{heading.badge}</p><h1 className="mt-3 text-4xl font-bold sm:text-5xl">{heading.title} <span className="text-amber-300">{heading.highlight}</span></h1><p className="mx-auto mt-5 max-w-2xl text-gray-300">{heading.text}</p></section>;
  return <Blocks sections={page.sections} />;
}
