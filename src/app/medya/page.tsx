import type { Metadata } from "next";
import { BookShelf } from "@/components/BookShelf";
import { MediaPlayer } from "@/components/MediaPlayer";
import { Reveal } from "@/components/Reveal";
import { YouTube } from "@/components/YouTube";
import { PageHero, SectionTitle } from "@/components/ui";
import { books, films, videos } from "@/data/media";

export const metadata: Metadata = { title: "Film, Kitap ve Video" };

export default function MedyaPage() {
  return (
    <>
      <PageHero eyebrow="Medya" title="Film, kitap ve video" lead="Çoklu yetersizliği ve iletişimi anlatan filmler, kitaplar ve eğitim videoları." />
      <div className="container-page mt-12 space-y-20">
        <section>
          <SectionTitle kicker="Sinema" title="Filmler" />
          <div className="mt-8 space-y-14">
            {films.map((f, i) => (
              <Reveal key={f.title}>
                <article className={`grid items-center gap-8 lg:grid-cols-[1.4fr_1fr] ${i % 2 ? "lg:grid-cols-[1fr_1.4fr] lg:[&>*:first-child]:order-2" : ""}`}>
                  <MediaPlayer title={f.title} sources={f.kaynaklar} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand">
                      {f.year} · {f.country}
                      {f.original ? ` · ${f.original}` : ""}
                    </p>
                    <h3 className="mt-1 text-3xl font-extrabold text-heading">{f.title}</h3>
                    <p className="mt-3 leading-relaxed">{f.summary}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle kicker="Okuma" title="Kitaplar" />
          <BookShelf books={books} />
        </section>

        <section>
          <SectionTitle kicker="Eğitim videoları" title="Kısa videolar" />
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((v, i) => (
              <Reveal as="li" key={v.youtubeId} delay={(i % 3) * 0.06} className="card overflow-hidden p-3">
                <YouTube id={v.youtubeId} title={v.title} />
                <div className="p-3">
                  <p className="font-extrabold leading-snug text-heading">{v.title}</p>
                  <p className="text-xs font-semibold text-brand">{v.channel}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{v.summary}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
