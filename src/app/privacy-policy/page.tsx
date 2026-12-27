import CmsPage, { pageMetadata } from "@/components/cms-page";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("/privacy-policy");

/** Content is edited in Admin > Pages. */
export default function Page() {
  return <CmsPage path="/privacy-policy" />;
}
