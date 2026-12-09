
import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { CatalogForm } from "@/components/tools/catalogos/catalog-form";

export const metadata: Metadata = {
  title: "Nuevo catálogo",
};

export default function NewCatalogPage() {
  return (
    <>
      <PageHeader
        title="Crear catálogo"
        description="Selecciona los productos que quieres mostrar y prepara tu catálogo para compartir."
      />
      <CatalogForm />
    </>
  );
}