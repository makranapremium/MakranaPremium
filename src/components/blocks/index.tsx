import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, Award, Calendar, CheckCircle, ChevronDown, Gem, Heart, MapPin, Phone, Quote, Sparkles, Star, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import CategoryCard from "@/components/utils/category-card";
import ProductCard from "@/components/utils/product-card";
import MasonryLayout from "@/components/utils/masonry-layout";
import ContactUs from "@/components/landing/contact-us";
import ContactPage from "@/components/contact-page";
import RichText from "@/components/rich-text";
import FaqSection from "@/components/faq-section";
import type { Section } from "@/cms/blocks";
import type { Data } from "@/cms/fields";
import type { CategoryType, ProductType } from "@/lib/types";
import { getCollections, getFaqs, getProductCards, getSettings, getTestimonials } from "@/cms/server/store";
import { bold, Cta, Heading, Icon, initials, Paragraphs, Photo, VideoPlayer } from "./shared";

type P = { data: Data };

/** Draws the sections of any CMS page, in the order set in the admin panel. */
export default function Blocks({ sections }: { sections: Section[] }) {
  const on = sections.filter((s) => s.enabled && VIEWS[s.type]);
  const hasHero = on[0] && ["hero", "pageHero", "contactPage", "policy"].includes(on[0].type);
  return (
    <>
      {/* Pages without a banner need space for the floating header */}
      {on.length > 0 && !hasHero && <div className="h-20" />}
      {on.map((s) => {
        const View = VIEWS[s.type];
        return <View key={s.id} data={s.data} />;
      })}
    </>
  );
}

