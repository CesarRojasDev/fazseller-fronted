
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión | FazSeller",
  description: "Accede a tu cuenta de FazSeller.",
};

export default function LoginPage() {
  return (
    <div className="w-full">
      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-[34px] font-bold
          tracking-tight text-[#080D35]">
          Bienvenido de nuevo
        </h1>

        <p className="mt-2 text-sm sm:text-[15px]
          leading-relaxed text-[#64708B]">
          Accede a tu cuenta y continúa gestionando tu negocio.
        </p>
      </div>

      <LoginForm />

      <p className="mt-8 text-center text-sm text-[#64708B]">
        ¿No tienes una cuenta?{" "}
        <Link
          href="/auth/register"
          className="font-semibold text-[#1313F2]
            hover:text-[#A513F2] transition-colors"
        >
          Regístrate gratis
        </Link>
      </p>
    </div>
  );
}