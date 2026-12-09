"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Eye,
  Search,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SaleStatus = "Completada" | "Pendiente" | "Anulada";

type Sale = {
  id: string;
  number: string;
  customer: string;
  date: string;
  time: string;
  items: number;
  payment: string;
  total: number;
  status: SaleStatus;
};

const sales: Sale[] = [
  {
    id: "1",
    number: "VTA-000128",
    customer: "María Fernández",
    date: "30 nov. 2026",
    time: "15:42",
    items: 3,
    payment: "Yape",
    total: 459.9,
    status: "Completada",
  },
  {
    id: "2",
    number: "VTA-000127",
    customer: "Carlos Mendoza",
    date: "30 nov. 2026",
    time: "14:18",
    items: 1,
    payment: "Efectivo",
    total: 129.9,
    status: "Completada",
  },
  {
    id: "3",
    number: "VTA-000126",
    customer: "Cliente general",
    date: "30 nov. 2026",
    time: "12:05",
    items: 2,
    payment: "Tarjeta",
    total: 289.0,
    status: "Pendiente",
  },
  {
    id: "4",
    number: "VTA-000125",
    customer: "Lucía Torres",
    date: "29 nov. 2026",
    time: "18:30",
    items: 4,
    payment: "Transferencia",
    total: 785.5,
    status: "Completada",
  },
  {
    id: "5",
    number: "VTA-000124",
    customer: "Jorge Ramírez",
    date: "29 nov. 2026",
    time: "11:12",
    items: 1,
    payment: "Efectivo",
    total: 89.9,
    status: "Anulada",
  },
];

const money = (value: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);

const statusStyles: Record<SaleStatus, string> = {
  Completada: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Pendiente: "border-amber-200 bg-amber-50 text-amber-700",
  Anulada: "border-red-200 bg-red-50 text-red-700",
};

export function SalesList() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todas");

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const matchesQuery = [
        sale.number,
        sale.customer,
        sale.payment,
      ].some((value) => value.toLowerCase().includes(query.toLowerCase()));

      const matchesFilter = filter === "Todas" || sale.status === filter;

      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  const completed = sales.filter((sale) => sale.status === "Completada");
  const totalRevenue = completed.reduce((sum, sale) => sum + sale.total, 0);

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Ventas de hoy"
          value={money(878.8)}
          detail="5 operaciones registradas"
          icon={ShoppingBag}
          trend="+12.8%"
        />
        <SummaryCard
          title="Ingresos del mes"
          value={money(totalRevenue)}
          detail="Ventas completadas"
          icon={Wallet}
          trend="+8.4%"
        />
        <SummaryCard
          title="Ticket promedio"
          value={money(291.6)}
          detail="Por venta completada"
          icon={CircleDollarSign}
        />
        <SummaryCard
          title="Ventas pendientes"
          value="1"
          detail={money(289)}
          icon={Clock3}
        />
      </div>

      {/* Tabla */}
      <Card className="overflow-hidden border-border/70 shadow-sm">
        <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">Historial de ventas</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulta y administra las operaciones de tu negocio.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="gap-2">
              <CalendarDays className="h-4 w-4" />
              Este mes
              <ChevronDown className="h-4 w-4 opacity-60" />
            </Button>
            <Button variant="outline" className="gap-2">
              <ArrowDownToLine className="h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por venta, cliente o pago..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-muted/60 p-1">
            {["Todas", "Completada", "Pendiente", "Anulada"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  filter === item
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-y bg-muted/30 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">N.º de venta</th>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Productos</th>
                <th className="px-5 py-3 font-medium">Método de pago</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="transition hover:bg-muted/30">
                  <td className="px-5 py-4 font-medium">{sale.number}</td>
                  <td className="px-5 py-4">{sale.customer}</td>
                  <td className="px-5 py-4">
                    <div>{sale.date}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {sale.time}
                    </div>
                  </td>
                  <td className="px-5 py-4">{sale.items} artículos</td>
                  <td className="px-5 py-4">{sale.payment}</td>
                  <td className="px-5 py-4 text-right font-semibold tabular-nums">
                    {money(sale.total)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant="outline"
                      className={statusStyles[sale.status]}
                    >
                      {sale.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Ver venta ${sale.number}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}

              {filteredSales.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    No se encontraron ventas con esos criterios.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Mostrando {filteredSales.length} de {sales.length} ventas</span>
          <span>Los importes se muestran en soles (PEN).</span>
        </div>
      </Card>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  detail,
  icon: Icon,
  trend,
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ElementType;
  trend?: string;
}) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{title}</p>
          <div className="rounded-lg bg-[#1313F2]/[0.08] p-2 text-[#1313F2]">
            <Icon className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{detail}</span>
          {trend && (
            <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600">
              <TrendingUp className="h-3 w-3" />
              {trend}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}