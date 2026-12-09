import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/common/page-header";
import { tools } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: tools.find((t) => t.slug === slug)?.name ?? "Herramienta" };
}

// Plantilla para las herramientas que aún no tienen pantalla propia.
// Cuando una tenga su UI, crea app/(dashboard)/herramientas/<slug>/page.tsx (como "sku").
export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) notFound();

  if (tool.status === "soon") {
    return (
      <>
        <PageHeader title={tool.name} description={tool.description}><Badge variant="spark">Muy pronto</Badge></PageHeader>
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Acceso anticipado</CardTitle>
            <CardDescription>Estamos construyéndolo. Déjanos tu correo y te avisamos primero.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input type="email" placeholder="tu@empresa.com" aria-label="Correo electrónico" className="pl-9" />
            </div>
            <Button>Unirme a la lista</Button>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title={tool.name} description={tool.description} />
      <Card>
        <CardContent className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
          <ol className="space-y-4">
            {tool.steps?.map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className="bg-primary text-primary-foreground grid size-7 shrink-0 place-items-center rounded-md text-sm font-bold">{i + 1}</span>
                <span className="text-sm font-medium">{s}</span>
              </li>
            ))}
          </ol>
          <div className="bg-muted/40 grid min-h-56 place-items-center rounded-lg border border-dashed p-6 text-center">
            <div>
              <p className="font-semibold">Aquí irá el asistente de {tool.name.toLowerCase()}</p>
              <p className="text-muted-foreground mt-1 text-sm">Se conectará con el backend .NET y el servicio fazseller-pdf.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
