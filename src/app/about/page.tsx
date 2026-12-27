import CmsPage, { pageMetadata } from "@/components/cms-page";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("/about");

/** Content is edited in Admin > Pages. */
export default function Page() {
  return <CmsPage path="/about" />;
}
