import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { tools } from "@/lib/tools";

export const metadata: Metadata = { title: "Herramientas" };

export default function ToolsPage() {
  return (
    <>
      <PageHeader title="Herramientas" description="Todo incluido en tu plan. Elige qué quieres generar hoy." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tools.map(({ slug, name, description, icon: Icon, status }) => (
          <Link key={slug} href={`/herramientas/${slug}`} className="group focus-visible:ring-ring/50 rounded-xl outline-hidden focus-visible:ring-[3px]">
            <Card className="group-hover:border-primary h-full gap-3 transition-colors">
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-secondary text-primary grid size-10 place-items-center rounded-md"><Icon className="size-5" /></span>
                  <Badge variant={status === "available" ? "success" : "spark"}>{status === "available" ? "Disponible" : "Muy pronto"}</Badge>
                </div>
                <h2 className="font-semibold">{name}</h2>
                <p className="text-muted-foreground text-sm">{description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
