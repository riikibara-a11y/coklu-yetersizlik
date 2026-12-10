import type { Metadata } from "next";
import { Bibliography } from "@/components/Bibliography";
import { PageHero } from "@/components/ui";
import { sources } from "@/data/sources";

export const metadata: Metadata = { title: "Kaynakça" };

export default function KaynakcaPage() {
  return (
    <>
      <PageHero
        eyebrow="Kaynakça"
        title="Bu site hangi kaynaklara dayanıyor?"
        lead={
          <>
            Sitedeki tüm bilgiler aşağıdaki {sources.length} kaynağa dayanır. Her bağlantının erişilebilir olduğu tek tek kontrol edildi.
            Kaynaklar APA 7 biçimindedir; metin içi atıflara tıklayarak buraya gelebilirsiniz.
          </>
        }
      />
      <div className="container-page mt-12">
        <Bibliography />
      </div>
    </>
  );
}
