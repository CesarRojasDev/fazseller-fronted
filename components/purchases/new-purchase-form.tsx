"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Loader2,
  Package,
  PackageCheck,
  Paperclip,
  Plus,
  Search,
  Trash2,
  Truck,
  Wallet,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/* -------------------------------------------------------------------------- */
/*  Tipos                                                                     */
/* -------------------------------------------------------------------------- */

type Product = {
  id: string;
  name: string;
  sku: string;
  costCents: number; // último costo registrado
  priceCents: number; // precio de venta (incluye IGV)
};

type Supplier = { id: string; name: string; ruc: string };

// Los campos de texto se guardan como string para poder editarlos libremente
// (borrar, escribir "0.5", etc.). Se convierten a céntimos solo al calcular.
type Line = {
  product: Product;
  qtyInput: string;
  costInput: string; // en soles, ej. "75.00"
  receivedInput: string | null; // null = igual a la cantidad
};

type DocType = "Factura" | "Boleta" | "Nota de venta" | "Otro";
type PayMode = "full" | "credit" | "partial";
type PayMethod = "Efectivo" | "Transferencia" | "Yape / Plin" | "Tarjeta";
type ReceptionMode = "complete" | "partial" | "pending";

type ErrorKey =
  | "supplier"
  | "docNumber"
  | "purchaseDate"
  | "items"
  | "partial"
  | "dueDate"
  | "attachment";
type Errors = Partial<Record<ErrorKey, string>>;

type Draft = {
  supplierId: string;
  docType: DocType;
  docNumber: string;
  purchaseDate: string;
  dueDate: string;
  includesIgv: boolean;
  payMode: PayMode;
  partialInput: string;
  payMethod: PayMethod;
  discountInput: string;
  receptionMode: ReceptionMode;
  notes: string;
  lines: Line[];
  updateCosts: boolean;
};

const IGV_RATE = 0.18;
const DRAFT_KEY = "purchase-draft-v1";
const MAX_FILE_BYTES = 5 * 1024 * 1024;

/* -------------------------------------------------------------------------- */
/*  CAPA DE DATOS — reemplaza el interior de estas funciones por tu API       */
/*                                                                            */
/*  Contrato esperado del backend:                                            */
/*   GET  /api/productos?q=&limit=8    -> { items: Product[] }                */
/*   GET  /api/productos/por-sku/:sku  -> Product | 404                       */
/*   GET  /api/proveedores             -> Supplier[]                          */
/*   POST /api/proveedores             -> Supplier                            */
/*   POST /api/purchases (FormData: payload JSON + attachment opcional)       */
/*        -> 201 | 409 (documento duplicado) | 422                           */
/*  El servidor debe recalcular totales y estado de pago (no confiar en el    */
/*  cliente) y respetar el header Idempotency-Key.                            */
/* -------------------------------------------------------------------------- */

async function searchProducts(q: string, limit = 8): Promise<Product[]> {
  // const res = await fetch(`/api/productos?${new URLSearchParams({ q, limit: String(limit) })}`);
  // if (!res.ok) throw new Error();
  // return (await res.json()).items;
  return mock.search(q, limit);
}

async function getProductBySku(sku: string): Promise<Product | null> {
  // const res = await fetch(`/api/productos/por-sku/${encodeURIComponent(sku)}`);
  // if (res.status === 404) return null;
  // if (!res.ok) throw new Error();
  // return res.json();
  return mock.bySku(sku);
}

async function listSuppliers(): Promise<Supplier[]> {
  // const res = await fetch("/api/proveedores");
  // if (!res.ok) throw new Error();
  // return res.json();
  return mock.suppliers();
}

async function createSupplier(input: { name: string; ruc: string }): Promise<Supplier> {
  // const res = await fetch("/api/proveedores", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(input),
  // });
  // if (!res.ok) throw new Error();
  // return res.json();
  return mock.addSupplier(input);
}

async function createPurchase(body: FormData, idempotencyKey: string): Promise<void> {
  // const res = await fetch("/api/purchases", {
  //   method: "POST",
  //   headers: { "Idempotency-Key": idempotencyKey },
  //   body,
  // });
  // if (res.status === 409) throw new Error("DUPLICATE");
  // if (!res.ok) throw new Error("No se pudo registrar la compra.");
  void idempotencyKey;
  return mock.purchase(body);
}

/* ------------------------------ Mock de demo ------------------------------ */
// Simula el servidor para que lo pruebes ya. Bórralo al conectar tu API.
// Tip: usa el documento F001-000001 para ver el error de duplicado.

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_BASE = [
  { name: "Audífonos Bluetooth Pro", prefix: "AUD", costCents: 7500 },
  { name: "Mouse inalámbrico", prefix: "MOU", costCents: 3200 },
  { name: "Teclado mecánico RGB", prefix: "TEC", costCents: 11500 },
  { name: "Soporte para laptop", prefix: "SOP", costCents: 4500 },
  { name: "Webcam Full HD", prefix: "WEB", costCents: 9500 },
  { name: "Parlante portátil", prefix: "PAR", costCents: 6000 },
];
const MOCK_VARIANTS = [
  "", " Negro", " Blanco", " Azul", " Rojo", " Gris",
  " Plus", " Mini", " Max", " Lite", " Pack x2", " Premium",
];

