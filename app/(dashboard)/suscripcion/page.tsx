
import type { Metadata } from "next";
import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Package,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/common/page-header";
import { PlansGrid } from "@/components/billing/plans-grid";
import { currentPlan } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Suscripción | FazSeller",
  description: "Administra tu plan y encuentra la mejor opción para tu negocio.",
};

export default function SubscriptionPage() {
  const used = currentPlan.productsUsed;
  const limit = currentPlan.productLimit;

  const pct =
    limit > 0 ? Math.min(Math.round((used / limit) * 100), 100) : 0;

  const remaining = Math.max(limit - used, 0);

  const usageColor =
    pct >= 90
      ? "text-red-600"
      : pct >= 75
        ? "text-amber-600"
        : "text-[#1313F2]";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Suscripción"
        description="Gestiona tu plan y encuentra la capacidad que tu negocio necesita para seguir creciendo."
      />

      {/* PLAN ACTUAL */}
      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <div className="grid lg:grid-cols-[1fr_300px]">
          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-[#1313F2]" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Tu suscripción actual
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold tracking-tight">
                    Plan {currentPlan.name}
                  </h2>
                  <Badge className="border-0 bg-[#1313F2]/10 text-[#1313F2] hover:bg-[#1313F2]/10">
                    Activo
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Productos registrados
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums">
                    {used.toLocaleString("es-PE")}
                    <span className="text-base font-normal text-muted-foreground">
                      {" "}/ {limit.toLocaleString("es-PE")}
                    </span>
                  </p>
                </div>

                <p className={`text-sm font-semibold ${usageColor}`}>
                  {pct}% utilizado
                </p>
              </div>

              <Progress
                value={pct}
                aria-label="Porcentaje de productos utilizados"
                className="h-2.5"
              />

              <p className="text-sm text-muted-foreground">
                {remaining > 0
                  ? `Todavía puedes registrar ${remaining.toLocaleString("es-PE")} productos en tu plan actual.`
                  : "Has alcanzado el límite de productos de tu plan."}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 border-t bg-[#F8F9FC] p-6 lg:border-l lg:border-t-0">
            <div className="space-y-4">
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#1313F2]/10 text-[#1313F2]">
                <Package className="size-5" />
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Capacidad de tu plan
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight">
                  {limit.toLocaleString("es-PE")}
                </p>
                <p className="text-sm text-muted-foreground">
                  productos como máximo
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t pt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" />
                Capacidad según tu suscripción
              </div>
              <Button variant="outline" className="w-full">
                Ver detalles del plan
                <ArrowUpRight className="ml-2 size-4" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* PLANES DISPONIBLES */}
      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Elige tu próximo plan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Todas las herramientas están incluidas. Solo cambia la capacidad
            de productos de tu negocio.
          </p>
        </div>

        <PlansGrid />
      </div>

      {/* BENEFICIOS */}
      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">
            Todos los planes incluyen
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "Gestión de productos y catálogos",
            "Generador automático de SKU",
            "Gestión de etiquetas",
            "Herramientas de organización",
            "Actualizaciones y mejoras",
            "Acceso a todas las funcionalidades",
          ].map((feature) => (
            <div key={feature} className="flex items-center gap-2 text-sm">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1313F2]/10 text-[#1313F2]">
                <Sparkles className="size-3" />
              </span>
              {feature}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* PLAN EMPRESARIAL */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1313F2]/15 bg-[#1313F2]/[0.035] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="font-semibold">¿Tu negocio necesita más capacidad?</p>
          <p className="text-sm text-muted-foreground">
            Si gestionas más de 12,000 productos, podemos preparar un plan
            personalizado para tu empresa.
          </p>
        </div>

        <Button variant="outline" className="shrink-0 border-[#1313F2]/20">
          <CreditCard className="mr-2 size-4" />
          Contactar con ventas
        </Button>
      </div>
    </div>
  );
}
