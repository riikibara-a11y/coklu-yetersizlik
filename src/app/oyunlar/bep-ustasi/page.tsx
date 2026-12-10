import type { Metadata } from "next";
import { GameShell } from "@/components/games/GameShell";
import { IepBuilder } from "@/components/games/IepBuilder";

export const metadata: Metadata = { title: "BEP Ustası" };

export default function Page() {
  return (
    <GameShell
      slug="bep-ustasi"
      howTo="Elif’in hem zihinsel hem işitme yetersizliği var. Dört adımda onun için bir BEP hazırla: ekibi kur, hedefleri seç, destekleri belirle ve ilerlemeyi nasıl izleyeceğine karar ver."
    >
      <IepBuilder />
    </GameShell>
  );
}