const mockProducts: (Product & { key: string })[] = MOCK_VARIANTS.flatMap(
  (variant, v) =>
    MOCK_BASE.map((base, b) => {
      const n = v * MOCK_BASE.length + b + 1;
      const costCents = base.costCents + v * 250;
      const name = `${base.name}${variant}`;
      const sku = `${base.prefix}-${String(n).padStart(3, "0")}`;
      return {
        id: String(n),
        name,
        sku,
        costCents,
        priceCents: Math.round((costCents * 1.7) / 100) * 100 - 10,
        key: normalize(`${name} ${sku}`),
      };
    }),
);

let mockSuppliers: Supplier[] = [
  { id: "s1", name: "Distribuidora Tech Perú", ruc: "20512345671" },
  { id: "s2", name: "Importaciones del Norte", ruc: "20601234567" },
  { id: "s3", name: "Comercializadora Global", ruc: "20456789012" },
  { id: "s4", name: "Accesorios y Más SAC", ruc: "20998877665" },
];

const strip = ({ key: _k, ...p }: Product & { key: string }): Product => p;

// DEMO: la compra arranca con un producto para que simules el flujo completo.
// Pon SEED_DEMO_PRODUCT en false para empezar con la lista vacía.
const SEED_DEMO_PRODUCT = true;
const SEED_COUNT = SEED_DEMO_PRODUCT ? 1 : 0;

function seedLines(): Line[] {
  if (!SEED_DEMO_PRODUCT) return [];
  const product = strip(mockProducts[0]); // Audífonos Bluetooth Pro
  return [
    {
      product,
      qtyInput: "10",
      costInput: (product.costCents / 100).toFixed(2),
      receivedInput: null,
    },
  ];
}

const mock = {
  async search(q: string, limit: number) {
    await wait(200);
    const nq = normalize(q);
    return mockProducts.filter((p) => p.key.includes(nq)).slice(0, limit).map(strip);
  },
  async bySku(sku: string) {
    await wait(100);
    const found = mockProducts.find((p) => p.sku.toLowerCase() === sku.trim().toLowerCase());
    return found ? strip(found) : null;
  },
  async suppliers() {
    await wait(150);
    return [...mockSuppliers];
  },
  async addSupplier(input: { name: string; ruc: string }) {
    await wait(300);
    const created = { id: `s${Date.now()}`, ...input };
    mockSuppliers = [...mockSuppliers, created];
    return created;
  },
  async purchase(body: FormData) {
    await wait(800);
    const payload = JSON.parse(String(body.get("payload")));
    if (payload.documentNumber === "F001-000001") throw new Error("DUPLICATE");
  },
};

/* -------------------------------------------------------------------------- */
/*  Utilidades                                                                */
/* -------------------------------------------------------------------------- */

const money = (cents: number) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(
    cents / 100,
  );

const toCents = (value: string) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
};

const toDigits = (value: string) => value.replace(/\D/g, "");
const toDecimal = (value: string) => value.replace(/[^\d.]/g, "");

// Fecha local (no UTC): evita que en Lima, después de las 7 p. m., salga mañana.
function todayLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function addDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(y, m - 1, d + days);
  const mm = String(next.getMonth() + 1).padStart(2, "0");
  const dd = String(next.getDate()).padStart(2, "0");
  return `${next.getFullYear()}-${mm}-${dd}`;
}

const lineQty = (l: Line) => parseInt(l.qtyInput, 10) || 0;
const lineCost = (l: Line) => toCents(l.costInput);

const selectClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-[invalid=true]:border-red-500";

const DOC_TYPES: { value: DocType; label: string }[] = [
  { value: "Factura", label: "Factura" },
  { value: "Boleta", label: "Boleta" },
  { value: "Nota de venta", label: "Nota de venta" },
  { value: "Otro", label: "Otro" },
];

const PAY_METHODS: PayMethod[] = ["Efectivo", "Transferencia", "Yape / Plin", "Tarjeta"];

/* -------------------------------------------------------------------------- */
/*  Componentes pequeños                                                      */
/* -------------------------------------------------------------------------- */

