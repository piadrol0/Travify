import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { postFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toDateInputValue } from "@/lib/format";
import { updatePost } from "../../_actions/posts";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params }) {
  await requireStaff("/admin/posts");
  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageHeader title={post.title} subtitle="Edit post" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/posts", label: "Blog posts" }, { label: "Edit" }]} />
      <AdminForm
        action={updatePost.bind(null, post.id)}
        fields={postFields}
        initial={{ ...post, publishedAt: toDateInputValue(post.publishedAt) }}
        submitLabel="Save changes"
        cancelHref="/admin/posts"
      />
    </>
  );
}
