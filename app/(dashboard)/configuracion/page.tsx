
import type { Metadata } from "next";
import {
  Building2,
  Globe,
  MapPin,
  Plus,
  Settings2,
  Store,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { PageHeader } from "@/components/common/page-header";
import { currentUser } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Configuración | FazSeller",
  description: "Administra los datos de tu negocio y tu equipo.",
};

const team = [
  { name: "Augusto", email: "augusto@mitienda.com", role: "Owner" },
  { name: "Anahy", email: "anahy@mitienda.com", role: "Worker" },
];

type RowProps = React.ComponentProps<"input"> & {
  id: string;
  label: string;
  description?: string;
};

function Row({ id, label, description, ...props }: RowProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        className="h-11 rounded-xl"
        {...props}
      />
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Configuración"
        description="Administra la información de tu negocio, tus preferencias y tu equipo."
      />

      <Tabs defaultValue="business" className="space-y-6">
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl border bg-white p-1 sm:w-fit">
          <TabsTrigger value="business" className="gap-2 rounded-lg">
            <Store className="size-4" />
            Negocio
          </TabsTrigger>
          <TabsTrigger value="regional" className="gap-2 rounded-lg">
            <Globe className="size-4" />
            Preferencias
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-2 rounded-lg">
            <Users className="size-4" />
            Perfil
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-2 rounded-lg">
            <Building2 className="size-4" />
            Equipo
          </TabsTrigger>
        </TabsList>

        {/* NEGOCIO */}
        <TabsContent value="business" className="space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Información del negocio</CardTitle>
              <CardDescription>
                Esta información identifica tu empresa dentro de FazSeller
                y puede utilizarse en tus catálogos y documentos.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Logotipo */}
              <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center">
                <div className="flex size-20 items-center justify-center rounded-2xl border bg-muted/40 text-muted-foreground">
                  <Store className="size-8" />
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold">Logotipo del negocio</p>
                  <p className="text-xs text-muted-foreground">
                    Identifica tu marca en tus catálogos.
                  </p>
                  <Button type="button" variant="outline" size="sm" className="mt-2">
                    Subir logotipo
                  </Button>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Row
                  id="companyName"
                  label="Nombre comercial"
                  defaultValue={currentUser.company}
                  placeholder="Mi tienda"
                  required
                />

                <Row
                  id="legalName"
                  label="Razón social"
                  placeholder="Mi Empresa S.A.C."
                />

                <Row
                  id="ruc"
                  label="RUC"
                  placeholder="20123456789"
                  inputMode="numeric"
                  maxLength={11}
                />

                <Row
                  id="companyEmail"
                  label="Correo empresarial"
                  type="email"
                  placeholder="contacto@mitienda.com"
                />

                <Row
                  id="phone"
                  label="Teléfono o WhatsApp"
                  type="tel"
                  placeholder="+51 999 999 999"
                />

                <Row
                  id="website"
                  label="Sitio web"
                  placeholder="https://mitienda.com"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-[#1313F2]" />
                <CardTitle className="text-base">Ubicación del negocio</CardTitle>
              </div>
              <CardDescription>
                Dirección y ubicación principal de tu empresa.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Row
                  id="address"
                  label="Dirección"
                  placeholder="Av. Principal 123, Oficina 201"
                />
              </div>

              <Row
                id="city"
                label="Ciudad"
                placeholder="Lima"
              />

              <Row
                id="country"
                label="País"
                placeholder="Perú"
              />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button className="bg-[#1313F2] hover:bg-[#1010D0]">
              Guardar cambios
            </Button>
          </div>
        </TabsContent>

        {/* PREFERENCIAS */}
        <TabsContent value="regional">
          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Settings2 className="size-4 text-[#1313F2]" />
                <CardTitle className="text-base">
                  Preferencias regionales
                </CardTitle>
              </div>
              <CardDescription>
                Configura cómo FazSeller interpreta las fechas, horas y
                valores monetarios de tu negocio.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="currency">Moneda principal</Label>
                <select
                  id="currency"
                  defaultValue="PEN"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="PEN">PEN - Sol peruano (S/)</option>
                  <option value="USD">USD - Dólar estadounidense ($)</option>
                  <option value="EUR">EUR - Euro (€)</option>
                </select>
                <p className="text-xs text-muted-foreground">
                  Moneda utilizada para mostrar los precios de tu negocio.
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="timeZone">Zona horaria</Label>
                <select
                  id="timeZone"
                  defaultValue="America/Lima"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="America/Lima">Lima (GMT-05:00)</option>
                  <option value="America/Bogota">Bogotá (GMT-05:00)</option>
                  <option value="America/Mexico_City">
                    Ciudad de México
                  </option>
                  <option value="America/Santiago">Santiago</option>
                  <option value="Europe/Madrid">Madrid</option>
                </select>
                <p className="text-xs text-muted-foreground">
                  Se utiliza para registrar fechas y horarios de operaciones.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end pt-4">
            <Button className="bg-[#1313F2] hover:bg-[#1010D0]">
              Guardar preferencias
            </Button>
          </div>
        </TabsContent>

        {/* PERFIL */}
        <TabsContent value="profile">
          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Tu perfil</CardTitle>
              <CardDescription>
                Administra tus datos personales y la información de acceso.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <Row
                id="profileName"
                label="Nombre completo"
                defaultValue={currentUser.name}
                placeholder="Tu nombre"
              />

              <Row
                id="profileEmail"
                label="Correo electrónico"
                type="email"
                defaultValue="augusto@mitienda.com"
              />

              <div className="sm:col-span-2">
                <Button className="bg-[#1313F2] hover:bg-[#1010D0]">
                  Guardar perfil
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* EQUIPO */}
        <TabsContent value="team">
          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-base">Miembros del equipo</CardTitle>
                  <CardDescription>
                    Administra quién puede acceder al espacio de tu negocio.
                  </CardDescription>
                </div>

                <Button variant="outline" size="sm">
                  <Plus className="mr-2 size-4" />
                  Invitar usuario
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <div className="divide-y">
                {team.map((member) => (
                  <div
                    key={member.email}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1313F2]/[0.08] text-sm font-semibold text-[#1313F2]">
                        {member.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold">{member.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={member.role === "Owner" ? "default" : "outline"}
                      className={
                        member.role === "Owner"
                          ? "w-fit bg-[#1313F2] hover:bg-[#1313F2]"
                          : "w-fit"
                      }
                    >
                      {member.role}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
