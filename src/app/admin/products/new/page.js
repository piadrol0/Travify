import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { productFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { createProduct } from "../../_actions/products";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireStaff("/admin/products/new");
  return (
    <>
      <PageHeader title="New product" crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/products", label: "Products" }, { label: "New" }]} />
      <AdminForm
        action={createProduct}
        fields={productFields.filter((f) => f.name !== "removeImage")}
        initial={{ published: true, inStock: true, icon: "backpack", sortOrder: 0 }}
        submitLabel="Create product"
        cancelHref="/admin/products"
      />
    </>
  );
}
