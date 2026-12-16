import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { userCreateFields } from "@/components/admin/form-configs";
import { requireAdmin } from "@/lib/auth";
import { createUser } from "../../_actions/users";

export const metadata = { title: "New user" };

export default async function NewUserPage() {
  await requireAdmin("/admin/users/new");
  return (
    <>
      <PageHeader title="New user" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/users", label: "Users" }, { label: "New" }]} />
      <AdminForm action={createUser} fields={userCreateFields} initial={{ role: "EDITOR" }} submitLabel="Create user" cancelHref="/admin/users" />
    </>
  );
}
