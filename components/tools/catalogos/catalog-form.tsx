
"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Check,
  Clock,
  Mail,
  Package,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

type Product = {
  id: string;
  name: string;
  description?: string;
  sku: string;
  category: string;
  price: number;
  oldPrice?: number;
  imageUrl?: string;
};

type Recipient = {
  name: string;
  email: string;
};

type SendMode = "none" | "now" | "scheduled";

// --------------------------------------------------
// PRODUCTOS DE DEMOSTRACIÓN
// Reemplazar por los productos obtenidos de tu API.
// --------------------------------------------------

const demoProducts: Product[] = [
  {
    id: "1",
    name: "Polo clásico hombre",
    description: "Polo de algodón para hombre.",
    sku: "POL-AZL-M",
    category: "Polos",
    price: 49.9,
    oldPrice: 59.9,
  },
  {
    id: "2",
    name: "Polo básico mujer",
    description: "Polo básico de algodón.",
    sku: "POL-BLC-S",
    category: "Polos",
    price: 39.9,
  },
  {
    id: "3",
    name: "Casaca deportiva",
    description: "Casaca ligera para deporte.",
    sku: "CAS-NGR-L",
    category: "Casacas",
    price: 119.9,
  },
  {
    id: "4",
    name: "Zapatillas urbanas",
    description: "Zapatillas para uso diario.",
    sku: "ZAP-BLC-42",
    category: "Calzado",
    price: 159.9,
    oldPrice: 189.9,
  },
  {
    id: "5",
    name: "Gorra deportiva",
    description: "Gorra ajustable.",
    sku: "GOR-NGR-U",
    category: "Accesorios",
    price: 29.9,
  },
  {
    id: "6",
    name: "Mochila casual",
    description: "Mochila para uso diario.",
    sku: "MOC-GRI-U",
    category: "Accesorios",
    price: 89.9,
  },
];

// --------------------------------------------------
// COMPONENTE
// --------------------------------------------------

