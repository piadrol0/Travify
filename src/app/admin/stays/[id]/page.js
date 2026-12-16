import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { stayFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateStay } from "../../_actions/stays";

export const metadata = { title: "Edit stay" };

export default async function EditStayPage({ params }) {
  await requireStaff("/admin/stays");
  const { id } = await params;
  const stay = await prisma.stay.findUnique({ where: { id } });
  if (!stay) notFound();
  return (
    <>
      <PageHeader title={stay.name} subtitle="Edit stay" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/stays", label: "Stays" }, { label: stay.name }]} />
      <AdminForm action={updateStay.bind(null, stay.id)} fields={stayFields} initial={stay} submitLabel="Save changes" cancelHref="/admin/stays" />
    </>
  );
}
