
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  Check,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "./password-input";

import { register as registerAccount } from "@/lib/auth";
import { cn } from "@/lib/utils";

const schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Ingresa tu nombre completo"),

  companyName: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre de tu negocio"),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido"),

  password: z
    .string()
    .min(8, "Usa al menos 8 caracteres")
    .regex(/[A-Z]/, "Incluye al menos una mayúscula")
    .regex(/[a-z]/, "Incluye al menos una minúscula")
    .regex(/[0-9]/, "Incluye al menos un número"),

  terms: z
    .boolean()
    .refine((value) => value, "Debes aceptar los términos para continuar"),
});

type Values = z.infer<typeof schema>;

const passwordRequirements = [
  {
    label: "8 caracteres como mínimo",
    test: (password: string) => password.length >= 8,
  },
  {
    label: "Una letra mayúscula",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    label: "Una letra minúscula",
    test: (password: string) => /[a-z]/.test(password),
  },
  {
    label: "Un número",
    test: (password: string) => /[0-9]/.test(password),
  },
];

export function RegisterForm() {
  const router = useRouter();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      companyName: "",
      email: "",
      password: "",
      terms: false,
    },
    mode: "onBlur",
  });

  const submitting = form.formState.isSubmitting;

  const password = useWatch({
    control: form.control,
    name: "password",
    defaultValue: "",
  });

  const completedRequirements = passwordRequirements.filter(
    (requirement) => requirement.test(password)
  ).length;

  const hasPassword = password.length > 0;

  async function onSubmit({
    fullName,
    companyName,
    email,
    password,
  }: Values) {
    try {
      await registerAccount({
        fullName,
        companyName,
        email,
        password,
      });

      toast.success("¡Tu cuenta ha sido creada correctamente!");

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No pudimos crear tu cuenta. Inténtalo nuevamente."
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
        {/* Nombre y negocio */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-[#080D35]">
                  Tu nombre
                </FormLabel>

                <FormControl>
                  <Input
                    {...field}
                    autoComplete="name"
                    placeholder="Ej. Augusto Pérez"
                    disabled={submitting}
                    className="
                      h-12 rounded-xl border-[#080D35]/10 bg-white
                      text-[#080D35] placeholder:text-[#080D35]/35
                      transition-all
                      focus-visible:border-[#1313F2]
                      focus-visible:ring-2 focus-visible:ring-[#1313F2]/15
                    "
                  />
                </FormControl>

                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-[#080D35]">
                  Nombre del negocio
                </FormLabel>

                <FormControl>
                  <Input
                    {...field}
                    autoComplete="organization"
                    placeholder="Ej. Mi Tienda"
                    disabled={submitting}
                    className="
                      h-12 rounded-xl border-[#080D35]/10 bg-white
                      text-[#080D35] placeholder:text-[#080D35]/35
                      transition-all
                      focus-visible:border-[#1313F2]
                      focus-visible:ring-2 focus-visible:ring-[#1313F2]/15
                    "
                  />
                </FormControl>

                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
        </div>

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
                    h-12 rounded-xl border-[#080D35]/10 bg-white
                    text-[#080D35] placeholder:text-[#080D35]/35
                    transition-all
                    focus-visible:border-[#1313F2]
                    focus-visible:ring-2 focus-visible:ring-[#1313F2]/15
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
              <FormLabel className="text-sm font-semibold text-[#080D35]">
                Crea una contraseña
              </FormLabel>

              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  placeholder="Crea una contraseña segura"
                  disabled={submitting}
                  className="
                    h-12 rounded-xl border-[#080D35]/10 bg-white
                    text-[#080D35] placeholder:text-[#080D35]/35
                    transition-all
                    focus-visible:border-[#1313F2]
                    focus-visible:ring-2 focus-visible:ring-[#1313F2]/15
                  "
                />
              </FormControl>

              {/* Indicador de seguridad */}
              {hasPassword && (
                <div className="space-y-3 pt-1">
                  <div
                    className="flex gap-1"
                    aria-label={`${completedRequirements} de 4 requisitos cumplidos`}
                  >
                    {passwordRequirements.map((requirement, index) => {
                      const completed = requirement.test(password);

                      return (
                        <span
                          key={requirement.label}
                          className={cn(
                            "h-1 flex-1 rounded-full transition-colors duration-200",
                            completed
                              ? "bg-[#1313F2]"
                              : "bg-[#080D35]/10"
                          )}
                        />
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                    {passwordRequirements.map((requirement) => {
                      const completed = requirement.test(password);

                      return (
                        <div
                          key={requirement.label}
                          className="flex items-center gap-1.5"
                        >
                          <Check
                            className={cn(
                              "h-3.5 w-3.5 shrink-0",
                              completed
                                ? "text-[#1313F2]"
                                : "text-[#080D35]/25"
                            )}
                          />

                          <span
                            className={cn(
                              "text-[11px]",
                              completed
                                ? "font-medium text-[#1313F2]"
                                : "text-[#64708B]"
                            )}
                          >
                            {requirement.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {!hasPassword && (
                <FormDescription className="text-xs text-[#64708B]">
                  Usa al menos 8 caracteres, una mayúscula, una minúscula y un número.
                </FormDescription>
              )}

              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />

        {/* Términos y condiciones */}
        <FormField
          control={form.control}
          name="terms"
          render={({ field }) => (
            <FormItem className="space-y-2 pt-1">
              <div className="flex items-start gap-2.5">
                <FormControl>
                  <Checkbox
                    id="register-terms"
                    checked={field.value}
                    onCheckedChange={(value) =>
                      field.onChange(value === true)
                    }
                    disabled={submitting}
                    className="
                      mt-0.5 rounded-md border-[#080D35]/25
                      data-[state=checked]:border-[#1313F2]
                      data-[state=checked]:bg-[#1313F2]
                      focus-visible:ring-2 focus-visible:ring-[#1313F2]/20
                    "
                  />
                </FormControl>

                <label
                  htmlFor="register-terms"
                  className="cursor-pointer text-xs leading-relaxed text-[#64708B]"
                >
                  He leído y acepto los{" "}
                  <Link
                    href="https://fazseller.com/terminos"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#1313F2] hover:text-[#A513F2] hover:underline"
                  >
                    Términos y condiciones
                  </Link>{" "}
                  y la{" "}
                  <Link
                    href="https://fazseller.com/privacidad"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#1313F2] hover:text-[#A513F2] hover:underline"
                  >
                    Política de privacidad
                  </Link>
                  .
                </label>
              </div>

              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />

        {/* Botón de registro */}
        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="
            mt-2 h-12 w-full rounded-xl
            bg-[#1313F2] font-semibold text-white
            shadow-lg shadow-[#1313F2]/20
            transition-all duration-200
            hover:bg-[#1010D6]
            hover:shadow-xl hover:shadow-[#1313F2]/25
            active:scale-[0.99]
            disabled:cursor-not-allowed disabled:opacity-70
          "
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creando tu cuenta...
            </>
          ) : (
            <>
              Crear cuenta gratis
            </>
          )}
        </Button>

        {/* Confianza */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <ShieldCheck className="h-4 w-4 text-[#1313F2]" />
          <span className="text-[11px] text-[#64708B]">
            Tus datos están protegidos.
          </span>
        </div>
      </form>
    </Form>
  );
}
