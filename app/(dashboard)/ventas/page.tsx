import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { SalesList } from "@/components/sales/sales-list";

export const metadata: Metadata = { title: "Ventas" };

export default function SalesPage() {
  return (
    <>
      <PageHeader
        title="Ventas"
        description="Controla tus operaciones, consulta tus ingresos y revisa el historial de tu negocio."
      >
        <Button asChild>
          <Link href="/ventas/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva venta
          </Link>
        </Button>
      </PageHeader>

      <SalesList />
    </>
  );
}