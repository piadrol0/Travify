import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { testimonialFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { createTestimonial } from "../../_actions/testimonials";

export const metadata = { title: "New testimonial" };

export default async function NewTestimonialPage() {
  await requireStaff("/admin/testimonials/new");
  return (
    <>
      <PageHeader title="New testimonial" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/testimonials", label: "Testimonials" }, { label: "New" }]} />
      <AdminForm action={createTestimonial} fields={testimonialFields} initial={{ published: true, rating: 5, sortOrder: 0 }} submitLabel="Create testimonial" cancelHref="/admin/testimonials" />
    </>
  );
}
