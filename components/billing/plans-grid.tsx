
"use client";

import { useState } from "react";
import { Check, Box, Sparkles, ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import {
  plans,
  currency,
  annualDiscount,
  type BillingPeriod,
} from "@/lib/plans";

type PlansGridProps = {
  currentPlanName: string;
};

export function PlansGrid({ currentPlanName }: PlansGridProps) {
  const [billingPeriod, setBillingPeriod] =
    useState<BillingPeriod>("monthly");

  const isYearly = billingPeriod === "yearly";

  const formatPrice = (price: number) =>
    price.toLocaleString("es-PE");

  return (
    <div className="space-y-6">

      {/* SELECTOR DE FACTURACIÓN */}

      <div className="flex flex-col items-center gap-3">
        <div className="inline-flex rounded-full border border-border bg-brand-snow p-1">
          <button
            type="button"
            onClick={() => setBillingPeriod("monthly")}
            aria-pressed={!isYearly}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
              !isYearly
                ? "bg-white text-brand-blue shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Mensual
          </button>

          <button
            type="button"
            onClick={() => setBillingPeriod("yearly")}
            aria-pressed={isYearly}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
              isYearly
                ? "bg-white text-brand-blue shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Anual

            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-extrabold text-green-700">
              -{annualDiscount}%
            </span>
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          {isYearly
            ? `Ahorra un ${annualDiscount}% pagando anualmente.`
            : "Paga mes a mes, sin compromisos anuales."}
        </p>
      </div>

      {/* TARJETAS DE PLANES */}

      <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const isCurrent = plan.name === currentPlanName;
          const isFeatured = Boolean(plan.featured);

          const price = isYearly ? plan.yearly : plan.monthly;
          const annualTotal = plan.yearly * 12;

          return (
            <Card
              key={plan.name}
              className={`relative flex flex-col gap-0 overflow-visible rounded-2xl border p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                isFeatured
                  ? "border-brand-blue bg-gradient-to-br from-brand-blue to-brand-navy text-white shadow-lg shadow-brand-blue/20"
                  : "border-border bg-white shadow-sm hover:border-brand-blue/50"
              }`}
            >
              {/* ETIQUETA DESTACADA */}

              {isFeatured && (
                <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
                  <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-blue shadow-md">
                    <Sparkles className="size-3.5" />
                    Más elegido
                  </span>
                </div>
              )}

              <CardContent className="flex flex-1 flex-col p-6">

                {/* NOMBRE Y DESCRIPCIÓN */}

                <div className="mb-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3
                      className={`font-heading text-xl font-bold ${
                        isFeatured ? "text-white" : "text-brand-deep"
                      }`}
                    >
                      {plan.name}
                    </h3>

                    {isCurrent && (
                      <Badge className="border-0 bg-green-100 text-green-700 hover:bg-green-100">
                        Tu plan
                      </Badge>
                    )}
                  </div>

                  <p
                    className={`min-h-[4.4em] text-sm leading-relaxed ${
                      isFeatured
                        ? "text-white/75"
                        : "text-muted-foreground"
                    }`}
                  >
                    {plan.description}
                  </p>
                </div>

                {/* PRECIO */}

                <div className="mb-5 min-h-[110px]">
                  <div
                    className={`flex items-baseline gap-1 font-heading ${
                      isFeatured ? "text-white" : "text-brand-deep"
                    }`}
                  >
                    <span className="text-xl font-semibold">
                      {currency}
                    </span>

                    <span className="text-5xl font-extrabold leading-none tracking-tight">
                      {formatPrice(price)}
                    </span>

                    <span className="ml-1 text-sm opacity-70">
                      /mes
                    </span>
                  </div>

                  {isYearly && plan.monthly > 0 ? (
                    <div className="mt-3 space-y-1">
                      <p
                        className={`text-xs ${
                          isFeatured
                            ? "text-white/60"
                            : "text-muted-foreground"
                        }`}
                      >
                        Antes:{" "}
                        <span className="line-through">
                          {currency} {formatPrice(plan.monthly)}
                        </span>
                        {" "}/mes
                      </p>

                      <p
                        className={`text-xs font-semibold ${
                          isFeatured
                            ? "text-white"
                            : "text-green-700"
                        }`}
                      >
                        {currency} {formatPrice(annualTotal)} al año
                      </p>
                    </div>
                  ) : (
                    <p
                      className={`mt-3 text-xs ${
                        isFeatured
                          ? "text-white/65"
                          : "text-muted-foreground"
                      }`}
                    >
                      {plan.monthly === 0
                        ? "Gratis para siempre"
                        : "Facturación mensual"}
                    </p>
                  )}
                </div>

                {/* LÍMITE DE PRODUCTOS */}

                <div
                  className={`mb-5 flex items-center gap-3 rounded-xl p-3 ${
                    isFeatured
                      ? "bg-white/15 text-white"
                      : "bg-brand-soft text-brand-navy"
                  }`}
                >
                  <Box className="size-5 shrink-0" />

                  <div>
                    <p className="text-xs opacity-75">
                      Capacidad de productos
                    </p>

                    <p className="font-heading text-lg font-extrabold">
                      {plan.products.toLocaleString("es-PE")}
                      <span className="ml-1 text-xs font-normal opacity-75">
                        productos
                      </span>
                    </p>
                  </div>
                </div>

                {/* CARACTERÍSTICAS */}

                <div className="flex flex-1 flex-col gap-4">
                  <span
                    className={`text-xs font-extrabold uppercase tracking-wider ${
                      isFeatured
                        ? "text-white/65"
                        : "text-muted-foreground"
                    }`}
                  >
                    ¿Qué incluye?
                  </span>

                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-start gap-2.5 text-sm leading-relaxed ${
                          isFeatured
                            ? "text-white"
                            : "text-foreground"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
                            isFeatured
                              ? "bg-white/15 text-white"
                              : "bg-brand-soft text-brand-blue"
                          }`}
                        >
                          <Check className="size-3.5" />
                        </span>

                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* BOTÓN */}

                <div className="mt-8">
                  <Button
                    type="button"
                    disabled
                    variant={isFeatured ? "default" : "outline"}
                    className={`w-full gap-2 font-semibold ${
                      isFeatured
                        ? "border-0 bg-white text-brand-blue shadow-none hover:bg-white/90"
                        : "border-border hover:border-brand-blue hover:text-brand-blue"
                    }`}
                  >
                    {isCurrent ? "Plan actual" : plan.cta}
                    <ArrowRight className="size-4" />
                  </Button>

                  {!isCurrent && (
                    <p
                      className={`mt-2 text-center text-[11px] ${
                        isFeatured
                          ? "text-white/60"
                          : "text-muted-foreground"
                      }`}
                    >
                      Contratación próximamente
                    </p>
                  )}
                </div>

              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}