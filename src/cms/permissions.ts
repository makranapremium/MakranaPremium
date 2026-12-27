export type Role = "superadmin" | "content" | "seo" | "leads";
export type Module =
  | "dashboard" | "analytics" | "activity" | "content" | "catalog" | "media" | "blogs"
  | "seo" | "leads" | "settings" | "users";

export const ROLES: { value: Role; label: string }[] = [
  { value: "superadmin", label: "Super Admin" },
  { value: "content", label: "Content Manager" },
  { value: "seo", label: "SEO Manager" },
  { value: "leads", label: "Lead Manager" },
];

const ACCESS: Record<Exclude<Role, "superadmin">, Module[]> = {
  content: ["dashboard", "analytics", "content", "catalog", "media", "blogs"],
  seo: ["dashboard", "analytics", "seo", "media"],
  leads: ["dashboard", "leads"],
};

export const can = (role: Role, module: Module) =>
  role === "superadmin" || (ACCESS[role]?.includes(module) ?? false);
