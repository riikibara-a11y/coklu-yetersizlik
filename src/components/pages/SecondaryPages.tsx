"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { BookShelf } from "@/components/BookShelf";
import { useSiteContent } from "@/components/ContentProvider";
import { MediaPlayer } from "@/components/MediaPlayer";
import { Reveal } from "@/components/Reveal";
import { YouTube } from "@/components/YouTube";
import { Callout, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";

export function AilelerView() {
  const { content } = useSiteContent();
  const c = content.aileler;
  const toc = [
    { id: "deneyim", label: c.deneyim.title },
    { id: "isbirligi", label: c.isbirligi.title },
    { id: "evde", label: c.evde.title },
    { id: "tepkiler", label: c.tepkilerBolumu.title },
  ];

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          <section>
            <SectionTitle id="deneyim" kicker={c.deneyim.kicker} title={c.deneyim.title}>
              {c.deneyim.lead}
            </SectionTitle>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.deneyim.guclukler.map((g, i) => (
                <Reveal key={`${g.t}-${i}`} delay={(i % 3) * 0.07} className="card p-6">
                  <p className="text-lg font-semibold text-heading">{g.t}</p>
                  <p className="mt-2 leading-relaxed text-muted">{g.d}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6">
              <Callout tone="warn" title={c.deneyim.calloutTitle}>
                {c.deneyim.calloutBody}
              </Callout>
            </Reveal>
          </section>

          <section>
            <SectionTitle id="isbirligi" kicker={c.isbirligi.kicker} title={c.isbirligi.title}>
              {c.isbirligi.lead}
            </SectionTitle>
            <Reveal className="mt-8">
              <ol className="grid gap-0 overflow-hidden rounded-3xl ring-1 ring-line md:grid-cols-4">
                {c.isbirligi.adimlar.map((x, i) => (
                  <li key={`${x.t}-${i}`} className={`p-6 ${i % 2 ? "bg-tint" : "bg-surface"}`}>
                    <p className="font-mono text-sm text-blue-500">0{i + 1}</p>
                    <p className="mt-1 text-lg font-semibold text-heading">{x.t}</p>
                    <p className="mt-1 text-sm leading-relaxed">{x.d}</p>
                  </li>
                ))}
              </ol>
              {c.isbirligi.altNot.trim() && <p className="mt-3 text-sm text-muted">{c.isbirligi.altNot}</p>}
            </Reveal>
          </section>

          <section>
            <SectionTitle id="evde" kicker={c.evde.kicker} title={c.evde.title} />
            <ul className="mt-8 grid gap-3 md:grid-cols-2">
              {c.evde.oneriler.map((t, i) => (
                <Reveal as="li" key={`${t}-${i}`} delay={(i % 2) * 0.06} className="flex gap-4 rounded-2xl bg-surface p-5 ring-1 ring-line">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-soft font-semibold text-success">
                    <Check className="size-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="leading-relaxed">{t}</span>
                </Reveal>
              ))}
            </ul>
          </section>

          <section>
            <SectionTitle id="tepkiler" kicker={c.tepkilerBolumu.kicker} title={c.tepkilerBolumu.title}>
              {c.tepkilerBolumu.lead}
            </SectionTitle>
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {c.tepkilerBolumu.tepkiler.map((x, i) => (
                <Reveal as="li" key={`${x.tema}-${i}`} delay={(i % 2) * 0.06} className="card flex flex-col p-6">
                  <p className="text-sm font-semibold text-brand">{x.tema}</p>
                  <blockquote className="mt-3 font-display text-xl leading-snug text-heading">“{x.soz}”</blockquote>
                  {x.ozet.trim() && <p className="mt-3 leading-relaxed text-muted">{x.ozet}</p>}
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-tint p-6">
                <p className="font-semibold text-heading">{c.tepkilerBolumu.cevreBaslik}</p>
                <ul className="mt-3 space-y-2">
                  {c.tepkilerBolumu.cevreMaddeler.map((b, i) => (
                    <li key={`${b}-${i}`} className="flex gap-3 leading-relaxed">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-tint p-6">
                <p className="font-semibold text-heading">{c.tepkilerBolumu.devletBaslik}</p>
                <ul className="mt-3 space-y-2">
                  {c.tepkilerBolumu.devletMaddeler.map((b, i) => (
                    <li key={`${b}-${i}`} className="flex gap-3 leading-relaxed">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </section>
          <NextPage href="/turkiye" label={c.sonraki.label} desc={c.sonraki.desc} />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}

export function TurkiyeView() {
  const { content } = useSiteContent();
  const c = content.turkiye;
  const toc = [
    { id: "zaman", label: c.zaman.title },
    { id: "boslik", label: c.bosluk.title },
    { id: "arastirmalar", label: "Türkçe araştırmalar" },
    { id: "ihtiyaclar", label: c.ihtiyaclar.title },
  ];

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          <section>
            <SectionTitle id="zaman" kicker={c.zaman.kicker} title={c.zaman.title} />
            <ol className="relative mt-10 space-y-6 before:absolute before:bottom-2 before:left-[3.25rem] before:top-2 before:w-0.5 before:bg-blue-100">
              {c.zaman.olaylar.map((e, i) => (
                <Reveal as="li" key={`${e.y}-${i}`} delay={i * 0.06} className="relative grid grid-cols-[6.5rem_1fr] items-start gap-4">
                  <span className="relative z-10 mx-auto grid h-10 w-20 place-items-center rounded-full bg-navy-900 font-display font-semibold text-white">
                    {e.y}
                  </span>
                  <div className="card p-5">
                    <p className="text-lg font-semibold text-heading">{e.t}</p>
                    <p className="mt-1 leading-relaxed">{e.d}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>

          <section>
            <SectionTitle id="boslik" kicker={c.bosluk.kicker} title={c.bosluk.title} />
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <Reveal>
                <Callout tone="warn" title={c.bosluk.callout1Title}>
                  {c.bosluk.callout1Body}
                </Callout>
              </Reveal>
              <Reveal delay={0.08}>
                <Callout tone="warn" title={c.bosluk.callout2Title}>
                  {c.bosluk.callout2Body}
                </Callout>
              </Reveal>
            </div>
            <Reveal className="mt-5">
              <Callout tone="success" title={c.bosluk.callout3Title}>
                {c.bosluk.callout3Body}
              </Callout>
            </Reveal>
          </section>

          <section>
            <SectionTitle id="arastirmalar" kicker={c.arastirmalar.kicker} title={c.arastirmalar.title}>
              {c.arastirmalar.lead}
            </SectionTitle>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.arastirmalar.basliklar.map((t, i) => (
                <Reveal as="li" key={`${t}-${i}`} delay={(i % 3) * 0.06} className="card p-5">
                  <p className="font-semibold text-heading">{t}</p>
                </Reveal>
              ))}
            </ul>
          </section>

          <section>
            <SectionTitle id="ihtiyaclar" kicker={c.ihtiyaclar.kicker} title={c.ihtiyaclar.title} />
            <ol className="mt-8 space-y-3">
              {c.ihtiyaclar.maddeler.map((t, i) => (
                <Reveal as="li" key={`${t}-${i}`} delay={i * 0.05} className="flex items-start gap-4 rounded-2xl bg-surface p-5 ring-1 ring-line">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-semibold text-white">{i + 1}</span>
                  <span className="leading-relaxed">
                    <strong className="text-heading">{t}</strong>
                  </span>
                </Reveal>
              ))}
            </ol>
          </section>

          <NextPage href="/oyunlar" label={c.sonraki.label} desc={c.sonraki.desc} />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}

export function MedyaView() {
  const { content } = useSiteContent();
  const c = content.medya;

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />
      <div className="container-page mt-12 space-y-20">
        <section>
          <SectionTitle kicker={c.sinemaKicker} title={c.sinemaBaslik} />
          <div className="mt-8 space-y-14">
            {c.filmler.map((f, i) => (
              <Reveal key={`${f.title}-${i}`}>
                <article
                  className={`grid items-center gap-8 lg:grid-cols-[1.4fr_1fr] ${
                    i % 2 ? "lg:grid-cols-[1fr_1.4fr] lg:[&>*:first-child]:order-2" : ""
                  }`}
                >
                  <MediaPlayer title={f.title} sources={f.kaynaklar} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand">
                      {f.year} · {f.country}
                      {f.original ? ` · ${f.original}` : ""}
                    </p>
                    <h3 className="mt-1 text-3xl font-semibold text-heading">{f.title}</h3>
                    <p className="mt-3 leading-relaxed">{f.summary}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle kicker={c.okumaKicker} title={c.okumaBaslik} />
          <BookShelf books={c.kitaplar} />
        </section>

        <section>
          <SectionTitle kicker={c.videoKicker} title={c.videoBaslik} />
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {c.videolar.map((v, i) => (
              <Reveal as="li" key={`${v.youtubeId}-${i}`} delay={(i % 3) * 0.06} className="card overflow-hidden p-3">
                <YouTube id={v.youtubeId} title={v.title} />
                <div className="p-3">
                  <p className="font-semibold leading-snug text-heading">{v.title}</p>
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

export function OyunlarView() {
  const { content } = useSiteContent();
  const hero = content.oyunlarSayfasi.hero;
  const games = content.oyunListesi;

  return (
    <>
      <PageHero eyebrow={hero.eyebrow} title={hero.title} lead={hero.lead} />
      <div className="container-page mt-12">
        <ul className="grid gap-6 md:grid-cols-2">
          {games.map((g, i) => (
            <Reveal as="li" key={g.slug} delay={(i % 2) * 0.08}>
              <Link
                href={`/oyunlar/${g.slug}`}
                className="group card flex h-full flex-col overflow-hidden transition hover:border-blue-400"
              >
                <div className={`relative h-36 ${g.color} p-6 text-white`}>
                  <span className="text-sm font-semibold text-white/75">
                    Oyun 0{i + 1} · {g.genre}
                  </span>
                  <p className="mt-2 font-display text-2xl font-semibold">{g.title}</p>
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

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function resolveMemberAvatar(name: string, map?: Record<string, string>): string | null {
  const raw = map?.[name]?.trim() || (/semih\s+bayo[ğg]lu/i.test(name) ? "semih.gif" : "");
  if (!raw) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) {
    return raw.replace(/\.gifv(\?.*)?$/i, ".gif$1");
  }
  return `${BASE}/ekip/${raw}`;
}

export function HakkimizdaView() {
  const { content } = useSiteContent();
  const c = content.hakkimizda;

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />
      <div className="container-page mt-16 space-y-16">
        <section>
          <SectionTitle kicker={c.ekipKicker} title={c.ekipBaslik} />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.ekip.map((n, i) => {
              const avatar = resolveMemberAvatar(n, c.ekipGorselleri);
              return (
                <Reveal as="li" key={`${n}-${i}`} delay={i * 0.06} className="card flex items-center gap-4 p-5">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarımda harici ve yerel GIF doğrudan gösterilir
                    <img
                      src={avatar}
                      alt={n}
                      referrerPolicy="no-referrer"
                      className="size-14 shrink-0 rounded-full object-cover object-center ring-2 ring-blue-400/40"
                    />
                  ) : (
                    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-navy-800 font-display text-lg font-semibold text-white">
                      {n
                        .trim()
                        .split(/\s+/)
                        .filter(Boolean)
                        .map((p) => p[0])
                        .join("")}
                    </span>
                  )}
                  <span className="font-semibold text-heading">{n}</span>
                </Reveal>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
