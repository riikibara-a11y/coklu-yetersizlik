import type { Metadata } from "next";
import { MythHunter } from "@/components/games/MythHunter";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Mit Avcısı" };

export default function Page() {
  return (
    <GameShell slug="mit-avcisi" howTo={null}>
      <MythHunter />
    </GameShell>
  );
}
