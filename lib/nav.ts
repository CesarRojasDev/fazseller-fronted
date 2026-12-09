import {
  BookOpen, Barcode, CreditCard, LayoutDashboard, Package, Receipt, Settings, ShoppingCart, Tags, Wand2,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; badge?: string };
export type NavGroup = { title: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    title: "General",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Productos", href: "/productos", icon: Package },
    ],
  },
  {
    title: "Herramientas",
    items: [
      { label: "Catálogos", href: "/herramientas/catalogos", icon: BookOpen },
      { label: "Etiquetas", href: "/herramientas/etiquetas", icon: Tags },
      { label: "SKU", href: "/herramientas/sku", icon: Wand2 },
      { label: "EAN-13", href: "/herramientas/ean-13", icon: Barcode },
    ],
  },
  {
    title: "Operaciones",
    items: [
      { label: "Compras", href: "/compras", icon: ShoppingCart },
      { label: "Ventas", href: "/ventas", icon: Receipt },
    ],
  },
  {
    title: "Cuenta",
    items: [
      { label: "Suscripción", href: "/suscripcion", icon: CreditCard },
      { label: "Configuración", href: "/configuracion", icon: Settings },
    ],
  },
];
