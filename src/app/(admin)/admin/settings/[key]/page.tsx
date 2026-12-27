import { notFound } from "next/navigation";
import SettingsForm from "@/components/admin/cms/settings";
import { Badge, Panel } from "@/components/admin/cms/ui";
import { SETTINGS, type Settings } from "@/cms/settings";
import { requireUser } from "@/cms/server/auth";
import { cloudinaryReady } from "@/cms/server/media";
import { emailProvider } from "@/cms/server/notify";
import { getSettings } from "@/cms/server/store";

const KEYS = ["general", "business", "seo", "integrations"];

export default async function SettingsGroupPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!KEYS.includes(key)) notFound();
  await requireUser(SETTINGS[key].module);
  const settings = await getSettings();
  return (
    <SettingsForm key={key} name={key} value={settings[key]}>
      {key === "integrations" && <Status settings={settings} />}
    </SettingsForm>
  );
}

/** Says whether each service is set up. Keys and passwords stay on the server and are never shown. */
function Status({ settings: { business, seo, integrations } }: { settings: Settings }) {
  const email = emailProvider();
  const rows: [string, boolean, string][] = [
    ["Enquiry emails", !!email, email ? "Sent through " + email : "Not set up: enquiries are still saved in Leads. Add RESEND_API_KEY, or the SMTP_ values, to the server's private environment settings."],
    ["Image storage", true, cloudinaryReady() ? "Cloudinary" : "Your own database. Add the CLOUDINARY_ values to the server's private environment settings to use Cloudinary."],
    ["WhatsApp", !!business.whatsapp, business.whatsapp || "Add a number in Business Information"],
    ["Google Maps", !!business.mapEmbed, business.mapEmbed ? "Map shown on the contact page" : "Add a map link in Business Information"],
    ["Google Search Console", !!seo.googleVerification, seo.googleVerification ? "Verification code is on the website" : "Add the code in SEO Settings"],
    ["Google Analytics", !!integrations.gaId, integrations.gaId || "Add your ID above"],
    ["Google Tag Manager", !!integrations.gtmId, integrations.gtmId || "Add your ID above"],
  ];
  return (
    <Panel title="Connection status">
      <ul className="divide-y divide-stone-100">
        {rows.map(([name, on, text]) => <li key={name} className="flex items-center justify-between gap-4 py-3 text-sm"><span><span className="font-medium">{name}</span><span className="block text-xs text-stone-600">{text}</span></span><Badge value={on ? "Connected" : "Not set up"} /></li>)}
      </ul>
    </Panel>
  );
}
