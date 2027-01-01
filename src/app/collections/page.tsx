import { notFound } from "next/navigation";
import CollectionsList from "@/components/collections-list";
import { headerOf, ListingFaqs, PageHead, pageMetadata } from "@/components/cms-page";
import { getCollections, getPage, getSettings } from "@/cms/server/store";
import type { CategoryType } from "@/lib/types";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("/collections");

export default async function CollectionsPage() {
  const [page, collections, { business }] = await Promise.all([getPage("/collections"), getCollections(), getSettings()]);
  if (!page) notFound();
  return (
    <>
      <PageHead kind="pages" entity={page} listed={collections} />
      <CollectionsList categories={collections as unknown as CategoryType[]} heading={headerOf(page)} phone={business.phone} whatsapp={business.whatsapp} />
      <ListingFaqs page={page} />
    </>
  );
}
