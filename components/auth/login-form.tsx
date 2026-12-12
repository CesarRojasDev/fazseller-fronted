"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "./password-input";
import { login } from "@/lib/auth";

const schema = z.object({
  email: z
    .email("Ingresa un correo electrónico válido")
    .trim()
    .toLowerCase(),

  password: z
    .string()
    .min(1, "Ingresa tu contraseña"),

  remember: z.boolean(),
});

type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
      remember: true,
    },
    mode: "onBlur",
  });

  const submitting = form.formState.isSubmitting;

  async function onSubmit({ email, password, remember }: Values) {
    try {
      await login({
        email,
        password,
      });

      // remember debe implementarse en el mecanismo de sesión
      // si tu backend admite esta opción.

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No pudimos iniciar sesión. Verifica tus credenciales."
      );
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >
        {/* Correo electrónico */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="space-y-2.5">
              <FormLabel className="font-[family-name:var(--font-head)] text-[13px] font-semibold text-[#00051B]">
                Correo electrónico
              </FormLabel>

              <FormControl>
                <Input
                  {...field}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="tu@empresa.com"
                  disabled={submitting}
                  className="
                    h-[50px] rounded-[10px]
                    border-[#E3E6F3] bg-white
                    px-4 text-[13px] text-[#00051B]
                    shadow-[0_1px_2px_rgb(4_16_111_/_0.03)]
                    placeholder:text-[#5B6080]/55
                    transition-all duration-200
                    hover:border-[#1313F2]/30
                    focus-visible:border-[#1313F2]
                    focus-visible:ring-[3px]
                    focus-visible:ring-[#1313F2]/15
                    focus-visible:ring-offset-0
                  "
                />
              </FormControl>

              <FormMessage className="text-xs font-medium text-[#D94848]" />
            </FormItem>
          )}
        />

        {/* Contraseña */}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <FormLabel className="font-[family-name:var(--font-head)] text-[13px] font-semibold text-[#00051B]">
                  Contraseña
                </FormLabel>

                <Link
                  href="/auth/forgot-password"
                  className="
                    rounded-sm text-xs font-semibold
                    text-[#1313F2]
                    transition-colors duration-200
                    hover:text-[#04106F]
                    hover:underline
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1313F2]
                    focus-visible:ring-offset-2
                  "
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="current-password"
                  placeholder="Ingresa tu contraseña"
                  disabled={submitting}
                  className="
                    h-[50px] rounded-[10px]
                    border-[#E3E6F3] bg-white
                    px-4 text-[13px] text-[#00051B]
                    shadow-[0_1px_2px_rgb(4_16_111_/_0.03)]
                    placeholder:text-[#5B6080]/55
                    transition-all duration-200
                    hover:border-[#1313F2]/30
                    focus-visible:border-[#1313F2]
                    focus-visible:ring-[3px]
                    focus-visible:ring-[#1313F2]/15
                    focus-visible:ring-offset-0
                  "
                />
              </FormControl>

              <FormMessage className="text-xs font-medium text-[#D94848]" />
            </FormItem>
          )}
        />

        {/* Mantener sesión */}
        <FormField
          control={form.control}
          name="remember"
          render={({ field }) => (
            <FormItem className="flex items-center gap-2.5 space-y-0 pt-0.5">
              <FormControl>
                <Checkbox
                  id="remember"
                  checked={field.value}
                  onCheckedChange={(value) =>
                    field.onChange(value === true)
                  }
                  disabled={submitting}
                  className="
                    h-4 w-4 rounded-[4px]
                    border-[#E3E6F3]
                    data-[state=checked]:border-[#1313F2]
                    data-[state=checked]:bg-[#1313F2]
                    data-[state=checked]:text-white
                    focus-visible:ring-2
                    focus-visible:ring-[#1313F2]/20
                    focus-visible:ring-offset-2
                  "
                />
              </FormControl>

              <FormLabel
                htmlFor="remember"
                className="cursor-pointer text-[12px] font-medium text-[#5B6080]"
              >
                Mantener sesión iniciada
              </FormLabel>
            </FormItem>
          )}
        />

        {/* Botón principal */}
        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="
            group mt-2 h-[50px] w-full rounded-[10px]
            bg-[#1313F2]
            font-[family-name:var(--font-head)]
            text-[13px] font-semibold text-white
            shadow-[0_5px_14px_rgb(19_19_242_/_0.18)]
            transition-all duration-200
            hover:-translate-y-0.5
            hover:bg-[#1010D6]
            hover:shadow-[0_9px_22px_rgb(19_19_242_/_0.25)]
            active:translate-y-0
            disabled:cursor-not-allowed
            disabled:opacity-70
          "
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Iniciando sesión...
            </>
          ) : (
            <>
              Iniciar sesión
              <LogIn className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}