import Link from "next/link";
import { BrandPanel } from "@/components/auth/brand-panel";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-svh w-full items-center justify-center overflow-hidden bg-white p-4 sm:p-8">

      {/* Resplandor radial: mismo efecto que el Hero de FazSeller */}
      <div
        className="pointer-events-none absolute -right-[10%] -top-[20%] -z-10 h-[70vw] w-[70vw] max-h-[900px] max-w-[900px] rounded-full blur-[30px]"
        style={{
          background:
            "radial-gradient(closest-side, rgb(19 19 242 / 0.28), transparent 70%)",
        }}
      />

      {/* Cuadrícula: mismos colores, medidas y opacidad de la landing */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: `
            linear-gradient(#E3E6F3 1px, transparent 1px),
            linear-gradient(90deg, #E3E6F3 1px, transparent 1px)
          `,
          backgroundSize: "56px 56px",
          opacity: 0.45,
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 30%, #000 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 30%, #000 30%, transparent 75%)",
        }}
      />

      {/* Tarjeta principal */}
      <div
        className="
          relative z-10 grid w-full max-w-[1060px]
          grid-cols-1 items-stretch gap-6
          overflow-hidden rounded-[28px]
          border border-[#E3E6F3]
          bg-[#F6F6F6] p-4
          shadow-[0_2px_8px_rgb(4_16_111_/_0.04),0_12px_32px_-12px_rgb(4_16_111_/_0.12)]
          sm:p-6
          lg:grid-cols-[1.05fr_1fr] lg:gap-8
        "
      >
        <main className="flex flex-col justify-between px-3 py-4 sm:px-8">

          {/* Logo */}
          <div className="flex items-center justify-between">
            <Link
              href="https://fazseller.com"
              aria-label="FazSeller"
              className="w-fit"
            >
              <Logo className="h-8" />
            </Link>
          </div>

          {/* Formulario */}
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
            {children}
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-[#000310]/60">
            © 2026 FazSeller ·{" "}
            <Link
              href="https://fazseller.com/terminos"
              className="font-medium text-[#1313F2] hover:text-[#04106F] hover:underline"
            >
              Términos
            </Link>
            {" "}·{" "}
            <Link
              href="https://fazseller.com/privacidad"
              className="font-medium text-[#1313F2] hover:text-[#04106F] hover:underline"
            >
              Privacidad
            </Link>
          </p>
        </main>

        {/* Panel de marca */}
        <div className="hidden lg:flex">
          <BrandPanel />
        </div>

      </div>
    </div>
  );
}
