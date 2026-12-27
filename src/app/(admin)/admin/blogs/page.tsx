import BlogsManager from "@/components/admin/blogs-manager";
import { requireUser } from "@/cms/server/auth";

export default async function BlogsPage() {
  await requireUser("blogs");
  return <BlogsManager />;
}
