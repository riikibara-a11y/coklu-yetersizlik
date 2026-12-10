import type { Metadata } from "next";
import { AacBoard } from "@/components/games/AacBoard";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Deniz’in Sesi" };

export default function Page() {
  return (
    <GameShell
      slug="denizin-sesi"
      howTo="Deniz 12 yaşında, serebral palsisi var ve konuşarak iletişim kuramıyor. Onun iletişim panosuyla dört günlük durumda cümle kur: önce dokunarak, sonra yalnızca tek bir anahtarla."
    >
      <AacBoard />
    </GameShell>
  );
}
