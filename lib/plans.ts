
export type BillingPeriod = "monthly" | "yearly";

export type Plan = {
  name: string;
  description: string;
  products: number;
  monthly: number;
  yearly: number;
  featured?: boolean;
  cta: string;
  features: string[];
};

export const currency = "S/";

export const annualDiscount = 20;

export const plans: Plan[] = [
  {
    name: "Free",
    description: "Descubre FazSeller y organiza tus primeros productos.",
    products: 50,
    monthly: 0,
    yearly: 0,
    cta: "Empezar gratis",
    features: [
      "Herramientas esenciales",
      "3 catálogos PDF al mes",
      "Plantillas básicas",
      "Gestión de productos",
    ],
  },
  {
    name: "Starter",
    description: "Organiza tus productos y optimiza tus tareas diarias.",
    products: 500,
    monthly: 79,
    yearly: 63,
    cta: "Elegir Starter",
    features: [
      "Todas las herramientas esenciales",
      "20 catálogos PDF al mes",
      "Plantillas estándar",
      "Importación básica de Excel",
      "Personalización básica",
    ],
  },
  {
    name: "Pro",
    description: "Optimiza tu operación y lleva tu catálogo al siguiente nivel.",
    products: 5000,
    monthly: 149,
    yearly: 119,
    featured: true,
    cta: "Elegir Pro",
    features: [
      "Todo lo de Starter",
      "100 catálogos PDF al mes",
      "Generación masiva",
      "Importación masiva de Excel",
      "Plantillas avanzadas",
      "Hasta 3 trabajadores",
    ],
  },
  {
    name: "Business",
    description: "Escala tu negocio con mayor capacidad y control.",
    products: 12000,
    monthly: 249,
    yearly: 199,
    cta: "Elegir Business",
    features: [
      "Todo lo de Pro",
      "300 catálogos PDF al mes",
      "Hasta 5 trabajadores",
      "Personalización avanzada",
      "Mayor capacidad de procesamiento",
      "Soporte prioritario",
    ],
  },
];

export const allPlansInclude = [
  "Generador de catálogos PDF",
  "Generador de etiquetas",
  "Generador de SKU",
  "Simulador EAN-13",
  "Gestión de productos",
  "Actualizaciones de plataforma",
];