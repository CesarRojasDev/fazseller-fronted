import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { ProductForm } from "@/components/products/product-form";

export const metadata: Metadata = {
  title: "Nuevo producto",
};

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo producto"
        description="Registra un producto para utilizarlo en las herramientas de FazSeller."
      />
      <ProductForm />
    </div>
  );
}