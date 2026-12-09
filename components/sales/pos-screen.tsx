"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  Check,
  CreditCard,
  Delete,
  LayoutGrid,
  List,
  Loader2,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Printer,
  Search,
  ShoppingBag,
  Smartphone,
  Trash2,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

/* -------------------------------------------------------------------------- */
/*  Tipos                                                                     */
/* -------------------------------------------------------------------------- */

type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  priceCents: number; // precios en céntimos para evitar errores de decimales
  stock: number;
};

// El carrito guarda una copia del producto: no depende de la lista visible,
// que cambia cada vez que el usuario busca.
type CartLine = { product: Product; quantity: number };

type ProductsResponse = { items: Product[]; total: number };
type CategoryInfo = { name: string; count: number };

type PaymentMethod = "Efectivo" | "Tarjeta" | "Yape / Plin";
type DocType = "Boleta" | "Factura" | "Nota de venta";
type View = "grid" | "list";

type CompletedSale = {
  number: string;
  totalCents: number;
  changeCents: number;
  payment: PaymentMethod;
  docType: DocType;
};

const TOP_LIMIT = 24; // cuántos "más vendidos" se muestran
const SEARCH_LIMIT = 30; // máximo de resultados por búsqueda
const MIN_QUERY = 2; // caracteres mínimos para buscar
const IGV_RATE = 0.18;

/* -------------------------------------------------------------------------- */
/*  CAPA DE DATOS — reemplaza el interior de estas funciones por tu API       */
/*                                                                            */
/*  Contrato esperado del backend:                                            */
/*   GET  /api/productos?q=&categoria=&limit=&orden=vendidos                  */
/*        -> { items: Product[], total: number }                              */
/*   GET  /api/productos/por-sku/:sku  -> Product | 404                       */
/*   GET  /api/categorias              -> { name, count }[]                   */
/*   POST /api/ventas                  -> 201 | 409 (stock insuficiente)      */
/* -------------------------------------------------------------------------- */

export type SaleInput = {
  customer: string;
  payment: PaymentMethod;
  docType: DocType;
  docNumber: string;
  operationNumber: string;
  discountCents: number;
  items: { id: string; quantity: number; priceCents: number }[];
};

async function listProducts(params: {
  q: string;
  category: string;
  limit: number;
}): Promise<ProductsResponse> {
  // const qs = new URLSearchParams({
  //   q: params.q,
  //   categoria: params.category === "Todos" ? "" : params.category,
  //   limit: String(params.limit),
  //   orden: "vendidos",
  // });
  // const res = await fetch(`/api/productos?${qs}`);
  // if (!res.ok) throw new Error("No se pudo cargar productos");
  // return res.json();
  return mockApi.list(params);
}

async function getProductBySku(sku: string): Promise<Product | null> {
  // const res = await fetch(`/api/productos/por-sku/${encodeURIComponent(sku)}`);
  // if (res.status === 404) return null;
  // if (!res.ok) throw new Error();
  // return res.json();
  return mockApi.bySku(sku);
}

async function listCategories(): Promise<CategoryInfo[]> {
  // const res = await fetch("/api/categorias");
  // if (!res.ok) throw new Error();
  // return res.json();
  return mockApi.categories();
}

async function createSale(input: SaleInput): Promise<void> {
  // const res = await fetch("/api/ventas", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(input),
  // });
  // if (res.status === 409) throw new Error("Stock insuficiente");
  // if (!res.ok) throw new Error();
  return mockApi.sale(input);
}

/* ------------------------------ Mock de demo ------------------------------ */
// Simula un servidor con 5000 productos para que puedas probar ya mismo.
// Bórralo cuando conectes tu API real.

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const MOCK_BASE = [
  { name: "Audífonos Bluetooth Pro", prefix: "AUD", category: "Audio", priceCents: 12990 },
  { name: "Mouse inalámbrico", prefix: "MOU", category: "Accesorios", priceCents: 5990 },
  { name: "Teclado mecánico RGB", prefix: "TEC", category: "Accesorios", priceCents: 18900 },
  { name: "Soporte para laptop", prefix: "SOP", category: "Accesorios", priceCents: 7990 },
  { name: "Webcam Full HD", prefix: "WEB", category: "Cámaras", priceCents: 14990 },
  { name: "Parlante portátil", prefix: "PAR", category: "Audio", priceCents: 9990 },
  { name: "Cargador USB-C 30W", prefix: "CAR", category: "Cargadores", priceCents: 6990 },
  { name: "Power Bank 20.000 mAh", prefix: "POW", category: "Accesorios", priceCents: 11990 },
];
const MOCK_VARIANTS = [
  "", " Negro", " Blanco", " Azul", " Rojo", " Gris", " Plus", " Mini",
  " Max", " Lite", " 2.ª gen", " Edición especial", " Pack x2", " Premium", " Básico",
];

