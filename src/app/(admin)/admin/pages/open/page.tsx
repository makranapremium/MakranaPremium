import { redirect } from "next/navigation";
import { requireUser } from "@/cms/server/auth";
import { Page } from "@/cms/server/models";

/** Sidebar shortcuts: opens the editor of a page by its address, at a given section. */
export default async function OpenPage({ searchParams }: { searchParams: Promise<{ path?: string; section?: string; nav?: string }> }) {
  await requireUser("content");
  const { path = "/", section, nav } = await searchParams;
  const page = await Page.findOne({ path }).select("_id").lean<{ _id: unknown }>();
  if (!page) redirect("/admin/pages");
  const q = new URLSearchParams({ ...(nav ? { nav } : {}), ...(section ? { section } : {}) });
  redirect("/admin/pages/" + page._id + "?" + q);
}
