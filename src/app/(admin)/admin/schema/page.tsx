import SettingsForm, { SchemaPreview } from "@/components/admin/cms/settings";
import { requireUser } from "@/cms/server/auth";
import { seoOverview } from "@/cms/server/seo";
import { getSettings } from "@/cms/server/store";

export default async function SchemaPage() {
  await requireUser("seo");
  const [settings, rows] = await Promise.all([getSettings(), seoOverview()]);
  return (
    <SettingsForm name="schema" value={settings.schema}>
      <SchemaPreview rows={rows.filter((r) => r.live).map(({ kind, id, name, url }) => ({ kind, id, name, url }))} siteUrl={settings.general.siteUrl} />
    </SettingsForm>
  );
}