type MockRow = Product & { sold: number; key: string };

const mockDb: MockRow[] = Array.from({ length: 5000 }, (_, i) => {
  const n = i + 1;
  const base = MOCK_BASE[i % MOCK_BASE.length];
  const variant = MOCK_VARIANTS[Math.floor(i / MOCK_BASE.length) % MOCK_VARIANTS.length];
  const series = Math.floor(i / 120);
  const name = `${base.name}${variant}${series ? ` v${series}` : ""}`;
  const sku = `${base.prefix}-${String(n).padStart(4, "0")}`;
  return {
    id: String(n),
    name,
    sku,
    category: base.category,
    priceCents: base.priceCents + (Math.floor(i / MOCK_BASE.length) % 15) * 300,
    stock: n % 13 === 0 ? 0 : ((n * 7) % 30) + 1,
    sold: (n * 7919) % 1000,
    key: normalize(`${name} ${sku} ${base.category}`),
  };
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const strip = ({ sold: _s, key: _k, ...p }: MockRow): Product => p;

const mockApi = {
  async list({ q, category, limit }: { q: string; category: string; limit: number }) {
    await wait(250);
    const nq = normalize(q);
    const matches = mockDb
      .filter((p) => (category === "Todos" || p.category === category) && (!nq || p.key.includes(nq)))
      .sort((a, b) => b.sold - a.sold);
    return { items: matches.slice(0, limit).map(strip), total: matches.length };
  },
  async bySku(sku: string) {
    await wait(120);
    const found = mockDb.find((p) => p.sku.toLowerCase() === sku.trim().toLowerCase());
    return found ? strip(found) : null;
  },
  async categories() {
    await wait(120);
    const counts = new Map<string, number>();
    mockDb.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return Array.from(counts, ([name, count]) => ({ name, count }));
  },
  async sale(input: SaleInput) {
    await wait(600);
    for (const item of input.items) {
      const row = mockDb.find((p) => p.id === item.id);
      if (!row || row.stock < item.quantity) throw new Error("Stock insuficiente");
    }
    for (const item of input.items) {
      const row = mockDb.find((p) => p.id === item.id)!;
      row.stock -= item.quantity;
      row.sold += item.quantity;
    }
  },
};

/* -------------------------------------------------------------------------- */
/*  Constantes de UI y utilidades                                             */
/* -------------------------------------------------------------------------- */

const CUSTOMERS = ["Cliente general", "María Fernández", "Carlos Mendoza", "Lucía Torres"];

const categoryStyles: Record<string, string> = {
  Audio: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  Accesorios: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  Cámaras: "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300",
  Cargadores: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300",
};
const fallbackStyle = "bg-muted text-muted-foreground";

const PAYMENTS: { name: PaymentMethod; icon: typeof Banknote }[] = [
  { name: "Efectivo", icon: Banknote },
  { name: "Tarjeta", icon: CreditCard },
  { name: "Yape / Plin", icon: Smartphone },
];

const DOC_TYPES: DocType[] = ["Boleta", "Factura", "Nota de venta"];

const formatMoney = (cents: number) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(
    cents / 100,
  );

const toCents = (value: string) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
};

/* -------------------------------------------------------------------------- */
/*  Componentes pequeños                                                      */
/* -------------------------------------------------------------------------- */

function StockLabel({ stock }: { stock: number }) {
  if (stock === 0)
    return (
      <span className="flex items-center gap-1.5 text-[11px] font-medium text-red-600 dark:text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Agotado
      </span>
    );
  if (stock <= 5)
    return (
      <span className="flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Quedan {stock}
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Stock {stock}
    </span>
  );
}

function Stepper({
  quantity,
  max,
  onChange,
  size = "md",
}: {
  quantity: number;
  max: number;
  onChange: (next: number) => void;
  size?: "sm" | "md";
}) {
  const btn = size === "sm" ? "h-6 w-6" : "h-8 w-8";
  return (
    <div className="flex items-center rounded-lg border bg-background">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        className={`${btn} flex items-center justify-center text-muted-foreground transition hover:text-foreground`}
        aria-label="Disminuir cantidad"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        value={quantity}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
          onChange(Number.isNaN(n) ? 0 : n);
        }}
        inputMode="numeric"
        aria-label="Cantidad"
        className="w-8 bg-transparent text-center text-xs font-semibold tabular-nums outline-none"
      />
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        className={`${btn} flex items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-30`}
        aria-label="Aumentar cantidad"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

type CardProps = {
  product: Product;
  quantity: number;
  onAdd: () => void;
  onSetQuantity: (q: number) => void;
};

function ProductCard({ product, quantity, onAdd, onSetQuantity }: CardProps) {
  const soldOut = product.stock === 0;
  const style = categoryStyles[product.category] ?? fallbackStyle;

  return (
    <div
      className={`group flex flex-col rounded-2xl border bg-card transition ${
        quantity > 0
          ? "ring-2 ring-primary/70"
          : "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
      } ${soldOut ? "opacity-50 grayscale" : ""}`}
    >
      <button
        type="button"
        onClick={onAdd}
        disabled={soldOut || quantity >= product.stock}
        className="flex flex-1 flex-col p-4 pb-2 text-left disabled:cursor-not-allowed"
      >
        {/* Reemplaza este bloque por <img> cuando tengas fotos de producto */}
        <div
          className={`flex aspect-[4/3] w-full items-center justify-center rounded-xl ${style}`}
        >
          <Package className="h-9 w-9 opacity-80" />
        </div>
        <p className="mt-3 line-clamp-2 min-h-10 text-sm font-semibold leading-snug">
          {product.name}
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{product.sku}</p>
      </button>

      <div className="flex items-end justify-between gap-2 px-4 pb-4">
        <div>
          <p className="text-lg font-bold tracking-tight tabular-nums">
            {formatMoney(product.priceCents)}
          </p>
          <StockLabel stock={product.stock} />
        </div>

        {quantity > 0 ? (
          <Stepper quantity={quantity} max={product.stock} onChange={onSetQuantity} />
        ) : (
          <button
            type="button"
            onClick={onAdd}
            disabled={soldOut}
            aria-label={`Agregar ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function ProductRow({ product, quantity, onAdd, onSetQuantity }: CardProps) {
  const soldOut = product.stock === 0;
  const style = categoryStyles[product.category] ?? fallbackStyle;

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border bg-card px-3 py-2 transition ${
        quantity > 0 ? "ring-2 ring-primary/70" : "hover:border-primary/40"
      } ${soldOut ? "opacity-50 grayscale" : ""}`}
    >
      <button
        type="button"
        onClick={onAdd}
        disabled={soldOut || quantity >= product.stock}
        className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-not-allowed"
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${style}`}
        >
          <Package className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{product.name}</p>
          <p className="text-[11px] text-muted-foreground">
            {product.sku} · {product.category}
          </p>
        </div>
      </button>
      <div className="hidden sm:block">
        <StockLabel stock={product.stock} />
      </div>
      <p className="w-24 text-right text-sm font-bold tabular-nums">
        {formatMoney(product.priceCents)}
      </p>
      {quantity > 0 ? (
        <Stepper
          quantity={quantity}
          max={product.stock}
          onChange={onSetQuantity}
          size="sm"
        />
      ) : (
        <button
          type="button"
          onClick={onAdd}
          disabled={soldOut}
          aria-label={`Agregar ${product.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function ProductSkeletons({ view }: { view: View }) {
  return (
    <div
      className={
        view === "grid"
          ? "grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4"
          : "flex flex-col gap-2"
      }
    >
      {Array.from({ length: view === "grid" ? 8 : 6 }, (_, i) => (
        <div
          key={i}
          className={`animate-pulse rounded-2xl border bg-muted/40 ${
            view === "grid" ? "h-60" : "h-14"
          }`}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Panel del carrito                                                         */
/* -------------------------------------------------------------------------- */

type CartPanelProps = {
  items: CartLine[];
  customer: string;
  onCustomerChange: (value: string) => void;
  discountInput: string;
  onDiscountChange: (value: string) => void;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  onSetQuantity: (id: string, q: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onCheckout: () => void;
};

function CartPanel({
  items,
  customer,
  onCustomerChange,
  discountInput,
  onDiscountChange,
  subtotalCents,
  discountCents,
  totalCents,
  onSetQuantity,
  onRemove,
  onClear,
  onCheckout,
}: CartPanelProps) {
  const units = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Tu venta</h2>
            <p className="text-xs text-muted-foreground">
              {units} {units === 1 ? "unidad" : "unidades"}
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground"
            onClick={onClear}
          >
            Vaciar
          </Button>
        )}
      </div>

      <div className="border-b px-4 py-3">
        <label htmlFor="customer" className="sr-only">
          Cliente
        </label>
        <div className="flex items-center gap-2 rounded-lg border px-3">
          <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" />
          <select
            id="customer"
            value={customer}
            onChange={(e) => onCustomerChange(e.target.value)}
            className="h-10 w-full bg-transparent text-sm outline-none"
          >
            {CUSTOMERS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-4 py-10 text-center">
            <ShoppingBag className="h-8 w-8 text-muted-foreground/60" />
            <p className="mt-2 text-sm font-medium">Tu carrito está vacío</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Toca un producto o escanea un SKU para agregarlo.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    categoryStyles[product.category] ?? fallbackStyle
                  }`}
                >
                  <Package className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-xs font-medium">{product.name}</p>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      className="text-muted-foreground transition hover:text-red-600"
                      aria-label={`Eliminar ${product.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    {formatMoney(product.priceCents)} c/u
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Stepper
                      quantity={quantity}
                      max={product.stock}
                      onChange={(q) => onSetQuantity(product.id, q)}
                      size="sm"
                    />
                    <span className="text-sm font-semibold tabular-nums">
                      {formatMoney(product.priceCents * quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3 border-t bg-muted/30 p-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="discount" className="text-sm text-muted-foreground">
            Descuento (S/)
          </label>
          <Input
            id="discount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={discountInput}
            onChange={(e) => onDiscountChange(e.target.value.replace(/[^\d.]/g, ""))}
            className="h-9 w-28 text-right tabular-nums"
          />
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMoney(subtotalCents)}</span>
          </div>
          {discountCents > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Descuento</span>
              <span className="tabular-nums">- {formatMoney(discountCents)}</span>
            </div>
          )}
          <div className="flex items-end justify-between border-t pt-3">
            <span className="text-sm font-semibold">Total a pagar</span>
            <span className="text-2xl font-bold tracking-tight text-primary tabular-nums">
              {formatMoney(totalCents)}
            </span>
          </div>
        </div>

        <Button
          className="h-12 w-full text-base"
          disabled={items.length === 0}
          onClick={onCheckout}
        >
          Continuar al cobro
          <kbd className="ml-2 hidden rounded border border-primary-foreground/30 px-1.5 py-0.5 text-[10px] font-medium xl:inline">
            F2
          </kbd>
          <span className="ml-auto font-semibold tabular-nums">
            {formatMoney(totalCents)}
          </span>
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pantalla principal                                                        */
/* -------------------------------------------------------------------------- */

export function POSScreen() {
  // Catálogo (solo lo que devuelve el servidor para la búsqueda actual)
  const [result, setResult] = useState<ProductsResponse>({ items: [], total: 0 });
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Filtros y vista
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [view, setView] = useState<View>("grid");
  const [scanMessage, setScanMessage] = useState("");

  // Venta
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customer, setCustomer] = useState(CUSTOMERS[0]);
  const [discountInput, setDiscountInput] = useState("");
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  // Cobro
  const [showCheckout, setShowCheckout] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("Efectivo");
  const [receivedInput, setReceivedInput] = useState("");
  const [docType, setDocType] = useState<DocType>("Boleta");
  const [docNumber, setDocNumber] = useState("");
  const [operationNumber, setOperationNumber] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completed, setCompleted] = useState<CompletedSale | null>(null);
  const [saleCounter, setSaleCounter] = useState(42);

  const searchRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  /* ----------------------------- Datos derivados --------------------------- */

  const query = debouncedSearch.trim().length >= MIN_QUERY ? debouncedSearch.trim() : "";
  const isSearching = query !== "";
  const typedTooShort = search.trim().length > 0 && search.trim().length < MIN_QUERY;

  const qtyById = useMemo(
    () => new Map(cart.map((l) => [l.product.id, l.quantity])),
    [cart],
  );

  const subtotalCents = cart.reduce(
    (sum, l) => sum + l.product.priceCents * l.quantity,
    0,
  );
  const discountCents = Math.min(subtotalCents, toCents(discountInput));
  const totalCents = subtotalCents - discountCents;
  const baseCents = Math.round(totalCents / (1 + IGV_RATE)); // precios incluyen IGV
  const igvCents = totalCents - baseCents;
  const receivedCents = toCents(receivedInput);
  const changeCents = Math.max(0, receivedCents - totalCents);
  const totalUnits = cart.reduce((sum, l) => sum + l.quantity, 0);

  /* --------------------------------- Efectos ------------------------------- */

  // Categorías (una sola vez)
  useEffect(() => {
    listCategories()
      .then((list) => setCategories([{ name: "Todos", count: 0 }, ...list]))
      .catch(() => setCategories([{ name: "Todos", count: 0 }]));
  }, []);

  // Debounce de búsqueda (300 ms)
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  // Carga desde el servidor: más vendidos, o resultados de la búsqueda
  useEffect(() => {
    let cancelled = false; // evita que una respuesta vieja pise a una nueva
    setStatus("loading");

    listProducts({
      q: query,
      category,
      limit: query ? SEARCH_LIMIT : TOP_LIMIT,
    })
      .then((res) => {
        if (cancelled) return;
        setResult(res);
        setStatus("ready");
        scrollRef.current?.scrollTo({ top: 0 });
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [query, category, refreshKey]);

  // Atajos de teclado: "/" buscar, F2 cobrar
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT");

      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "F2" && cart.length > 0) {
        event.preventDefault();
        openCheckout();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.length]);

  /* -------------------------------- Acciones ------------------------------- */

  function addProduct(product: Product) {
    if (product.stock === 0) return;
    setScanMessage("");

    setCart((current) => {
      const line = current.find((l) => l.product.id === product.id);
      if (line) {
        if (line.quantity >= product.stock) return current;
        return current.map((l) =>
          l.product.id === product.id
            ? { product, quantity: l.quantity + 1 }
            : l,
        );
      }
      return [...current, { product, quantity: 1 }];
    });
  }

  function setQuantity(id: string, quantity: number) {
    setCart((current) =>
      current.flatMap((line) => {
        if (line.product.id !== id) return [line];
        const next = Math.min(quantity, line.product.stock);
        return next <= 0 ? [] : [{ ...line, quantity: next }];
      }),
    );
  }

  function removeProduct(id: string) {
    setCart((current) => current.filter((l) => l.product.id !== id));
  }

  // Escáner de código de barras: Enter con un SKU exacto agrega el producto
  async function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    const code = search.trim();
    if (!code) return;

    try {
      const product = await getProductBySku(code);
      if (!product) {
        setScanMessage(`No existe el SKU “${code}”.`);
        return;
      }
      if (product.stock === 0) {
        setScanMessage(`${product.name} está agotado.`);
        return;
      }
      addProduct(product);
      setSearch("");
      setDebouncedSearch("");
    } catch {
      setScanMessage("No se pudo consultar el SKU. Intenta de nuevo.");
    }
  }

  function openCheckout() {
    setCheckoutError("");
    setCompleted(null);
    setMobileCartOpen(false);
    setShowCheckout(true);
  }

  function resetCheckout() {
    setShowCheckout(false);
    setCompleted(null);
    setPayment("Efectivo");
    setReceivedInput("");
    setDocType("Boleta");
    setDocNumber("");
    setOperationNumber("");
    setCheckoutError("");
  }

  function pressKey(key: string) {
    setCheckoutError("");
    setReceivedInput((current) => {
      if (key === "back") return current.slice(0, -1);
      if (key === ".") {
        if (current.includes(".")) return current;
        return (current || "0") + ".";
      }
      const next = current + key;
      const decimals = next.split(".")[1];
      if (decimals && decimals.length > 2) return current;
      if (next.length > 9) return current;
      return next.replace(/^0+(?=\d)/, "");
    });
  }

  function validateCheckout(): string {
    if (payment === "Efectivo" && receivedCents < totalCents) {
      return "El monto recibido no cubre el total de la venta.";
    }
    if (docType === "Factura" && !/^\d{11}$/.test(docNumber)) {
      return "Para factura ingresa un RUC válido de 11 dígitos.";
    }
    if (docType === "Boleta" && docNumber && !/^\d{8}$/.test(docNumber)) {
      return "El DNI debe tener 8 dígitos.";
    }
    return "";
  }

  async function finishSale() {
    if (cart.length === 0 || isSubmitting) return;

    const error = validateCheckout();
    if (error) {
      setCheckoutError(error);
      return;
    }

    setIsSubmitting(true);
    setCheckoutError("");

    try {
      await createSale({
        customer,
        payment,
        docType,
        docNumber,
        operationNumber,
        discountCents,
        items: cart.map(({ product, quantity }) => ({
          id: product.id,
          quantity,
          priceCents: product.priceCents,
        })),
      });

      const next = saleCounter + 1;
      setSaleCounter(next);
      setCompleted({
        number: `#${String(next).padStart(4, "0")}`,
        totalCents,
        changeCents: payment === "Efectivo" ? changeCents : 0,
        payment,
        docType,
      });
      setCart([]);
      setDiscountInput("");
      setRefreshKey((k) => k + 1); // vuelve a pedir la lista con el stock real
    } catch (err) {
      setCheckoutError(
        err instanceof Error && err.message === "Stock insuficiente"
          ? "Algún producto ya no tiene stock suficiente. Revisa el carrito."
          : "No se pudo registrar la venta. Intenta de nuevo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  /* ---------------------------------- Vista -------------------------------- */

  const cartPanel = (
    <CartPanel
      items={cart}
      customer={customer}
      onCustomerChange={setCustomer}
      discountInput={discountInput}
      onDiscountChange={setDiscountInput}
      subtotalCents={subtotalCents}
      discountCents={discountCents}
      totalCents={totalCents}
      onSetQuantity={setQuantity}
      onRemove={removeProduct}
      onClear={() => setCart([])}
      onCheckout={openCheckout}
    />
  );

  const showSkeleton = status === "loading" && result.items.length === 0;
  const isRefreshing = status === "loading" && result.items.length > 0;

  return (
    <div className="flex h-[calc(100vh-7rem)] min-h-[560px] flex-col gap-4">
      {/* Encabezado */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon">
            <Link href="/ventas" aria-label="Volver a ventas">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Nueva venta</h1>
            <p className="text-sm text-muted-foreground">
              Venta #{String(saleCounter + 1).padStart(4, "0")} · Punto de venta
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className="gap-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Caja abierta
        </Badge>
      </header>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* ------------------------------ Catálogo ----------------------------- */}
        <section className="flex min-h-0 min-w-0 flex-col gap-3">
          {/* Búsqueda + vista */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchRef}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setScanMessage("");
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Busca entre todos tus productos o escanea un SKU…"
                aria-label="Buscar producto"
                className="h-11 pl-9 pr-10"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {search !== debouncedSearch || isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <kbd className="pointer-events-none hidden rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
                    /
                  </kbd>
                )}
              </div>
            </div>

            <div
              className="flex shrink-0 rounded-lg border p-0.5"
              role="group"
              aria-label="Tipo de vista"
            >
              {(
                [
                  { id: "grid", icon: LayoutGrid, label: "Cuadrícula" },
                  { id: "list", icon: List, label: "Lista" },
                ] as const
              ).map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  aria-pressed={view === id}
                  aria-label={label}
                  className={`flex h-9 w-9 items-center justify-center rounded-md transition ${
                    view === id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {scanMessage && (
            <p
              role="alert"
              className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
            >
              {scanMessage}
            </p>
          )}

          {/* Categorías */}
          {categories.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {categories.map(({ name }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setCategory(name)}
                  aria-pressed={category === name}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    category === name
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}

          {/* Título de la sección */}
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                {isSearching ? (
                  <>
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">Resultados para “{query}”</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Más vendidos
                    {category !== "Todos" && (
                      <span className="font-normal text-muted-foreground">
                        · {category}
                      </span>
                    )}
                  </>
                )}
              </h2>
              <p className="text-xs text-muted-foreground">
                {typedTooShort
                  ? `Escribe al menos ${MIN_QUERY} letras para buscar.`
                  : isSearching
                    ? `${result.total} ${result.total === 1 ? "coincidencia" : "coincidencias"}`
                    : "¿No está aquí? Búscalo por nombre, SKU o categoría."}
              </p>
            </div>
            {isSearching && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => {
                  setSearch("");
                  setDebouncedSearch("");
                }}
              >
                <X className="mr-1 h-3 w-3" /> Limpiar
              </Button>
            )}
          </div>

          {/* Lista de productos: ÚNICA zona con scroll */}
          <div
            ref={scrollRef}
            className={`min-h-0 flex-1 overflow-y-auto pb-20 pr-1 transition-opacity xl:pb-2 ${
              isRefreshing ? "opacity-60" : ""
            }`}
          >
            {showSkeleton ? (
              <ProductSkeletons view={view} />
            ) : status === "error" ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed py-16 text-center">
                <Package className="h-8 w-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No pudimos cargar los productos</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Revisa tu conexión e inténtalo de nuevo.
                </p>
                <Button
                  className="mt-4"
                  variant="outline"
                  onClick={() => setRefreshKey((k) => k + 1)}
                >
                  Reintentar
                </Button>
              </div>
            ) : result.items.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed py-16 text-center">
                <Package className="h-8 w-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No encontramos productos</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prueba con otro nombre, SKU o categoría.
                </p>
              </div>
            ) : (
              <>
                <div
                  className={
                    view === "grid"
                      ? "grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4"
                      : "flex flex-col gap-2"
                  }
                >
                  {result.items.map((product) => {
                    const props: CardProps = {
                      product,
                      quantity: qtyById.get(product.id) ?? 0,
                      onAdd: () => addProduct(product),
                      onSetQuantity: (q) => setQuantity(product.id, q),
                    };
                    return view === "grid" ? (
                      <ProductCard key={product.id} {...props} />
                    ) : (
                      <ProductRow key={product.id} {...props} />
                    );
                  })}
                </div>

                {result.total > result.items.length && (
                  <p className="py-5 text-center text-xs text-muted-foreground">
                    Mostrando {result.items.length} de {result.total}.{" "}
                    {isSearching
                      ? "Escribe más letras para afinar la búsqueda."
                      : "Usa el buscador para encontrar el resto."}
                  </p>
                )}
              </>
            )}
          </div>
        </section>

        {/* ------------------------- Carrito (escritorio) ---------------------- */}
        <aside className="hidden min-h-0 xl:block">{cartPanel}</aside>
      </div>

      {/* ------------------------ Barra inferior (móvil) ----------------------- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur xl:hidden">
        <Button
          className="h-12 w-full justify-between text-base"
          disabled={cart.length === 0}
          onClick={() => setMobileCartOpen(true)}
        >
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            {totalUnits} {totalUnits === 1 ? "ítem" : "ítems"}
          </span>
          <span className="tabular-nums">Ver venta · {formatMoney(totalCents)}</span>
        </Button>
      </div>

      {mobileCartOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col gap-3 bg-background p-3 xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Carrito de venta"
        >
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setMobileCartOpen(false)}>
              <X className="mr-1 h-4 w-4" /> Cerrar
            </Button>
          </div>
          <div className="min-h-0 flex-1">{cartPanel}</div>
        </div>
      )}

      {/* ------------------------------- Cobro --------------------------------- */}
      <Dialog
        open={showCheckout}
        onOpenChange={(open) => {
          if (!open) {
            if (completed) resetCheckout();
            else setShowCheckout(false);
          }
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-md">
          {completed ? (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Check className="h-8 w-8" />
              </div>
              <DialogHeader className="mt-4 items-center">
                <DialogTitle className="text-xl">¡Venta registrada!</DialogTitle>
                <DialogDescription>
                  {completed.docType} {completed.number} · {completed.payment}
                </DialogDescription>
              </DialogHeader>

              <p className="mt-5 text-3xl font-bold tabular-nums text-primary">
                {formatMoney(completed.totalCents)}
              </p>

              {completed.payment === "Efectivo" && (
                <div className="mt-4 w-full rounded-xl bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">Vuelto a entregar</p>
                  <p className="text-3xl font-bold tabular-nums">
                    {formatMoney(completed.changeCents)}
                  </p>
                </div>
              )}

              <div className="mt-5 grid w-full grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="mr-2 h-4 w-4" /> Imprimir
                </Button>
                <Button variant="outline">
                  <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
                </Button>
              </div>
              <Button className="mt-2 h-12 w-full" onClick={resetCheckout}>
                Nueva venta
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Finalizar venta</DialogTitle>
                <DialogDescription>Elige comprobante y forma de pago.</DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <div className="rounded-xl bg-primary/[0.06] p-4">
                  <p className="text-sm text-muted-foreground">Total de la venta</p>
                  <p className="mt-1 text-3xl font-bold tabular-nums text-primary">
                    {formatMoney(totalCents)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
                    Base imponible {formatMoney(baseCents)} · IGV 18%{" "}
                    {formatMoney(igvCents)}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Comprobante</p>
                  <div className="grid grid-cols-3 gap-2">
                    {DOC_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setDocType(type);
                          setCheckoutError("");
                        }}
                        aria-pressed={docType === type}
                        className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                          docType === type
                            ? "border-primary bg-primary/[0.06] text-primary"
                            : "hover:bg-muted"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  {docType !== "Nota de venta" && (
                    <Input
                      inputMode="numeric"
                      maxLength={11}
                      value={docNumber}
                      onChange={(e) => {
                        setDocNumber(e.target.value.replace(/\D/g, ""));
                        setCheckoutError("");
                      }}
                      placeholder={
                        docType === "Factura" ? "RUC (11 dígitos)" : "DNI (opcional)"
                      }
                      aria-label={docType === "Factura" ? "RUC" : "DNI"}
                    />
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {PAYMENTS.map(({ name, icon: Icon }) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setPayment(name);
                        setCheckoutError("");
                      }}
                      aria-pressed={payment === name}
                      className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-medium transition ${
                        payment === name
                          ? "border-primary bg-primary/[0.06] text-primary"
                          : "hover:bg-muted"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {name}
                    </button>
                  ))}
                </div>

                {payment === "Efectivo" && (
                  <div className="space-y-3">
                    <div className="rounded-xl border p-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Monto recibido</span>
                        <span className="text-xl font-bold tabular-nums">
                          {receivedInput ? `S/ ${receivedInput}` : "S/ 0.00"}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Vuelto</span>
                        <span
                          className={`font-semibold tabular-nums ${
                            receivedCents >= totalCents && receivedCents > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : ""
                          }`}
                        >
                          {formatMoney(changeCents)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReceivedInput((totalCents / 100).toFixed(2));
                          setCheckoutError("");
                        }}
                        className="rounded-lg border bg-primary/[0.06] px-2 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10"
                      >
                        Exacto
                      </button>
                      {[50, 100, 200].map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => {
                            setReceivedInput(String(amount));
                            setCheckoutError("");
                          }}
                          className="rounded-lg border px-2 py-2 text-xs font-semibold tabular-nums transition hover:bg-muted"
                        >
                          S/ {amount}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"].map(
                        (key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => pressKey(key)}
                            aria-label={key === "back" ? "Borrar" : key}
                            className="flex h-11 items-center justify-center rounded-lg border text-base font-semibold transition hover:bg-muted active:scale-95"
                          >
                            {key === "back" ? <Delete className="h-4 w-4" /> : key}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                )}

                {payment === "Yape / Plin" && (
                  <Input
                    value={operationNumber}
                    onChange={(e) => setOperationNumber(e.target.value)}
                    placeholder="N.º de operación (opcional)"
                    aria-label="Número de operación"
                  />
                )}

                {checkoutError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
                  >
                    {checkoutError}
                  </p>
                )}

                <Button
                  className="h-12 w-full"
                  onClick={finishSale}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Registrando…
                    </>
                  ) : (
                    <>Confirmar venta · {formatMoney(totalCents)}</>
                  )}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}