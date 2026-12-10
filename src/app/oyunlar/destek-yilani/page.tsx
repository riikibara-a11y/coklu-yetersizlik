import type { Metadata } from "next";
import { SupportSnake } from "@/components/games/SupportSnake";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Destek Yılanı" };

export default function Page() {
  return (
    <GameShell slug="destek-yilani" howTo={null}>
      <SupportSnake />
    </GameShell>
  );
}
