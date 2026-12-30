import type { Metadata } from "next";
import { EgitimView } from "@/components/pages/PrimaryPages";

export const metadata: Metadata = { title: "Eğitim ve Destek" };

export default function EgitimPage() {
  return <EgitimView />;
}
