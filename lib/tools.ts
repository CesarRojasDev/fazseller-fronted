import { BookOpen, Barcode, Tags, Wand2, Zap, type LucideIcon } from "lucide-react";

export type Tool = {
  slug: string; name: string; description: string; icon: LucideIcon; status: "available" | "soon";
  // Contrato previsto con el servicio fazseller-pdf (vía backend .NET)
  steps?: string[];
};

export const tools: Tool[] = [
  { slug: "catalogos", name: "Generador de catálogos", description: "Convierte tus productos en catálogos profesionales listos para compartir con clientes y canales de venta.", icon: BookOpen, status: "available", steps: ["Elige los productos", "Selecciona una plantilla", "Agrega tu logotipo y datos", "Descarga el PDF"] },
  { slug: "etiquetas", name: "Generador de etiquetas", description: "Etiquetas con código de barras, precio y datos clave, listas para imprimir en el formato que necesites.", icon: Tags, status: "available", steps: ["Elige los productos", "Selecciona el formato de etiqueta", "Define qué datos mostrar", "Descarga el PDF para imprimir"] },
  { slug: "sku", name: "Generador de SKU", description: "Crea códigos únicos y consistentes con reglas propias. Adiós a los duplicados y al caos de inventario.", icon: Wand2, status: "available" },
  { slug: "ean-13", name: "Simulador EAN-13", description: "Genera y visualiza códigos de barras EAN-13 para identificar tus productos.", icon: Barcode, status: "available", steps: ["Ingresa 12 dígitos", "Calculamos el dígito verificador", "Previsualiza el código", "Descarga la imagen"] },
  { slug: "stock-y-precio", name: "Actualización de stock y precio", description: "Mantén tu inventario y tus precios al día en todos tus canales, sin tocar cada publicación.", icon: Zap, status: "soon" },
];
