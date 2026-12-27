import SettingsForm from "@/components/admin/cms/settings";
import { SETTINGS } from "@/cms/settings";
import { requireUser } from "@/cms/server/auth";
import { getSettings } from "@/cms/server/store";

export default async function HeaderManagerPage() {
  await requireUser(SETTINGS.header.module);
  return <SettingsForm name="header" value={(await getSettings()).header} />;
}
