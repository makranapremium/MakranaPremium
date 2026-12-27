import type { Module } from "@/cms/permissions";

export interface NavItem { label: string; href: string; module: Module; icon: string; /** marks the item active when the URL has ?nav=key */ nav?: string }
export interface NavGroup { label: string; items: NavItem[] }

const page = (label: string, icon: string, nav: string, path: string, section = ""): NavItem => ({
  label, icon, nav, module: "content", href: `/admin/pages/open?nav=${nav}&path=${encodeURIComponent(path)}${section ? `&section=${section}` : ""}`,
});

/** The whole sidebar. Items a role may not open are removed in the admin layout. */
export const NAV: NavGroup[] = [
  { label: "Overview", items: [
    { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard", module: "dashboard" },
    { label: "Website Analytics", href: "/admin/analytics", icon: "chart", module: "analytics" },
    { label: "Website Activity", href: "/admin/activity", icon: "activity", module: "activity" },
  ] },
  { label: "Leads", items: [
    { label: "All Enquiries", href: "/admin/leads", icon: "inbox", module: "leads" },
  ] },
  { label: "Website Content", items: [
    page("Homepage Manager", "home", "home", "/"),
    page("About Us", "info", "about", "/about"),
    page("Our Story", "book", "story", "/about", "story"),
    page("Why Choose Us", "award", "why", "/about", "whyChooseUs"),
    page("Our Services", "wrench", "services", "/services"),
    { label: "Product Pages", href: "/admin/products?nav=product-pages&status=published", nav: "product-pages", icon: "file", module: "catalog" },
    page("Category Pages", "grid", "category-pages", "/collections"),
    page("Gallery", "image", "gallery", "/gallery"),
    { label: "Testimonials", href: "/admin/testimonials", icon: "quote", module: "content" },
    { label: "FAQ", href: "/admin/faqs", icon: "help", module: "content" },
    page("Contact Page", "phone", "contact", "/contact"),
    { label: "Custom Pages", href: "/admin/pages", icon: "files", module: "content" },
    { label: "Header Manager", href: "/admin/header", icon: "header", module: "content" },
    { label: "Footer Manager", href: "/admin/footer", icon: "footer", module: "content" },
    { label: "Blog Posts", href: "/admin/blogs", icon: "pen", module: "blogs" },
  ] },
  { label: "Collections", items: [
    { label: "All Collections", href: "/admin/collections", icon: "boxes", module: "catalog" },
    { label: "Create Collection", href: "/admin/collections/new", icon: "plus", module: "catalog" },
  ] },
  { label: "Products", items: [
    { label: "All Products", href: "/admin/products", icon: "package", module: "catalog" },
    { label: "Add Product", href: "/admin/products/new", icon: "plus", module: "catalog" },
  ] },
  { label: "SEO Manager", items: [
    { label: "SEO Overview", href: "/admin/seo", icon: "search", module: "seo" },
    { label: "Schema Markup", href: "/admin/schema", icon: "code", module: "seo" },
    { label: "Redirects", href: "/admin/redirects", icon: "redirect", module: "seo" },
    { label: "SEO Settings", href: "/admin/settings/seo", icon: "sliders", module: "seo" },
  ] },
  { label: "Media", items: [{ label: "Media Library", href: "/admin/media", icon: "images", module: "media" }] },
  { label: "Settings", items: [
    { label: "General", href: "/admin/settings/general", icon: "settings", module: "settings" },
    { label: "Business Information", href: "/admin/settings/business", icon: "building", module: "settings" },
    { label: "Integrations", href: "/admin/settings/integrations", icon: "plug", module: "settings" },
    { label: "Admin Users", href: "/admin/users", icon: "users", module: "users" },
  ] },
];
