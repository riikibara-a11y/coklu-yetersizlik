import type { Metadata } from "next";
import { CombinedEffect } from "@/components/games/CombinedEffect";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Birleşik Etki Laboratuvarı" };

export default function Page() {
  return (
    <GameShell
      slug="birlesik-etki"
      howTo="İki ya da üç kart seç; kesişimde yaşayan bir çocuğun okuldaki bir anını oku."
    >
      <CombinedEffect />
    </GameShell>
  );
}
