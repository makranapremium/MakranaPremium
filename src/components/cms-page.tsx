import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { notFound } from "next/navigation";
import Blocks from "@/components/blocks";
import FaqSection from "@/components/faq-section";
import { buildMetadata, buildSchema, crumbsFor } from "@/cms/server/seo";
import { getPage } from "@/cms/server/store";
import type { Data } from "@/cms/fields";
import type { SeoKind } from "@/cms/seo";

/** JSON-LD and custom head code for one page. */
export async function PageHead({ kind, entity, listed }: { kind: SeoKind; entity: Data; listed?: Data[] }) {
  const schema = await buildSchema(kind, entity, listed);
  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
      <CustomHead html={entity.seo?.headScripts} id={entity.id ?? entity.path} />
    </>
  );
}

const attrs = (s: string) => Object.fromEntries([...s.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? ""]));

/** Accepts <script>, <meta> and <link> tags saved by a Super Admin. React moves meta and link into <head>. */
function CustomHead({ html, id }: { html?: string; id: string }) {
  if (!html) return null;
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const tags = [...html.replace(/<script\b[\s\S]*?<\/script>/gi, "").matchAll(/<(meta|link)\b([^>]*?)\/?>/gi)];
  return (
    <>
      {tags.map((m, i) => {
        const a = attrs(m[2]);
        return m[1].toLowerCase() === "meta"
          ? <meta key={i} name={a.name} property={a.property} content={a.content} />
          : <link key={i} rel={a.rel} href={a.href} hrefLang={a.hreflang} />;
      })}
      {scripts.map((m, i) => {
        const a = attrs(m[1]);
        const key = `head-${id}-${i}`;
        return a.src ? <Script key={key} id={key} src={a.src} strategy="afterInteractive" /> : <Script key={key} id={key} strategy="afterInteractive" type={a.type || undefined}>{m[2]}</Script>;
      })}
    </>
  );
}

export function Breadcrumbs({ kind, entity }: { kind: SeoKind; entity: Data }) {
  const list = crumbsFor(kind, entity);
  if (entity.seo?.breadcrumbs === false || list.length < 2) return null;
  return (
    <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-7xl px-5 py-4 sm:px-8 lg:px-12">
      <ol className="flex flex-wrap gap-2 text-xs tracking-wide text-stone-600">
        {list.map((c, i) => (
          <li key={c.url} className="flex gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i === list.length - 1 ? <span aria-current="page" className="text-stone-900">{c.name}</span> : <Link href={c.url} className="hover:text-amber-700">{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export async function pageMetadata(path: string): Promise<Metadata> {
  const page = await getPage(path);
  return page ? buildMetadata("pages", page) : { title: { absolute: "Page Not Found | Makrana Premium" }, robots: "noindex" };
}

/** Any page managed in Admin > Pages. */
export default async function CmsPage({ path }: { path: string }) {
  const page = await getPage(path);
  if (!page) notFound();
  return (
    <>
      <PageHead kind="pages" entity={page} />
      <Blocks sections={page.sections} />
      {!page.system && <Breadcrumbs kind="pages" entity={page} />}
    </>
  );
}

/** FAQ sections added to a listing page, which does not draw its other sections. */
export const ListingFaqs = ({ page }: { page: Data }) => (
  <>{(page.sections ?? []).filter((s: Data) => s.type === "pageFaq" && s.enabled).map((s: Data) => <FaqSection key={s.id} title={s.data.title} text={s.data.text} items={s.data.items} />)}</>
);

/** Heading text of the listing pages (/collections and /blogs). */
export const headerOf = (page: Data | null): Data => page?.sections?.find((s: Data) => s.type === "listingHeader" && s.enabled)?.data ?? {};