export function CatalogForm() {
  const router = useRouter();

  // Información general
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [website, setWebsite] = useState("");

  // Productos
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  // Destinatarios
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");

  // Programación
  const [sendMode, setSendMode] = useState<SendMode>("none");
  const [scheduledAt, setScheduledAt] = useState("");

  // Estado
  const [loading, setLoading] = useState(false);

  // --------------------------------------------------
  // PRODUCTOS FILTRADOS
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return demoProducts.filter((product) => {
      return (
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }, [search]);

  // --------------------------------------------------
  // AGRUPAR PRODUCTOS POR CATEGORÍA
  // --------------------------------------------------

  const productsByCategory = useMemo(() => {
    return filteredProducts.reduce<Record<string, Product[]>>(
      (groups, product) => {
        const category = product.category || "Sin categoría";

        if (!groups[category]) {
          groups[category] = [];
        }

        groups[category].push(product);

        return groups;
      },
      {}
    );
  }, [filteredProducts]);

  // --------------------------------------------------
  // PRODUCTOS SELECCIONADOS
  // --------------------------------------------------

  const selectedProducts = useMemo(() => {
    return demoProducts.filter((product) =>
      selected.includes(product.id)
    );
  }, [selected]);

  const total = selectedProducts.reduce(
    (sum, product) => sum + product.price,
    0
  );

  const availableCategories = Object.keys(productsByCategory);

  // --------------------------------------------------
  // FECHA MÍNIMA PARA PROGRAMAR
  // --------------------------------------------------

  const minimumDate = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

  // --------------------------------------------------
  // SELECCIÓN DE PRODUCTOS
  // --------------------------------------------------

  function toggleProduct(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleCategory(category: string) {
    const categoryProducts = demoProducts
      .filter((product) => product.category === category)
      .map((product) => product.id);

    const allSelected = categoryProducts.every((id) =>
      selected.includes(id)
    );

    setSelected((current) => {
      if (allSelected) {
        return current.filter((id) => !categoryProducts.includes(id));
      }

      return Array.from(
        new Set([...current, ...categoryProducts])
      );
    });
  }

  // --------------------------------------------------
  // DESTINATARIOS
  // --------------------------------------------------

  function addRecipient() {
    const name = recipientName.trim();
    const email = recipientEmail.trim().toLowerCase();

    if (!name || !email) {
      toast.error("Completa el nombre y correo del destinatario.");
      return;
    }

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!validEmail.test(email)) {
      toast.error("Ingresa un correo electrónico válido.");
      return;
    }

    const alreadyExists = recipients.some(
      (recipient) => recipient.email.toLowerCase() === email
    );

    if (alreadyExists) {
      toast.error("Este destinatario ya está agregado.");
      return;
    }

    setRecipients((current) => [
      ...current,
      { name, email },
    ]);

    setRecipientName("");
    setRecipientEmail("");

    toast.success("Destinatario agregado.");
  }

  function removeRecipient(email: string) {
    setRecipients((current) =>
      current.filter((recipient) => recipient.email !== email)
    );
  }

  // --------------------------------------------------
  // VALIDACIONES
  // --------------------------------------------------

  function validateForm() {
    if (!title.trim()) {
      toast.error("Ingresa el título del catálogo.");
      return false;
    }

    if (selected.length === 0) {
      toast.error("Selecciona al menos un producto.");
      return false;
    }

    if (contactEmail.trim()) {
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!validEmail.test(contactEmail.trim())) {
        toast.error("El correo de contacto no es válido.");
        return false;
      }
    }

    if (sendMode === "now" && recipients.length === 0) {
      toast.error("Agrega al menos un destinatario para enviar.");
      return false;
    }

    if (sendMode === "scheduled") {
      if (!scheduledAt) {
        toast.error("Selecciona la fecha y hora del envío.");
        return false;
      }

      if (new Date(scheduledAt).getTime() <= Date.now()) {
        toast.error("La fecha programada debe ser futura.");
        return false;
      }

      if (recipients.length === 0) {
        toast.error("Agrega al menos un destinatario.");
        return false;
      }
    }

    return true;
  }

  // --------------------------------------------------
  // GUARDAR CATÁLOGO
  // --------------------------------------------------

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
        website: website.trim() || undefined,

        products: selectedProducts.map((product) => ({
          name: product.name,
          description: product.description,
          price: product.price,
          oldPrice: product.oldPrice,
          sku: product.sku,
          category: product.category,
          imageUrl: product.imageUrl,
        })),

        recipients:
          recipients.length > 0 ? recipients : undefined,

        deliveryMode: sendMode,

        scheduledAt:
          sendMode === "scheduled"
            ? new Date(scheduledAt).toISOString()
            : undefined,
      };

      const response = await fetch("/api/catalogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.message || "No se pudo guardar el catálogo."
        );
      }

      toast.success(
        sendMode === "now"
          ? "Catálogo creado. Se solicitó el envío."
          : sendMode === "scheduled"
            ? "Catálogo creado y envío programado."
            : "Catálogo creado correctamente."
      );

      router.push("/herramientas/catalogos");
      router.refresh();
    } catch (error) {
      console.error("Error creando catálogo:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al crear el catálogo."
      );
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // INTERFAZ
  // --------------------------------------------------

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <div className="grid gap-6 xl:grid-cols-[1fr_350px]">

        {/* COLUMNA PRINCIPAL */}

        <div className="space-y-6">

          {/* INFORMACIÓN GENERAL */}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-5 w-5 text-primary" />
                Información del catálogo
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">

              <div className="space-y-2">
                <Label htmlFor="title">
                  Título del catálogo *
                </Label>

                <Input
                  id="title"
                  placeholder="Ej. Colección verano 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtitle">
                  Descripción o subtítulo
                </Label>

                <Textarea
                  id="subtitle"
                  placeholder="Describe brevemente tu catálogo..."
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  maxLength={300}
                  rows={4}
                />

                <p className="text-right text-xs text-muted-foreground">
                  {subtitle.length}/300
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div className="space-y-2">
                  <Label htmlFor="contactPhone">
                    Teléfono de contacto
                  </Label>

                  <Input
                    id="contactPhone"
                    placeholder="+51 999 999 999"
                    value={contactPhone}
                    onChange={(e) =>
                      setContactPhone(e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactEmail">
                    Correo de contacto
                  </Label>

                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="ventas@mitienda.com"
                    value={contactEmail}
                    onChange={(e) =>
                      setContactEmail(e.target.value)
                    }
                  />
                </div>

              </div>

              <div className="space-y-2">
                <Label htmlFor="website">
                  Página web
                </Label>

                <Input
                  id="website"
                  type="url"
                  placeholder="https://mitienda.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

            </CardContent>
          </Card>

          {/* PRODUCTOS */}

          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Package className="h-5 w-5 text-primary" />
                    Productos del catálogo
                  </CardTitle>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Selecciona los productos y organízalos por categoría.
                  </p>
                </div>

                <Badge variant="secondary">
                  {selected.length} seleccionados
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">

              {/* BUSCADOR */}

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  placeholder="Buscar producto, SKU o categoría..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* ACCIONES DE SELECCIÓN */}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {filteredProducts.length} productos encontrados
                </p>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const visibleIds = filteredProducts.map((p) => p.id);

                    const allVisibleSelected = visibleIds.every((id) =>
                      selected.includes(id)
                    );

                    setSelected((current) =>
                      allVisibleSelected
                        ? current.filter((id) => !visibleIds.includes(id))
                        : Array.from(new Set([...current, ...visibleIds]))
                    );
                  }}
                >
                  {filteredProducts.length > 0 &&
                  filteredProducts.every((p) => selected.includes(p.id))
                    ? "Quitar selección"
                    : "Seleccionar visibles"}
                </Button>
              </div>

              {/* CATEGORÍAS */}

              <div className="space-y-5">

                {Object.entries(productsByCategory).map(
                  ([category, products]) => {
                    const categorySelected = products.filter((product) =>
                      selected.includes(product.id)
                    ).length;

                    const allSelected =
                      categorySelected === products.length;

                    return (
                      <div key={category} className="space-y-2">

                        <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold">
                              {category}
                            </h3>

                            <Badge variant="secondary">
                              {categorySelected}/{products.length}
                            </Badge>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleCategory(category)}
                          >
                            {allSelected ? "Quitar todos" : "Seleccionar todos"}
                          </Button>
                        </div>

                        <div className="divide-y rounded-lg border">

                          {products.map((product) => {
                            const isSelected = selected.includes(product.id);

                            return (
                              <div
                                key={product.id}
                                className="flex items-center justify-between gap-3 p-3"
                              >

                                <div className="flex min-w-0 items-center gap-3">

                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/5">
                                    <Package className="h-5 w-5 text-primary" />
                                  </div>

                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                      {product.name}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                      SKU: {product.sku}
                                    </p>

                                    <div className="mt-1 flex items-center gap-2">
                                      <span className="text-sm font-semibold">
                                        S/ {product.price.toFixed(2)}
                                      </span>

                                      {product.oldPrice &&
                                        product.oldPrice > product.price && (
                                          <span className="text-xs text-muted-foreground line-through">
                                            S/ {product.oldPrice.toFixed(2)}
                                          </span>
                                        )}
                                    </div>
                                  </div>

                                </div>

                                <Button
                                  type="button"
                                  size="sm"
                                  variant={isSelected ? "secondary" : "outline"}
                                  onClick={() => toggleProduct(product.id)}
                                >
                                  {isSelected ? (
                                    <>
                                      <Check className="mr-1 h-4 w-4" />
                                      Agregado
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="mr-1 h-4 w-4" />
                                      Agregar
                                    </>
                                  )}
                                </Button>

                              </div>
                            );
                          })}

                        </div>
                      </div>
                    );
                  }
                )}

                {filteredProducts.length === 0 && (
                  <div className="rounded-lg border border-dashed py-10 text-center">
                    <Package className="mx-auto h-8 w-8 text-muted-foreground" />

                    <p className="mt-2 text-sm font-medium">
                      No encontramos productos
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Prueba con otro nombre, SKU o categoría.
                    </p>
                  </div>
                )}

              </div>

            </CardContent>
          </Card>

          {/* DESTINATARIOS */}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-5 w-5 text-primary" />
                Destinatarios
              </CardTitle>

              <p className="text-sm text-muted-foreground">
                Agrega las personas que recibirán el catálogo por correo.
              </p>
            </CardHeader>

            <CardContent className="space-y-4">

              <div className="grid gap-3 sm:grid-cols-2">

                <div className="space-y-2">
                  <Label htmlFor="recipientName">
                    Nombre
                  </Label>

                  <Input
                    id="recipientName"
                    placeholder="Ej. Juan Pérez"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recipientEmail">
                    Correo electrónico
                  </Label>

                  <Input
                    id="recipientEmail"
                    type="email"
                    placeholder="cliente@correo.com"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addRecipient();
                      }
                    }}
                  />
                </div>

              </div>

              <Button
                type="button"
                variant="outline"
                onClick={addRecipient}
              >
                <Plus className="mr-2 h-4 w-4" />
                Agregar destinatario
              </Button>

              {/* LISTA DE DESTINATARIOS */}

              <div className="space-y-2">

                {recipients.map((recipient) => (
                  <div
                    key={recipient.email}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-2">
                        <Mail className="h-4 w-4 text-primary" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {recipient.name}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                          {recipient.email}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRecipient(recipient.email)}
                      title="Eliminar destinatario"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}

                {recipients.length === 0 && (
                  <div className="rounded-lg border border-dashed py-8 text-center">
                    <Users className="mx-auto h-7 w-7 text-muted-foreground" />

                    <p className="mt-2 text-sm font-medium">
                      Sin destinatarios
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Puedes agregarlos ahora o hacerlo más adelante.
                    </p>
                  </div>
                )}

              </div>

              <p className="text-xs text-muted-foreground">
                {recipients.length} destinatario(s) agregado(s).
              </p>

            </CardContent>
          </Card>

        </div>

        {/* PANEL LATERAL */}

        <div className="space-y-6">

          {/* PUBLICACIÓN */}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Estado del catálogo
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">

              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">
                    Catálogo digital
                  </span>
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  Al crear el catálogo podrás utilizar sus productos y datos
                  para generar una presentación comercial.
                </p>
              </div>

            </CardContent>
          </Card>

          {/* PROGRAMACIÓN */}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarClock className="h-5 w-5 text-primary" />
                Programar envío
              </CardTitle>

              <p className="text-sm text-muted-foreground">
                Define cuándo quieres compartir tu catálogo.
              </p>
            </CardHeader>

            <CardContent className="space-y-3">

              <button
                type="button"
                onClick={() => setSendMode("none")}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition",
                  sendMode === "none"
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    No enviar todavía
                  </span>

                  {sendMode === "none" && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Solo crear el catálogo.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSendMode("now")}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition",
                  sendMode === "now"
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Enviar ahora
                  </span>

                  {sendMode === "now" && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Enviar a los destinatarios seleccionados.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSendMode("scheduled")}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition",
                  sendMode === "scheduled"
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Programar envío
                  </span>

                  {sendMode === "scheduled" && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Elegir fecha y hora.
                </p>
              </button>

              {sendMode === "scheduled" && (
                <div className="space-y-2 border-t pt-3">
                  <Label htmlFor="scheduledAt">
                    Fecha y hora
                  </Label>

                  <Input
                    id="scheduledAt"
                    type="datetime-local"
                    min={minimumDate}
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />

                  <p className="text-xs text-muted-foreground">
                    Se utilizará la zona horaria local del navegador para
                    convertir la fecha a ISO antes de enviarla al servidor.
                  </p>
                </div>
              )}

              {(sendMode === "now" || sendMode === "scheduled") && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4 text-primary" />

                    <p className="text-sm font-medium">
                      {recipients.length} destinatario(s)
                    </p>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    El catálogo se enviará a los correos agregados en la
                    sección de destinatarios.
                  </p>
                </div>
              )}

            </CardContent>
          </Card>

          {/* RESUMEN */}

          <Card className="border-primary/20 bg-primary/[0.03]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-5 w-5 text-primary" />
                Resumen del catálogo
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Productos
                </span>

                <span className="font-semibold">
                  {selected.length}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Categorías
                </span>

                <span className="font-semibold">
                  {new Set(
                    selectedProducts.map((p) => p.category)
                  ).size}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Destinatarios
                </span>

                <span className="font-semibold">
                  {recipients.length}
                </span>
              </div>

              <div className="border-t pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Valor referencial
                  </span>

                  <span className="text-lg font-bold">
                    S/ {total.toFixed(2)}
                  </span>
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  Suma de los precios actuales de los productos seleccionados.
                </p>
              </div>

              <div className="border-t pt-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  Modalidad de envío
                </p>

                <Badge
                  variant="secondary"
                  className="gap-1"
                >
                  {sendMode === "now" ? (
                    <>
                      <Send className="h-3 w-3" />
                      Envío inmediato
                    </>
                  ) : sendMode === "scheduled" ? (
                    <>
                      <Clock className="h-3 w-3" />
                      Programado
                    </>
                  ) : (
                    <>
                      <X className="h-3 w-3" />
                      Sin envío
                    </>
                  )}
                </Badge>
              </div>

            </CardContent>
          </Card>

        </div>
      </div>

      {/* BOTONES DE ACCIÓN */}

      <div className="flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row">

        <Button asChild variant="outline">
          <Link href="/herramientas/catalogos">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a catálogos
          </Link>
        </Button>

        <Button type="submit" disabled={loading}>
          {loading ? (
            "Guardando..."
          ) : sendMode === "now" ? (
            <>
              <Send className="mr-2 h-4 w-4" />
              Crear y enviar catálogo
            </>
          ) : sendMode === "scheduled" ? (
            <>
              <CalendarClock className="mr-2 h-4 w-4" />
              Crear y programar envío
            </>
          ) : (
            <>
              <BookOpen className="mr-2 h-4 w-4" />
              Crear catálogo
            </>
          )}
        </Button>

      </div>

    </form>
  );
}