function Panel({
  icon: Icon,
  title,
  subtitle,
  right,
  children,
}: {
  icon: typeof Truck;
  title: string;
  subtitle: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">{title}</h2>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        {right}
      </div>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`rounded-xl border px-2 py-2.5 text-center text-xs font-medium transition ${
            value === option.value
              ? "border-primary bg-primary/[0.06] text-primary"
              : "hover:bg-muted"
          }`}
        >
          {option.label}
          {option.hint && (
            <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
              {option.hint}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ----------------------- Buscador de productos (combobox) ----------------- */

function ProductSearch({
  onPick,
  inputRef,
  invalid,
}: {
  onPick: (product: Product) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  invalid: boolean;
}) {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  const query = debounced.trim();
  const tooShort = q.trim().length > 0 && q.trim().length < 2;

  useEffect(() => {
    const id = setTimeout(() => setDebounced(q), 250);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchProducts(query)
      .then((items) => {
        if (cancelled) return;
        setResults(items);
        setActive(0);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    function onDown(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function pick(product: Product) {
    onPick(product);
    setQ("");
    setDebounced("");
    setResults([]);
    setOpen(false);
    setMessage("");
    inputRef.current?.focus(); // seguir agregando sin tocar el mouse
  }

  async function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter") {
      event.preventDefault(); // nunca envía el formulario
      const code = q.trim();
      if (!code) return;
      try {
        // Escáner de código de barras: un SKU exacto se agrega directo
        const exact = await getProductBySku(code);
        if (exact) return pick(exact);
      } catch {
        /* si falla el SKU, usa el resultado seleccionado */
      }
      const chosen = results[active];
      if (chosen) pick(chosen);
      else setMessage("No se encontró el producto.");
    }
  }

  const showList = open && q.trim().length >= 2;

  return (
    <div ref={wrapRef} className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id="product-search"
        ref={inputRef}
        role="combobox"
        aria-expanded={showList}
        aria-controls="product-listbox"
        aria-activedescendant={showList && results[active] ? `po-${results[active].id}` : undefined}
        aria-invalid={invalid}
        aria-label="Buscar producto"
        autoComplete="off"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setMessage("");
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Busca por nombre o escanea un SKU…"
        className="h-11 pl-9 pr-10 aria-[invalid=true]:border-red-500"
      />
      <div className="absolute right-3 top-1/2 -translate-y-1/2">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : (
          <kbd className="pointer-events-none hidden rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
            /
          </kbd>
        )}
      </div>

      {tooShort && (
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Escribe al menos 2 letras para buscar.
        </p>
      )}
      {message && (
        <p role="alert" className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
          {message}
        </p>
      )}

      {showList && (
        <div
          id="product-listbox"
          role="listbox"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border bg-popover p-1 shadow-lg"
        >
          {results.map((product, index) => (
            <div
              key={product.id}
              id={`po-${product.id}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(product)}
              onMouseEnter={() => setActive(index)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 ${
                index === active ? "bg-muted" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{product.name}</p>
                <p className="text-[11px] text-muted-foreground">{product.sku}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold tabular-nums">
                  {money(product.costCents)}
                </p>
                <p className="text-[10px] text-muted-foreground">último costo</p>
              </div>
            </div>
          ))}
          {!loading && results.length === 0 && (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No se encontraron productos.
            </p>
          )}
          {loading && results.length === 0 && (
            <p className="flex items-center justify-center gap-2 p-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Buscando…
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Fila de producto -------------------------- */

function LineRow({
  line,
  partialMode,
  includesIgv,
  onChange,
  onRemove,
}: {
  line: Line;
  partialMode: boolean;
  includesIgv: boolean;
  onChange: (patch: Partial<Line>) => void;
  onRemove: () => void;
}) {
  const qty = lineQty(line);
  const cost = lineCost(line);
  const last = line.product.costCents;
  const pct = last > 0 ? ((cost - last) / last) * 100 : 0;

  // Margen aproximado contra el precio de venta (que incluye IGV)
  const costWithIgv = includesIgv ? cost : Math.round(cost * (1 + IGV_RATE));
  const price = line.product.priceCents;
  const margin = price > 0 && cost > 0 ? Math.round(((price - costWithIgv) / price) * 100) : null;

  const gridCols = partialMode
    ? "md:grid-cols-[minmax(0,1fr)_84px_120px_84px_110px_32px]"
    : "md:grid-cols-[minmax(0,1fr)_84px_120px_110px_32px]";

  const cellLabel = "mb-1 block text-[11px] font-medium text-muted-foreground md:hidden";

  return (
    <li
      className={`relative grid gap-3 rounded-xl border bg-card p-3 pr-10 md:items-center md:pr-3 ${gridCols}`}
    >
      <div className="min-w-0">
        <p className="line-clamp-2 text-sm font-medium">{line.product.name}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
          <span>{line.product.sku}</span>
          {margin !== null && (
            <span
              className={`font-medium ${
                margin < 0
                  ? "text-red-600 dark:text-red-400"
                  : margin < 15
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              Margen {margin}%
            </span>
          )}
        </p>
      </div>

      <label className="block">
        <span className={cellLabel}>Cantidad</span>
        <Input
          inputMode="numeric"
          value={line.qtyInput}
          onChange={(e) => onChange({ qtyInput: toDigits(e.target.value) })}
          onBlur={() => {
            if (!lineQty(line)) onChange({ qtyInput: "1" });
          }}
          aria-label={`Cantidad de ${line.product.name}`}
          className="h-9 tabular-nums"
        />
      </label>

      <label className="block">
        <span className={cellLabel}>Costo unitario (S/)</span>
        <Input
          inputMode="decimal"
          value={line.costInput}
          onChange={(e) => onChange({ costInput: toDecimal(e.target.value) })}
          onBlur={() => onChange({ costInput: (toCents(line.costInput) / 100).toFixed(2) })}
          aria-label={`Costo unitario de ${line.product.name}`}
          className="h-9 tabular-nums"
        />
        <span className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
          Último {money(last)}
          {Math.abs(pct) >= 0.5 && (
            <span
              className={`font-semibold ${
                pct > 0
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {pct > 0 ? "▲" : "▼"} {Math.abs(Math.round(pct))}%
            </span>
          )}
        </span>
      </label>

      {partialMode && (
        <label className="block">
          <span className={cellLabel}>Recibido</span>
          <Input
            inputMode="numeric"
            value={line.receivedInput ?? line.qtyInput}
            onChange={(e) => onChange({ receivedInput: toDigits(e.target.value) })}
            aria-label={`Unidades recibidas de ${line.product.name}`}
            className="h-9 tabular-nums"
          />
        </label>
      )}

      <div className="md:text-right">
        <span className={cellLabel}>Importe</span>
        <p className="text-sm font-semibold tabular-nums">{money(qty * cost)}</p>
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="absolute right-3 top-3 text-muted-foreground transition hover:text-red-600 md:static md:justify-self-end"
        aria-label={`Eliminar ${line.product.name}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/*  Formulario principal                                                      */
/* -------------------------------------------------------------------------- */

export function NewPurchaseForm() {
  const router = useRouter();

  // Proveedor y documento
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [supplierId, setSupplierId] = useState("");
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: "", ruc: "" });
  const [newSupplierError, setNewSupplierError] = useState("");
  const [savingSupplier, setSavingSupplier] = useState(false);
  const [docType, setDocType] = useState<DocType>("Factura");
  const [docNumber, setDocNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [includesIgv, setIncludesIgv] = useState(true);

  // Productos
  const [lines, setLines] = useState<Line[]>(seedLines);
  const [updateCosts, setUpdateCosts] = useState(true);

  // Pago y recepción
  const [discountInput, setDiscountInput] = useState("");
  const [payMode, setPayMode] = useState<PayMode>("full");
  const [partialInput, setPartialInput] = useState("");
  const [payMethod, setPayMethod] = useState<PayMethod>("Transferencia");
  const [receptionMode, setReceptionMode] = useState<ReceptionMode>("complete");
  const [notes, setNotes] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  // Estado de la pantalla
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const idempotencyKey = useRef<string | null>(null);
  const submitted = useRef(false);

  /* ------------------------------- Derivados ------------------------------- */

  const subtotalCents = lines.reduce((sum, l) => sum + lineQty(l) * lineCost(l), 0);
  const rawDiscount = toCents(discountInput);
  const discountCents = Math.min(subtotalCents, rawDiscount);
  const discountClamped = rawDiscount > subtotalCents && subtotalCents > 0;

  let baseCents: number;
  let igvCents: number;
  let totalCents: number;
  if (includesIgv) {
    totalCents = subtotalCents - discountCents;
    baseCents = Math.round(totalCents / (1 + IGV_RATE));
    igvCents = totalCents - baseCents;
  } else {
    baseCents = subtotalCents - discountCents;
    igvCents = Math.round(baseCents * IGV_RATE);
    totalCents = baseCents + igvCents;
  }

  const partialCents = toCents(partialInput);
  const paidCents =
    payMode === "full" ? totalCents : payMode === "credit" ? 0 : Math.min(partialCents, totalCents);
  const balanceCents = totalCents - paidCents;

  // El estado de pago se DERIVA de los montos: nunca queda desactualizado
  const paymentStatus: "Pending" | "Partial" | "Paid" =
    paidCents <= 0 ? "Pending" : paidCents >= totalCents ? "Paid" : "Partial";
  const paymentLabel = { Pending: "Pendiente", Partial: "Parcial", Paid: "Pagada" }[paymentStatus];

  const totalUnits = lines.reduce((sum, l) => sum + lineQty(l), 0);

  function receivedQty(l: Line) {
    const qty = lineQty(l);
    if (receptionMode === "complete") return qty;
    if (receptionMode === "pending") return 0;
    const raw = l.receivedInput === null ? qty : parseInt(l.receivedInput, 10) || 0;
    return Math.min(Math.max(raw, 0), qty);
  }
  const receivedUnits = lines.reduce((sum, l) => sum + receivedQty(l), 0);

  const isDirty =
    lines.length > SEED_COUNT || docNumber.trim() !== "" || notes.trim() !== "" || discountInput !== "";

  const draft = useMemo<Draft>(
    () => ({
      supplierId, docType, docNumber, purchaseDate, dueDate, includesIgv, payMode,
      partialInput, payMethod, discountInput, receptionMode, notes, lines, updateCosts,
    }),
    [
      supplierId, docType, docNumber, purchaseDate, dueDate, includesIgv, payMode,
      partialInput, payMethod, discountInput, receptionMode, notes, lines, updateCosts,
    ],
  );

  /* --------------------------------- Efectos ------------------------------- */

  // Datos iniciales
  useEffect(() => {
    setPurchaseDate((current) => current || todayLocal());
    listSuppliers().then(setSuppliers).catch(() => setSuppliers([]));

    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Draft;
        if (saved.lines?.length || saved.docNumber) setPendingDraft(saved);
      }
    } catch {
      /* sin borrador */
    }
  }, []);

  // Autoguardado de borrador (500 ms después del último cambio)
  useEffect(() => {
    if (!isDirty || submitted.current || pendingDraft) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        /* almacenamiento lleno o bloqueado */
      }
    }, 500);
    return () => clearTimeout(id);
  }, [draft, isDirty, pendingDraft]);

  // Aviso al cerrar la pestaña con cambios sin guardar
  useEffect(() => {
    if (!isDirty) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (submitted.current) return;
      event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Atajos: "/" busca producto, F2 registra la compra
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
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
      if (event.key === "F2") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* -------------------------------- Acciones ------------------------------- */

  function clearError(key: ErrorKey) {
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  }

  function addProduct(product: Product) {
    clearError("items");
    setLines((current) => {
      const existing = current.find((l) => l.product.id === product.id);
      if (existing) {
        return current.map((l) =>
          l.product.id === product.id ? { ...l, qtyInput: String(lineQty(l) + 1) } : l,
        );
      }
      return [
        ...current,
        {
          product,
          qtyInput: "1",
          costInput: (product.costCents / 100).toFixed(2),
          receivedInput: null,
        },
      ];
    });
  }

  function patchLine(id: string, patch: Partial<Line>) {
    setLines((current) => current.map((l) => (l.product.id === id ? { ...l, ...patch } : l)));
  }

  function removeLine(id: string) {
    setLines((current) => current.filter((l) => l.product.id !== id));
  }

  function changePayMode(mode: PayMode) {
    setPayMode(mode);
    clearError("partial");
    if (mode === "credit" && !dueDate) {
      setDueDate(addDays(purchaseDate || todayLocal(), 30));
    }
  }

  async function saveSupplier() {
    const name = newSupplier.name.trim();
    if (name.length < 3) return setNewSupplierError("Ingresa el nombre del proveedor.");
    if (!/^\d{11}$/.test(newSupplier.ruc)) {
      return setNewSupplierError("El RUC debe tener 11 dígitos.");
    }
    setSavingSupplier(true);
    setNewSupplierError("");
    try {
      const created = await createSupplier({ name, ruc: newSupplier.ruc });
      setSuppliers((current) => [...current, created]);
      setSupplierId(created.id);
      clearError("supplier");
      setNewSupplier({ name: "", ruc: "" });
      setShowNewSupplier(false);
    } catch {
      setNewSupplierError("No se pudo guardar el proveedor. Intenta de nuevo.");
    } finally {
      setSavingSupplier(false);
    }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/^(image\/|application\/pdf)/.test(file.type)) {
      return setErrors((c) => ({ ...c, attachment: "Sube una imagen o un PDF." }));
    }
    if (file.size > MAX_FILE_BYTES) {
      return setErrors((c) => ({ ...c, attachment: "El archivo no puede pesar más de 5 MB." }));
    }
    clearError("attachment");
    setAttachment(file);
  }

  function restoreDraft() {
    if (!pendingDraft) return;
    const d = pendingDraft;
    setSupplierId(d.supplierId);
    setDocType(d.docType);
    setDocNumber(d.docNumber);
    setPurchaseDate(d.purchaseDate || todayLocal());
    setDueDate(d.dueDate);
    setIncludesIgv(d.includesIgv);
    setPayMode(d.payMode);
    setPartialInput(d.partialInput);
    setPayMethod(d.payMethod);
    setDiscountInput(d.discountInput);
    setReceptionMode(d.receptionMode);
    setNotes(d.notes);
    setLines(d.lines);
    setUpdateCosts(d.updateCosts);
    setPendingDraft(null);
  }

  function discardDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setPendingDraft(null);
  }

  function confirmLeave(event: React.MouseEvent) {
    if (isDirty && !submitted.current && !window.confirm("Hay cambios sin guardar. ¿Salir de todos modos?")) {
      event.preventDefault();
    }
  }

  function validate(): Errors {
    const e: Errors = {};

    if (!supplierId) e.supplier = "Selecciona un proveedor.";

    const doc = docNumber.trim();
    if (!doc) e.docNumber = "Ingresa el número del documento.";
    else if ((docType === "Factura" || docType === "Boleta") && !/^[A-Z0-9]{1,4}-\d{1,10}$/.test(doc)) {
      e.docNumber = "Formato inválido. Ejemplo: F001-000123.";
    }

    if (!purchaseDate) e.purchaseDate = "Indica la fecha de compra.";

    if (lines.length === 0) e.items = "Agrega al menos un producto a la compra.";
    else if (lines.some((l) => lineQty(l) < 1)) e.items = "Revisa las cantidades: el mínimo es 1.";

    if (payMode === "partial") {
      if (partialCents <= 0) e.partial = "Ingresa el monto pagado.";
      else if (partialCents > totalCents) e.partial = "El monto pagado no puede superar el total.";
    }

    if (totalCents > 0 && balanceCents > 0) {
      if (!dueDate) e.dueDate = "Indica la fecha de vencimiento del saldo.";
      else if (purchaseDate && dueDate < purchaseDate) {
        e.dueDate = "El vencimiento no puede ser anterior a la compra.";
      }
    }

    return e;
  }

  function focusFirst(found: Errors) {
    const order: [ErrorKey, string][] = [
      ["supplier", "field-supplier"],
      ["docNumber", "field-docNumber"],
      ["purchaseDate", "field-purchaseDate"],
      ["items", "product-search"],
      ["partial", "field-partial"],
      ["dueDate", "field-dueDate"],
    ];
    const hit = order.find(([key]) => found[key]);
    if (!hit) return;
    const el = document.getElementById(hit[1]);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus({ preventScroll: true });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return; // evita doble envío
    setSubmitError("");

    const found = validate();
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      focusFirst(found);
      return;
    }

    const payload = {
      supplierId,
      documentType: docType,
      documentNumber: docNumber.trim(),
      purchaseDate,
      dueDate: balanceCents > 0 ? dueDate : null,
      costsIncludeIgv: includesIgv,
      receptionStatus: receptionMode,
      paymentStatus,
      paymentMethod: paidCents > 0 ? payMethod : null,
      paidCents,
      discountCents,
      baseCents,
      igvCents,
      totalCents,
      updateProductCosts: updateCosts,
      notes: notes.trim(),
      items: lines.map((l) => ({
        productId: l.product.id,
        quantity: lineQty(l),
        receivedQuantity: receivedQty(l),
        unitCostCents: lineCost(l),
      })),
    };

    const body = new FormData();
    body.append("payload", JSON.stringify(payload));
    if (attachment) body.append("attachment", attachment);

    // La misma clave en los reintentos evita que se duplique la compra
    idempotencyKey.current ??= crypto.randomUUID();

    try {
      setSaving(true);
      await createPurchase(body, idempotencyKey.current);

      submitted.current = true;
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      router.push("/compras");
      router.refresh();
    } catch (err) {
      if (err instanceof Error && err.message === "DUPLICATE") {
        const dup = { docNumber: "Ya existe una compra con este documento para este proveedor." };
        setErrors(dup);
        focusFirst(dup);
      } else {
        setSubmitError(
          err instanceof Error ? err.message : "Ocurrió un error al registrar la compra.",
        );
      }
    } finally {
      setSaving(false);
    }
  }

  /* ---------------------------------- Vista -------------------------------- */

  const selectedSupplier = suppliers.find((s) => s.id === supplierId);

  const statusClass =
    paymentStatus === "Paid"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
      : paymentStatus === "Partial"
        ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
        : "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300";

  return (
    <form
      id="purchase-form"
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      onKeyDown={(event) => {
        // Enter dentro de un campo nunca envía la compra (útil con lector de códigos)
        if (event.key === "Enter" && (event.target as HTMLElement).tagName === "INPUT") {
          event.preventDefault();
        }
      }}
      className="space-y-4 pb-24 xl:pb-0"
    >
      {/* Encabezado */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon">
            <Link href="/compras" aria-label="Volver a compras" onClick={confirmLeave}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Nueva compra</h1>
            <p className="text-sm text-muted-foreground">
              Registra la mercadería que compraste a tus proveedores.
            </p>
          </div>
        </div>

        {isDirty ? (
          <Badge
            variant="outline"
            className="gap-1.5 border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Borrador sin guardar
          </Badge>
        ) : (
          <Badge variant="outline" className="gap-1.5 bg-primary/[0.06] text-primary">
            <FileText className="h-3.5 w-3.5" />
            Registro de compra
          </Badge>
        )}
      </header>

      {/* Borrador recuperable */}
      {pendingDraft && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/[0.05] p-4"
        >
          <div>
            <p className="text-sm font-semibold">Tienes una compra sin terminar</p>
            <p className="text-xs text-muted-foreground">
              {pendingDraft.lines.length} productos
              {pendingDraft.docNumber ? ` · ${pendingDraft.docNumber}` : ""}. ¿Quieres continuar donde la dejaste?
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={discardDraft}>
              Descartar
            </Button>
            <Button type="button" size="sm" onClick={restoreDraft}>
              Restaurar
            </Button>
          </div>
        </div>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* ------------------------------ Columna principal ------------------------------ */}
        <div className="min-w-0 space-y-4">
          {/* Proveedor y documento */}
          <Panel
            icon={Truck}
            title="Proveedor y documento"
            subtitle="Datos de origen de la compra."
          >
            <Field id="field-supplier" label="Proveedor" required error={errors.supplier}>
              <div className="flex gap-2">
                <select
                  id="field-supplier"
                  value={supplierId}
                  aria-invalid={!!errors.supplier}
                  aria-describedby={errors.supplier ? "field-supplier-error" : undefined}
                  onChange={(e) => {
                    setSupplierId(e.target.value);
                    clearError("supplier");
                  }}
                  className={selectClass}
                >
                  <option value="">Seleccionar proveedor</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · RUC {s.ruc}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setShowNewSupplier((v) => !v)}
                  aria-expanded={showNewSupplier}
                >
                  <Plus className="mr-1 h-4 w-4" /> Nuevo
                </Button>
              </div>
            </Field>

            {showNewSupplier && (
              <div className="space-y-3 rounded-xl border border-dashed bg-muted/20 p-3">
                <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
                  <Input
                    value={newSupplier.name}
                    onChange={(e) => setNewSupplier((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Razón social"
                    aria-label="Razón social del proveedor"
                  />
                  <Input
                    inputMode="numeric"
                    maxLength={11}
                    value={newSupplier.ruc}
                    onChange={(e) => setNewSupplier((s) => ({ ...s, ruc: toDigits(e.target.value) }))}
                    placeholder="RUC (11 dígitos)"
                    aria-label="RUC del proveedor"
                  />
                </div>
                {newSupplierError && (
                  <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                    {newSupplierError}
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setShowNewSupplier(false)}>
                    Cancelar
                  </Button>
                  <Button type="button" size="sm" onClick={saveSupplier} disabled={savingSupplier}>
                    {savingSupplier && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                    Guardar proveedor
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Comprobante</p>
              <Segmented
                label="Tipo de documento"
                value={docType}
                options={DOC_TYPES}
                onChange={(v) => {
                  setDocType(v);
                  clearError("docNumber");
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="field-docNumber" label="Número de documento" required error={errors.docNumber}>
                <Input
                  id="field-docNumber"
                  value={docNumber}
                  aria-invalid={!!errors.docNumber}
                  aria-describedby={errors.docNumber ? "field-docNumber-error" : undefined}
                  onChange={(e) => {
                    setDocNumber(e.target.value.toUpperCase());
                    clearError("docNumber");
                  }}
                  placeholder="Ej. F001-000123"
                  className="aria-[invalid=true]:border-red-500"
                />
              </Field>

              <Field id="field-purchaseDate" label="Fecha de compra" required error={errors.purchaseDate}>
                <Input
                  id="field-purchaseDate"
                  type="date"
                  value={purchaseDate}
                  aria-invalid={!!errors.purchaseDate}
                  onChange={(e) => {
                    setPurchaseDate(e.target.value);
                    clearError("purchaseDate");
                  }}
                />
              </Field>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={includesIgv}
              onClick={() => setIncludesIgv((v) => !v)}
              className="flex w-full items-center justify-between gap-4 rounded-xl border p-3 text-left transition hover:bg-muted/40"
            >
              <div>
                <p className="text-sm font-medium">Los costos incluyen IGV</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {includesIgv
                    ? "El IGV (18%) se desglosa dentro del costo que ingresas."
                    : "El IGV (18%) se suma al costo que ingresas."}
                </p>
              </div>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  includesIgv ? "bg-primary" : "bg-muted-foreground/30"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    includesIgv ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </span>
            </button>
          </Panel>

          {/* Productos */}
          <Panel
            icon={Package}
            title="Productos de la compra"
            subtitle="Busca o escanea y ajusta cantidad y costo."
            right={
              <Badge variant="secondary" className="tabular-nums">
                {lines.length} {lines.length === 1 ? "producto" : "productos"} · {totalUnits} u.
              </Badge>
            }
          >
            <div className="space-y-1.5">
              <ProductSearch
                onPick={addProduct}
                inputRef={searchRef}
                invalid={!!errors.items}
              />
              {errors.items && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.items}
                </p>
              )}
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-dashed bg-muted/20 px-4 py-12 text-center">
                <Package className="h-8 w-8 text-muted-foreground/60" />
                <p className="mt-3 text-sm font-medium">Todavía no agregaste productos</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Escribe un nombre, o escanea un código y presiona Enter.
                </p>
              </div>
            ) : (
              <>
                <div
                  className={`hidden gap-3 px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground md:grid ${
                    receptionMode === "partial"
                      ? "md:grid-cols-[minmax(0,1fr)_84px_120px_84px_110px_32px]"
                      : "md:grid-cols-[minmax(0,1fr)_84px_120px_110px_32px]"
                  }`}
                >
                  <span>Producto</span>
                  <span>Cantidad</span>
                  <span>Costo unit.</span>
                  {receptionMode === "partial" && <span>Recibido</span>}
                  <span className="text-right">Importe</span>
                  <span />
                </div>

                <ul className="space-y-2">
                  {lines.map((line) => (
                    <LineRow
                      key={line.product.id}
                      line={line}
                      partialMode={receptionMode === "partial"}
                      includesIgv={includesIgv}
                      onChange={(patch) => patchLine(line.product.id, patch)}
                      onRemove={() => removeLine(line.product.id)}
                    />
                  ))}
                </ul>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-muted/30 p-3">
                  <input
                    type="checkbox"
                    checked={updateCosts}
                    onChange={(e) => setUpdateCosts(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]"
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      Actualizar el costo de los productos
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Guarda estos costos como “último costo” para calcular tus márgenes.
                    </span>
                  </span>
                </label>
              </>
            )}
          </Panel>

          {/* Recepción */}
          <Panel
            icon={PackageCheck}
            title="Recepción de mercadería"
            subtitle="Indica si los productos ya ingresaron a tu negocio."
          >
            <Segmented
              label="Estado de recepción"
              value={receptionMode}
              onChange={setReceptionMode}
              options={[
                { value: "complete", label: "Recibida", hint: "Suma todo al stock" },
                { value: "partial", label: "Parcial", hint: "Defines lo recibido" },
                { value: "pending", label: "Pendiente", hint: "No suma al stock" },
              ]}
            />
            <p className="text-xs text-muted-foreground tabular-nums">
              {receptionMode === "pending"
                ? "La compra se registra sin aumentar el stock."
                : `Ingresarán ${receivedUnits} de ${totalUnits} unidades al inventario.`}
            </p>

            <Field id="field-notes" label="Observaciones">
              <textarea
                id="field-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Condiciones de entrega, guía de remisión, detalles…"
                rows={3}
                className="w-full resize-none rounded-md border bg-background px-3 py-2 text-sm outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </Field>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Factura o boleta (foto o PDF)</p>
              {attachment ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/20 px-3 py-2.5">
                  <span className="flex min-w-0 items-center gap-2 text-sm">
                    <Paperclip className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{attachment.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {(attachment.size / 1024 / 1024).toFixed(1)} MB
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-muted-foreground transition hover:text-red-600"
                    aria-label="Quitar archivo adjunto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-5 text-sm text-muted-foreground transition hover:border-primary/40 hover:bg-muted/30 hover:text-foreground">
                  <Paperclip className="h-4 w-4" />
                  Adjuntar archivo (máx. 5 MB)
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={onFile}
                    className="sr-only"
                  />
                </label>
              )}
              {errors.attachment && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.attachment}
                </p>
              )}
            </div>
          </Panel>
        </div>

        {/* --------------------------------- Resumen -------------------------------- */}
        <aside className="xl:sticky xl:top-4">
          <div className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm xl:max-h-[calc(100vh-7rem)]">
            <div className="flex items-center gap-2.5 border-b p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Wallet className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">Resumen de compra</h2>
                <p className="text-xs text-muted-foreground">
                  {selectedSupplier ? selectedSupplier.name : "Sin proveedor"}
                </p>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              {/* Totales */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="field-discount" className="text-sm text-muted-foreground">
                    Descuento (S/)
                  </label>
                  <Input
                    id="field-discount"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(toDecimal(e.target.value))}
                    className="h-9 w-28 text-right tabular-nums"
                  />
                </div>
                {discountClamped && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400">
                    El descuento no puede superar el subtotal: se aplicará {money(discountCents)}.
                  </p>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{money(subtotalCents)}</span>
                  </div>
                  {discountCents > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Descuento</span>
                      <span className="tabular-nums">- {money(discountCents)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Base imponible</span>
                    <span className="tabular-nums">{money(baseCents)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>IGV 18%</span>
                    <span className="tabular-nums">{money(igvCents)}</span>
                  </div>
                  <div className="flex items-end justify-between border-t pt-3">
                    <span className="text-sm font-semibold">Total de compra</span>
                    <span className="text-2xl font-bold tracking-tight text-primary tabular-nums">
                      {money(totalCents)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pago */}
              <div className="space-y-3 border-t pt-4">
                <p className="text-xs font-medium text-muted-foreground">Condición de pago</p>
                <Segmented
                  label="Condición de pago"
                  value={payMode}
                  onChange={changePayMode}
                  options={[
                    { value: "full", label: "Pagada" },
                    { value: "partial", label: "Parcial" },
                    { value: "credit", label: "A crédito" },
                  ]}
                />

                {payMode === "partial" && (
                  <Field id="field-partial" label="Monto pagado (S/)" error={errors.partial}>
                    <Input
                      id="field-partial"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={partialInput}
                      aria-invalid={!!errors.partial}
                      aria-describedby={errors.partial ? "field-partial-error" : undefined}
                      onChange={(e) => {
                        setPartialInput(toDecimal(e.target.value));
                        clearError("partial");
                      }}
                      className="tabular-nums aria-[invalid=true]:border-red-500"
                    />
                  </Field>
                )}

                {paidCents > 0 && (
                  <Field id="field-payMethod" label="Medio de pago">
                    <select
                      id="field-payMethod"
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value as PayMethod)}
                      className={selectClass}
                    >
                      {PAY_METHODS.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </Field>
                )}

                {balanceCents > 0 && (
                  <Field id="field-dueDate" label="Vence el" required error={errors.dueDate}>
                    <Input
                      id="field-dueDate"
                      type="date"
                      value={dueDate}
                      min={purchaseDate}
                      aria-invalid={!!errors.dueDate}
                      aria-describedby={errors.dueDate ? "field-dueDate-error" : undefined}
                      onChange={(e) => {
                        setDueDate(e.target.value);
                        clearError("dueDate");
                      }}
                    />
                  </Field>
                )}

                <div className="flex items-center justify-between rounded-xl bg-muted/40 p-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Saldo pendiente</p>
                    <p
                      className={`text-lg font-bold tabular-nums ${
                        balanceCents > 0
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {money(balanceCents)}
                    </p>
                  </div>
                  <Badge variant="outline" className={statusClass}>
                    Pago {paymentLabel.toLowerCase()}
                  </Badge>
                </div>
              </div>

              {/* Resumen rápido */}
              <div className="space-y-2 rounded-xl bg-muted/40 p-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Documento</span>
                  <span className="truncate font-medium">
                    {docNumber ? `${docType} ${docNumber}` : "Sin número"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Unidades</span>
                  <span className="font-medium tabular-nums">{totalUnits}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Recepción</span>
                  <span className="font-medium">
                    {{ complete: "Recibida", partial: "Parcial", pending: "Pendiente" }[receptionMode]}
                  </span>
                </div>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
                >
                  {submitError}
                </p>
              )}
            </div>

            {/* Acciones (escritorio) */}
            <div className="hidden space-y-2 border-t bg-muted/30 p-4 xl:block">
              <Button type="submit" disabled={saving} className="h-12 w-full text-base">
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando…
                  </>
                ) : (
                  <>
                    Registrar compra
                    <kbd className="ml-2 rounded border border-primary-foreground/30 px-1.5 py-0.5 text-[10px] font-medium">
                      F2
                    </kbd>
                    <span className="ml-auto font-semibold tabular-nums">{money(totalCents)}</span>
                  </>
                )}
              </Button>
              <Button asChild type="button" variant="outline" className="w-full">
                <Link href="/compras" onClick={confirmLeave}>
                  Cancelar
                </Link>
              </Button>
            </div>
          </div>
        </aside>
      </div>

      {/* Barra inferior (móvil): total siempre visible y botón de registrar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-background/95 p-3 backdrop-blur xl:hidden">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Total de compra</p>
          <p className="text-lg font-bold leading-tight text-primary tabular-nums">
            {money(totalCents)}
          </p>
        </div>
        <Button type="submit" disabled={saving} className="ml-auto h-12 flex-1 text-base sm:flex-none sm:px-8">
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando…
            </>
          ) : (
            "Registrar compra"
          )}
        </Button>
      </div>
    </form>
  );
}