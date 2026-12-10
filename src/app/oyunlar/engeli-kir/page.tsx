import type { Metadata } from "next";
import { BreakBarriers } from "@/components/games/BreakBarriers";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Engeli Kır" };

export default function Page() {
  return (
    <GameShell slug="engeli-kir" howTo={null}>
      <BreakBarriers />
    </GameShell>
  );
}
