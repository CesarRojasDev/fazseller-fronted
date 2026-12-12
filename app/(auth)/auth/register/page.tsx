
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Crear cuenta | FazSeller",
  description:
    "Crea tu cuenta gratis en FazSeller y comienza a organizar tu negocio.",
};

export default function RegisterPage() {
  return (
    <div className="w-full">
      <div className="mb-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#1313F2]/15 bg-[#E8EBFF] px-3 py-1.5 font-[family-name:var(--font-head)] text-[11px] font-semibold uppercase tracking-[0.07em] text-[#1313F2]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1313F2]" />
          Crea tu cuenta
        </span>
      </div>

      <div className="mb-7">
        <h1 className="font-[family-name:var(--font-head)] text-[2rem] font-semibold leading-[1.15] tracking-[-0.045em] text-[#00051B] sm:text-[2.25rem]">
          Empieza a{" "}
          <span className="bg-gradient-to-r from-[#1313F2] via-[#5A6BFF] to-[#8F9BFF] bg-clip-text text-transparent">
            simplificar.
          </span>
        </h1>

        <p className="mt-2 max-w-[550px] text-[14px] leading-6 text-[#5B6080]">
          Crea tu cuenta y descubre herramientas diseñadas para
          gestionar tu negocio de forma más rápida y sencilla.
        </p>
      </div>

      <RegisterForm />

      <div className="mt-6 border-t border-[#E3E6F3] pt-5">
        <p className="text-center text-[13px] text-[#5B6080]">
          ¿Ya tienes una cuenta?{" "}
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1 font-semibold text-[#1313F2] transition-colors hover:text-[#04106F]"
          >
            Inicia sesión
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </p>
      </div>
    </div>
  );
}
