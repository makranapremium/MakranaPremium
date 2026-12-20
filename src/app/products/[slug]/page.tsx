import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MessageCircle,
  Phone,
  ArrowLeft,
  ArrowUpRight,
  Home,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getProductBySlug } from "@/lib/actions";
import { Metadata } from "next";
import BlogContent from "@/components/blog/blog-content";

const WHATSAPP_NUMBER = "7976973338";
const PHONE_NUMBER = "+917976973338";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | Makrana Premium",
      description: "The requested marble product could not be found.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const formattedProduct = product.name
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const title = `${formattedProduct} | Premium Makrana Marble Collection`;

  const description = `Explore our exclusive ${formattedProduct} collection at Makrana Premium. Discover beautifully handcrafted Makrana marble products and premium marble handicrafts from Rajasthan, India.`;
  formattedProduct;

  const canonicalUrl = `https://www.makranapremium.com/products/${slug}`;

  return {
    title,
    description,
    keywords: [
      `${formattedProduct}`,
      `${formattedProduct} Makrana marble`,
      `buy ${formattedProduct} online`,
      `${formattedProduct} marble handicrafts`,
      `premium ${formattedProduct}`,
      "Makrana marble products",
      "handcrafted marble items",
      "Rajasthan marble handicrafts",
    ],
    alternates: {
      canonical: `https://www.makranapremium.com/products/${slug}`,
    },
    openGraph: {
      title: `${formattedProduct} | Makrana Premium`,
      description,
      url: canonicalUrl,
      siteName: "Makrana Premium",
      type: "website",
      images: product.imageUrl
        ? [
            {
              url: product.imageUrl,
              alt: `${formattedProduct} - Makrana Marble Collection`,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product.imageUrl ? [product.imageUrl] : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const message = encodeURIComponent(
    `Hello, I am interested in the product: ${product.name}. Please share more details and pricing.`,
  );

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

  return (
    <div className=" bg-[#F8F6F1] text-[#40372F]">
      {/* Breadcrumb / Navigation */}
      <section className="mx-auto max-w-7xl px-5 pt-18 sm:px-8 lg:px-12 mt-7">
        <Link
          href={"/collections/" + product.categoryId.slug}
          className="inline-flex items-center gap-2 text-xs tracking-wider text-[#918477] transition-colors hover:text-[#40372F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          BACK TO COLLECTION
        </Link>
      </section>

      {/* Product Section */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          {/* Product Image */}
          <div>
            <div className="relative bg-[#EEEAE2] p-3 sm:p-5">
              <div className="aspect-[4/5] overflow-hidden bg-[#E9E4DB]">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>

              <span className="absolute bottom-8 left-8 bg-[#F8F6F1]/90 px-4 py-2 text-[9px] tracking-[0.2em] text-[#716252]">
                HANDCRAFTED WITH CARE
              </span>
            </div>
            <Separator className="my-9 bg-[#E4DDD2]" />

            {/* Inquiry Section */}
            <div>
              <p className="font-serif text-2xl italic text-[#5C4D3E]">
                Interested in this piece?
              </p>

              <p className="mt-3 text-sm leading-7 text-[#8B8074]">
                Get in touch with us for pricing, availability or a personalised
                quote. We'd love to help you find the perfect piece.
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
                <a href={`tel:${PHONE_NUMBER}`}>
                  <Phone className="mr-3 h-4 w-4" />
                  CALL NOW FOR A QUOTE
                </a>
              </Button>
            </div>

            {/* Footer Note */}
            <p className="mt-7 text-center text-[9px] tracking-[0.22em] text-[#A29483]">
              TIMELESS ARTISTRY · EXCEPTIONAL CRAFTSMANSHIP
            </p>
          </div>

          {/* Product Information */}
          <div className="flex flex-col pt-2 lg:sticky lg:top-24 lg:pt-8">
            {/* Category */}
            <p className="text-[10px] tracking-[0.28em] text-[#9B8872] capitalize">
              {product.categoryId.name}
            </p>

            <div className="my-6 h-px w-12 bg-[#AA9276]" />

            {/* Product Name */}
            <h1 className="font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl capitalize">
              {product.name}
            </h1>

            {/* Description */}
            <div className="mt-8">
              <p className="mb-3 text-[10px] tracking-[0.22em] text-[#9B8872]">
                THE CRAFTSMANSHIP
              </p>

              <div className="max-w-xl text-sm leading-8 text-[#82776A] sm:text-base">
                {/* {product.description} */}
                {product.description ? (
                  <BlogContent content={product.description} />
                ) : (
                  product.shortDescription
                )}
              </div>
            </div>

            {/* Footer Note */}
            <p className="mt-7 text-center text-[9px] tracking-[0.22em] text-[#A29483]">
              TIMELESS ARTISTRY · EXCEPTIONAL CRAFTSMANSHIP
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
