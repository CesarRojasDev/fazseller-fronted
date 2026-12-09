// Datos de ejemplo. Reemplazar por llamadas a la API .NET (TanStack Query cuando integres).
export const currentUser = { name: "Augusto", company: "Mi Tienda SAC", role: "Owner" as const };

export const currentPlan = { name: "Free", productLimit: 50, productsUsed: 12 };

export type Product = {
  id: string; name: string; category: string; sku: string; price: number; stock: number;
  status: "active" | "draft" | "out";
};

export const products: Product[] = [
  { id: "1", name: "Polo azul M", category: "Ropa", sku: "POLO-AZL-M", price: 24.9, stock: 42, status: "active" },
  { id: "2", name: "Polo negro L", category: "Ropa", sku: "POLO-NGR-L", price: 24.9, stock: 8, status: "active" },
  { id: "3", name: "Gorra clásica", category: "Accesorios", sku: "GORR-NGR-U", price: 14.5, stock: 120, status: "active" },
  { id: "4", name: "Mochila urbana", category: "Accesorios", sku: "MOCH-GRS-U", price: 39, stock: 16, status: "active" },
  { id: "5", name: "Zapatillas runner", category: "Calzado", sku: "ZAPA-BLC-42", price: 119, stock: 0, status: "out" },
  { id: "6", name: "Casaca impermeable", category: "Ropa", sku: "CASA-AZL-L", price: 89.9, stock: 0, status: "draft" },
  { id: "7", name: "Polo blanco S", category: "Ropa", sku: "POLO-BLC-S", price: 24.9, stock: 31, status: "active" },
];

export const recentActivity = [
  { id: "a1", text: "Generaste el catálogo “Verano 2026”", time: "Hace 2 h", type: "catalog" },
  { id: "a2", text: "Importaste 248 productos desde productos.xlsx", time: "Ayer", type: "import" },
  { id: "a3", text: "Creaste 18 SKU para la línea Polos", time: "Hace 2 días", type: "sku" },
  { id: "a4", text: "Registraste una compra a Textil Lima (S/ 1,200)", time: "Hace 3 días", type: "purchase" },
];

export const plans = [
  { id: "free", name: "Free", price: 0, limit: "50", desc: "Descubre FazSeller y arranca tu negocio sin costos." },
  { id: "starter", name: "Starter", price: 9, limit: "500", desc: "Controla tus ventas y dale estructura a tu negocio." },
  { id: "pro", name: "Pro", price: 29, limit: "5,000", desc: "Lleva tu negocio al siguiente nivel sin complicaciones.", featured: true },
  { id: "business", name: "Business", price: 79, limit: "12,000", desc: "Sincroniza tus operaciones masivas y conecta a tu equipo." },
];

export const channels = ["Ripley", "Falabella", "Real Plaza", "Mercado Libre", "VTEX", "WooCommerce"];
