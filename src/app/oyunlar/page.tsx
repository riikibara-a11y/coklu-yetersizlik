import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { PageHero } from "@/components/ui";
import { games } from "@/data/nav";

export const metadata: Metadata = { title: "Oyunlar" };

export default function OyunlarPage() {
  return (
    <>
      <PageHero eyebrow="Oyunlar" title="Oynayarak anla" lead="Her oyun çoklu yetersizliğin farklı bir yönünü konu alıyor." />
      <div className="container-page mt-12">
        <ul className="grid gap-6 md:grid-cols-2">
          {games.map((g, i) => (
            <Reveal as="li" key={g.slug} delay={(i % 2) * 0.08}>
              <Link
                href={`/oyunlar/${g.slug}`}
                className="group card flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:border-blue-400"
              >
                <div className={`relative h-36 bg-gradient-to-br ${g.color} p-6 text-white`}>
                  <span className="text-sm font-bold text-white/75">
                    Oyun 0{i + 1} · {g.genre}
                  </span>
                  <p className="mt-2 font-display text-2xl font-extrabold">{g.title}</p>
                  <span
                    aria-hidden
                    className="absolute bottom-4 right-5 grid size-12 place-items-center rounded-full bg-white/15 text-xl transition group-hover:translate-x-1 group-hover:bg-white/25"
                  >
                    →
                  </span>
                </div>
                <p className="p-6 leading-relaxed">{g.short}</p>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </>
  );
}
