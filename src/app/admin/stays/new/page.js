import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { stayFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { createStay } from "../../_actions/stays";

export const metadata = { title: "New stay" };

export default async function NewStayPage() {
  await requireStaff("/admin/stays/new");
  return (
    <>
      <PageHeader title="New stay" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/stays", label: "Stays" }, { label: "New" }]} />
      <AdminForm action={createStay} fields={stayFields} initial={{ published: true, sortOrder: 0 }} submitLabel="Create stay" cancelHref="/admin/stays" />
    </>
  );
}
