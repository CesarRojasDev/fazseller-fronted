
import type { Metadata } from "next";
import Link from "next/link";

import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Barcode,
  BookOpen,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CirclePlus,
  Clock3,
  FileSpreadsheet,
  Layers3,
  Package,
  Plus,
  Receipt,
  Sparkles,
  Tags,
  TrendingUp,
  Upload,
  WandSparkles,
  Zap,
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

import { PageHeader } from "@/components/common/page-header";
import {
  currentPlan,
  currentUser,
  recentActivity,
} from "@/lib/mock-data";

import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard | FazSeller",
  description: "Centro de operaciones de tu negocio.",
};

const stats = [
  {
    label: "Productos registrados",
    value: "248",
    note: "En tu inventario",
    icon: Package,
    color: "blue",
    href: "/productos",
  },
  {
    label: "Catálogos generados",
    value: "12",
    note: "Este mes",
    icon: BookOpen,
    color: "violet",
    href: "/herramientas/catalogos",
  },
  {
    label: "Etiquetas impresas",
    value: "1,340",
    note: "Este mes",
    icon: Tags,
    color: "orange",
    href: "/herramientas/etiquetas",
  },
  {
    label: "Ventas del mes",
    value: "S/ 18,920",
    note: "+14.8% frente al mes anterior",
    icon: Receipt,
    color: "green",
    positive: true,
    href: "/ventas",
  },
];

const quickActions = [
  {
    label: "Nuevo producto",
    description: "Agrega a tu inventario",
    icon: CirclePlus,
    href: "/productos",
    color: "blue",
  },
  {
    label: "Crear catálogo",
    description: "Diseña y comparte",
    icon: BookOpen,
    href: "/herramientas/catalogos",
    color: "violet",
  },
  {
    label: "Generar SKU",
    description: "Identifica tus productos",
    icon: Barcode,
    href: "/herramientas/sku",
    color: "orange",
  },
  {
    label: "Crear etiquetas",
    description: "Prepara tus impresiones",
    icon: Tags,
    href: "/herramientas/etiquetas",
    color: "green",
  },
];

const activityIcons = [
  Package,
  BookOpen,
  Tags,
  Receipt,
];

const colorStyles: Record<
  string,
  { icon: string; background: string }
> = {
  blue: {
    icon: "text-[#1313F2]",
    background: "bg-[#1313F2]/[0.08]",
  },
  violet: {
    icon: "text-[#A513F2]",
    background: "bg-[#A513F2]/[0.08]",
  },
  orange: {
    icon: "text-[#D97706]",
    background: "bg-[#D97706]/[0.09]",
  },
  green: {
    icon: "text-[#15966A]",
    background: "bg-[#15966A]/[0.09]",
  },
};

