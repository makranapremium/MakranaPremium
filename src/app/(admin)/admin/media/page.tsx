import MediaLibrary from "@/components/admin/cms/media";
import { PageTitle, Panel } from "@/components/admin/cms/ui";
import { requireUser } from "@/cms/server/auth";

export default async function MediaPage() {
  await requireUser("media");
  return (
    <>
      <PageTitle title="Media Library" text="Upload once, then use the photo on any page, product or collection" />
      <Panel><MediaLibrary /></Panel>
    </>
  );
}
