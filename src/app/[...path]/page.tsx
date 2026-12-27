import type { Metadata } from "next";
import CmsPage, { pageMetadata } from "@/components/cms-page";

interface PageProps { params: Promise<{ path: string[] }> }

export const revalidate = 300;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return pageMetadata("/" + (await params).path.join("/"));
}

/** Pages created in the admin panel, for example /gallery or /services. */
export default async function CustomPage({ params }: PageProps) {
  return <CmsPage path={"/" + (await params).path.join("/")} />;
}
