import type { Metadata } from "next";
import { POSScreen } from "@/components/sales/pos-screen";

export const metadata: Metadata = { title: "Nueva venta" };

export default function NewSalePage() {
  return <POSScreen />;
}