import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: { default: "FazSeller", template: "%s · FazSeller" },
  description: "Herramientas inteligentes para vendedores y e-commerce.",
};

export const viewport: Viewport = { themeColor: "#1313F2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={manrope.variable}>
      <body className="min-h-svh font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
