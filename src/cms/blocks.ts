import type { Field } from "./fields";
import { options } from "./fields";
import { faqList } from "./faq";

/** Page builder sections. Rendered by src/components/blocks/index.tsx. */
export interface BlockDef { label: string; description: string; fields: Field[]; /** only used by built-in pages */ internal?: boolean }

export const ICON_NAMES = ["award", "users", "gem", "clock", "heart", "star", "trophy", "sparkles", "shield", "check", "message", "palette", "hammer", "truck", "ruler", "phone"];
const icon: Field = { name: "icon", label: "Icon", type: "select", options: options(...ICON_NAMES), default: "gem" };
const t = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "text", ...extra });
const area = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "textarea", full: true, ...extra });
const title = [t("title", "Heading"), t("highlight", "Heading (gold part)")];
const stats = (label = "Numbers"): Field => ({ name: "stats", label, type: "list", itemLabel: "number", full: true, fields: [t("value", "Number"), t("label", "Label")] });
const button = (n: string, label: string): Field[] => [t(n + "Label", label + " text"), { name: n + "Url", label: label + " link", type: "url" }];
const image: Field[] = [{ name: "image", label: "Image", type: "image" }, t("imageAlt", "Image alt text")];
const cards = (label: string, itemLabel: string, extra: Field[] = []): Field => ({ name: "items", label, type: "list", itemLabel, full: true, fields: [icon, t("title", "Title"), area("text", "Text"), ...extra] });
const BOLD = "Wrap words in **double stars** to make them bold. Leave a blank line between paragraphs.";

