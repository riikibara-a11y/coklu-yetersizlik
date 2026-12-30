import type { Metadata } from "next";
import { OyunlarView } from "@/components/pages/SecondaryPages";

export const metadata: Metadata = { title: "Oyunlar" };

export default function OyunlarPage() {
  return <OyunlarView />;
}
