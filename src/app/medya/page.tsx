import type { Metadata } from "next";
import { BookOpen, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { YouTube } from "@/components/YouTube";
import { Callout, PageHero, SectionTitle } from "@/components/ui";
import { books, films, videos } from "@/data/media";

export const metadata: Metadata = { title: "Film, Kitap ve Video" };

export default function MedyaPage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 7"
        title="Film, kitap ve video"
        lead="Çoklu yetersizliği ve iletişimi anlatan filmler, kitaplar ve eğitim videoları. Filmlerin resmî fragmanlarını burada izleyebilir, tamamı için yasal platformlara gidebilirsiniz."
      />
      <div className="container-page mt-12 space-y-20">
        <Reveal>
          <Callout title="Neden yalnızca fragman?">
            Filmlerin tamamını izinsiz yayınlayan siteler hem telif hakkını ihlal eder hem de reklam ve zararlı yazılım riski taşır. Bu
            yüzden burada resmî fragmanlar, reklamsız ve çerezsiz oynatıcıyla gösterilir; tam film için yasal bağlantılar verilir.
          </Callout>
        </Reveal>

        <section>
          <SectionTitle kicker="Sinema" title="Filmler" />
          <div className="mt-8 space-y-10">
            {films.map((f, i) => (
              <Reveal key={f.title} delay={0.05}>
                <article className={`grid items-center gap-8 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                  <div>
                    <YouTube id={f.youtubeId} title={`${f.title} – ${f.trailerLabel}`} />
                    <p className="mt-2 text-xs text-muted">{f.trailerLabel}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-blue-600">
                      {f.year} · {f.country}
                      {f.original ? ` · Özgün adı: ${f.original}` : ""}
                    </p>
                    <h3 className="mt-1 text-3xl font-extrabold text-navy-900">{f.title}</h3>
                    <p className="mt-3 leading-relaxed">{f.summary}</p>
                    <p className="mt-3 rounded-xl bg-blue-50 p-4 text-sm leading-relaxed">
                      <strong className="text-navy-900">Neden izlemeli?</strong> {f.why}
                    </p>
                    {f.note && <p className="mt-2 text-sm text-muted">Not: {f.note}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {f.watch.map((w) => (
                        <a
                          key={w.url}
                          href={w.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-sm font-bold text-white hover:bg-navy-800"
                        >
                          {w.label} <ExternalLink className="size-3.5" aria-hidden />
                          <span className="sr-only">(yeni sekmede açılır)</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle kicker="Okuma" title="Kitaplar" />
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {books.map((b, i) => (
              <Reveal as="li" key={b.title} delay={i * 0.07}>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group card flex h-full flex-col p-6 transition hover:-translate-y-1 hover:border-blue-400"
                >
                  <span className="grid h-40 place-items-center rounded-xl bg-gradient-to-br from-navy-800 to-blue-500 text-white">
                    <BookOpen className="size-12 opacity-80" aria-hidden />
                  </span>
                  <span className="mt-4 text-xl font-extrabold text-navy-900">{b.title}</span>
                  <span className="text-sm text-muted">
                    {b.author} · {b.publisher}
                  </span>
                  <span className="mt-3 flex-1 text-sm leading-relaxed">{b.summary}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-blue-600">
                    Kitap sayfası <ExternalLink className="size-3.5" aria-hidden />
                    <span className="sr-only">(yeni sekmede açılır)</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </section>

        <section>
          <SectionTitle kicker="Eğitim videoları" title="Kısa videolar (İngilizce)">
            YouTube oynatıcısında altyazı simgesinden otomatik çeviriyle Türkçe altyazı açabilirsiniz.
          </SectionTitle>
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((v, i) => (
              <Reveal as="li" key={v.youtubeId} delay={(i % 3) * 0.06} className="card overflow-hidden p-3">
                <YouTube id={v.youtubeId} title={v.title} />
                <div className="p-3">
                  <p className="font-extrabold leading-snug text-navy-900">{v.title}</p>
                  <p className="text-xs font-semibold text-blue-600">{v.channel}</p>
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
