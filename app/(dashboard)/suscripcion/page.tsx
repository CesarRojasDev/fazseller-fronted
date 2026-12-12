
import type { Metadata } from "next";

import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CreditCard,
  Layers,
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
import { allPlansInclude } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Suscripción | FazSeller",
  description:
    "Administra tu plan y encuentra la mejor opción para tu negocio.",
};

export default function SubscriptionPage() {
  const used = currentPlan.productsUsed;
  const limit = currentPlan.productLimit;

  const pct =
    limit > 0
      ? Math.min(Math.round((used / limit) * 100), 100)
      : 0;

  const remaining = Math.max(limit - used, 0);

  const usageColor =
    pct >= 90
      ? "text-destructive"
      : pct >= 75
        ? "text-warning"
        : "text-primary";

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <PageHeader
        title="Suscripción"
        description="Gestiona tu plan y encuentra la capacidad que tu negocio necesita para seguir creciendo."
      />

      {/* PLAN ACTUAL */}

      <Card className="overflow-hidden rounded-2xl border-border/80 shadow-sm">
        <div className="grid lg:grid-cols-[1fr_290px]">

          {/* INFORMACIÓN PRINCIPAL */}

          <div className="space-y-7 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Sparkles className="size-4 text-primary" />
                  Tu suscripción actual
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-brand-deep">
                    Plan {currentPlan.name}
                  </h2>

                  <Badge className="border-0 bg-green-100 text-green-700 hover:bg-green-100">
                    <span className="mr-1.5 size-1.5 rounded-full bg-green-600" />
                    Activo
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground">
                  Consulta el consumo de productos de tu suscripción.
                </p>
              </div>
            </div>

            {/* CONSUMO DE PRODUCTOS */}

            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Productos registrados
                  </p>

                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-heading text-3xl font-bold tracking-tight tabular-nums text-brand-deep">
                      {used.toLocaleString("es-PE")}
                    </span>

                    <span className="text-base text-muted-foreground">
                      / {limit.toLocaleString("es-PE")}
                    </span>
                  </div>
                </div>

                <span className={`text-sm font-bold ${usageColor}`}>
                  {pct}% utilizado
                </span>
              </div>

              <Progress
                value={pct}
                aria-label="Porcentaje de productos utilizados"
                className="h-2.5"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">
                  {remaining > 0
                    ? `Puedes registrar ${remaining.toLocaleString("es-PE")} productos más.`
                    : "Has alcanzado el límite de productos de tu plan."}
                </span>

                {pct >= 90 && (
                  <span className="font-semibold text-destructive">
                    Capacidad casi agotada
                  </span>
                )}
              </div>
            </div>

            {/* DETALLES DE CONSUMO */}

            <div className="grid gap-3 border-t pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <Package className="size-5" />
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Productos utilizados
                  </p>

                  <p className="font-heading font-semibold tabular-nums">
                    {used.toLocaleString("es-PE")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <Layers className="size-5" />
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Capacidad disponible
                  </p>

                  <p className="font-heading font-semibold tabular-nums">
                    {remaining.toLocaleString("es-PE")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PANEL LATERAL */}

          <div className="flex flex-col justify-between gap-6 border-t bg-brand-snow/70 p-6 lg:border-l lg:border-t-0">
            <div className="space-y-5">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Package className="size-6" />
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Capacidad de tu plan
                </p>

                <p className="mt-1 font-heading text-4xl font-bold tracking-tight text-brand-deep tabular-nums">
                  {limit.toLocaleString("es-PE")}
                </p>

                <p className="text-sm text-muted-foreground">
                  productos como máximo
                </p>
              </div>

              <div className="rounded-xl border bg-white p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="size-4 text-primary" />
                  Capacidad según tu suscripción
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full border-primary/20 bg-white"
              asChild
            >
              <a href="#planes-disponibles">
                Ver otros planes
                <ArrowUpRight className="ml-2 size-4" />
              </a>
            </Button>
          </div>
        </div>
      </Card>

      {/* PLANES DISPONIBLES */}

      <section
        id="planes-disponibles"
        className="scroll-mt-8 space-y-5"
      >
        <div className="space-y-2">
          <Badge
            variant="outline"
            className="border-primary/20 bg-primary/5 text-primary"
          >
            Planes FazSeller
          </Badge>

          <h2 className="font-heading text-2xl font-bold tracking-tight text-brand-deep">
            Elige tu próximo plan
          </h2>

          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Todas las herramientas están incluidas. Solo cambia la
            capacidad de productos de tu negocio y disfruta de más
            posibilidades a medida que creces.
          </p>
        </div>

        <PlansGrid currentPlanName={currentPlan.name} />
      </section>

      {/* BENEFICIOS INCLUIDOS */}

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="pb-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-primary">
              <Sparkles className="size-5" />
            </div>

            <div>
              <CardTitle className="font-heading text-lg">
                Incluido en todos los planes
              </CardTitle>

              <p className="mt-1 text-sm text-muted-foreground">
                Las herramientas esenciales de FazSeller siempre están
                disponibles.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allPlansInclude.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-primary">
                  <Check className="size-3.5" />
                </span>

                <span className="font-medium text-foreground">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* PLAN EMPRESARIAL */}

      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-primary/15 bg-primary/[0.035] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-4">
          <div className="hidden size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
            <Layers className="size-6" />
          </div>

          <div className="space-y-1">
            <h3 className="font-heading text-base font-bold text-brand-deep">
              ¿Tu negocio necesita más capacidad?
            </h3>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Si gestionas más de 12,000 productos, podemos preparar
              un plan a tu medida, con el volumen y acompañamiento que
              tu catálogo necesita.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          className="shrink-0 border-primary/20 bg-white hover:border-primary hover:text-primary"
          asChild
        >
          <a href="mailto:contacto@fazseller.com?subject=Plan%20personalizado%20FazSeller">
            <CreditCard className="mr-2 size-4" />
            Contactar con ventas
          </a>
        </Button>
      </div>
    </div>
  );
}
