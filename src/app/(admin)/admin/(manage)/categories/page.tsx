import { redirect } from "next/navigation";

/** Categories are now called collections. */
export default function CategoriesPage() {
  redirect("/admin/collections");
}
