
"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Hash,
  Layers3,
  Package,
  RotateCcw,
  Sparkles,
  Tag,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const MAX = 500;

const clean = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const parse = (value: string) => [
  ...new Set(value.split(",").map(clean).filter(Boolean)),
];

const separators = [
  { label: "Guion", value: "-", example: "POLO-AZL-M" },
  { label: "Guion bajo", value: "_", example: "POLO_AZL_M" },
  { label: "Sin separador", value: "", example: "POLOAZLM" },
];

export function SkuGenerator() {
  const [prefix, setPrefix] = useState("POLO");
  const [colors, setColors] = useState("AZL, NGR, BLC");
  const [sizes, setSizes] = useState("S, M, L");
  const [separator, setSeparator] = useState("-");
  const [copied, setCopied] = useState(false);

  const parsedColors = useMemo(() => parse(colors), [colors]);
  const parsedSizes = useMemo(() => parse(sizes), [sizes]);

  const skus = useMemo(() => {
    const productPrefix = clean(prefix);

    if (!productPrefix) return [];

    const colorVariants = parsedColors.length ? parsedColors : [""];
    const sizeVariants = parsedSizes.length ? parsedSizes : [""];

    const result: string[] = [];

    for (const color of colorVariants) {
      for (const size of sizeVariants) {
        result.push(
          [productPrefix, color, size].filter(Boolean).join(separator),
        );

        if (result.length >= MAX) return result;
      }
    }

    return result;
  }, [prefix, parsedColors, parsedSizes, separator]);

  const totalPossible =
    (clean(prefix) ? 1 : 0) *
    Math.max(parsedColors.length, 1) *
    Math.max(parsedSizes.length, 1);

  const preview = skus[0] ?? "POLO-AZL-M";
  const isLimited = totalPossible > MAX;

  async function copySkus() {
    if (!skus.length) return;

    try {
      await navigator.clipboard.writeText(skus.join("\n"));
      setCopied(true);
      toast.success(`${skus.length} SKU copiados correctamente`);

      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("No se pudieron copiar los códigos.");
    }
  }

  function downloadCsv() {
    if (!skus.length) return;

    const csv = [
      "sku",
      ...skus.map((sku) => `"${sku.replace(/"/g, '""')}"`),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "fazseller-skus.csv";
    link.click();

    URL.revokeObjectURL(url);
    toast.success("Archivo CSV descargado");
  }

  function reset() {
    setPrefix("POLO");
    setColors("AZL, NGR, BLC");
    setSizes("S, M, L");
    setSeparator("-");
    toast.success("Configuración restablecida");
  }

  return (
    <div className="space-y-6">
      {/* Resumen superior */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Hash}
          label="SKU generados"
          value={String(skus.length)}
          description="Códigos disponibles"
        />
        <StatCard
          icon={Layers3}
          label="Combinaciones"
          value={String(totalPossible)}
          description="Según tus variantes"
        />
        <StatCard
          icon={Package}
          label="Límite de generación"
          value="500"
          description="Códigos por generación"
        />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Configuración */}
        <div className="space-y-5">
          <Card className="border-border/70 shadow-sm">
            <div className="border-b p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1313F2]/[0.08] text-[#1313F2]">
                  <WandSparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold">Configura tu SKU</h2>
                  <p className="text-sm text-muted-foreground">
                    Define cómo quieres identificar tus productos.
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="space-y-5 p-5">
              {/* Prefijo */}
              <div className="space-y-2">
                <Label htmlFor="sku-prefix">
                  Prefijo del producto
                  <span className="ml-1 text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="sku-prefix"
                    value={prefix}
                    onChange={(event) => setPrefix(event.target.value)}
                    placeholder="Ej. POLO, GORRA, ZAPA"
                    className="h-11 pl-9 font-medium uppercase"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Identifica la familia o tipo de producto.
                </p>
              </div>

              {/* Colores */}
              <div className="space-y-2">
                <Label htmlFor="sku-colors">Colores o variantes</Label>
                <Input
                  id="sku-colors"
                  value={colors}
                  onChange={(event) => setColors(event.target.value)}
                  placeholder="AZL, NGR, BLC"
                  className="h-11"
                />
                <div className="flex flex-wrap gap-1.5">
                  {parsedColors.map((color) => (
                    <Badge
                      key={color}
                      variant="secondary"
                      className="font-mono text-xs"
                    >
                      {color}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Separa cada variante con una coma. Ejemplo: AZL, NGR, BLC.
                </p>
              </div>

              {/* Tallas */}
              <div className="space-y-2">
                <Label htmlFor="sku-sizes">Tallas o presentaciones</Label>
                <Input
                  id="sku-sizes"
                  value={sizes}
                  onChange={(event) => setSizes(event.target.value)}
                  placeholder="S, M, L, XL"
                  className="h-11"
                />
                <div className="flex flex-wrap gap-1.5">
                  {parsedSizes.map((size) => (
                    <Badge
                      key={size}
                      variant="secondary"
                      className="font-mono text-xs"
                    >
                      {size}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Puedes usar tallas, capacidades, modelos u otras variantes.
                </p>
              </div>

              {/* Separador */}
              <div className="space-y-3">
                <Label>Separador de códigos</Label>
                <div className="grid grid-cols-3 gap-2">
                  {separators.map((item) => {
                    const active = separator === item.value;

                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setSeparator(item.value)}
                        className={`rounded-xl border p-3 text-center transition ${
                          active
                            ? "border-[#1313F2] bg-[#1313F2]/[0.05] ring-1 ring-[#1313F2]"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        <p
                          className={`text-lg font-bold ${
                            active ? "text-[#1313F2]" : ""
                          }`}
                        >
                          {item.value || "ABC"}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {item.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end border-t pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={reset}
                  className="text-muted-foreground"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Restablecer
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Estructura */}
          <Card className="border-border/70 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#1313F2]" />
                <h3 className="text-sm font-semibold">Estructura del código</h3>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <StructurePart
                  value={clean(prefix) || "PREFIJO"}
                  label="Producto"
                />
                {separator && (
                  <span className="font-mono text-muted-foreground">
                    {separator}
                  </span>
                )}
                <StructurePart
                  value={parsedColors[0] || "COLOR"}
                  label="Variante"
                />
                {separator && (
                  <span className="font-mono text-muted-foreground">
                    {separator}
                  </span>
                )}
                <StructurePart
                  value={parsedSizes[0] || "TALLA"}
                  label="Talla"
                />
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                El código se construye automáticamente a partir de los campos
                que configures.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Resultados */}
        <div className="space-y-5">
          <Card className="overflow-hidden border-border/70 shadow-sm">
            <div className="border-b p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold">Resultado de generación</h2>
                    <Badge className="bg-[#1313F2] hover:bg-[#1313F2]">
                      En vivo
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tus códigos se actualizan al modificar las reglas.
                  </p>
                </div>

                <div className="rounded-xl bg-[#1313F2]/[0.08] px-3 py-2 text-right">
                  <p className="text-2xl font-bold leading-none text-[#1313F2]">
                    {skus.length}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground">
                    SKU generados
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="space-y-5 p-5">
              {/* Vista previa destacada */}
              <div className="rounded-xl bg-[#0C1235] p-5 text-white">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-white/60">
                    EJEMPLO DE SKU
                  </p>
                  <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] text-white/70">
                    Vista previa
                  </span>
                </div>

                <p className="mt-4 break-all font-mono text-2xl font-bold tracking-wider">
                  {preview}
                </p>

                <div className="mt-4 flex items-center gap-2 text-xs text-white/60">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Formato aplicado correctamente
                </div>
              </div>

              {/* Acciones */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={copySkus}
                  disabled={!skus.length}
                  className="h-10"
                >
                  {copied ? (
                    <Check className="mr-2 h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="mr-2 h-4 w-4" />
                  )}
                  {copied ? "Copiados" : "Copiar todos"}
                </Button>

                <Button
                  type="button"
                  onClick={downloadCsv}
                  disabled={!skus.length}
                  className="h-10 bg-[#1313F2] hover:bg-[#1010d4]"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Descargar CSV
                </Button>
              </div>

              {/* Lista */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Códigos generados
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Vista previa de tus combinaciones.
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {skus.length} resultados
                  </span>
                </div>

                {skus.length > 0 ? (
                  <div className="max-h-[390px] overflow-y-auto rounded-xl border">
                    <div className="divide-y">
                      {skus.map((sku, index) => (
                        <div
                          key={`${sku}-${index}`}
                          className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-muted/40"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="w-7 shrink-0 text-xs tabular-nums text-muted-foreground">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <code className="truncate text-sm font-semibold">
                              {sku}
                            </code>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(sku);
                                toast.success(`${sku} copiado`);
                              } catch {
                                toast.error("No se pudo copiar el SKU.");
                              }
                            }}
                            className="shrink-0 rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                            aria-label={`Copiar ${sku}`}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed py-12 text-center">
                    <Package className="mx-auto h-8 w-8 text-muted-foreground/50" />
                    <p className="mt-3 text-sm font-medium">
                      Esperando configuración
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ingresa un prefijo para comenzar a generar tus SKU.
                    </p>
                  </div>
                )}

                {isLimited && (
                  <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    Se alcanzó el límite de 500 códigos. Se muestran las
                    primeras 500 combinaciones.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Consejo */}
          <div className="flex gap-3 rounded-xl border border-[#1313F2]/15 bg-[#1313F2]/[0.04] p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1313F2]/10 text-[#1313F2]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Consejo FazSeller</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Mantén una estructura consistente para todos tus productos.
                Un SKU claro facilita la búsqueda, el control de inventario y
                la identificación de variantes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="rounded-xl bg-[#1313F2]/[0.08] p-3 text-[#1313F2]">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight">
            {value}
          </p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function StructurePart({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="min-w-0 rounded-lg border bg-muted/30 px-3 py-2">
      <p className="break-all font-mono text-sm font-bold">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
