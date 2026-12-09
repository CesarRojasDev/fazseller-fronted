# FazSeller Web

Next.js (App Router) + TypeScript + Tailwind CSS v4 + **shadcn/ui** (estilo new-york, Radix).

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck
```

Copia `.env.example` a `.env.local`. Con `NEXT_PUBLIC_MOCK_AUTH=true` el login/registro entran al dashboard sin backend.

## shadcn/ui

Los componentes de `components/ui` siguen el código oficial de shadcn (button, input, label, card, badge, checkbox,
form, separator, avatar, progress, table, tabs, dropdown-menu, sheet, sonner). `sidebar.tsx` es un subconjunto con la
misma API que el oficial. Para obtener la versión completa o agregar más:

```bash
pnpm dlx shadcn@latest add sidebar --overwrite
pnpm dlx shadcn@latest add dialog select tooltip skeleton switch textarea
```

Tema: tokens de shadcn en `app/globals.css` con la paleta FazSeller (`--primary: #1313F2`, `--spark: #FFB800`).

## Logo

`components/brand/logo.tsx` (`Logo` y `LogoMark`) es tu logo vectorizado desde el PNG. Para usar tu SVG final,
reemplaza los `<path>`. El favicon es `app/icon.svg`.

## Rutas

`/auth/login`, `/auth/register`, `/dashboard`, `/productos`, `/herramientas`, `/herramientas/sku` (funcional),
`/herramientas/[slug]` (catalogos, etiquetas, ean-13, stock-y-precio), `/compras`, `/ventas`, `/suscripcion`, `/configuracion`.

## Pendiente

1. Guardia de sesión en `app/(dashboard)/layout.tsx`.
2. TanStack Query y reemplazo de `lib/mock-data.ts` por la API .NET.
3. Pantalla real de catálogos (`POST /catalogs/pdf`).
4. `/auth/forgot-password`.
