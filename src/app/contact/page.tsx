import CmsPage, { pageMetadata } from "@/components/cms-page";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("/contact");

/** Content is edited in Admin > Pages. */
export default function Page() {
  return <CmsPage path="/contact" />;
}
