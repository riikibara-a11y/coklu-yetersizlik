import type { Metadata } from "next";
import { CombinedEffect } from "@/components/games/CombinedEffect";
import { GameShell } from "@/components/games/GameShell";
import { metinler } from "@/data/oyunlar/birlesik-etki";

export const metadata: Metadata = { title: "Birleşik Etki Laboratuvarı" };

export default function Page() {
  return (
    <GameShell
      slug="birlesik-etki"
      howTo={metinler.sayfaAciklamasi}
    >
      <CombinedEffect />
    </GameShell>
  );
}