function Hero({ data }: P) {
  return (
    <section id="home" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gray-900">
        {data.image && <Image src={data.image} alt={data.imageAlt || ""} fill priority quality={75} sizes="100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      </div>
      <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center">
        <h1 className="mb-6 sm:mb-8 text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold leading-tight">
          <span className="block text-white">{data.title} </span>
          {data.highlight && <span className="inline-block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 drop-shadow-[0_0_10px_rgba(252,211,77,0.25)]">{data.highlight}</span>}
        </h1>
        <div className="flex items-center justify-center mb-6 sm:mb-8">
          <div className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
          <div className="mx-4 sm:mx-6 flex space-x-2">
            <div className="w-2 h-2 bg-amber-300 rounded-full" /><div className="w-2 h-2 bg-amber-400 rounded-full" /><div className="w-2 h-2 bg-amber-300 rounded-full" />
          </div>
          <div className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
        </div>
        <p className="text-base sm:text-lg md:text-2xl text-gray-200 max-w-3xl mx-auto mb-8 sm:mb-12 leading-relaxed">
          {bold(data.text, "text-amber-300 font-medium")}
          {data.tagline && <span className="block mt-2 text-sm sm:text-base md:text-lg">{data.tagline}</span>}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-10 sm:mb-16">
          <Cta label={data.primaryLabel} url={data.primaryUrl} className="px-6 sm:px-8 text-base sm:text-lg" />
          <Cta label={data.secondaryLabel} url={data.secondaryUrl} variant="light" className="px-6 sm:px-8 text-base sm:text-lg" icon={data.secondaryUrl?.startsWith("tel:") ? <Phone className="mr-2 w-4 h-4 sm:w-5 sm:h-5" /> : undefined} />
        </div>
        {data.stats?.length > 0 && (
          <div className="grid grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
            {data.stats.map((s: Data, i: number) => (
              <div key={i} className="flex flex-col sm:flex-row items-center justify-center sm:space-x-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-600/20 rounded-full flex items-center justify-center"><Icon name={s.icon} className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" /></div>
                <div className="text-center sm:text-left">
                  <div className="text-xl sm:text-2xl font-bold text-white">{s.value}</div>
                  <div className="text-xs sm:text-sm text-gray-300">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function PageHero({ data }: P) {
  const split = !!data.image;
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white pt-32 pb-16">
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-32 h-32 border border-white/20 rounded-full" />
        <div className="absolute bottom-32 right-16 w-24 h-24 border border-white/20 rounded-full" />
      </div>
      <div className={`relative max-w-7xl mx-auto px-6 ${split ? "grid lg:grid-cols-2 gap-12 items-center" : "text-center"}`}>
        <div>
          {data.badge && (
            <div className="inline-flex items-center space-x-2 bg-amber-600/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <Heart className="w-4 h-4 text-amber-300" /><span className="text-sm font-medium text-amber-200">{data.badge}</span>
            </div>
          )}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            {data.title}{" "}
            {data.highlight && <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-300">{data.highlight} </span>}
            {data.subtitle && <span className="block text-3xl lg:text-4xl font-normal text-gray-300 mt-2">{data.subtitle}</span>}
          </h1>
          {data.text && <p className={`text-lg sm:text-xl text-gray-300 mb-8 leading-relaxed ${split ? "" : "max-w-3xl mx-auto"}`}>{bold(data.text, "text-white")}</p>}
          {data.stats?.length > 0 && (
            <div className={`flex flex-wrap items-center gap-6 mb-8 ${split ? "" : "justify-center"}`}>
              {data.stats.map((s: Data, i: number) => (
                <div key={i} className="text-center"><div className="text-3xl font-bold text-white">{s.value}</div><div className="text-gray-300 text-sm">{s.label}</div></div>
              ))}
            </div>
          )}
          <Cta label={data.primaryLabel} url={data.primaryUrl} icon={<Phone className="w-5 h-5 mr-2" />} />
        </div>
        {split && (
          <div className="relative">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl">
              <Photo src={data.image} alt={data.imageAlt} height={600} className="w-full h-[320px] sm:h-[500px] object-cover" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
            <div className="absolute -top-4 right-0 sm:-top-6 sm:-right-6 bg-amber-600 rounded-full p-4 shadow-xl"><Award className="w-8 h-8 text-white" /></div>
            {data.cardTitle && (
              <div className="absolute -bottom-6 left-4 sm:-left-6 bg-white rounded-xl p-4 shadow-xl border border-gray-100 flex items-center space-x-3">
                <Calendar className="w-6 h-6 text-amber-600" />
                <div><div className="font-bold text-gray-900">{data.cardTitle}</div><div className="text-sm text-gray-600">{data.cardText}</div></div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function ImageText({ data }: P) {
  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-white">
      <div className="container mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className={`space-y-6 sm:space-y-8 ${data.imageSide === "left" ? "lg:order-2" : ""}`}>
            <div>
              {data.badge && (
                <div className="inline-flex items-center space-x-2 bg-amber-50 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-6">
                  <Award className="w-4 h-4 text-amber-600" /><span className="text-amber-800 text-xs sm:text-sm font-medium">{data.badge}</span>
                </div>
              )}
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
                {data.title} {data.highlight && <span className="block text-amber-600">{data.highlight}</span>}
              </h2>
              <div className="w-14 sm:w-20 h-1 bg-amber-600 rounded-full" />
            </div>
            <div className="space-y-4 sm:space-y-6 text-gray-700 leading-relaxed"><Paragraphs text={data.text} className="text-sm sm:text-base md:text-lg" /></div>
            {data.features?.length > 0 && (
              <ul className="space-y-3 sm:space-y-4">
                {data.features.map((f: string) => (
                  <li key={f} className="flex items-start space-x-3"><CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 mt-0.5 flex-shrink-0" /><span className="text-sm sm:text-base text-gray-700">{f}</span></li>
                ))}
              </ul>
            )}
            {data.stats?.length > 0 && (
              <div className="grid grid-cols-3 gap-4 sm:gap-6 py-6 sm:py-8 border-t border-gray-200">
                {data.stats.map((s: Data, i: number) => (
                  <div key={i} className="text-center"><div className="text-lg sm:text-2xl font-bold text-gray-900">{s.value}</div><div className="text-xs sm:text-sm text-gray-600">{s.label}</div></div>
                ))}
              </div>
            )}
            <Cta label={data.primaryLabel} url={data.primaryUrl} className="px-6 sm:px-8" />
          </div>
          <div className="relative mt-6 lg:mt-0">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl">
              <Photo src={data.image} alt={data.imageAlt} height={520} className="w-full h-[280px] sm:h-[400px] lg:h-[520px] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
            <div className="absolute -top-4 sm:-top-6 right-0 sm:-right-6 w-16 h-16 sm:w-24 sm:h-24 bg-amber-100 rounded-full flex items-center justify-center shadow-lg"><Gem className="w-8 h-8 sm:w-12 sm:h-12 text-amber-600" /></div>
            {data.cardTitle && (
              <div className="absolute -bottom-4 sm:-bottom-6 left-4 sm:-left-6 bg-white rounded-xl p-4 sm:p-6 shadow-xl border border-gray-100 flex items-center space-x-3">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600" />
                <div><div className="text-sm sm:text-base font-bold text-gray-900">{data.cardTitle}</div><div className="text-xs sm:text-sm text-gray-600">{data.cardText}</div></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Story({ data }: P) {
  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <h2 className="text-4xl font-bold text-gray-900 mb-6">{data.title} {data.highlight && <span className="block text-amber-600">{data.highlight}</span>}</h2>
          <div className="w-20 h-1 bg-amber-600 rounded-full mb-8" />
          <div className="space-y-6 text-gray-700 leading-relaxed"><Paragraphs text={data.text} className="text-lg" /></div>
          {data.stats?.length > 0 && (
            <div className="grid grid-cols-2 gap-6 mt-8">
              {data.stats.map((s: Data, i: number) => (
                <div key={i} className="text-center p-4 bg-amber-50 rounded-lg"><div className="text-2xl font-bold text-amber-600">{s.value}</div><div className="text-sm text-gray-600">{s.label}</div></div>
              ))}
            </div>
          )}
        </div>
        <div className="relative">
          <Photo src={data.image} alt={data.imageAlt} className="w-full h-[320px] sm:h-[500px] rounded-2xl shadow-xl object-cover" />
          {data.caption && (
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg flex items-center space-x-2"><MapPin className="w-4 h-4 text-amber-600" /><span className="text-sm font-medium text-gray-900">{data.caption}</span></div>
          )}
        </div>
      </div>
    </section>
  );
}

function Gallery({ data }: P) {
  if (!data.images?.length) return null;
  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <Heading data={data} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {data.images.map((g: Data, i: number) => (
            <figure key={i} className="group relative aspect-square overflow-hidden rounded-2xl shadow-sm">
              <Image src={g.url} alt={g.alt || ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              {g.alt && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm text-white">{g.alt}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

async function ProductGrid({ data }: P) {
  if (data.source === "collection" && !data.collection) return null;
  const products = await getProductCards(data.source === "featured" ? { featured: true } : data.source === "collection" ? { categoryId: data.collection } : {}, data.limit || 8);
  if (!products.length) return null;
  return (
    <section className="py-14 sm:py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6">
        <Heading data={data} />
        <div className="grid grid-cols-1 gap-4 min-[540px]:grid-cols-2 min-[800px]:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p as unknown as ProductType} />)}
        </div>
        <div className="mt-10 text-center"><Cta label={data.primaryLabel} url={data.primaryUrl} /></div>
      </div>
    </section>
  );
}

async function CollectionGrid({ data }: P) {
  const all = await getCollections();
  const list = (data.source === "featured" ? all.filter((c) => c.featured) : all).slice(0, data.limit || 6);
  return (
    <section id="gallery" className="py-14 sm:py-20 lg:py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="relative overflow-hidden bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white pt-16 sm:pt-20 lg:pt-24 pb-12 sm:pb-16">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-16 left-8 w-24 h-24 border border-white/20 rounded-full" /><div className="absolute bottom-24 right-12 w-20 h-20 border border-white/20 rounded-full" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          {data.badge && <div className="inline-flex items-center space-x-2 bg-amber-600/20 backdrop-blur-sm rounded-full px-3 py-1.5 mb-4 sm:mb-6"><Sparkles className="w-4 h-4 text-amber-300" /><span className="text-xs sm:text-sm font-medium text-amber-200">{data.badge}</span></div>}
          <h2 className="text-2xl sm:text-4xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">{data.title} {data.highlight && <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-300">{data.highlight}</span>}</h2>
          {data.text && <p className="text-sm sm:text-base md:text-lg text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed">{bold(data.text)}</p>}
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
            {(data.stats ?? []).map((s: Data, i: number) => <div key={i} className="text-center"><div className="text-xl sm:text-3xl font-bold text-white">{s.value}</div><div className="text-xs sm:text-sm text-gray-300">{s.label}</div></div>)}
          </div>
        </div>
      </div>
      {data.items?.length > 0 && (
        <div className="py-10 sm:py-14 lg:py-16 px-4 sm:px-6 bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {data.items.map((c: Data, i: number) => (
              <div key={i} className="text-center p-5 sm:p-6 bg-amber-50 rounded-2xl border border-amber-200">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-amber-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4"><Icon name={c.icon} className="w-6 h-6 sm:w-8 sm:h-8 text-white" /></div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{c.title}</h3>
                <p className="text-sm sm:text-base text-gray-600">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="container mx-auto px-4 sm:px-6">
        <MasonryLayout breakpoints={{ default: 3, 1200: 3, 768: 2, 500: 1 }}>
          {list.map((c, i) => <CategoryCard key={c.id} category={c as unknown as CategoryType} showNewBadge={i < 2} />)}
        </MasonryLayout>
        <div className="text-center mt-10 sm:mt-16"><Cta label={data.primaryLabel} url={data.primaryUrl} className="px-6 sm:px-8 sm:text-lg" /></div>
      </div>
    </section>
  );
}

function WhyChooseUs({ data }: P) {
  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <Heading data={data} />
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {(data.items ?? []).map((v: Data, i: number) => (
            <Card key={i} className="text-center shadow-lg border-0 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6"><Icon name={v.icon} className="w-8 h-8 text-amber-600" /></div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{v.title}</h3>
                {v.text && <p className="text-gray-600 leading-relaxed">{v.text}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stats({ data }: P) {
  const dark = data.theme === "dark";
  return (
    <section className={dark ? "py-20 px-6 bg-gradient-to-r from-gray-900 to-black text-white" : "py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white"}>
      <div className="container mx-auto px-4 sm:px-6">
        <Heading data={data} dark={dark} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {(data.items ?? []).map((s: Data, i: number) => (
            <div key={i} className={`text-center group px-4 py-6 sm:py-8 rounded-xl transition-all duration-300 ${dark ? "" : "hover:bg-white hover:shadow-lg"}`}>
              <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300 ${dark ? "bg-amber-600" : "bg-gradient-to-br from-amber-100 to-amber-200"}`}>
                <Icon name={s.icon} className={`w-8 h-8 md:w-10 md:h-10 ${dark ? "text-white" : "text-amber-700"}`} />
              </div>
              <div className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-1 sm:mb-2 ${dark ? "text-white" : "text-gray-900"}`}>{s.value}</div>
              <div className={`text-base sm:text-lg font-semibold mb-1 ${dark ? "text-amber-300" : "text-gray-700"}`}>{s.label}</div>
              <div className={`text-sm sm:text-base leading-relaxed ${dark ? "text-gray-400" : "text-gray-600"}`}>{s.text}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process({ data }: P) {
  const steps = data.items ?? [];
  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6">
        <Heading data={data} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {steps.map((s: Data, i: number) => (
            <div key={i} className="relative bg-white rounded-xl p-5 sm:p-6 md:p-8 shadow-sm hover:shadow-lg transition-shadow duration-300 text-center">
              <div className="relative mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto"><Icon name={s.icon} className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600" /></div>
                <div className="absolute -top-2 -right-2 w-6 h-6 sm:w-8 sm:h-8 bg-amber-600 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold">{i + 1}</div>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-4">{s.title}</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Timeline({ data }: P) {
  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <Heading data={data} />
        <div className="relative">
          <div className="absolute left-1/2 -translate-x-1/2 w-1 h-full bg-amber-200 hidden lg:block" />
          <div className="space-y-12">
            {(data.items ?? []).map((m: Data, i: number) => (
              <div key={i} className={`flex items-center ${i % 2 ? "lg:flex-row-reverse" : "lg:flex-row"}`}>
                <div className={`w-full lg:w-5/12 ${i % 2 ? "lg:pl-8" : "lg:pr-8"}`}>
                  <Card className="shadow-lg border-0 hover:shadow-xl transition-shadow duration-300"><CardContent className="p-6">
                    <Badge className="bg-amber-600 hover:bg-amber-700 mb-3">{m.year}</Badge>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{m.title}</h3><p className="text-gray-600">{m.text}</p>
                  </CardContent></Card>
                </div>
                <div className="hidden lg:flex w-2/12 justify-center"><div className="w-4 h-4 bg-amber-600 rounded-full border-4 border-white shadow-lg" /></div>
                <div className="hidden lg:block w-5/12" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Team({ data }: P) {
  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <Heading data={data} />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(data.items ?? []).map((m: Data, i: number) => (
            <Card key={i} className="shadow-lg border-0 pt-0 hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div className="relative">
                <Photo src={m.image} alt={m.name} label={initials(m.name)} width={400} height={300} className="w-full h-64 object-cover" />
                {m.experience && <Badge className="absolute top-4 right-4 bg-amber-600 hover:bg-amber-700">{m.experience}</Badge>}
              </div>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{m.name}</h3><p className="text-amber-600 font-medium mb-3">{m.role}</p><p className="text-gray-600 text-sm">{m.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

async function Testimonials({ data }: P) {
  const list = (await getTestimonials()).slice(0, data.limit || 6);
  if (!list.length) return null;
  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Heading data={data} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {list.map((t, i) => (
            <figure key={i} className="bg-white rounded-xl p-5 sm:p-6 md:p-8 relative transition-shadow duration-300 hover:shadow-xl border border-gray-200">
              <Quote className="absolute -top-3 -left-1 sm:-top-4 sm:-left-3 w-6 h-6 sm:w-8 sm:h-8 text-gray-500" aria-hidden />
              {t.rating > 0 && <div className="flex mb-4 sm:mb-6" role="img" aria-label={`${t.rating} out of 5 stars`}>{Array.from({ length: t.rating }, (_, n) => <Star key={n} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" fill="#fe9a00" />)}</div>}
              <blockquote className="text-gray-700 mb-4 sm:mb-6 leading-relaxed font-medium text-sm sm:text-base">&ldquo;{t.text}&rdquo;</blockquote>
              <figcaption className="flex items-center">
                <Avatar className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border-2 border-gray-100">{t.image && <AvatarImage src={t.image} alt="" />}<AvatarFallback>{initials(t.name)}</AvatarFallback></Avatar>
                <div className="ml-3 sm:ml-4"><div className="font-semibold text-gray-800 text-sm sm:text-base">{t.name}</div><div className="text-gray-600 text-xs sm:text-sm">{[t.role, t.product].filter(Boolean).join(" · ")}</div></div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

async function FaqBlock({ data }: P) {
  const faqs = await getFaqs(data.category);
  if (!faqs.length) return null;
  return (
    <section className="py-14 sm:py-20 bg-gray-50 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Heading data={data} />
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.question} className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900">{f.question}<ChevronDown className="h-5 w-5 shrink-0 text-amber-600 transition-transform group-open:rotate-180" /></summary>
              <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const PageFaq = ({ data }: P) => <FaqSection title={data.title} text={data.text} items={data.items} />;

function CtaBlock({ data }: P) {
  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">{data.title} {data.highlight && <span className="text-amber-600">{data.highlight}</span>}</h2>
        {data.text && <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">{bold(data.text)}</p>}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Cta label={data.primaryLabel} url={data.primaryUrl} icon={<Phone className="w-5 h-5 mr-2" />} />
          <Cta label={data.secondaryLabel} url={data.secondaryUrl} variant="outline" icon={<ArrowRight className="w-5 h-5 mr-2" />} />
        </div>
      </div>
    </section>
  );
}

const Video = ({ data }: P) => !data.video ? null : (
  <section className="py-14 sm:py-20 bg-white px-4 sm:px-6"><div className="mx-auto max-w-5xl"><Heading data={data} /><VideoPlayer url={data.video} title={data.title || "Video"} /></div></section>
);

const RichTextBlock = ({ data }: P) => (
  <section className="py-14 sm:py-20 bg-white px-6"><div className="mx-auto max-w-3xl"><Heading data={data} /><RichText content={data.body} /></div></section>
);

async function Contact({ data }: P) {
  const { business } = await getSettings();
  return <ContactUs data={data} business={business} />;
}

async function ContactFull({ data }: P) {
  const [{ business }, faqs] = await Promise.all([getSettings(), getFaqs(data.faqCategory)]);
  return <ContactPage data={data} business={business} faqs={faqs} />;
}

function Policy({ data }: P) {
  const items: Data[] = data.items ?? [];
  return (
    <div className="bg-[#faf9f7] text-stone-700">
      <section className="border-b border-stone-200/80">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28"><div className="max-w-3xl">
          {data.badge && <Badge variant="secondary" className="mb-6 rounded-full border border-stone-200 bg-white px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-stone-600">{data.badge}</Badge>}
          <h1 className="font-serif text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">{data.title}</h1>
          {data.text && <p className="mt-6 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">{data.text}</p>}
          {data.updated && <div className="mt-8 flex items-center gap-3 text-sm text-stone-500"><span className="h-px w-8 bg-stone-300" />Last updated: <span className="font-medium text-stone-700">{data.updated}</span></div>}
        </div></div>
      </section>
      {data.intro?.content?.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16"><Card className="border-stone-200 bg-white shadow-sm"><CardContent className="p-6 sm:p-8 lg:p-10"><RichText content={data.intro} className="policy-content" /></CardContent></Card></section>
      )}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        {items.map((s, i) => (
          <article key={i}>
            <div className="grid gap-6 py-10 sm:grid-cols-[100px_1fr] sm:gap-10 lg:grid-cols-[120px_1fr]">
              <span className="font-mono text-sm tracking-wider text-stone-500">{String(i + 1).padStart(2, "0")}</span>
              <div className="max-w-3xl"><h2 className="mb-6 font-serif text-2xl font-medium text-stone-950 sm:text-3xl">{s.title}</h2><RichText content={s.body} className="policy-content" /></div>
            </div>
            {i !== items.length - 1 && <Separator className="bg-stone-200" />}
          </article>
        ))}
      </section>
    </div>
  );
}

const VIEWS: Record<string, (p: P) => ReactNode | Promise<ReactNode>> = {
  hero: Hero, pageHero: PageHero, imageText: ImageText, story: Story, gallery: Gallery, productGrid: ProductGrid, collectionGrid: CollectionGrid,
  whyChooseUs: WhyChooseUs, stats: Stats, process: Process, timeline: Timeline, team: Team, testimonials: Testimonials, faq: FaqBlock, pageFaq: PageFaq, cta: CtaBlock,
  video: Video, richText: RichTextBlock, contact: Contact, contactPage: ContactFull, policy: Policy,
};
