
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
            <FormItem className="space-y-2">
              <FormLabel className="text-sm font-semibold text-[#080D35]">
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
                    h-12 rounded-xl
                    border-[#080D35]/10 bg-white
                    text-[#080D35]
                    placeholder:text-[#080D35]/35
                    transition-all
                    focus-visible:border-[#1313F2]
                    focus-visible:ring-2
                    focus-visible:ring-[#1313F2]/15
                  "
                />
              </FormControl>

              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />

        {/* Contraseña */}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <FormLabel className="text-sm font-semibold text-[#080D35]">
                  Contraseña
                </FormLabel>

                <Link
                  href="/auth/forgot-password"
                  className="
                    text-xs font-semibold
                    text-[#1313F2]
                    transition-colors
                    hover:text-[#A513F2]
                    hover:underline
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1313F2]
                    rounded-sm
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
                    h-12 rounded-xl
                    border-[#080D35]/10 bg-white
                    text-[#080D35]
                    placeholder:text-[#080D35]/35
                    transition-all
                    focus-visible:border-[#1313F2]
                    focus-visible:ring-2
                    focus-visible:ring-[#1313F2]/15
                  "
                />
              </FormControl>

              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />

        {/* Mantener sesión */}
        <FormField
          control={form.control}
          name="remember"
          render={({ field }) => (
            <FormItem className="flex items-center gap-2 space-y-0 pt-1">
              <FormControl>
                <Checkbox
                  id="remember"
                  checked={field.value}
                  onCheckedChange={(value) =>
                    field.onChange(value === true)
                  }
                  disabled={submitting}
                  className="
                    rounded-md
                    border-[#080D35]/25
                    data-[state=checked]:border-[#1313F2]
                    data-[state=checked]:bg-[#1313F2]
                    focus-visible:ring-2
                    focus-visible:ring-[#1313F2]/20
                  "
                />
              </FormControl>

              <FormLabel
                htmlFor="remember"
                className="cursor-pointer text-xs font-medium text-[#080D35]/70"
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
            mt-2 h-12 w-full rounded-xl
            bg-[#1313F2]
            font-semibold text-white
            shadow-lg shadow-[#1313F2]/20
            transition-all duration-200
            hover:bg-[#1010D6]
            hover:shadow-xl hover:shadow-[#1313F2]/25
            active:scale-[0.99]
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
              <LogIn className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
