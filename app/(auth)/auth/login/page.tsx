import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión | FazSeller",
  description: "Accede a tu cuenta de FazSeller.",
};

export default function LoginPage() {
  return (
    <div className="w-full">
      {/* Indicador */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#1313F2]/15 bg-[#E8EBFF] px-3 py-1.5 font-[family-name:var(--font-head)] text-[11px] font-semibold uppercase tracking-[0.07em] text-[#1313F2]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1313F2]" />
          Acceso a tu cuenta
        </span>
      </div>

      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-head)] text-[2rem] font-semibold leading-[1.15] tracking-[-0.045em] text-[#00051B] sm:text-[2.25rem]">
          Bienvenido de
          <br />
          <span className="bg-gradient-to-r from-[#1313F2] via-[#5A6BFF] to-[#8F9BFF] bg-clip-text text-transparent">
            nuevo.
          </span>
        </h1>

        <p className="mt-3 max-w-[340px] text-[14px] leading-7 text-[#5B6080]">
          Accede a tu cuenta y continúa gestionando tu negocio con las
          herramientas de FazSeller.
        </p>
      </div>

      {/* Formulario */}
      <LoginForm />

      {/* Registro */}
      <div className="mt-8 border-t border-[#E3E6F3] pt-6">
        <p className="text-center text-[13px] text-[#5B6080]">
          ¿Todavía no tienes una cuenta?{" "}
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-1 font-semibold text-[#1313F2] transition-colors hover:text-[#04106F]"
          >
            Regístrate gratis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </p>
      </div>

      {/* Seguridad */}
      <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-[#5B6080]/80">
        <ShieldCheck className="h-3.5 w-3.5 text-[#12A150]" />
        Acceso seguro a tu espacio de trabajo
      </div>
    </div>
  );
}