import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { games } from "@/data/nav";

/** Tüm oyun sayfaları için ortak başlık ve gezinme. */
export function GameShell({ slug, children, howTo }: { slug: (typeof games)[number]["slug"]; children: React.ReactNode; howTo: React.ReactNode }) {
  const idx = games.findIndex((g) => g.slug === slug);
  const g = games[idx];
  const next = games[(idx + 1) % games.length];
  return (
    <>
      <section className={`bg-gradient-to-br ${g.color} text-white`}>
        <div className="container-page py-8">
          <Link href="/oyunlar" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Tüm oyunlar
          </Link>
          <p className="mt-3 text-sm font-bold uppercase tracking-[0.18em] text-white/75">
            Oyun {idx + 1} / {games.length} · {g.genre}
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{g.title}</h1>
          {howTo && <div className="mt-2 max-w-2xl text-white/90">{howTo}</div>}
        </div>
      </section>
      <div className="container-page mt-8">{children}</div>
      <div className="container-page mt-12 flex justify-end">
        <Link href={`/oyunlar/${next.slug}`} className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 font-bold text-white hover:bg-navy-800">
          Sıradaki oyun: {next.title} →
        </Link>
      </div>
    </>
  );
}
