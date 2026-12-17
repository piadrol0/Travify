import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { postFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { toDateInputValue } from "@/lib/format";
import { createPost } from "../../_actions/posts";

export const metadata = { title: "New story" };

export default async function NewPostPage() {
  const user = await requireStaff("/admin/posts/new");
  return (
    <>
      <PageHeader title="New story" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/posts", label: "Stories" }, { label: "New" }]} />
      <AdminForm
        action={createPost}
        fields={postFields}
        initial={{ published: true, category: "TRAVELING", publishedAt: toDateInputValue(new Date()), authorName: user.name }}
        submitLabel="Create story"
        cancelHref="/admin/posts"
      />
    </>
  );
}
