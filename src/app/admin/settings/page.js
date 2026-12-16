import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import Notice from "@/components/admin/Notice";
import { settingsFields } from "@/components/admin/form-configs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/lib/data/public";
import { updateSettings } from "../_actions/settings";

export const metadata = { title: "Site settings" };

export default async function SettingsPage({ searchParams }) {
  await requireAdmin("/admin/settings");
  const sp = await searchParams;
  const settings = (await prisma.siteSettings.findUnique({ where: { id: 1 } })) || DEFAULT_SETTINGS;
  return (
    <>
      <PageHeader
        title="Site settings"
        subtitle="Contact details and social links shown in the website footer. Social icons appear only for profiles you add here."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Site settings" }]}
      />
      <Notice notice={sp.notice} />
      <AdminForm action={updateSettings} fields={settingsFields} initial={settings} submitLabel="Save settings" />
    </>
  );
}
