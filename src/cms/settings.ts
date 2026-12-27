import type { Data, Field } from "./fields";
import type { Module } from "./permissions";

const t = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "text", ...extra });
const links: Field[] = [t("label", "Text", { required: true }), { name: "url", label: "Link", type: "url", required: true }];

export const DEFAULT_ROBOTS = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /login
Disallow: /preview`;

/** Every settings screen. Defaults are the values the website already used. */
export const SETTINGS: Record<string, { label: string; description: string; module: Module; fields: Field[] }> = {
  general: {
    label: "General", description: "Website name, logo and address", module: "settings",
    fields: [
      t("siteName", "Website name", { default: "Makrana Premium", required: true }),
      t("tagline", "Tagline", { default: "Premium Marble Collection" }),
      { name: "siteUrl", label: "Website address", type: "url", default: "https://www.makranapremium.com", required: true, help: "Used for Google, sitemap and sharing links. No slash at the end." },
      t("language", "Default language", { default: "en", max: 10, help: "For example en or hi" }),
      { name: "logo", label: "Website logo", type: "image", default: "/logo.png", required: true },
      { name: "favicon", label: "Favicon", type: "image", help: "Leave empty to keep the current one" },
    ],
  },
  business: {
    label: "Business Information", description: "Shown on the website and in Google schema", module: "settings",
    fields: [
      t("name", "Business name", { default: "Makrana Premium", required: true }),
      t("phone", "Phone number", { default: "+91 79769 73338", required: true }),
      t("whatsapp", "WhatsApp number", { default: "+91 79769 73338", required: true, help: "Include the country code" }),
      { name: "email", label: "Email address", type: "email", default: "abdulriyaz1009@gmail.com" },
      t("gst", "GST number (GSTIN)", { default: "08CSMPR5266D1ZB", max: 20, help: "Shown in the header and footer. Leave empty to hide it everywhere" }),
      t("street", "Address line 1", { default: "Opposite to Modi Masjid" }),
      t("street2", "Address line 2", { default: "Bypass Road" }),
      t("city", "City", { default: "Makrana" }),
      t("postcode", "PIN code", { default: "341505" }),
      t("state", "State", { default: "Rajasthan" }),
      t("country", "Country", { default: "India" }),
      { name: "description", label: "Business description", type: "textarea", full: true, default: "Makrana Premium offers an exquisite collection of marble handicrafts and Makrana marble, renowned for their quality and craftsmanship." },
      t("hours", "Business hours", { help: "Shown on the website, for example Mon to Sat, 9 am to 7 pm" }),
      t("hoursSchema", "Business hours for Google", { placeholder: "Mo-Sa 09:00-19:00", help: "Only fill this in with your real opening hours" }),
      { name: "mapEmbed", label: "Google Maps embed link", type: "url", full: true, default: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3553.958011614139!2d74.7193789!3d27.031492699999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396b9d9c4efc926b%3A0x53fccee254ac00b3!2sMakrana%20Premium!5e0!3m2!1sen!2sin!4v1794054144017!5m2!1sen!2sin" },
      { name: "social", label: "Social media", type: "list", itemLabel: "profile", full: true, default: [{ label: "Instagram", url: "https://www.instagram.com/makranapremiummarble" }], fields: links },
    ],
  },
  header: {
    label: "Header Manager", description: "Logo, menu and buttons at the top of every page", module: "content",
    fields: [
      { name: "logo", label: "Header logo", type: "image", help: "Leave empty to use the website logo" },
      t("name", "Name beside logo", { default: "Makrana Premium" }),
      t("tagline", "Line below name", { default: "Premium Marble Collection" }),
      {
        name: "menu", label: "Navigation menu", type: "list", itemLabel: "menu item", full: true,
        fields: [...links,
          { name: "auto", label: "Automatic dropdown", type: "select", options: [{ value: "none", label: "None (use links below)" }, { value: "collections", label: "List all collections" }], default: "none" },
          { name: "children", label: "Dropdown links", type: "list", itemLabel: "link", full: true, fields: links }],
        default: [
          { label: "Home", url: "/", auto: "none", children: [] },
          { label: "About", url: "/about", auto: "none", children: [] },
          { label: "Collections", url: "/collections", auto: "collections", children: [] },
          { label: "Blogs", url: "/blogs", auto: "none", children: [{ label: "Marble Slabs", url: "/blogs/marble-slabs" }, { label: "Marble Articles", url: "/blogs/marble-articles" }] },
          { label: "Contact us", url: "/contact", auto: "none", children: [] },
        ],
      },
      { name: "ctaEnabled", label: "Show button", type: "switch", default: false },
      t("ctaLabel", "Button text", { default: "Get a Quote" }),
      { name: "ctaUrl", label: "Button link", type: "url", default: "/contact" },
      { name: "showPhone", label: "Show phone number", type: "switch", default: false },
      { name: "showGst", label: "Show GST number", type: "switch", default: true, help: "Change the number in Settings, Business Information" },
      { name: "whatsappEnabled", label: "Floating WhatsApp button", type: "switch", default: true },
      t("whatsappText", "WhatsApp opening message", { default: "How can I buy these products?" }),
      { name: "mobileDropdowns", label: "Show dropdown links in the mobile menu", type: "switch", default: true },
      { name: "mobileContact", label: "Show phone number in the mobile menu", type: "switch", default: false },
    ],
  },
  footer: {
    label: "Footer Manager", description: "Everything at the bottom of every page", module: "content",
    fields: [
      { name: "logo", label: "Footer logo", type: "image", help: "Leave empty to show the name only" },
      t("name", "Heading", { default: "Makrana Premium" }),
      { name: "about", label: "About text", type: "textarea", full: true, default: "Exquisite marble craftsmanship blending tradition with luxury. Creating timeless beauty for your spaces." },
      t("linksTitle", "Links heading", { default: "Quick Links" }),
      { name: "links", label: "Quick links", type: "list", itemLabel: "link", full: true, fields: links, default: [{ label: "Home", url: "/" }, { label: "About Us", url: "/about" }, { label: "Collections", url: "/collections" }, { label: "Gallery", url: "/gallery" }, { label: "Contact", url: "/contact" }, { label: "Privacy Policy", url: "/privacy-policy" }] },
      { name: "showCollections", label: "Show a collections column", type: "switch", default: false },
      t("servicesTitle", "Services heading", { default: "Our Services" }),
      { name: "services", label: "Services", type: "tags", full: true, default: ["Custom Marble Cutting", "Installation Services", "Design Consultation", "Quality Assurance", "Maintenance Support"] },
      { name: "columns", label: "Extra columns", type: "list", itemLabel: "column", full: true, fields: [t("title", "Heading"), { name: "links", label: "Links", type: "list", itemLabel: "link", full: true, fields: links }] },
      { name: "showContact", label: "Show contact information", type: "switch", default: true },
      { name: "showGst", label: "Show GST number", type: "switch", default: true, help: "Change the number in Settings, Business Information" },
      { name: "showSocial", label: "Show social media", type: "switch", default: true },
      { name: "ctaEnabled", label: "Show enquiry banner", type: "switch", default: false },
      t("ctaText", "Enquiry banner text", { default: "Planning a marble project?" }),
      t("ctaLabel", "Enquiry button text", { default: "Send an Enquiry" }),
      { name: "ctaUrl", label: "Enquiry button link", type: "url", default: "/contact" },
      t("copyright", "Copyright text", { default: "© {year} Makrana Premium. All Rights Reserved.", help: "{year} becomes the current year" }),
    ],
  },
  seo: {
    label: "SEO Settings", description: "Defaults for Google and social sharing", module: "seo",
    fields: [
      t("defaultTitle", "Default SEO title", { full: true, default: "Makrana Premium - Marble Handicrafts and Makrana Marble" }),
      { name: "defaultDescription", label: "Default meta description", type: "textarea", full: true, default: "Makrana Premium offers an exquisite collection of marble handicrafts and Makrana marble, renowned for their quality and craftsmanship." },
      { name: "defaultImage", label: "Default sharing image", type: "image", default: "/ogImage.png" },
      { name: "indexSite", label: "Allow Google to index the website", type: "switch", default: true, help: "Turning this off hides the whole website from Google" },
      { name: "sitemapEnabled", label: "XML sitemap", type: "switch", default: true },
      { name: "sitemapProducts", label: "Products in sitemap", type: "switch", default: true },
      { name: "sitemapBlogs", label: "Blog posts in sitemap", type: "switch", default: true },
      { name: "robots", label: "robots.txt", type: "code", full: true, default: DEFAULT_ROBOTS, help: "The sitemap address is added automatically" },
      t("googleVerification", "Google Search Console code", { default: "qPm6LNMecy8-8L1PfFsQKVZnIEnEsAAEDXDJZqiKiE4" }),
    ],
  },
  schema: {
    label: "Schema Markup", description: "Structured data that helps Google understand the business", module: "seo",
    fields: [
      { name: "enabled", label: "Schema markup on the website", type: "switch", default: true },
      { name: "organization", label: "Organization", type: "switch", default: true },
      { name: "localBusiness", label: "Local business", type: "switch", default: true },
      { name: "website", label: "Website", type: "switch", default: true },
      { name: "webPage", label: "Pages (WebPage, AboutPage, ContactPage)", type: "switch", default: true },
      { name: "breadcrumb", label: "Breadcrumbs", type: "switch", default: true },
      { name: "product", label: "Products", type: "switch", default: true },
      { name: "collection", label: "Collections (CollectionPage, ItemList)", type: "switch", default: true },
      { name: "article", label: "Blog posts", type: "switch", default: true },
      { name: "faq", label: "FAQ", type: "switch", default: true },
      { name: "custom", label: "Custom JSON-LD for every page", type: "code", full: true, help: "Replaces the automatic schema of the same @type" },
    ],
  },
  integrations: {
    label: "Integrations", description: "Analytics and enquiry emails", module: "settings",
    fields: [
      t("gaId", "Google Analytics ID", { placeholder: "G-XXXXXXXXXX", max: 30 }),
      t("gtmId", "Google Tag Manager ID", { placeholder: "GTM-XXXXXXX", max: 30 }),
      { name: "notifyEnabled", label: "Email me new enquiries", type: "switch", default: true },
      { name: "notifyTo", label: "Send enquiries to", type: "email", default: "abdulriyaz1009+resend@gmail.com" },
      { name: "notifyFrom", label: "Send from", type: "email", default: "enquiry@makranapremium.com", help: "The domain must be verified with your email provider" },
    ],
  },
};

export type SettingsKey = keyof typeof SETTINGS;
export type Settings = Record<string, Data>;

export const digits = (s: string) => {
  const d = String(s || "").replace(/\D/g, "").replace(/^0+/, "");
  return d.length === 10 ? "91" + d : d;
};
export const telHref = (phone: string) => "tel:+" + digits(phone);
export const waHref = (phone: string, text = "") => `https://wa.me/${digits(phone)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
