import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { SkuGenerator } from "@/components/tools/sku-generator";

export const metadata: Metadata = { title: "Generador de SKU" };

export default function SkuPage() {
  return (
    <>
      <PageHeader
        title="Generador de SKU"
        description="Crea códigos únicos y consistentes con reglas propias. Adiós a los duplicados."
      />
      <SkuGenerator />
    </>
  );
}