export const BLOCKS: Record<string, BlockDef> = {
  hero: {
    label: "Hero Section", description: "Full-screen photo with heading and buttons",
    fields: [...title, area("text", "Text", { help: BOLD }), t("tagline", "Small line below"), ...image, ...button("primary", "Main button"), ...button("secondary", "Second button"),
      { name: "stats", label: "Trust indicators", type: "list", itemLabel: "indicator", full: true, fields: [icon, t("value", "Number"), t("label", "Label")] }],
  },
  pageHero: {
    label: "Page Banner", description: "Dark banner for inner pages, with optional photo",
    fields: [t("badge", "Small label"), ...title, t("subtitle", "Subtitle"), area("text", "Text"), stats(), ...button("primary", "Button"), ...image, t("cardTitle", "Photo badge title"), t("cardText", "Photo badge text")],
  },
  imageText: {
    label: "Image + Text", description: "Text on one side, photo on the other",
    fields: [t("badge", "Small label"), ...title, area("text", "Text", { help: BOLD }), { name: "features", label: "Bullet points", type: "tags", full: true }, stats(), ...button("primary", "Button"), ...image, t("cardTitle", "Photo badge title"), t("cardText", "Photo badge text"),
      { name: "imageSide", label: "Photo position", type: "select", options: options("right", "left"), default: "right" }],
  },
  story: {
    label: "Our Story", description: "Story text with key facts and a photo",
    fields: [...title, area("text", "Text", { help: BOLD }), stats("Key facts"), ...image, t("caption", "Photo caption")],
  },
  gallery: {
    label: "Image Gallery", description: "Photo grid from the Media Library",
    fields: [...title, area("text", "Text"), { name: "images", label: "Photos", type: "images", full: true }],
  },
  productGrid: {
    label: "Product Grid", description: "Products, updated automatically",
    fields: [...title, area("text", "Text"),
      { name: "source", label: "Show", type: "select", options: [{ value: "latest", label: "Latest products" }, { value: "featured", label: "Featured products" }, { value: "collection", label: "One collection" }], default: "latest" },
      { name: "collection", label: "Collection", type: "ref", ref: "collections" },
      { name: "limit", label: "How many", type: "number", default: 8 }, ...button("primary", "Button")],
  },
  collectionGrid: {
    label: "Collection Grid", description: "Collections, updated automatically",
    fields: [t("badge", "Small label"), ...title, area("text", "Text"), stats(), cards("Highlights", "highlight"),
      { name: "source", label: "Show", type: "select", options: [{ value: "all", label: "All collections" }, { value: "featured", label: "Featured collections" }], default: "all" },
      { name: "limit", label: "How many", type: "number", default: 6 }, ...button("primary", "Button")],
  },
  whyChooseUs: { label: "Why Choose Us / Services", description: "Cards with icons", fields: [...title, area("text", "Text"), cards("Cards", "card")] },
  stats: {
    label: "Statistics", description: "Large numbers with icons",
    fields: [...title, area("text", "Text"), { name: "theme", label: "Background", type: "select", options: options("light", "dark"), default: "light" },
      { name: "items", label: "Numbers", type: "list", itemLabel: "number", full: true, fields: [icon, t("value", "Number"), t("label", "Label"), t("text", "Description")] }],
  },
  process: { label: "Process Steps", description: "Numbered steps", fields: [...title, area("text", "Text"), cards("Steps", "step")] },
  timeline: {
    label: "Timeline", description: "Milestones by year",
    fields: [...title, area("text", "Text"), { name: "items", label: "Milestones", type: "list", itemLabel: "milestone", full: true, fields: [t("year", "Year"), t("title", "Title"), area("text", "Text")] }],
  },
  team: {
    label: "Team", description: "People with photos",
    fields: [...title, area("text", "Text"), { name: "items", label: "People", type: "list", itemLabel: "person", full: true, fields: [t("name", "Name"), t("role", "Role"), t("experience", "Experience"), { name: "image", label: "Photo", type: "image" }, area("text", "About")] }],
  },
  testimonials: { label: "Testimonials", description: "Published reviews from the Testimonials module", fields: [...title, area("text", "Text"), { name: "limit", label: "How many", type: "number", default: 6 }] },
  faq: { label: "FAQ Accordion", description: "Published questions from the FAQ module", fields: [...title, area("text", "Text"), t("category", "Only this FAQ category", { help: "Leave empty to show all" })] },
  pageFaq: { label: "Page FAQ", description: "Questions written for this page only", fields: [t("title", "Heading", { default: "Frequently Asked Questions" }), area("text", "Text"), faqList("items", { help: "The section stays hidden until you add a question" })] },
  cta: { label: "Call to Action", description: "Heading with buttons", fields: [...title, area("text", "Text"), ...button("primary", "Main button"), ...button("secondary", "Second button")] },
  video: { label: "Video", description: "YouTube or uploaded video", fields: [...title, area("text", "Text"), { name: "video", label: "Video", type: "video", full: true, help: "Paste a YouTube link or choose an uploaded video" }] },
  richText: { label: "Rich Text", description: "Free text with headings, lists and images", fields: [...title, { name: "body", label: "Content", type: "richtext", full: true }] },
  contact: { label: "Contact Section", description: "Enquiry form, contact details and map", fields: [t("badge", "Small label"), ...title, area("text", "Text"), t("formTitle", "Form heading"), area("formText", "Form text"), { name: "showMap", label: "Show map", type: "switch", default: true }] },
  contactPage: {
    label: "Contact Page", description: "The full contact page layout", internal: true,
    fields: [t("badge", "Small label"), ...title, area("text", "Text"), { name: "features", label: "Banner points", type: "tags", full: true }, t("formTitle", "Form heading"), area("formText", "Form text"), t("infoTitle", "Details heading"), area("infoText", "Details text"), { name: "showMap", label: "Show map", type: "switch", default: true }, t("mapTitle", "Map heading"), area("mapText", "Map text"), t("faqTitle", "FAQ heading"), area("faqText", "FAQ text"), t("faqCategory", "FAQ category", { help: "Leave empty to show all FAQs" })],
  },
  listingHeader: { label: "Page Heading", description: "Heading of a listing page", internal: true, fields: [t("badge", "Small label"), ...title, area("text", "Text"), stats(), t("ctaTitle", "Bottom heading"), area("ctaText", "Bottom text")] },
  policy: {
    label: "Policy Document", description: "Numbered legal sections",
    fields: [t("badge", "Small label"), t("title", "Heading"), area("text", "Introduction"), t("updated", "Last updated"), { name: "intro", label: "Opening text", type: "richtext", full: true },
      { name: "items", label: "Sections", type: "list", itemLabel: "section", full: true, fields: [t("title", "Title", { full: true }), { name: "body", label: "Text", type: "richtext", full: true }] }],
  },
};

export interface Section { id: string; type: string; enabled: boolean; data: Record<string, any> }
