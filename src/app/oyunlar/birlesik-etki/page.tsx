import type { Metadata } from "next";
import { CombinedEffect } from "@/components/games/CombinedEffect";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Birleşik Etki Laboratuvarı" };

export default function Page() {
  return (
    <GameShell
      slug="birlesik-etki"
      howTo="İki ya da üç yetersizlik kartı seç. Tek başına işe yarayan desteklerin birlikte nasıl çakıştığını ve ortaya hangi yeni ihtiyaçların çıktığını gör."
    >
      <CombinedEffect />
    </GameShell>
  );
}
