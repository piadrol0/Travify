import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { testimonialFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateTestimonial } from "../../_actions/testimonials";

export const metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({ params }) {
  await requireStaff("/admin/testimonials");
  const { id } = await params;
  const t = await prisma.testimonial.findUnique({ where: { id } });
  if (!t) notFound();
  return (
    <>
      <PageHeader title={`Testimonial by ${t.author}`} crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/testimonials", label: "Testimonials" }, { label: "Edit" }]} />
      <AdminForm action={updateTestimonial.bind(null, t.id)} fields={testimonialFields} initial={t} submitLabel="Save changes" cancelHref="/admin/testimonials" />
    </>
  );
}
