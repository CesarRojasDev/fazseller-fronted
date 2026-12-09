"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  Package,
  Search,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type PurchaseStatus = "Recibida" | "Pendiente" | "Anulada";
type PaymentStatus = "Pagada" | "Parcial" | "Pendiente";

type Purchase = {
  id: string;
  number: string;
  supplier: string;
  document: string;
  date: string;
  items: number;
  total: number;
  paid: number;
  status: PurchaseStatus;
  paymentStatus: PaymentStatus;
};

const purchases: Purchase[] = [
  {
    id: "1",
    number: "CMP-000128",
    supplier: "Distribuidora Tech Perú",
    document: "F001-002581",
    date: "30 nov. 2026",
    items: 8,
    total: 4250,
    paid: 4250,
    status: "Recibida",
    paymentStatus: "Pagada",
  },
  {
    id: "2",
    number: "CMP-000127",
    supplier: "Importaciones del Norte",
    document: "F002-001428",
    date: "29 nov. 2026",
    items: 12,
    total: 6800,
    paid: 3000,
    status: "Recibida",
    paymentStatus: "Parcial",
  },
  {
    id: "3",
    number: "CMP-000126",
    supplier: "Comercializadora Global",
    document: "B001-000892",
    date: "28 nov. 2026",
    items: 5,
    total: 1250,
    paid: 0,
    status: "Pendiente",
    paymentStatus: "Pendiente",
  },
  {
    id: "4",
    number: "CMP-000125",
    supplier: "Distribuidora Tech Perú",
    document: "F001-002540",
    date: "25 nov. 2026",
    items: 6,
    total: 2890,
    paid: 2890,
    status: "Recibida",
    paymentStatus: "Pagada",
  },
  {
    id: "5",
    number: "CMP-000124",
    supplier: "Accesorios y Más SAC",
    document: "F003-000315",
    date: "22 nov. 2026",
    items: 3,
    total: 780,
    paid: 0,
    status: "Anulada",
    paymentStatus: "Pendiente",
  },
];

const money = (value: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);

const statusStyles: Record<PurchaseStatus, string> = {
  Recibida: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Pendiente: "border-amber-200 bg-amber-50 text-amber-700",
  Anulada: "border-red-200 bg-red-50 text-red-700",
};

const paymentStyles: Record<PaymentStatus, string> = {
  Pagada: "text-emerald-700",
  Parcial: "text-amber-700",
  Pendiente: "text-red-600",
};

export function PurchasesList() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todas");

  const filteredPurchases = useMemo(() => {
    return purchases.filter((purchase) => {
      const matchesQuery = [
        purchase.number,
        purchase.supplier,
        purchase.document,
      ].some((value) => value.toLowerCase().includes(query.toLowerCase()));

      const matchesFilter =
        filter === "Todas" ||
        (filter === "Recibidas" && purchase.status === "Recibida") ||
        (filter === "Pendientes" && purchase.status === "Pendiente") ||
        (filter === "Anuladas" && purchase.status === "Anulada");

      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  const validPurchases = purchases.filter(
    (purchase) => purchase.status !== "Anulada",
  );

  const totalPurchased = validPurchases.reduce(
    (sum, purchase) => sum + purchase.total,
    0,
  );

  const totalPaid = validPurchases.reduce(
    (sum, purchase) => sum + purchase.paid,
    0,
  );

  const pendingPayment = totalPurchased - totalPaid;

  return (
    <div className="space-y-6">
      {/* Indicadores */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Compras del mes"
          value={money(totalPurchased)}
          detail={`${validPurchases.length} operaciones registradas`}
          icon={ShoppingCart}
        />
        <SummaryCard
          title="Total pagado"
          value={money(totalPaid)}
          detail="Pagos realizados a proveedores"
          icon={Wallet}
        />
        <SummaryCard
          title="Por pagar"
          value={money(pendingPayment)}
          detail="Saldo pendiente de pago"
          icon={Clock3}
          warning
        />
        <SummaryCard
          title="Productos adquiridos"
          value={String(
            validPurchases.reduce((sum, purchase) => sum + purchase.items, 0),
          )}
          detail="Unidades registradas en compras"
          icon={Package}
        />
      </div>

      {/* Listado */}
      <Card className="overflow-hidden border-border/70 shadow-sm">
        <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">
              Historial de compras
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulta tus compras y mantén tus pagos bajo control.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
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
              placeholder="Buscar compra, proveedor o documento..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-muted/60 p-1">
            {["Todas", "Recibidas", "Pendientes", "Anuladas"].map((item) => (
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
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-y bg-muted/30 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">N.º de compra</th>
                <th className="px-5 py-3 font-medium">Proveedor</th>
                <th className="px-5 py-3 font-medium">Documento</th>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Productos</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Pago</th>
                <th className="px-5 py-3 font-medium">Recepción</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filteredPurchases.map((purchase) => (
                <tr key={purchase.id} className="transition hover:bg-muted/30">
                  <td className="px-5 py-4 font-medium">
                    {purchase.number}
                  </td>
                  <td className="px-5 py-4">{purchase.supplier}</td>
                  <td className="px-5 py-4 text-muted-foreground">
                    {purchase.document}
                  </td>
                  <td className="px-5 py-4">{purchase.date}</td>
                  <td className="px-5 py-4">
                    {purchase.items} unidades
                  </td>
                  <td className="px-5 py-4 text-right font-semibold tabular-nums">
                    {money(purchase.total)}
                    <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                      Pagado: {money(purchase.paid)}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <div className={`font-medium ${paymentStyles[purchase.paymentStatus]}`}>
                      {purchase.paymentStatus}
                    </div>
                    {purchase.total - purchase.paid > 0 &&
                      purchase.status !== "Anulada" && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Debe {money(purchase.total - purchase.paid)}
                        </p>
                      )}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant="outline"
                      className={statusStyles[purchase.status]}
                    >
                      {purchase.status}
                    </Badge>
                  </td>
                </tr>
              ))}

              {filteredPurchases.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    No se encontraron compras con esos criterios.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span>
            Mostrando {filteredPurchases.length} de {purchases.length} compras
          </span>
          <span>Importes expresados en soles (PEN).</span>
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
  warning,
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ElementType;
  warning?: boolean;
}) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{title}</p>
          <div
            className={`rounded-lg p-2 ${
              warning
                ? "bg-amber-50 text-amber-700"
                : "bg-[#1313F2]/[0.08] text-[#1313F2]"
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}