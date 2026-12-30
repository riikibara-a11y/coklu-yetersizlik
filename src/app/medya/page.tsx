import type { Metadata } from "next";
import { MedyaView } from "@/components/pages/SecondaryPages";

export const metadata: Metadata = { title: "Film, Kitap ve Video" };

export default function MedyaPage() {
  return <MedyaView />;
}
