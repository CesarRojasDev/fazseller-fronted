
import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Crear cuenta | FazSeller",
  description:
    "Crea tu cuenta gratis en FazSeller y comienza a organizar tu negocio.",
};

export default function RegisterPage() {
  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#080D35]">
          Crea tu cuenta
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#64708B]">
          Empieza gratis y gestiona hasta 50 productos. Sin tarjeta de crédito.
        </p>
      </div>

      <RegisterForm />

      <p className="mt-8 text-center text-sm text-[#64708B]">
        ¿Ya tienes una cuenta?{" "}
        <Link
          href="/auth/login"
          className="font-semibold text-[#1313F2] transition-colors hover:text-[#A513F2] hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
