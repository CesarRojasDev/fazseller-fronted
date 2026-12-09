
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Copy,
  ExternalLink,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type CatalogStatus = "published" | "draft" | "archived";

type Catalog = {
  id: string;
  name: string;
  description: string;
  products: number;
  status: CatalogStatus;
  updatedAt: string;
  cover: string;
  slug: string;
};

const initialCatalogs: Catalog[] = [
  {
    id: "1",
    name: "Catálogo principal",
    description: "Todos nuestros productos disponibles.",
    products: 48,
    status: "published",
    updatedAt: "Hoy, 10:30 a. m.",
    cover: "from-blue-600 to-indigo-700",
    slug: "catalogo-principal",
  },
  {
    id: "2",
    name: "Nueva colección",
    description: "Los últimos productos de nuestra tienda.",
    products: 16,
    status: "published",
    updatedAt: "Ayer",
    cover: "from-violet-600 to-purple-700",
    slug: "nueva-coleccion",
  },
  {
    id: "3",
    name: "Ofertas especiales",
    description: "Productos seleccionados con precios especiales.",
    products: 12,
    status: "draft",
    updatedAt: "Hace 2 días",
    cover: "from-orange-500 to-amber-600",
    slug: "ofertas-especiales",
  },
];

const statusConfig = {
  published: {
    label: "Publicado",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  draft: {
    label: "Borrador",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  archived: {
    label: "Archivado",
    className: "border-gray-200 bg-gray-100 text-gray-600",
  },
};

export function CatalogsList() {
  const [catalogs, setCatalogs] = useState(initialCatalogs);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredCatalogs = useMemo(() => {
    return catalogs.filter((catalog) => {
      const matchesSearch =
        catalog.name.toLowerCase().includes(search.toLowerCase()) ||
        catalog.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || catalog.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [catalogs, search, filter]);

  const stats = {
    total: catalogs.length,
    published: catalogs.filter((c) => c.status === "published").length,
    draft: catalogs.filter((c) => c.status === "draft").length,
    products: catalogs.reduce((sum, c) => sum + c.products, 0),
  };

  async function copyLink(slug: string) {
    const url = `${window.location.origin}/c/${slug}`;

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado correctamente");
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  }

  function duplicateCatalog(catalog: Catalog) {
    const duplicated: Catalog = {
      ...catalog,
      id: crypto.randomUUID(),
      name: `${catalog.name} (copia)`,
      status: "draft",
      slug: `${catalog.slug}-copia`,
      updatedAt: "Ahora",
    };

    setCatalogs((current) => [duplicated, ...current]);
    toast.success("Catálogo duplicado");
  }

  function deleteCatalog(id: string) {
    setCatalogs((current) => current.filter((c) => c.id !== id));
    toast.success("Catálogo eliminado");
  }

  return (
    <div className="space-y-6">
      {/* Estadísticas */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total de catálogos"
          value={stats.total}
          icon={BookOpen}
          description="Catálogos creados"
        />
        <StatCard
          label="Publicados"
          value={stats.published}
          icon={Share2}
          description="Disponibles para compartir"
        />
        <StatCard
          label="Borradores"
          value={stats.draft}
          icon={Pencil}
          description="Pendientes de publicación"
        />
        <StatCard
          label="Productos incluidos"
          value={stats.products}
          icon={Package}
          description="Productos en tus catálogos"
        />
      </div>

      {/* Listado */}
      <Card className="border-border/70 shadow-sm">
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold">Tus catálogos</h2>
              <p className="text-sm text-muted-foreground">
                Administra y comparte tus colecciones de productos.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar catálogo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { value: "all", label: "Todos" },
              { value: "published", label: "Publicados" },
              { value: "draft", label: "Borradores" },
              { value: "archived", label: "Archivados" },
            ].map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          {filteredCatalogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
              <div className="mb-4 rounded-full bg-primary/10 p-4">
                <BookOpen className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold">No encontramos catálogos</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Prueba con otra búsqueda o crea un nuevo catálogo.
              </p>
              <Button asChild className="mt-4">
                <Link href="/catalogos/nuevo">
                  <Plus className="mr-2 h-4 w-4" />
                  Crear catálogo
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredCatalogs.map((catalog) => {
                const status = statusConfig[catalog.status];

                return (
                  <Card
                    key={catalog.id}
                    className="group overflow-hidden border-border/70 transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div
                      className={cn(
                        "relative flex h-36 items-center justify-center bg-gradient-to-br",
                        catalog.cover
                      )}
                    >
                      <BookOpen className="h-12 w-12 text-white/80" />

                      <div className="absolute right-3 top-3">
                        <Badge className={status.className}>
                          {status.label}
                        </Badge>
                      </div>
                    </div>

                    <CardContent className="space-y-4 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {catalog.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                            {catalog.description}
                          </p>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 shrink-0"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/catalogos/${catalog.id}/editar`}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Editar
                              </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => duplicateCatalog(catalog)}
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Duplicar
                            </DropdownMenuItem>

                            {catalog.status === "published" && (
                              <DropdownMenuItem
                                onClick={() => copyLink(catalog.slug)}
                              >
                                <Share2 className="mr-2 h-4 w-4" />
                                Copiar enlace
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => deleteCatalog(catalog.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex items-center justify-between border-t pt-3 text-sm">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Package className="h-4 w-4" />
                          {catalog.products} productos
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {catalog.updatedAt}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Button asChild className="flex-1" size="sm">
                          <Link href={`/catalogos/${catalog.id}/editar`}>
                            <Pencil className="mr-2 h-3.5 w-3.5" />
                            Editar
                          </Link>
                        </Button>

                        {catalog.status === "published" && (
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => copyLink(catalog.slug)}
                            title="Copiar enlace"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  description,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  description: string;
}) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="rounded-xl bg-primary/10 p-3">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}
