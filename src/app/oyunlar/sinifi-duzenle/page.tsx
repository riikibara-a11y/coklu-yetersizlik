import type { Metadata } from "next";
import { ClassroomLayout } from "@/components/games/ClassroomLayout";
import { GameShell } from "@/components/games/GameShell";

export const metadata: Metadata = { title: "Sınıfı Düzenle" };

export default function Page() {
  return (
    <GameShell
      slug="sinifi-duzenle"
      howTo="Sınıfına yeni bir öğrenci geliyor: Ali. Serebral palsisi ve az görmesi var. Ona en uygun sırayı seç, sınıfta yapılacak uyarlamaları belirle ve sonucu gör."
    >
      <ClassroomLayout />
    </GameShell>
  );
}
