"use client";

import { useEffect, useMemo, useState } from "react";
import JsBarcode from "jsbarcode";
import { cn } from "@/lib/utils";
import {
  Barcode,
  Check,
  ChevronDown,
  CirclePlus,
  Download,
  Minus,
  Package,
  Plus,
  Printer,
  Settings2,
  Tags,
  Trash2,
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

type BarcodeType = "EAN13" | "CODE128";

type LabelProduct = {
  id: string;
  name: string;
  sku: string;
  price: number;
  brand: string;
  barcodeType: BarcodeType;
  barcodeValue: string;
  quantity: number;
};

type LabelSize = "50x30" | "60x40" | "70x50" | "custom";

const initialProducts: LabelProduct[] = [
  {
    id: "1",
    name: "Camiseta básica",
    sku: "FS-000124",
    price: 49.9,
    brand: "FazSeller Store",
    barcodeType: "EAN13",
    barcodeValue: "750123456789",
    quantity: 2,
  },
  {
    id: "2",
    name: "Polo urbano negro",
    sku: "POL-NEG-M",
    price: 69.9,
    brand: "FazSeller Store",
    barcodeType: "CODE128",
    barcodeValue: "POL-NEG-M",
    quantity: 2,
  },
];

const inputClass =
  "h-10 w-full rounded-lg border border-[#E7EAF2] bg-white px-3 text-sm text-[#00051B] outline-none transition focus:border-[#1313F2] focus:ring-2 focus:ring-[#1313F2]/10";

const labelSizes: Record<
  Exclude<LabelSize, "custom">,
  { width: number; height: number; name: string }
> = {
  "50x30": {
    width: 50,
    height: 30,
    name: "50 × 30 mm",
  },
  "60x40": {
    width: 60,
    height: 40,
    name: "60 × 40 mm",
  },
  "70x50": {
    width: 70,
    height: 50,
    name: "70 × 50 mm",
  },
};

function BarcodePreview({
  value,
  type,
}: {
  value: string;
  type: BarcodeType;
}) {
  const [error, setError] = useState("");

  useEffect(() => {
    const svg = document.getElementById(
      `barcode-${type}-${value.replace(/[^a-zA-Z0-9]/g, "")}`
    ) as SVGSVGElement | null;

    if (!svg) return;

    svg.innerHTML = "";
    setError("");

    try {
      if (!value.trim()) {
        throw new Error("Código vacío");
      }

      if (type === "EAN13" && !/^\d{12,13}$/.test(value)) {
        throw new Error("EAN-13 requiere 12 o 13 dígitos");
      }

      JsBarcode(svg, value, {
        format: type,
        displayValue: true,
        font: "Arial",
        fontSize: 10,
        fontOptions: "bold",
        textMargin: 2,
        margin: 0,
        height: 32,
        width: type === "EAN13" ? 1.5 : 1.2,
        lineColor: "#000000",
        background: "#ffffff",
      });
    } catch {
      setError(
        type === "EAN13"
          ? "Código EAN-13 inválido"
          : "No se pudo generar el código"
      );
    }
  }, [value, type]);

  const svgId = `barcode-${type}-${value.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div className="flex min-h-[52px] w-full items-center justify-center">
      <svg id={svgId} className="max-h-[48px] max-w-full" />

      {error && (
        <span className="text-center text-[10px] text-red-500">
          {error}
        </span>
      )}
    </div>
  );
}

export default function LabelGeneratorPage() {
  const [products, setProducts] =
    useState<LabelProduct[]>(initialProducts);

  const [labelSize, setLabelSize] = useState<LabelSize>("50x30");
  const [customWidth, setCustomWidth] = useState(50);
  const [customHeight, setCustomHeight] = useState(30);

  const [showName, setShowName] = useState(true);
  const [showPrice, setShowPrice] = useState(true);
  const [showSku, setShowSku] = useState(true);
  const [showBrand, setShowBrand] = useState(false);

  const [currency, setCurrency] = useState("S/");

  const [newProduct, setNewProduct] = useState({
    name: "",
    sku: "",
    price: "",
    brand: "",
    barcodeType: "CODE128" as BarcodeType,
    barcodeValue: "",
    quantity: 1,
  });

  const [showProductForm, setShowProductForm] = useState(false);

  const dimensions = useMemo(() => {
    if (labelSize === "custom") {
      return {
        width: customWidth,
        height: customHeight,
      };
    }

    return labelSizes[labelSize];
  }, [labelSize, customWidth, customHeight]);

  const selectedLabels = useMemo(
    () =>
      products
        .filter((product) => product.quantity > 0)
        .flatMap((product) =>
          Array.from({ length: product.quantity }, (_, index) => ({
            ...product,
            labelIndex: index,
          }))
        ),
    [products]
  );

  const totalLabels = selectedLabels.length;

  function updateProduct(
    id: string,
    field: keyof LabelProduct,
    value: string | number | BarcodeType
  ) {
    setProducts((current) =>
      current.map((product) =>
        product.id === id
          ? { ...product, [field]: value }
          : product
      )
    );
  }

  function addProduct() {
    if (!newProduct.name.trim()) return;
    if (!newProduct.sku.trim()) return;
    if (!newProduct.barcodeValue.trim()) return;

    if (
      newProduct.barcodeType === "EAN13" &&
      !/^\d{12,13}$/.test(newProduct.barcodeValue)
    ) {
      alert("El código EAN-13 debe contener 12 o 13 dígitos.");
      return;
    }

    setProducts((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name: newProduct.name,
        sku: newProduct.sku,
        price: Number(newProduct.price) || 0,
        brand: newProduct.brand,
        barcodeType: newProduct.barcodeType,
        barcodeValue: newProduct.barcodeValue,
        quantity: newProduct.quantity,
      },
    ]);

    setNewProduct({
      name: "",
      sku: "",
      price: "",
      brand: "",
      barcodeType: "CODE128",
      barcodeValue: "",
      quantity: 1,
    });

    setShowProductForm(false);
  }

  function removeProduct(id: string) {
    setProducts((current) =>
      current.filter((product) => product.id !== id)
    );
  }

  function updateQuantity(id: string, quantity: number) {
    updateProduct(id, "quantity", Math.max(0, quantity));
  }

  function printLabels() {
    if (totalLabels === 0) {
      alert("Agrega al menos una etiqueta para imprimir.");
      return;
    }

    const invalidProduct = selectedLabels.find(
      (product) =>
        !product.barcodeValue.trim() ||
        (product.barcodeType === "EAN13" &&
          !/^\d{12,13}$/.test(product.barcodeValue))
    );

    if (invalidProduct) {
      alert(
        `Revisa el código de barras de ${invalidProduct.name}.`
      );
      return;
    }

    window.print();
  }

  const labelStyle = {
    width: `${dimensions.width}mm`,
    height: `${dimensions.height}mm`,
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="grid size-10 place-items-center rounded-xl bg-[#1313F2]/[0.08]">
              <Tags className="size-5 text-[#1313F2]" />
            </div>

            <Badge
              variant="secondary"
              className="bg-[#E8EBFF] text-[#1313F2]"
            >
              Herramienta
            </Badge>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#00051B]">
            Generador de etiquetas
          </h1>

          <p className="mt-1 text-sm text-[#64708B]">
            Diseña, personaliza e imprime etiquetas para tus productos.
          </p>
        </div>

        <Button
          onClick={printLabels}
          className="h-11 rounded-xl bg-[#1313F2] px-5 font-semibold text-white hover:bg-[#04106F]"
        >
          <Printer className="mr-2 size-4" />
          Imprimir etiquetas
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border-[#E7EAF2] bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid size-10 place-items-center rounded-xl bg-[#1313F2]/[0.08]">
              <Package className="size-5 text-[#1313F2]" />
            </div>

            <div>
              <p className="text-xs text-[#64708B]">
                Productos seleccionados
              </p>
              <p className="text-xl font-bold text-[#00051B]">
                {products.filter((p) => p.quantity > 0).length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-[#E7EAF2] bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid size-10 place-items-center rounded-xl bg-[#15966A]/[0.09]">
              <Tags className="size-5 text-[#15966A]" />
            </div>

            <div>
              <p className="text-xs text-[#64708B]">
                Total de etiquetas
              </p>
              <p className="text-xl font-bold text-[#00051B]">
                {totalLabels}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-[#E7EAF2] bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid size-10 place-items-center rounded-xl bg-[#D97706]/[0.09]">
              <Barcode className="size-5 text-[#D97706]" />
            </div>

            <div>
              <p className="text-xs text-[#64708B]">
                Tipos de códigos
              </p>
              <p className="text-xl font-bold text-[#00051B]">
                EAN-13 / Code 128
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contenido principal */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          {/* Productos */}
          <Card className="rounded-2xl border-[#E7EAF2] bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base text-[#00051B]">
                  Productos para etiquetar
                </CardTitle>
                <CardDescription className="mt-1 text-xs">
                  Selecciona productos y define cuántas etiquetas necesitas.
                </CardDescription>
              </div>

              <Button
                size="sm"
                onClick={() => setShowProductForm(!showProductForm)}
                className="rounded-lg bg-[#1313F2] hover:bg-[#04106F]"
              >
                <Plus className="mr-1 size-4" />
                Agregar
              </Button>
            </CardHeader>

            <CardContent className="space-y-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="rounded-xl border border-[#E7EAF2] p-4 transition hover:border-[#1313F2]/20"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F3F5FA]">
                      <Package className="size-5 text-[#64708B]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#00051B]">
                        {product.name}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[#8992A8]">
                          SKU: {product.sku}
                        </span>

                        <Badge
                          variant="outline"
                          className={
                            product.barcodeType === "EAN13"
                              ? "border-[#1313F2]/20 bg-[#1313F2]/[0.05] text-[#1313F2]"
                              : "border-[#A513F2]/20 bg-[#A513F2]/[0.05] text-[#8B20C5]"
                          }
                        >
                          {product.barcodeType === "EAN13"
                            ? "EAN-13"
                            : "Code 128"}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-sm font-semibold text-[#00051B]">
                        {currency} {product.price.toFixed(2)}
                      </div>

                      <div className="flex items-center gap-1 rounded-lg border border-[#E7EAF2] p-1">
                        <button
                          type="button"
                          aria-label="Disminuir cantidad"
                          onClick={() =>
                            updateQuantity(
                              product.id,
                              product.quantity - 1
                            )
                          }
                          className="grid size-7 place-items-center rounded-md text-[#64708B] hover:bg-[#F3F5FA]"
                        >
                          <Minus className="size-3.5" />
                        </button>

                        <span className="w-7 text-center text-sm font-semibold text-[#00051B]">
                          {product.quantity}
                        </span>

                        <button
                          type="button"
                          aria-label="Aumentar cantidad"
                          onClick={() =>
                            updateQuantity(
                              product.id,
                              product.quantity + 1
                            )
                          }
                          className="grid size-7 place-items-center rounded-md text-[#64708B] hover:bg-[#F3F5FA]"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Eliminar ${product.name}`}
                        onClick={() => removeProduct(product.id)}
                        className="grid size-8 place-items-center rounded-lg text-[#8992A8] transition hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#64708B]">
                        Tipo de código
                      </label>

                      <select
                        className={inputClass}
                        value={product.barcodeType}
                        onChange={(e) => {
                          const type = e.target.value as BarcodeType;

                          updateProduct(
                            product.id,
                            "barcodeType",
                            type
                          );

                          if (type === "CODE128") {
                            updateProduct(
                              product.id,
                              "barcodeValue",
                              product.sku
                            );
                          }
                        }}
                      >
                        <option value="EAN13">EAN-13</option>
                        <option value="CODE128">Code 128</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#64708B]">
                        Valor del código
                      </label>

                      <input
                        className={inputClass}
                        value={product.barcodeValue}
                        onChange={(e) =>
                          updateProduct(
                            product.id,
                            "barcodeValue",
                            e.target.value
                          )
                        }
                        placeholder={
                          product.barcodeType === "EAN13"
                            ? "12 o 13 dígitos"
                            : "SKU o código interno"
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}

              {products.length === 0 && (
                <div className="rounded-xl border border-dashed border-[#D9DEEA] py-10 text-center">
                  <Package className="mx-auto size-8 text-[#AAB1C0]" />
                  <p className="mt-3 text-sm font-semibold text-[#00051B]">
                    No hay productos seleccionados
                  </p>
                  <p className="mt-1 text-xs text-[#8992A8]">
                    Agrega un producto para comenzar.
                  </p>
                </div>
              )}

              {/* Formulario manual */}
              {showProductForm && (
                <div className="rounded-xl border border-[#1313F2]/20 bg-[#F8F9FF] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#00051B]">
                      Nuevo producto
                    </h3>

                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="text-xs text-[#64708B] hover:text-[#1313F2]"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        Nombre del producto *
                      </label>

                      <input
                        className={inputClass}
                        value={newProduct.name}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            name: e.target.value,
                          })
                        }
                        placeholder="Ej. Polo básico blanco"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        SKU *
                      </label>

                      <input
                        className={inputClass}
                        value={newProduct.sku}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            sku: e.target.value,
                          })
                        }
                        placeholder="POL-BLA-M"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        Precio
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={inputClass}
                        value={newProduct.price}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            price: e.target.value,
                          })
                        }
                        placeholder="49.90"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        Marca
                      </label>

                      <input
                        className={inputClass}
                        value={newProduct.brand}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            brand: e.target.value,
                          })
                        }
                        placeholder="Mi marca"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        Tipo de código
                      </label>

                      <select
                        className={inputClass}
                        value={newProduct.barcodeType}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            barcodeType: e.target.value as BarcodeType,
                          })
                        }
                      >
                        <option value="CODE128">Code 128</option>
                        <option value="EAN13">EAN-13</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        Código de barras *
                      </label>

                      <input
                        className={inputClass}
                        value={newProduct.barcodeValue}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            barcodeValue: e.target.value,
                          })
                        }
                        placeholder={
                          newProduct.barcodeType === "EAN13"
                            ? "12 o 13 dígitos"
                            : "Ej. POL-BLA-M"
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#64708B]">
                        Cantidad de etiquetas
                      </label>

                      <input
                        type="number"
                        min="1"
                        className={inputClass}
                        value={newProduct.quantity}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            quantity: Math.max(
                              1,
                              Number(e.target.value)
                            ),
                          })
                        }
                      />
                    </div>
                  </div>

                  <Button
                    onClick={addProduct}
                    className="mt-4 w-full rounded-lg bg-[#1313F2] hover:bg-[#04106F]"
                  >
                    <CirclePlus className="mr-2 size-4" />
                    Agregar producto
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Diseño de etiqueta */}
          <Card className="rounded-2xl border-[#E7EAF2] bg-white shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="grid size-9 place-items-center rounded-lg bg-[#1313F2]/[0.08]">
                  <Settings2 className="size-4 text-[#1313F2]" />
                </div>

                <div>
                  <CardTitle className="text-base text-[#00051B]">
                    Diseño de etiquetas
                  </CardTitle>

                  <CardDescription className="mt-1 text-xs">
                    Personaliza el formato y la información visible.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#00051B]">
                  Tamaño de etiqueta
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    Object.keys(labelSizes) as Array<
                      Exclude<LabelSize, "custom">
                    >
                  ).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setLabelSize(size)}
                      className={cn(
                        "rounded-xl border p-3 text-center transition",
                        labelSize === size
                          ? "border-[#1313F2] bg-[#1313F2]/[0.05] text-[#1313F2]"
                          : "border-[#E7EAF2] text-[#64708B] hover:border-[#1313F2]/30"
                      )}
                    >
                      <p className="text-sm font-bold">
                        {labelSizes[size].name}
                      </p>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setLabelSize("custom")}
                    className={cn(
                      "col-span-2 rounded-xl border p-3 text-center transition sm:col-span-4",
                      labelSize === "custom"
                        ? "border-[#1313F2] bg-[#1313F2]/[0.05] text-[#1313F2]"
                        : "border-[#E7EAF2] text-[#64708B] hover:border-[#1313F2]/30"
                    )}
                  >
                    <p className="text-sm font-bold">
                      Tamaño personalizado
                    </p>
                  </button>
                </div>
              </div>

              {labelSize === "custom" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64708B]">
                      Ancho (mm)
                    </label>

                    <input
                      type="number"
                      min="20"
                      max="150"
                      className={inputClass}
                      value={customWidth}
                      onChange={(e) =>
                        setCustomWidth(
                          Math.max(20, Number(e.target.value))
                        )
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64708B]">
                      Alto (mm)
                    </label>

                    <input
                      type="number"
                      min="15"
                      max="150"
                      className={inputClass}
                      value={customHeight}
                      onChange={(e) =>
                        setCustomHeight(
                          Math.max(15, Number(e.target.value))
                        )
                      }
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#00051B]">
                  Información visible
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      label: "Nombre del producto",
                      value: showName,
                      change: setShowName,
                    },
                    {
                      label: "Precio de venta",
                      value: showPrice,
                      change: setShowPrice,
                    },
                    {
                      label: "SKU",
                      value: showSku,
                      change: setShowSku,
                    },
                    {
                      label: "Marca",
                      value: showBrand,
                      change: setShowBrand,
                    },
                  ].map((option) => (
                    <label
                      key={option.label}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E7EAF2] p-3"
                    >
                      <input
                        type="checkbox"
                        checked={option.value}
                        onChange={(e) =>
                          option.change(e.target.checked)
                        }
                        className="size-4 accent-[#1313F2]"
                      />

                      <span className="text-xs font-medium text-[#64708B]">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#00051B]">
                  Moneda
                </label>

                <select
                  className={inputClass}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="S/">Soles (S/)</option>
                  <option value="$">Dólares ($)</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Vista previa */}
        <div className="space-y-5 xl:sticky xl:top-5">
          <Card className="overflow-hidden rounded-2xl border-[#E7EAF2] bg-white shadow-sm">
            <CardHeader className="border-b border-[#E7EAF2]">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base text-[#00051B]">
                    Vista previa
                  </CardTitle>

                  <CardDescription className="mt-1 text-xs">
                    Así se imprimirán tus etiquetas.
                  </CardDescription>
                </div>

                <Badge className="bg-[#15966A]/[0.09] text-[#15966A] hover:bg-[#15966A]/[0.09]">
                  <Check className="mr-1 size-3" />
                  En vivo
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 p-4">
              <div className="rounded-xl border border-dashed border-[#D9DEEA] bg-[#F3F5FA] p-4">
                {selectedLabels.length > 0 ? (
                  <div className="flex flex-wrap justify-center gap-3">
                    {selectedLabels.slice(0, 6).map((product, index) => (
                      <div
                        key={`${product.id}-${index}`}
                        className="label-preview flex shrink-0 flex-col items-center justify-between overflow-hidden rounded-sm border border-[#D9DEEA] bg-white p-[2mm] text-center text-black shadow-sm"
                        style={labelStyle}
                      >
                        {showBrand && (
                          <p className="w-full truncate text-[7px] font-medium text-gray-500">
                            {product.brand}
                          </p>
                        )}

                        {showName && (
                          <p className="w-full truncate text-[9px] font-bold leading-tight">
                            {product.name}
                          </p>
                        )}

                        {showPrice && (
                          <p className="text-[12px] font-bold">
                            {currency} {product.price.toFixed(2)}
                          </p>
                        )}

                        <div className="w-full">
                          <BarcodePreview
                            value={product.barcodeValue}
                            type={product.barcodeType}
                          />
                        </div>

                        {showSku && (
                          <p className="w-full truncate text-[7px] text-gray-600">
                            {product.sku}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <Barcode className="mx-auto size-8 text-[#AAB1C0]" />
                    <p className="mt-2 text-sm font-medium text-[#64708B]">
                      Sin etiquetas para mostrar
                    </p>
                  </div>
                )}
              </div>

              {totalLabels > 6 && (
                <p className="text-center text-xs text-[#64708B]">
                  Mostrando 6 de {totalLabels} etiquetas.
                </p>
              )}

              <div className="rounded-xl bg-[#F8F9FC] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64708B]">
                    Tamaño seleccionado
                  </span>

                  <span className="font-semibold text-[#00051B]">
                    {dimensions.width} × {dimensions.height} mm
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-[#64708B]">
                    Etiquetas a imprimir
                  </span>

                  <span className="font-semibold text-[#00051B]">
                    {totalLabels}
                  </span>
                </div>
              </div>

              <Button
                onClick={printLabels}
                disabled={totalLabels === 0}
                className="h-11 w-full rounded-xl bg-[#1313F2] font-semibold text-white hover:bg-[#04106F]"
              >
                <Printer className="mr-2 size-4" />
                Imprimir / Guardar PDF
              </Button>

              <p className="text-center text-[11px] leading-relaxed text-[#8992A8]">
                En la ventana de impresión puedes seleccionar tu impresora
                o guardar el documento como PDF.
              </p>
            </CardContent>
          </Card>

          {/* Información */}
          <Card className="rounded-2xl border-[#1313F2]/10 bg-[#F8F9FF] shadow-none">
            <CardContent className="flex gap-3 p-4">
              <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#1313F2]/[0.08]">
                <Barcode className="size-4 text-[#1313F2]" />
              </div>

              <div>
                <p className="text-xs font-bold text-[#00051B]">
                  Tipos de códigos disponibles
                </p>

                <p className="mt-1 text-xs leading-relaxed text-[#64708B]">
                  EAN-13 para códigos comerciales y Code 128 para SKU,
                  referencias internas y códigos alfanuméricos.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Área exclusiva de impresión */}
      <div id="print-area" className="hidden">
        <div className="print-labels">
          {selectedLabels.map((product, index) => (
            <div
              key={`${product.id}-${index}`}
              className="print-label"
              style={labelStyle}
            >
              {showBrand && product.brand && (
                <p className="print-brand">{product.brand}</p>
              )}

              {showName && (
                <p className="print-name">{product.name}</p>
              )}

              {showPrice && (
                <p className="print-price">
                  {currency} {product.price.toFixed(2)}
                </p>
              )}

              <div className="print-barcode">
                <BarcodePreview
                  value={product.barcodeValue}
                  type={product.barcodeType}
                />
              </div>

              {showSku && (
                <p className="print-sku">{product.sku}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        @media screen {
          #print-area {
            display: none !important;
          }
        }

        @media print {
          @page {
            margin: 8mm;
          }

          body {
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          #print-area,
          #print-area * {
            visibility: visible !important;
          }

          #print-area {
            display: block !important;
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            background: white !important;
          }

          .print-labels {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: flex-start !important;
            gap: 2mm !important;
          }

          .print-label {
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: space-between !important;
            overflow: hidden !important;
            padding: 2mm !important;
            border: 0.2mm solid #ddd !important;
            background: white !important;
            color: black !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .print-brand {
            width: 100%;
            overflow: hidden;
            color: #555;
            font-size: 7px;
            text-align: center;
            white-space: nowrap;
          }

          .print-name {
            width: 100%;
            overflow: hidden;
            color: black;
            font-size: 9px;
            font-weight: 700;
            text-align: center;
            white-space: nowrap;
          }

          .print-price {
            color: black;
            font-size: 12px;
            font-weight: 700;
          }

          .print-barcode {
            display: flex;
            width: 100%;
            justify-content: center;
          }

          .print-barcode svg {
            display: block;
            max-width: 100%;
            max-height: 12mm;
          }

          .print-sku {
            width: 100%;
            overflow: hidden;
            color: #333;
            font-size: 7px;
            text-align: center;
            white-space: nowrap;
          }
        }
      `}</style>
    </div>
  );
}
