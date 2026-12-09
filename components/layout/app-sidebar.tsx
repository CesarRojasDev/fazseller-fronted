"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsUpDown, CreditCard, LogOut, Settings } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { navGroups } from "@/lib/nav";
import { currentPlan, currentUser } from "@/lib/mock-data";

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const closeOnMobile = () => isMobile && setOpenMobile(false);
  const pct = Math.round((currentPlan.productsUsed / currentPlan.productLimit) * 100);

  return (
    <Sidebar>
      <SidebarHeader className="px-5 py-5">
        <Link href="/dashboard" onClick={closeOnMobile} aria-label="FazSeller — ir al dashboard"><Logo className="h-7" /></Link>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(({ label, href, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton asChild isActive={pathname === href || pathname.startsWith(`${href}/`)}>
                      <Link href={href} onClick={closeOnMobile}><Icon /><span>{label}</span></Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <div className="bg-secondary rounded-lg p-3">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Plan {currentPlan.name}</span>
            <span className="text-muted-foreground">{currentPlan.productsUsed}/{currentPlan.productLimit}</span>
          </div>
          <Progress value={pct} className="mt-2 h-1.5 bg-primary/15" aria-label="Productos usados" />
          <Link href="/suscripcion" onClick={closeOnMobile} className="text-primary mt-2 block text-sm font-semibold hover:underline">Mejorar plan</Link>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex w-full items-center gap-2.5 rounded-md p-2 text-left outline-hidden focus-visible:ring-2">
              <Avatar className="size-8 rounded-md"><AvatarFallback className="bg-primary text-primary-foreground rounded-md text-sm font-bold">{currentUser.name[0]}</AvatarFallback></Avatar>
              <span className="grid flex-1 leading-tight">
                <span className="truncate text-sm font-semibold">{currentUser.name}</span>
                <span className="text-muted-foreground truncate text-xs">{currentUser.company}</span>
              </span>
              <ChevronsUpDown className="text-muted-foreground size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" className="w-56">
            <DropdownMenuLabel>{currentUser.name} · {currentUser.role}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/configuracion"><Settings /> Configuración</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/suscripcion"><CreditCard /> Suscripción</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild variant="destructive"><Link href="/auth/login"><LogOut /> Cerrar sesión</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
