import type { Metadata } from "next";
import { GameShell } from "@/components/games/GameShell";
import { MythOrFact } from "@/components/games/MythOrFact";

export const metadata: Metadata = { title: "Mit mi, Gerçek mi?" };

export default function Page() {
  return (
    <GameShell slug="mit-mi-gercek-mi" howTo="12 ifade var. Her biri için “mit” ya da “gerçek” de. Cevabından sonra açıklamayı ve kaynağını göreceksin.">
      <MythOrFact />
    </GameShell>
  );
}
