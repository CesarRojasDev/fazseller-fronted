import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, description, children, className }: { icon: LucideIcon; title: string; description: string; children?: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("border-dashed py-14", className)}>
      <CardContent className="flex flex-col items-center text-center">
        <span className="bg-secondary text-primary mb-4 grid size-12 place-items-center rounded-lg"><Icon className="size-6" /></span>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
        {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
      </CardContent>
    </Card>
  );
}
