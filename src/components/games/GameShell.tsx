"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSiteContent } from "@/components/ContentProvider";
import { games as defaultGames } from "@/data/nav";

/** Tüm oyun sayfaları için ortak başlık ve gezinme. */
export function GameShell({
  slug,
  children,
  howTo,
}: {
  slug: (typeof defaultGames)[number]["slug"];
  children: React.ReactNode;
  howTo: React.ReactNode;
}) {
  const { content } = useSiteContent();
  const games = content.oyunListesi.length ? content.oyunListesi : defaultGames;
  const idx = Math.max(0, games.findIndex((g) => g.slug === slug));
  const g = games[idx] ?? defaultGames[0];
  const next = games[(idx + 1) % games.length] ?? defaultGames[0];
  const resolvedHowTo = slug === "birlesik-etki" ? content.oyunVerileri.birlesikEtki.metinler.sayfaAciklamasi : howTo;

  return (
    <>
      <section className={`${g.color} text-white`}>
        <div className="container-page py-8">
          <Link href="/oyunlar" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Tüm oyunlar
          </Link>
          <p className="mt-3 text-sm font-semibold text-white/75">
            Oyun {idx + 1} / {games.length} · {g.genre}
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{g.title}</h1>
          {resolvedHowTo && <div className="mt-2 max-w-2xl text-white/90">{resolvedHowTo}</div>}
        </div>
      </section>
      <div className="container-page mt-8">{children}</div>
      <div className="container-page mt-12 flex justify-end">
        <Link href={`/oyunlar/${next.slug}`} className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-3 font-semibold text-white hover:bg-navy-800">
          Sıradaki oyun: {next.title} →
        </Link>
      </div>
    </>
  );
}
