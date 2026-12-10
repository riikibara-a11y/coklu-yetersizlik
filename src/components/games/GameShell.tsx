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
        <div className="container-page py-10">
          <Link href="/oyunlar" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Tüm oyunlar
          </Link>
          <p className="mt-4 font-mono text-sm text-white/70">Oyun 0{idx + 1} / 05</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{g.title}</h1>
          <div className="mt-3 max-w-2xl text-white/90">{howTo}</div>
        </div>
      </section>
      <div className="container-page mt-10">{children}</div>
      <div className="container-page mt-14 flex justify-end">
        <Link href={`/oyunlar/${next.slug}`} className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 font-bold text-white hover:bg-navy-800">
          Sıradaki oyun: {next.title} →
        </Link>
      </div>
    </>
  );
}
