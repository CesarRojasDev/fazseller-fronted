
"use client";

import { useState } from "react";
import {
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { currentPlan, plans } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type BillingPeriod = "monthly" | "yearly";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-PE", {
    minimumFractionDigits: price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);

export function PlansGrid() {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");

  const yearly = period === "yearly";

  return (
    <div className="space-y-6">
      {/* SELECTOR DE FACTURACIÓN */}
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Tabs
          value={period}
          onValueChange={(value) => setPeriod(value as BillingPeriod)}
        >
          <TabsList className="h-11 rounded-full border bg-white p-1">
            <TabsTrigger
              value="monthly"
              className="rounded-full px-5 data-[state=active]:bg-[#1313F2] data-[state=active]:text-white"
            >
              Mensual
            </TabsTrigger>

            <TabsTrigger
              value="yearly"
              className="gap-2 rounded-full px-5 data-[state=active]:bg-[#1313F2] data-[state=active]:text-white"
            >
              Anual
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                -20%
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {yearly && (
          <p className="text-xs font-medium text-emerald-700">
            Ahorras el equivalente a 2 meses
          </p>
        )}
      </div>

      {/* TARJETAS */}
      <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => {
          const current = p.name === currentPlan.name;

          const monthlyPrice = p.price;
          const effectiveMonthlyPrice = yearly
            ? Math.round(monthlyPrice * 0.8 * 100) / 100
            : monthlyPrice;

          const totalYearly = effectiveMonthlyPrice * 12;

          return (
            <Card
              key={p.id}
              className={cn(
                "relative flex flex-col gap-0 overflow-visible rounded-2xl border-border/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
                p.featured &&
                  "border-[#1313F2] ring-1 ring-[#1313F2]/20",
                current && "border-[#1313F2]/50"
              )}
            >
              {p.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="gap-1 border-0 bg-[#1313F2] px-3 py-1 text-white shadow-md hover:bg-[#1313F2]">
                    <Sparkles className="size-3" />
                    Más elegido
                  </Badge>
                </div>
              )}

              <CardHeader className="space-y-3 px-5 pb-2 pt-7">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg font-bold">
                    {p.name}
                  </CardTitle>

                  {current && (
                    <Badge
                      variant="outline"
                      className="border-[#1313F2]/20 bg-[#1313F2]/5 text-[#1313F2]"
                    >
                      Tu plan
                    </Badge>
                  )}
                </div>

                <CardDescription className="min-h-10 text-sm leading-relaxed">
                  {p.desc}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-5 px-5 pb-5 pt-3">
                {/* PRECIO */}
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-semibold text-muted-foreground">
                      S/
                    </span>

                    <span className="text-4xl font-extrabold tracking-tight text-[#080D35]">
                      {formatPrice(effectiveMonthlyPrice)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {yearly
                      ? `S/ ${formatPrice(totalYearly)} facturados al año`
                      : "Facturación mensual"}
                  </p>
                </div>

                {/* LÍMITE */}
                <div className="flex items-center gap-3 rounded-xl bg-[#1313F2]/[0.055] p-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#1313F2]/10 text-[#1313F2]">
                    <Sparkles className="size-4" />
                  </div>

                  <div>
                    <p className="text-lg font-bold text-[#080D35]">
                      {p.limit.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Productos incluidos
                    </p>
                  </div>
                </div>

                {/* BENEFICIOS */}
                <div className="space-y-2.5">
                  {[
                    "Todas las herramientas",
                    "Catálogos y etiquetas",
                    "Generador de SKU",
                    "Actualizaciones incluidas",
                  ].map((feature) => (
                    <div
                      key={feature}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-[#1313F2]" />
                      {feature}
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <Button
                  className={cn(
                    "mt-auto w-full rounded-xl",
                    p.featured &&
                      !current &&
                      "bg-[#1313F2] text-white hover:bg-[#1010D0]"
                  )}
                  variant={current ? "outline" : p.featured ? "default" : "secondary"}
                  disabled={current}
                >
                  {current ? (
                    "Plan actual"
                  ) : (
                    <>
                      Elegir {p.name}
                      <ArrowRight className="ml-2 size-4" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Sin funciones bloqueadas ni sorpresas. Todos los planes incluyen
        las mismas herramientas.
      </p>
    </div>
  );
}
