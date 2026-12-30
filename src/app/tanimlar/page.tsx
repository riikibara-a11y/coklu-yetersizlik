import type { Metadata } from "next";
import { TanimlarView } from "@/components/pages/PrimaryPages";

export const metadata: Metadata = { title: "Tanımlar" };

export default function TanimlarPage() {
  return <TanimlarView />;
}
