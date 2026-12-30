import type { Metadata } from "next";
import { TurkiyeView } from "@/components/pages/SecondaryPages";

export const metadata: Metadata = { title: "Türkiye’de Durum" };

export default function TurkiyePage() {
  return <TurkiyeView />;
}
