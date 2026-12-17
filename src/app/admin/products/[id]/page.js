import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import { productFields } from "@/components/admin/form-configs";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateProduct } from "../../_actions/products";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }) {
  await requireStaff("/admin/products");
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();
  const fields = product.image ? productFields : productFields.filter((f) => f.name !== "removeImage");
  return (
    <>
      <PageHeader
        title={product.name}
        subtitle="Edit product"
        crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/products", label: "Products" }, { label: product.name }]}
      />
      <AdminForm action={updateProduct.bind(null, product.id)} fields={fields} initial={product} submitLabel="Save changes" cancelHref="/admin/products" />
    </>
  );
}
