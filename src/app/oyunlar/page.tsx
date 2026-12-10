import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Lightbulb } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Callout, PageHero } from "@/components/ui";
import { games } from "@/data/nav";

export const metadata: Metadata = { title: "İnteraktif Oyunlar" };

export default function OyunlarPage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 6"
        title="Oynayarak anla"
        lead="Beş kısa oyun, çoklu yetersizliğin farklı bir yönünü gösteriyor. Hepsi klavyeyle oynanabilir ve her oyunun sonunda kaynaklara dayalı bir açıklama var."
      />
      <div className="container-page mt-12">
        <Reveal>
          <Callout title="Bu oyunlar bir simülasyon değil">
            Bir oyunu birkaç dakika oynamak, yetersizlikle yaşamanın nasıl bir şey olduğunu gösteremez. Bu yüzden oyunlar “engelliliği
            deneyimlemeye” değil; destek araçlarının, öğretim kararlarının ve birleşik etkinin nasıl işlediğini anlamaya odaklanır.
          </Callout>
        </Reveal>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {games.map((g, i) => (
            <Reveal as="li" key={g.slug} delay={(i % 2) * 0.08}>
              <Link
                href={`/oyunlar/${g.slug}`}
                className="group card flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:border-blue-400"
              >
                <div className={`relative h-36 bg-gradient-to-br ${g.color} p-6 text-white`}>
                  <span className="font-mono text-sm text-white/70">Oyun 0{i + 1}</span>
                  <p className="mt-2 font-display text-2xl font-extrabold">{g.title}</p>
                  <span
                    aria-hidden
                    className="absolute bottom-4 right-5 grid size-12 place-items-center rounded-full bg-white/15 text-xl transition group-hover:translate-x-1 group-hover:bg-white/25"
                  >
                    →
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="leading-relaxed">{g.short}</p>
                  <p className="mt-4 flex items-start gap-2 text-sm text-muted">
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-blue-500" aria-hidden />
                    <span>
                      <strong className="text-navy-900">Öğreneceğin:</strong> {g.learn}
                    </span>
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                    <Clock className="size-4 text-blue-500" aria-hidden /> Yaklaşık {g.minutes} dakika
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </>
  );
}
