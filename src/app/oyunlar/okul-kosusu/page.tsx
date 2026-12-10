import type { Metadata } from "next";
import { SchoolRun } from "@/components/games/SchoolRun";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Okul Koşusu" };

export default function Page() {
  return (
    <GameShell slug="okul-kosusu" howTo={null}>
      <SchoolRun />
    </GameShell>
  );
}
