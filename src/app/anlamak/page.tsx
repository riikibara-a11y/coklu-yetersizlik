import type { Metadata } from "next";
import { AnlamakView } from "@/components/pages/PrimaryPages";

export const metadata: Metadata = { title: "Çoklu Yetersizliği Anlamak" };

export default function AnlamakPage() {
  return <AnlamakView />;
}
