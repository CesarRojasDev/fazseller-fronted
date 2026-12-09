
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { CatalogsList } from "@/components/tools/catalogos/catalogs-list";


export const metadata: Metadata = {
  title: "Catálogos",
};

export default function CatalogsPage() {
  return (
    <>
      <PageHeader
        title="Catálogos"
        description="Organiza tus productos y crea catálogos para compartirlos con tus clientes."
      >
<Button asChild>
  <Link href="/herramientas/catalogos/nuevo">
    <Plus className="mr-2 h-4 w-4" />
    Nuevo catálogo
  </Link>
</Button>
      </PageHeader>

      <CatalogsList />
    </>
  );
}
