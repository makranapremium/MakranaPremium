import Link from "next/link";
import { MessageCircle, Phone, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import RichText from "@/components/rich-text";
import ProductGallery from "@/components/product-gallery";
import ProductCard from "@/components/utils/product-card";
import { ProductEnquiry } from "@/components/lead-form";
import { VideoPlayer } from "@/components/blocks/shared";
import { Breadcrumbs, PageHead } from "@/components/cms-page";
import { getProductCards, getSettings } from "@/cms/server/store";
import { telHref, waHref } from "@/cms/settings";
import type { Data } from "@/cms/fields";
import type { ProductType } from "@/lib/types";

/** Also used by the admin preview. */
export default async function ProductView({ product }: { product: ProductType }) {
  const { business } = await getSettings();
  const collection = product.categoryId;
  const related = product.related?.length
    ? await getProductCards({ _id: { $in: product.related, $ne: product.id } }, 4)
    : collection ? await getProductCards({ categoryId: collection.id, _id: { $ne: product.id } }, 4) : [];
  const facts = [
    ["Marble", product.marbleType], ["Colour", product.colour], ["Finish", product.finish], ["Origin", product.origin],
    ["Available sizes", product.sizes?.join(", ")], ...(product.specifications ?? []).map((s) => [s.label, s.value]), ["Product code", product.sku],
  ].filter((f): f is [string, string] => !!f[1]);
  const whatsappUrl = waHref(business.whatsapp, `Hello, I am interested in the product: ${product.name}. Please share more details and pricing.`);

  return (
    <div className=" bg-[#F8F6F1] text-[#40372F]">
      <PageHead kind="products" entity={product as unknown as Data} />
      <div className="pt-22"><Breadcrumbs kind="products" entity={product as unknown as Data} /></div>

      {/* Product Section */}
      <section className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          {/* Product Image */}
          <div>
            <ProductGallery
              images={[{ url: product.imageUrl, alt: product.imageAlt || product.name }, ...(product.gallery ?? [])].filter((i) => i.url)}
              name={product.name}
            />
            <Separator className="my-9 bg-[#E4DDD2]" />

            {/* Inquiry Section */}
            <div>
              <p className="font-serif text-2xl italic text-[#5C4D3E]">
                Interested in this piece?
              </p>

              <p className="mt-3 text-sm leading-7 text-[#8B8074]">
                Get in touch with us for pricing, availability or a personalised
                quote. We&apos;d love to help you find the perfect piece.
              </p>
            </div>

            {/* Buttons */}
            <div className="mt-7 flex flex-col gap-3">
              <Button
                asChild
                className="h-14 w-full rounded-none bg-[#55483B] text-xs tracking-[0.12em] text-white shadow-none hover:bg-[#40372F]"
              >
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center"
                >
                  <MessageCircle className="h-4 w-4" />
                  ENQUIRE ON WHATSAPP
                  <ArrowUpRight className="ml-auto h-4 w-4" />
                </a>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-14 w-full rounded-none border-[#B9AA97] bg-transparent text-xs tracking-[0.12em] text-[#51473D] shadow-none hover:bg-[#EEEAE2]"
              >
                <a href={telHref(business.phone)}>
                  <Phone className="mr-3 h-4 w-4" />
                  CALL NOW FOR A QUOTE
                </a>
              </Button>
            </div>

            <div id="enquiry" className="mt-7 scroll-mt-24">
              <ProductEnquiry product={product.name} collection={collection?.name ?? ""} />
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col pt-2 lg:sticky lg:top-24 lg:pt-8">
            {/* Category */}
            <p className="text-[10px] tracking-[0.28em] text-[#9B8872] capitalize">
              {collection && <Link href={"/collections/" + collection.slug}>{collection.name}</Link>}
            </p>

            <div className="my-6 h-px w-12 bg-[#AA9276]" />

            {/* Product Name */}
            <h1 className="font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl capitalize">
              {product.name}
            </h1>

            {/* Description */}
            {product.shortDescription && (
              <p className="mt-6 max-w-xl text-base leading-8 text-[#6F6457]">{product.shortDescription}</p>
            )}
            {(product.description?.content?.length ?? 0) > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-[10px] tracking-[0.22em] text-[#8A765F]">THE CRAFTSMANSHIP</h2>
                <div className="max-w-xl"><RichText content={product.description} /></div>
              </div>
            )}

            {/* Details */}
            {facts.length > 0 && (
              <dl className="mt-8 max-w-xl divide-y divide-[#E4DDD2] border-y border-[#E4DDD2] text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex gap-6 py-3">
                    <dt className="w-36 shrink-0 text-[#8A765F]">{label}</dt>
                    <dd className="text-[#40372F]">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {product.videoUrl && <div className="mt-8"><VideoPlayer url={product.videoUrl} title={product.name} /></div>}

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-none bg-[#55483B] px-8 text-xs tracking-[0.12em] hover:bg-[#40372F]"><a href="#enquiry">SEND ENQUIRY</a></Button>
              <Button asChild variant="outline" className="h-12 rounded-none border-[#AA9276] bg-transparent px-8 text-xs tracking-[0.12em]"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WHATSAPP</a></Button>
            </div>

            {/* Footer Note */}
            <p className="mt-7 text-center text-[9px] tracking-[0.22em] text-[#A29483]">
              TIMELESS ARTISTRY · EXCEPTIONAL CRAFTSMANSHIP
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-12">
          <h2 className="mb-6 font-serif text-3xl">You may also like</h2>
          <div className="grid grid-cols-1 gap-4 min-[540px]:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} product={r as unknown as ProductType} />)}
          </div>
        </section>
      )}
    </div>
  );
}
