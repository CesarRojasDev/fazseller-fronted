import type { Metadata } from "next";
import { NewPurchaseForm } from "@/components/purchases/new-purchase-form";

export const metadata: Metadata = { title: "Nueva compra" };

export default function NewPurchasePage() {
  return <NewPurchaseForm />;
}