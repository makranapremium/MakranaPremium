import type { Field } from "./fields";
import { options } from "./fields";
import { faqList } from "./faq";
import { ROLES, type Module } from "./permissions";
import type { SeoKind } from "./seo";

export interface Resource {
  label: string;
  singular: string;
  description: string;
  module: Module;
  titleField: string;
  imageField?: string;
  search: string[];
  columns: { name: string; label: string }[];
  fields: Field[];
  seo?: SeoKind;
  /** Public URL prefix; also turns on automatic redirects when the slug changes */
  urlPrefix?: string;
}

const status: Field = { name: "status", label: "Status", type: "select", options: options("published", "draft"), default: "published", group: "Publishing" };
const order: Field = { name: "order", label: "Display order", type: "number", default: 0, help: "Lower numbers come first", group: "Publishing" };

/** List + create/edit/delete modules. One generic screen and API serve them all. */
export const RESOURCES: Record<string, Resource> = {
  collections: {
    label: "Collections", singular: "collection", description: "Each collection gets its own page on the website",
    module: "catalog", titleField: "name", imageField: "imageUrl", search: ["name", "slug"], seo: "collections", urlPrefix: "/collections/",
    columns: [{ name: "slug", label: "Web address" }, { name: "productCount", label: "Products" }, { name: "order", label: "Order" }, { name: "status", label: "Status" }],
    fields: [
      { name: "name", label: "Collection name", type: "text", required: true, max: 120 },
      { name: "slug", label: "Web address (slug)", type: "slug", required: true, help: "Changing this adds a redirect from the old address" },
      { name: "description", label: "Description", type: "textarea", full: true },
      { name: "imageUrl", label: "Thumbnail", type: "image", required: "publish", group: "Images" },
      { name: "imageAlt", label: "Thumbnail alt text", type: "text", group: "Images" },
      { name: "bannerUrl", label: "Page banner", type: "image", group: "Images" },
      faqList("faqs", { group: "FAQ", help: "Shown at the bottom of this collection page. Leave empty to hide the section." }),
      status, order,
      { name: "featured", label: "Featured", type: "switch", default: false, group: "Publishing" },
      { name: "inMenu", label: "Show in website menu", type: "switch", default: true, group: "Publishing" },
    ],
  },
  products: {
    label: "Products", singular: "product", description: "Products appear on their collection page as soon as they are published",
    module: "catalog", titleField: "name", imageField: "imageUrl", search: ["name", "sku", "slug", "marbleType"], seo: "products", urlPrefix: "/products/",
    columns: [{ name: "sku", label: "SKU" }, { name: "categoryId", label: "Collection" }, { name: "featured", label: "Featured" }, { name: "status", label: "Status" }],
    fields: [
      { name: "name", label: "Product name", type: "text", required: true, max: 160 },
      { name: "slug", label: "Web address (slug)", type: "slug", required: true, help: "Changing this adds a redirect from the old address" },
      { name: "sku", label: "SKU", type: "text", max: 60 },
      { name: "categoryId", label: "Collection", type: "ref", ref: "collections", required: "publish" },
      { name: "productType", label: "Category", type: "text", placeholder: "For example Pedestal basin", max: 100 },
      { name: "shortDescription", label: "Short description", type: "textarea", max: 300, full: true },
      { name: "description", label: "Full description", type: "richtext", full: true },
      { name: "imageUrl", label: "Main image", type: "image", required: "publish", group: "Images & video" },
      { name: "imageAlt", label: "Main image alt text", type: "text", group: "Images & video" },
      { name: "gallery", label: "Gallery images", type: "images", full: true, group: "Images & video" },
      { name: "videoUrl", label: "Product video", type: "video", full: true, group: "Images & video", help: "Paste a YouTube link or choose an uploaded video" },
      { name: "marbleType", label: "Marble type", type: "text", group: "Details" },
      { name: "colour", label: "Colour", type: "text", group: "Details" },
      { name: "finish", label: "Finish", type: "text", group: "Details" },
      { name: "origin", label: "Origin", type: "text", group: "Details" },
      { name: "sizes", label: "Available sizes", type: "tags", full: true, group: "Details" },
      { name: "specifications", label: "Specifications", type: "list", itemLabel: "specification", full: true, group: "Details", fields: [{ name: "label", label: "Name", type: "text", required: true }, { name: "value", label: "Value", type: "text", required: true }] },
      { name: "related", label: "Related products", type: "refs", ref: "products", full: true, group: "Details", help: "Leave empty to show others from the same collection" },
      status, order,
      { name: "featured", label: "Featured product", type: "switch", default: false, group: "Publishing" },
    ],
  },
  testimonials: {
    label: "Testimonials", singular: "testimonial", description: "Only publish genuine customer reviews",
    module: "content", titleField: "name", imageField: "image", search: ["name", "text"],
    columns: [{ name: "role", label: "Role" }, { name: "product", label: "Product / service" }, { name: "order", label: "Order" }, { name: "status", label: "Status" }],
    fields: [
      { name: "name", label: "Customer name", type: "text", required: true },
      { name: "role", label: "Role or city", type: "text" },
      { name: "text", label: "Review", type: "textarea", required: true, full: true },
      { name: "product", label: "Product / service", type: "text" },
      { name: "rating", label: "Stars (0 hides them)", type: "number", default: 0 },
      { name: "image", label: "Customer photo", type: "image" },
      { ...status, default: "draft" }, order,
    ],
  },
  faqs: {
    label: "FAQ", singular: "question", description: "Shown wherever an FAQ section is used",
    module: "content", titleField: "question", search: ["question", "answer", "category"],
    columns: [{ name: "category", label: "Category" }, { name: "order", label: "Order" }, { name: "status", label: "Status" }],
    fields: [
      { name: "question", label: "Question", type: "text", required: true, full: true },
      { name: "answer", label: "Answer", type: "textarea", required: true, full: true },
      { name: "category", label: "Category", type: "text", max: 60 },
      status, order,
    ],
  },
  redirects: {
    label: "Redirects", singular: "redirect", description: "Send visitors and Google from an old address to a new one",
    module: "seo", titleField: "from", search: ["from", "to"],
    columns: [{ name: "to", label: "Goes to" }, { name: "code", label: "Type" }, { name: "active", label: "Active" }],
    fields: [
      { name: "from", label: "Old address", type: "text", required: true, placeholder: "/old-page" },
      { name: "to", label: "New address", type: "url", required: true, placeholder: "/new-page" },
      { name: "code", label: "Type", type: "select", options: [{ value: "301", label: "301 permanent" }, { value: "302", label: "302 temporary" }], default: "301" },
      { name: "active", label: "Active", type: "switch", default: true },
    ],
  },
  users: {
    label: "Admin Users", singular: "user", description: "People who can sign in, and what they can manage",
    module: "users", titleField: "username", search: ["username", "name", "email"],
    columns: [{ name: "name", label: "Name" }, { name: "role", label: "Role" }, { name: "active", label: "Active" }],
    fields: [
      { name: "username", label: "Username", type: "text", required: true, max: 60 },
      { name: "name", label: "Full name", type: "text", required: true, max: 100 },
      { name: "email", label: "Email", type: "email" },
      { name: "role", label: "Role", type: "select", options: ROLES, default: "content" },
      { name: "password", label: "Password", type: "password", help: "At least 10 characters. When editing, leave empty to keep the current one." },
      { name: "active", label: "Can sign in", type: "switch", default: true },
    ],
  },
};

export const LEAD_STATUSES = ["new", "contacted", "follow-up", "interested", "converted", "not-interested", "closed"];
