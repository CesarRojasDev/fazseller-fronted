
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownToLine,
  Package,
  PackagePlus,
  Plus,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { ProductsTable } from "@/components/products/products-table";
import { products } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Productos | FazSeller",
};

export default function ProductsPage() {
  const total = products.length;
  const active = products.filter((p) => p.status === "active").length;
  const drafts = products.filter((p) => p.status === "draft").length;
  const out = products.filter((p) => p.status === "out").length;

  const stats = [
    { label: "Total productos", value: total, icon: Package },
    { label: "Activos", value: active, icon: PackagePlus },
    { label: "Borradores", value: drafts, icon: ArrowDownToLine },
    { label: "Sin stock", value: out, icon: Package },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Productos"
        description="Centraliza tus productos y mantenlos organizados para utilizarlos en todas tus herramientas."
      >
        <Button variant="outline" asChild>
          <Link href="/productos/importar">
            <Upload className="mr-2 size-4" />
            Importar
          </Link>
        </Button>

        <Button asChild className="bg-[#1313F2] hover:bg-[#1010D0]">
          <Link href="/productos/nuevo">
            <Plus className="mr-2 size-4" />
            Nuevo producto
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card
              key={stat.label}
              className="rounded-2xl border-border/70 shadow-sm"
            >
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold tracking-tight tabular-nums">
                    {stat.value.toLocaleString("es-PE")}
                  </p>
                </div>

                <div className="flex size-11 items-center justify-center rounded-xl bg-[#1313F2]/[0.08] text-[#1313F2]">
                  <Icon className="size-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ProductsTable products={products} />
    </div>
  );
}
