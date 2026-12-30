import type { Metadata } from "next";
import { HakkimizdaView } from "@/components/pages/SecondaryPages";

export const metadata: Metadata = { title: "Hakkımızda" };

export default function HakkimizdaPage() {
  return <HakkimizdaView />;
}
