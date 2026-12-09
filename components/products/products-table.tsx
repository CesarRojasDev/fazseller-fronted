"use client";

import { useMemo, useState } from "react";
import { Copy, MoreHorizontal, Pencil, PackageSearch, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/common/empty-state";
import { formatPEN } from "@/lib/utils";
import type { Product } from "@/lib/mock-data";

const statusMap = {
  active: { label: "Activo", variant: "success" },
  draft: { label: "Borrador", variant: "outline" },
  out: { label: "Sin stock", variant: "destructive" },
} as const;

export function ProductsTable({ products }: { products: Product[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter((p) => (filter === "all" || p.status === filter) && (!term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)));
  }, [products, q, filter]);

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-72">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o SKU" aria-label="Buscar productos" className="pl-9" />
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="active">Activos</TabsTrigger>
            <TabsTrigger value="draft">Borradores</TabsTrigger>
            <TabsTrigger value="out">Sin stock</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={PackageSearch} title="No encontramos productos" description="Prueba con otro nombre o SKU, o cambia el filtro de estado." className="m-4 border-0 shadow-none" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Producto</TableHead><TableHead>SKU</TableHead>
              <TableHead className="text-right">Precio</TableHead><TableHead className="text-right">Stock</TableHead>
              <TableHead>Estado</TableHead><TableHead className="w-12"><span className="sr-only">Acciones</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => {
              const s = statusMap[p.status];
              return (
                <TableRow key={p.id}>
                  <TableCell><p className="font-semibold">{p.name}</p><p className="text-muted-foreground text-xs">{p.category}</p></TableCell>
                  <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                  <TableCell className="text-right font-medium">{formatPEN(p.price)}</TableCell>
                  <TableCell className="text-right">{p.stock}</TableCell>
                  <TableCell><Badge variant={s.variant}>{s.label}</Badge></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8" aria-label={`Acciones de ${p.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Pencil /> Editar</DropdownMenuItem>
                        <DropdownMenuItem><Copy /> Duplicar</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive"><Trash2 /> Eliminar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
