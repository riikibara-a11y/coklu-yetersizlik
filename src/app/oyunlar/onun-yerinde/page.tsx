import type { Metadata } from "next";
import { GameShell } from "@/components/games/GameShell";
import { EmpathySim } from "@/components/games/EmpathySim";

export const metadata: Metadata = { title: "Onun Yerinde" };

export default function Page() {
  return (
    <GameShell slug="onun-yerinde" howTo={null}>
      <EmpathySim />
    </GameShell>
  );
}
