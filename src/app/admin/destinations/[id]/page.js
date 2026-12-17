import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { destinationFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { destinationCountries } from "@/lib/data/admin";
import { prisma } from "@/lib/db";
import { updateDestination } from "../../_actions/destinations";

export const metadata = { title: "Edit destination" };

export default async function EditDestinationPage({ params }) {
  await requireStaff("/admin/destinations");
  const { id } = await params;
  const d = await prisma.destination.findUnique({ where: { id } });
  if (!d) notFound();
  return (
    <>
      <PageHeader
        title={d.title}
        subtitle="Edit destination"
        crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/destinations", label: "Destinations" }, { label: d.title }]}
        actions={
          d.published ? (
            <Link href={`/destinations/${d.slug}`} target="_blank" rel="noopener" className="tv-btn tv-btn-outline">
              View on website
            </Link>
          ) : null
        }
      />
      <AdminForm action={updateDestination.bind(null, d.id)} fields={destinationFields} suggestions={{ country: await destinationCountries() }} initial={d} submitLabel="Save changes" cancelHref="/admin/destinations" />
    </>
  );
}
