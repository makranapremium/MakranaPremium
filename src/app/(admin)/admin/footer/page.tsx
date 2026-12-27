import SettingsForm from "@/components/admin/cms/settings";
import { SETTINGS } from "@/cms/settings";
import { requireUser } from "@/cms/server/auth";
import { getSettings } from "@/cms/server/store";

export default async function FooterManagerPage() {
  await requireUser(SETTINGS.footer.module);
  return <SettingsForm name="footer" value={(await getSettings()).footer} />;
}