export default function DashboardPage() {
  const productLimit = currentPlan.productLimit;
  const productCount = 248;

  const usage = productLimit > 0
    ? Math.min((productCount / productLimit) * 100, 100)
    : 0;

  const remaining = Math.max(productLimit - productCount, 0);

  return (
    <div className="space-y-7 pb-8">

      {/* Encabezado */}
      <PageHeader
        title={`Hola, ${currentUser.name}`}
        description="Este es el resumen de lo que ocurre en tu negocio."
      />

      {/* Hero principal */}
      <section
        className="
          relative isolate overflow-hidden rounded-2xl
          bg-[#080D35] text-white
          shadow-xl shadow-[#080D35]/10
        "
      >
        {/* Decoración */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_top_right,rgba(165,19,242,0.28),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(19,19,242,0.45),transparent_55%)]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10 opacity-[0.10]
            [background-image:linear-gradient(rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.35)_1px,transparent_1px)]
            [background-size:32px_32px]
          "
        />

        <div className="absolute -right-20 -top-32 -z-10 size-80 rounded-full border border-white/[0.08]" />
        <div className="absolute -right-10 -top-20 -z-10 size-60 rounded-full border border-white/[0.08]" />

        <div className="flex flex-col gap-7 p-6 sm:p-8 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-w-xl space-y-4">
            <Badge className="border border-white/15 bg-white/10 text-white hover:bg-white/10">
              <Sparkles className="mr-1 size-3" />
              Tu negocio, bajo control
            </Badge>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold leading-tight text-white tracking-tight sm:text-3xl">
                Todo empieza con una buena gestión.
              </h2>

              <p className="max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
                Organiza tus productos, crea catálogos y simplifica
                las tareas de tu negocio desde un solo lugar.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="
                  h-11 rounded-xl bg-white px-5
                  font-semibold text-[#1313F2]
                  shadow-lg shadow-black/10
                  hover:bg-white/90
                "
              >
                <Link href="/herramientas/catalogos">
                  Crear catálogo
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="
                  h-11 rounded-xl border-white/20
                  bg-white/[0.06] px-5 text-white
                  hover:bg-white/15 hover:text-white
                "
              >
                <Link href="/productos">
                  <Upload className="mr-2 size-4" />
                  Importar productos
                </Link>
              </Button>
            </div>
          </div>

          {/* Tarjeta decorativa */}
          <div className="hidden w-full max-w-[270px] shrink-0 xl:block">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-black/10 backdrop-blur-md">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="grid size-9 place-items-center rounded-xl bg-white/10">
                    <Zap className="size-5 text-[#C9B5FF]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">FazSeller</p>
                    <p className="text-[10px] text-white/50">
                      Panel de gestión
                    </p>
                  </div>
                </div>
                <span className="size-2 rounded-full bg-[#48D9A0] shadow-[0_0_10px_#48D9A0]" />
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
                  <p className="text-[11px] text-white/55">
                    Productos registrados
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    248
                    <span className="ml-2 text-xs font-medium text-[#A8A5FF]">
                      productos
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white/[0.06] p-3">
                    <BookOpen className="mb-2 size-4 text-[#C9B5FF]" />
                    <p className="text-lg font-bold">12</p>
                    <p className="text-[10px] text-white/50">Catálogos</p>
                  </div>

                  <div className="rounded-xl bg-white/[0.06] p-3">
                    <Tags className="mb-2 size-4 text-[#8E9DFF]" />
                    <p className="text-lg font-bold">1,340</p>
                    <p className="text-[10px] text-white/50">Etiquetas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resumen de indicadores */}
      <section className="space-y-4" aria-label="Resumen del negocio">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#080D35]">
              Resumen de tu negocio
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Una vista rápida de tu actividad.
            </p>
          </div>

          <Badge variant="outline" className="gap-1.5 bg-white text-[#64708B]">
            <Activity className="size-3" />
            Este mes
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            const styles = colorStyles[stat.color];

            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#1313F2]/40"
              >
                <Card className="
                  h-full gap-4 rounded-2xl border-[#080D35]/[0.07]
                  bg-white py-5 shadow-sm transition-all duration-200
                  group-hover:-translate-y-0.5
                  group-hover:border-[#1313F2]/20
                  group-hover:shadow-lg group-hover:shadow-[#080D35]/[0.04]
                ">
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#64708B]">
                        {stat.label}
                      </p>

                      <div className={cn(
                        "grid size-10 place-items-center rounded-xl",
                        styles.background
                      )}>
                        <Icon className={cn("size-5", styles.icon)} />
                      </div>
                    </div>

                    <div>
                      <p className="text-2xl font-bold tracking-tight text-[#080D35] sm:text-3xl">
                        {stat.value}
                      </p>

                      <div className="mt-2 flex min-h-5 items-center gap-1.5">
                        {stat.positive ? (
                          <ArrowUpRight className="size-3.5 text-[#15966A]" />
                        ) : null}

                        <p className={cn(
                          "text-[11px] font-medium",
                          stat.positive
                            ? "text-[#15966A]"
                            : "text-[#8992A8]"
                        )}>
                          {stat.note}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Capacidad del plan y accesos */}
      <section className="grid gap-5 xl:grid-cols-[1fr_1.5fr]">

        {/* Plan e inventario */}
        <Card className="gap-4 rounded-2xl border-[#080D35]/[0.07] bg-white shadow-sm">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base text-[#080D35]">
                  Tu espacio de trabajo
                </CardTitle>
                <CardDescription className="mt-1 text-xs">
                  Capacidad de productos de tu plan.
                </CardDescription>
              </div>

              <div className="grid size-10 place-items-center rounded-xl bg-[#1313F2]/[0.08]">
                <Boxes className="size-5 text-[#1313F2]" />
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-bold tracking-tight text-[#080D35]">
                  {productCount}
                  <span className="ml-1 text-sm font-medium text-[#8992A8]">
                    / {productLimit}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#64708B]">
                  Productos utilizados
                </p>
              </div>

              <Badge variant="secondary" className="rounded-lg bg-[#1313F2]/[0.08] text-[#1313F2]">
                {Math.round(usage)}% utilizado
              </Badge>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-[#080D35]/[0.07]"
              role="progressbar"
              aria-label="Uso del límite de productos"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(usage)}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#1313F2] to-[#A513F2] transition-all duration-500"
                style={{ width: `${usage}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#64708B]">
                {remaining > 0
                  ? `${remaining} espacios disponibles`
                  : "Has alcanzado el límite de tu plan"}
              </span>

              <Link
                href="/planes"
                className="shrink-0 font-semibold text-[#1313F2] hover:text-[#A513F2] hover:underline"
              >
                Ver planes
              </Link>
            </div>

            <div className="rounded-xl border border-[#080D35]/[0.06] bg-[#F8F9FC] p-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-[#15966A]" />
                <p className="text-xs font-medium text-[#080D35]">
                  Tu negocio está organizado en un solo lugar.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Acciones rápidas */}
        <Card className="gap-4 rounded-2xl border-[#080D35]/[0.07] bg-white shadow-sm">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base text-[#080D35]">
                  ¿Qué necesitas hacer?
                </CardTitle>
                <CardDescription className="mt-1 text-xs">
                  Accede directamente a tus herramientas.
                </CardDescription>
              </div>

              <WandSparkles className="size-5 text-[#A513F2]" />
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                const styles = colorStyles[action.color];

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="
                      group flex items-center gap-3 rounded-xl
                      border border-[#080D35]/[0.07] p-3.5
                      transition-all duration-200
                      hover:border-[#1313F2]/25 hover:bg-[#F8F9FF]
                      focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-[#1313F2]/40
                    "
                  >
                    <div className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-105",
                      styles.background
                    )}>
                      <Icon className={cn("size-5", styles.icon)} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#080D35]">
                        {action.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#8992A8]">
                        {action.description}
                      </p>
                    </div>

                    <ChevronRight className="size-4 shrink-0 text-[#AAB1C0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1313F2]" />
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Actividad y automatización */}
      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">

        {/* Actividad reciente */}
        <Card className="gap-4 rounded-2xl border-[#080D35]/[0.07] bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-[#080D35]">
                Actividad reciente
              </CardTitle>
              <CardDescription className="mt-1 text-xs">
                Los últimos movimientos de tu espacio de trabajo.
              </CardDescription>
            </div>

            <div className="grid size-9 place-items-center rounded-xl bg-[#F3F5FA]">
              <Clock3 className="size-4 text-[#64708B]" />
            </div>
          </CardHeader>

          <CardContent>
            {recentActivity.length > 0 ? (
              <ul className="space-y-1">
                {recentActivity.map((activity, index) => {
                  const Icon = activityIcons[index % activityIcons.length];

                  return (
                    <li
                      key={activity.id}
                      className="
                        flex items-center gap-3 rounded-xl
                        px-2 py-3 transition-colors
                        hover:bg-[#F8F9FC]
                      "
                    >
                      <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#F3F5FA]">
                        <Icon className="size-4 text-[#64708B]" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#080D35]">
                          {activity.text}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8992A8]">
                          Actividad registrada
                        </p>
                      </div>

                      <span className="shrink-0 text-[11px] text-[#8992A8]">
                        {activity.time}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-[#F3F5FA]">
                  <Activity className="size-5 text-[#8992A8]" />
                </div>
                <p className="text-sm font-semibold text-[#080D35]">
                  Aún no hay actividad
                </p>
                <p className="mt-1 text-xs text-[#8992A8]">
                  Tus movimientos aparecerán aquí.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Automatización */}
        <Card className="
          relative isolate overflow-hidden rounded-2xl
          border-[#A513F2]/15 bg-[#FBF8FF] shadow-sm
        ">
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute -right-14 -top-14 -z-10
              size-48 rounded-full bg-[#A513F2]/[0.08] blur-2xl
            "
          />

          <CardContent className="flex h-full flex-col justify-between gap-7 p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="grid size-11 place-items-center rounded-xl bg-white shadow-sm">
                  <Zap className="size-5 text-[#A513F2]" />
                </div>

                <Badge className="border border-[#A513F2]/15 bg-[#A513F2]/[0.08] text-[#8B20C5] hover:bg-[#A513F2]/[0.08]">
                  Próximamente
                </Badge>
              </div>

              <div>
                <h3 className="text-lg font-bold tracking-tight text-[#080D35]">
                  Deja que FazSeller haga el trabajo.
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#64708B]">
                  Imagina actualizar precios y controlar tu stock
                  sin tener que revisar cada producto manualmente.
                  Estamos preparando nuevas herramientas para automatizar
                  tu negocio.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  "Actualización automática de precios",
                  "Control y sincronización de stock",
                  "Menos tareas repetitivas",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0 text-[#A513F2]" />
                    <span className="text-xs font-medium text-[#64708B]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              asChild
              variant="outline"
              className="
                w-full rounded-xl border-[#A513F2]/20
                bg-white font-semibold text-[#8B20C5]
                hover:border-[#A513F2]/40 hover:bg-[#A513F2]/[0.05]
                hover:text-[#8B20C5]
              "
            >
              <Link href="/herramientas/stock-y-precio">
                Conocer esta herramienta
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
