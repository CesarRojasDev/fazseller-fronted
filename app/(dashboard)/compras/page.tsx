import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { PurchasesList } from "@/components/purchases/purchases-list";

export const metadata: Metadata = { title: "Compras" };

export default function PurchasesPage() {
  return (
    <>
      <PageHeader
        title="Compras"
        description="Controla tus adquisiciones, proveedores, costos y pagos pendientes."
      >
        <Button asChild>
          <Link href="/compras/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva compra
          </Link>
        </Button>
      </PageHeader>

      <PurchasesList />
    </>
  );
}