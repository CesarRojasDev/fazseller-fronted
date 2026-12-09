
"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { PanelLeftIcon } from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

const SIDEBAR_WIDTH = "16.25rem";
const SIDEBAR_WIDTH_ICON = "3.75rem";

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);

  if (!context) {
    throw new Error(
      "useSidebar debe usarse dentro de <SidebarProvider>."
    );
  }

  return context;
}

/* Provider */
function SidebarProvider({
  defaultOpen = true,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
}) {
  const isMobile = useIsMobile();

  const [openMobile, setOpenMobile] = React.useState(false);
  const [open, setOpen] = React.useState(defaultOpen);

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((value) => !value);
      return;
    }

    setOpen((value) => !value);
  }, [isMobile]);

  const value = React.useMemo<SidebarContextProps>(
    () => ({
      state: open ? "expanded" : "collapsed",
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [open, isMobile, openMobile, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            "--sidebar-width": SIDEBAR_WIDTH,
            "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "group/sidebar-wrapper flex min-h-svh w-full",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

/* Sidebar */
function Sidebar({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          data-slot="sidebar"
          className="
            w-[var(--sidebar-width)]
            max-w-[85vw]
            border-r border-[#080D35]/10
            bg-white p-0 text-[#080D35]
          "
        >
          <SheetTitle className="sr-only">
            Menú principal
          </SheetTitle>

          <SheetDescription className="sr-only">
            Navegación principal de FazSeller
          </SheetDescription>

          <div className="flex h-full w-full flex-col">
            {children}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      data-slot="sidebar"
      data-state={state}
      className="group peer hidden text-[#080D35] md:block"
    >
      {/* Espacio reservado */}
      <div
        className={cn(
          "relative h-svh bg-transparent transition-[width] duration-300 ease-in-out",
          state === "expanded"
            ? "w-[var(--sidebar-width)]"
            : "w-0"
        )}
      />

      {/* Panel fijo */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden h-svh flex-col",
          "border-r border-[#080D35]/[0.08]",
          "bg-white",
          "transition-[width,transform] duration-300 ease-in-out",
          "md:flex",
          state === "expanded"
            ? "w-[var(--sidebar-width)] translate-x-0"
            : "w-[var(--sidebar-width)] -translate-x-full",
          className
        )}
        {...props}
      >
        <div className="flex h-full w-full flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

/* Trigger */
function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, state } = useSidebar();

  return (
    <Button
      data-slot="sidebar-trigger"
      data-state={state}
      variant="ghost"
      size="icon"
      aria-label={
        state === "expanded"
          ? "Ocultar menú lateral"
          : "Mostrar menú lateral"
      }
      className={cn(
        "size-9 rounded-lg text-[#64708B]",
        "transition-all duration-200",
        "hover:bg-[#080D35]/[0.05] hover:text-[#080D35]",
        "focus-visible:ring-2 focus-visible:ring-[#1313F2]/30",
        className
      )}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          toggleSidebar();
        }
      }}
      {...props}
    >
      <PanelLeftIcon className="size-[18px]" />
      <span className="sr-only">
        Mostrar u ocultar menú
      </span>
    </Button>
  );
}

/* Main content */
function SidebarInset({
  className,
  ...props
}: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-h-svh min-w-0 w-full flex-1 flex-col",
        "bg-[#F8F9FC]",
        className
      )}
      {...props}
    />
  );
}

/* Header */
function SidebarHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex flex-col gap-3 px-4 py-5",
        className
      )}
      {...props}
    />
  );
}

/* Footer */
function SidebarFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "mt-auto flex flex-col gap-2",
        "border-t border-[#080D35]/[0.07]",
        "bg-white p-3",
        className
      )}
      {...props}
    />
  );
}

/* Content */
function SidebarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-5",
        "overflow-x-hidden overflow-y-auto",
        "px-3 py-3",
        "[&::-webkit-scrollbar]:w-1.5",
        "[&::-webkit-scrollbar-thumb]:rounded-full",
        "[&::-webkit-scrollbar-thumb]:bg-[#080D35]/10",
        className
      )}
      {...props}
    />
  );
}

/* Group */
function SidebarGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn(
        "relative flex w-full min-w-0 flex-col gap-1",
        className
      )}
      {...props}
    />
  );
}

function SidebarGroupLabel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "flex h-8 shrink-0 items-center px-2",
        "text-[10px] font-bold uppercase tracking-[0.11em]",
        "text-[#8B93A7]",
        className
      )}
      {...props}
    />
  );
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  );
}

/* Menu */
function SidebarMenu({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn(
        "flex w-full min-w-0 flex-col gap-1",
        className
      )}
      {...props}
    />
  );
}

function SidebarMenuItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      className={cn(
        "group/menu-item relative min-w-0",
        className
      )}
      {...props}
    />
  );
}

/* Menu button */
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  isActive?: boolean;
}) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="sidebar-menu-button"
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "peer/menu-button flex h-10 w-full min-w-0 items-center",
        "gap-3 overflow-hidden rounded-xl px-3",
        "text-left text-[13px] font-medium",
        "text-[#64708B]",
        "outline-none transition-all duration-200",
        "hover:bg-[#F3F5FA] hover:text-[#080D35]",
        "focus-visible:ring-2 focus-visible:ring-[#1313F2]/30",
        "data-[active=true]:bg-[#1313F2]/[0.08]",
        "data-[active=true]:font-semibold",
        "data-[active=true]:text-[#1313F2]",
        "[&>svg]:size-[18px]",
        "[&>svg]:shrink-0",
        className
      )}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
};
