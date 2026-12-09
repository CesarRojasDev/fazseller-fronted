import { Bell } from "lucide-react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

// TODO: validar sesión aquí (leer la cookie JWT y redirigir a /auth/login si no existe).
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="bg-card/90 sticky top-0 z-20 flex h-14 items-center gap-2 border-b px-4 backdrop-blur">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />
          <p className="text-muted-foreground text-sm font-medium">Mi Tienda SAC</p>
          <Button variant="ghost" size="icon" className="ml-auto" aria-label="Notificaciones"><Bell /></Button>
        </header>
        <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
