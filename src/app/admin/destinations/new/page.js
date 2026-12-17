import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { destinationFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { destinationCountries } from "@/lib/data/admin";
import { createDestination } from "../../_actions/destinations";

export const metadata = { title: "New destination" };

export default async function NewDestinationPage() {
  await requireStaff("/admin/destinations/new");
  return (
    <>
      <PageHeader
        title="New destination"
        crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/destinations", label: "Destinations" }, { label: "New" }]}
      />
      <AdminForm action={createDestination} fields={destinationFields} suggestions={{ country: await destinationCountries() }} initial={{ published: true, sortOrder: 0 }} submitLabel="Create destination" cancelHref="/admin/destinations" />
    </>
  );
}
