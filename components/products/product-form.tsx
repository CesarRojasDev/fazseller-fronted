
"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Package,
  RefreshCw,
  Save,
  Tag,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type ProductFormValues = {
  name: string;
  sku: string;
  category: string;
  description: string;
  price: number;
  cost?: number;
  stock: number;
  status: "active" | "draft" | "out";
  image: File | null;
};

export function ProductForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [stock, setStock] = useState("0");
  const [status, setStatus] = useState<"active" | "draft">("active");

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateSku = () => {
    const prefix =
      name
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 12) || "PRODUCTO";

    const suffix = Date.now().toString().slice(-6);
    setSku(`${prefix}-${suffix}`);
  };

  const handleImageChange = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen no debe superar los 5 MB.");
      return;
    }

    setError("");
    setImage(file);

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(String(reader.result));
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const numericPrice = Number(price);
  const numericCost = cost === "" ? undefined : Number(cost);
  const numericStock = Number(stock);

  const margin =
    numericCost !== undefined && numericPrice > 0
      ? ((numericPrice - numericCost) / numericPrice) * 100
      : null;

  const inventoryValue = numericPrice * numericStock;

  const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    if (!sku.trim()) {
      setError("El SKU es obligatorio.");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Ingresa un precio de venta válido.");
      return;
    }

    if (
      numericCost !== undefined &&
      (!Number.isFinite(numericCost) || numericCost < 0)
    ) {
      setError("Ingresa un costo válido.");
      return;
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setError("El stock debe ser un número entero igual o mayor a cero.");
      return;
    }

    const finalStatus =
      numericStock === 0 && status === "active" ? "out" : status;

    const values: ProductFormValues = {
      name: name.trim(),
      sku: sku.trim(),
      category: category.trim(),
      description: description.trim(),
      price: numericPrice,
      cost: numericCost,
      stock: numericStock,
      status: finalStatus,
      image,
    };

    const formData = new FormData();

    formData.append("name", values.name);
    formData.append("sku", values.sku);
    formData.append("category", values.category);
    formData.append("description", values.description);
    formData.append("price", String(values.price));
    formData.append("stock", String(values.stock));
    formData.append("status", values.status);

    if (values.cost !== undefined) {
      formData.append("cost", String(values.cost));
    }

    if (values.image) {
      formData.append("image", values.image);
    }

    try {
      setLoading(true);

      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.message || "No se pudo registrar el producto."
        );
      }

      router.push("/productos");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al registrar el producto."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleCreateProduct} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Información principal */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-5 w-5 text-primary" />
                Información del producto
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del producto *</Label>
                <Input
                  id="name"
                  placeholder="Ej. Laptop Lenovo IdeaPad 15"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU / Código *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="sku"
                      placeholder="LENOVO-001"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={generateSku}
                      title="Generar SKU"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Código único para identificar tu producto.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Categoría</Label>
                  <Input
                    id="category"
                    placeholder="Ej. Tecnología"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  placeholder="Describe las características del producto..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Precios */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Tag className="h-5 w-5 text-primary" />
                Precios e inventario
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="price">Precio de venta (S/) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Costo del producto (S/)</Label>
                  <Input
                    id="cost"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Opcional"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                  />
                </div>
              </div>

              {margin !== null && Number.isFinite(margin) && (
                <div className="rounded-lg border bg-muted/40 p-4">
                  <p className="text-sm text-muted-foreground">
                    Margen bruto estimado
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {margin.toFixed(1)}%
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Ganancia estimada: S/
                    {(numericPrice - (numericCost ?? 0)).toFixed(2)}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="stock">Stock disponible *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Cantidad de unidades disponibles para la venta.
                </p>
              </div>

              <div className="rounded-lg border bg-muted/40 p-4">
                <p className="text-sm text-muted-foreground">
                  Valor del inventario a precio de venta
                </p>
                <p className="mt-1 text-xl font-semibold">
                  S/ {Number.isFinite(inventoryValue) ? inventoryValue.toFixed(2) : "0.00"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Panel lateral */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Imagen del producto</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageChange(e.target.files?.[0])}
              />

              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Vista previa del producto"
                    className="h-52 w-full rounded-lg border object-contain"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute right-2 top-2"
                    onClick={removeImage}
                    title="Eliminar imagen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-52 w-full flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed bg-muted/20 text-muted-foreground transition hover:border-primary hover:bg-primary/5"
                >
                  <ImagePlus className="h-9 w-9" />
                  <span className="text-sm font-medium">
                    Subir imagen
                  </span>
                  <span className="text-xs">
                    PNG, JPG o WEBP · Máximo 5 MB
                  </span>
                </button>
              )}

              {image && (
                <p className="truncate text-xs text-muted-foreground">
                  {image.name}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Estado del producto</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Visibilidad</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={status === "active" ? "default" : "outline"}
                    onClick={() => setStatus("active")}
                  >
                    Activo
                  </Button>
                  <Button
                    type="button"
                    variant={status === "draft" ? "default" : "outline"}
                    onClick={() => setStatus("draft")}
                  >
                    Borrador
                  </Button>
                </div>
              </div>

              <div className="rounded-lg bg-muted/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Estado final
                  </span>
                  <Badge
                    variant={
                      numericStock === 0 && status === "active"
                        ? "destructive"
                        : status === "active"
                          ? "default"
                          : "outline"
                    }
                  >
                    {numericStock === 0 && status === "active"
                      ? "Sin stock"
                      : status === "active"
                        ? "Activo"
                        : "Borrador"}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Un producto activo sin unidades disponibles se registrará
                  como sin stock.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Producto</span>
                <span className="max-w-[170px] truncate font-medium">
                  {name || "Sin nombre"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">SKU</span>
                <span className="font-medium">{sku || "Sin SKU"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Precio</span>
                <span className="font-semibold">
                  S/ {numericPrice > 0 ? numericPrice.toFixed(2) : "0.00"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unidades</span>
                <span className="font-medium">{numericStock || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/productos")}
          disabled={loading}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Cancelar
        </Button>

        <Button type="submit" disabled={loading}>
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Guardando..." : "Guardar producto"}
        </Button>
      </div>
    </form>
  );
}
