"use client";

import {
  Activity,
  ArrowRight,
  BookOpen,
  Brain,
  Film,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Landmark,
  MessageCircle,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSiteContent } from "@/components/ContentProvider";
import { Glossary } from "@/components/Glossary";
import { Reveal } from "@/components/Reveal";
import { Tabs } from "@/components/Tabs";
import { TrainScene } from "@/components/TrainScene";
import { Callout, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";

const sectionIcons: Record<string, typeof BookOpen> = {
  "/tanimlar": BookOpen,
  "/anlamak": Brain,
  "/egitim": GraduationCap,
  "/aileler": Users,
  "/turkiye": Landmark,
  "/oyunlar": Gamepad2,
  "/medya": Film,
};

function renderHighlight(text: string, highlight: string, className: string) {
  if (!highlight || !text.includes(highlight)) return text;
  const idx = text.indexOf(highlight);
  return (
    <>
      {text.slice(0, idx)}
      <strong className={className}>{highlight}</strong>
      {text.slice(idx + highlight.length)}
    </>
  );
}

export function HomeView() {
  const { content } = useSiteContent();
  const c = content.anaSayfa;
  const games = content.oyunListesi;

  return (
    <>
      {/* HERO */}
      <section className="surface-dark relative overflow-hidden">
        <div className="container-page grid items-center gap-12 pb-16 pt-14 lg:grid-cols-[1fr_1.15fr] lg:pb-24 lg:pt-20">
          <Reveal>
            <h1 className="text-4xl font-semibold leading-[1.08] sm:text-6xl">
              {c.heroBaslikOn}
              <span className="text-blue-300">{c.heroBaslikVurgu}</span>
              {c.heroBaslikSon}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-blue-100/90">
              {renderHighlight(c.heroAciklama, c.heroKalinIfade, "text-white")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/tanimlar"
                className="inline-flex items-center gap-2 rounded-lg bg-surface px-6 py-3 font-semibold text-heading shadow-sm transition"
              >
                {c.butonBir} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/oyunlar"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                <Gamepad2 className="size-5" aria-hidden /> {c.butonIki}
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="rounded-[2rem] bg-white/5 p-2 shadow-md ring-1 ring-white/10">
              <TrainScene />
            </div>
          </Reveal>
        </div>
      </section>

      {/* SAYILAR */}
      <section aria-labelledby="sayilar" className="container-page relative z-10 -mt-10">
        <h2 id="sayilar" className="sr-only">
          Sayılarla çoklu yetersizlik
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.istatistikler.map((s, i) => (
            <Reveal as="li" key={`${s.value}-${i}`} delay={i * 0.08} className="card p-6">
              <p className={`font-display text-4xl font-semibold ${s.value === "?" ? "text-accent" : "text-brand"}`}>{s.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{s.label}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* 1+1≠2 */}
      <section className="container-page mt-24 grid items-center gap-12 lg:grid-cols-2">
        <SectionTitle kicker={c.anaFikirKicker} title={c.anaFikirBaslik}>
          {c.anaFikirMetin}
        </SectionTitle>
        <Reveal delay={0.1}>
          <div className="card p-8">
            <svg viewBox="0 0 400 280" className="w-full" role="img" aria-label="Kesişen iki daire: birleşik etkide yeni ihtiyaçlar">
              <circle cx="150" cy="140" r="105" fill="#6d84e3" opacity="0.7" />
              <circle cx="250" cy="140" r="105" fill="#f08a7e" opacity="0.65" />
              <text x="95" y="145" textAnchor="middle" fontWeight="800" fontSize="17" fill="var(--color-heading)">
                {c.vennSol}
              </text>
              <text x="305" y="145" textAnchor="middle" fontWeight="800" fontSize="17" fill="var(--color-heading)">
                {c.vennSag}
              </text>
              <text x="200" y="128" textAnchor="middle" fontWeight="800" fontSize="14" fill="#fff">
                {c.vennOrtaUst}
              </text>
              <text x="200" y="148" textAnchor="middle" fontWeight="800" fontSize="14" fill="#fff">
                {c.vennOrtaAlt}
              </text>
              <text x="200" y="168" textAnchor="middle" fontSize="11" fill="#fff">
                {c.vennOrtaNot}
              </text>
            </svg>
            <Link href="/oyunlar/birlesik-etki" className="mt-4 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
              {c.vennBaglanti} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* BÖLÜMLER */}
      <section className="container-page mt-24">
        <SectionTitle kicker={c.bolumlerKicker} title={c.bolumlerBaslik} />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {c.bolumKartlari.map((s, i) => {
            const Icon = sectionIcons[s.href] ?? BookOpen;
            return (
              <Reveal as="li" key={`${s.href}-${i}`} delay={(i % 4) * 0.06}>
                <Link href={s.href} className="group card flex h-full flex-col p-6 transition hover:border-blue-400">
                  <span className="grid size-12 place-items-center rounded-2xl bg-tint text-brand transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="mt-4 text-lg font-semibold text-heading">{s.title}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.desc}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                    Git <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </section>

      {/* OYUNLAR */}
      <section className="mt-24">
        <div className="surface-dark">
          <div className="container-page py-16">
            <Reveal>
              {c.oyunlarUst.trim() && <p className="text-sm font-semibold text-blue-300">{c.oyunlarUst}</p>}
              <h2 className={`${c.oyunlarUst.trim() ? "mt-2" : ""} text-3xl font-semibold sm:text-4xl`}>{c.oyunlarBaslik}</h2>
            </Reveal>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {games.map((g, i) => (
                <Reveal as="li" key={g.slug} delay={i * 0.06}>
                  <Link
                    href={`/oyunlar/${g.slug}`}
                    className={`group flex h-full flex-col rounded-2xl ${g.color} p-5 ring-1 ring-white/10 transition hover:ring-white/40`}
                  >
                    <span className="text-sm font-semibold text-white/75">
                      0{i + 1} · {g.genre}
                    </span>
                    <span className="mt-2 text-lg font-semibold leading-snug">{g.title}</span>
                    <span className="mt-2 flex-1 text-sm text-white/85">{g.short}</span>
                    <span className="mt-4 text-sm font-semibold">{c.oyunOynaEtiketi}</span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ALINTI */}
      {c.alinti.trim() && (
        <section className="container-page mt-24">
          <Reveal>
            <figure className="mx-auto max-w-3xl text-center">
              <blockquote className="font-display text-2xl font-semibold leading-snug text-heading sm:text-3xl">
                “{c.alinti}”
              </blockquote>
            </figure>
          </Reveal>
        </section>
      )}
    </>
  );
}

export function TanimlarView() {
  const { content } = useSiteContent();
  const c = content.tanimlar;
  const toc = [
    { id: "idea", label: c.idea.title },
    { id: "meb", label: c.meb.title },
    { id: "mevzuat", label: c.mevzuat.title },
    { id: "acy", label: c.acy.title },
    { id: "ortak", label: c.ortak.title },
    { id: "sozluk", label: c.sozlukBolumu.title },
  ];

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={renderHighlight(c.hero.lead, "eş zamanlı", "text-white")} />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          {/* IDEA */}
          <section>
            <SectionTitle id="idea" kicker={c.idea.kicker} title={c.idea.title} />
            <Reveal>
              <figure className="card mt-6 overflow-hidden">
                <div className="bg-navy-900 p-6 text-white">
                  <p className="text-xs font-semibold text-blue-300">{c.idea.enLabel}</p>
                  <blockquote className="mt-2 text-lg leading-relaxed">{c.idea.enQuote}</blockquote>
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold text-brand">{c.idea.trLabel}</p>
                  <p className="mt-2 text-lg leading-relaxed">
                    {renderHighlight(c.idea.trText, "eş zamanlı görülen yetersizliklerin, birleşik etkileri nedeniyle", "")}
                  </p>
                </div>
              </figure>
            </Reveal>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {c.idea.kartlar.map((x, i) => (
                <Reveal key={`${x.t}-${i}`} delay={i * 0.07} className="rounded-2xl bg-tint p-5">
                  <p className="font-semibold text-heading">{x.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{x.d}</p>
                </Reveal>
              ))}
            </div>
            <div className="mt-6">
              <Callout title={c.idea.calloutTitle}>{c.idea.calloutBody}</Callout>
            </div>
          </section>

          {/* MEB */}
          <section>
            <SectionTitle id="meb" kicker={c.meb.kicker} title={c.meb.title}>
              {c.meb.lead}
            </SectionTitle>
            <Reveal>
              <div className="card mt-6 p-6">
                <p className="leading-relaxed">
                  {renderHighlight(c.meb.kartMetin, "tek bir yetersizlikten etkilenen bireylere sunulan özel eğitim hizmetlerinden yararlanamayan", "")}
                </p>
                {c.meb.ornekBaslik.trim() && <p className="mt-5 text-sm font-semibold text-brand">{c.meb.ornekBaslik}</p>}
                <ul className="mt-3 flex flex-wrap gap-2">
                  {c.meb.kombinasyonlar.filter((k) => k.trim()).map((k, i) => (
                    <li key={`${k}-${i}`} className="chip bg-navy-900 text-white">
                      {k}
                    </li>
                  ))}
                </ul>
                {c.meb.altNot.trim() && <p className="mt-4 text-sm text-muted">{c.meb.altNot}</p>}
              </div>
            </Reveal>
          </section>

          {/* MEVZUAT */}
          <section>
            <SectionTitle id="mevzuat" kicker={c.mevzuat.kicker} title={c.mevzuat.title}>
              {c.mevzuat.lead}
            </SectionTitle>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Reveal className="card p-6">
                <p className="chip bg-tint text-brand">{c.mevzuat.kart2006Etiket}</p>
                <p className="mt-4 font-display text-lg font-semibold leading-snug text-heading">{c.mevzuat.kart2006Metin}</p>
              </Reveal>
              <Reveal delay={0.08} className="card border-accent/40 p-6">
                <p className="chip bg-accent-soft text-accent">{c.mevzuat.kart2018Etiket}</p>
                <p className="mt-4 leading-relaxed">{c.mevzuat.kart2018Metin}</p>
              </Reveal>
            </div>
            <Reveal className="mt-5">
              <Callout tone="warn" title={c.mevzuat.calloutTitle}>
                {c.mevzuat.calloutBody}
              </Callout>
            </Reveal>
            {(c.mevzuat.yakinTanimBaslik.trim() || c.mevzuat.yakinTanimMetin.trim()) && (
              <Reveal className="mt-5">
                <div className="rounded-2xl bg-tint p-5">
                  {c.mevzuat.yakinTanimBaslik.trim() && <p className="font-semibold text-heading">{c.mevzuat.yakinTanimBaslik}</p>}
                  {c.mevzuat.yakinTanimMetin.trim() && <p className="mt-1 leading-relaxed">{c.mevzuat.yakinTanimMetin}</p>}
                </div>
              </Reveal>
            )}
          </section>

          {/* AÇY */}
          <section>
            <SectionTitle id="acy" kicker={c.acy.kicker} title={c.acy.title}>
              {c.acy.lead}
            </SectionTitle>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {c.acy.kartlar.map((k, i) => (
                <Reveal key={`${k.deger}-${i}`} delay={i * 0.08} className="card p-6">
                  <p className="font-display text-3xl font-semibold text-brand">{k.deger}</p>
                  <p className="mt-2 text-sm">{k.aciklama}</p>
                </Reveal>
              ))}
            </div>
            {c.acy.altNot.trim() && <p className="mt-4 leading-relaxed">{c.acy.altNot}</p>}
          </section>

          {/* ORTAK */}
          <section>
            <SectionTitle id="ortak" kicker={c.ortak.kicker} title={c.ortak.title} />
            <Reveal>
              <ol className="mt-6 grid gap-4 md:grid-cols-3">
                {c.ortak.maddeler.map((x, idx) => (
                  <li key={`${x.t}-${idx}`} className="card relative overflow-hidden p-6">
                    <span aria-hidden className="absolute -right-2 -top-6 font-display text-8xl font-semibold text-blue-50">
                      {idx + 1}
                    </span>
                    <p className="relative text-lg font-semibold text-heading">{x.t}</p>
                    {x.d.trim() && <p className="relative mt-1 text-muted">{x.d}</p>}
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>

          {/* SÖZLÜK */}
          <section>
            <SectionTitle id="sozluk" kicker={c.sozlukBolumu.kicker} title={c.sozlukBolumu.title}>
              {c.sozlukBolumu.lead}
            </SectionTitle>
            <div className="mt-8">
              <Glossary />
            </div>
          </section>

          <NextPage href="/anlamak" label={c.sonraki.label} desc={c.sonraki.desc} />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}

const domainIcons: Record<string, React.ReactNode> = {
  bilissel: <Brain className="size-4" aria-hidden />,
  iletisim: <MessageCircle className="size-4" aria-hidden />,
  motor: <Activity className="size-4" aria-hidden />,
  sosyal: <Users className="size-4" aria-hidden />,
  saglikalan: <HeartPulse className="size-4" aria-hidden />,
};

export function AnlamakView() {
  const { content } = useSiteContent();
  const c = content.anlamak;
  const toc = [
    { id: "yayginlik", label: c.yayginlik.title },
    { id: "nedenler", label: c.nedenler.title },
    { id: "ozellikler", label: c.ozellikler.title },
    { id: "saglik", label: c.saglik.title },
  ];

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          {/* YAYGINLIK */}
          <section>
            <SectionTitle id="yayginlik" kicker={c.yayginlik.kicker} title={c.yayginlik.title}>
              {c.yayginlik.lead}
            </SectionTitle>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {c.yayginlik.kartlar.map((k, i) => (
                <Reveal key={`${k.deger}-${i}`} delay={i * 0.07} className={`card p-6 ${k.vurgulu ? "border-accent/40" : ""}`}>
                  <p className={`font-display text-5xl font-semibold ${k.vurgulu ? "text-accent" : "text-brand"}`}>{k.deger}</p>
                  <p className="mt-3 leading-relaxed">{k.aciklama}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6">
              <Callout title={c.yayginlik.callout1Title}>{c.yayginlik.callout1Body}</Callout>
            </Reveal>
            <Reveal className="mt-4">
              <Callout tone="success" title={c.yayginlik.callout2Title}>
                {renderHighlight(c.yayginlik.callout2Body, "%20–40’ında", "")}
              </Callout>
            </Reveal>
          </section>

          {/* NEDENLER */}
          <section>
            <SectionTitle id="nedenler" kicker={c.nedenler.kicker} title={c.nedenler.title}>
              {c.nedenler.lead}
            </SectionTitle>
            <ol className="relative mt-10 space-y-8 border-l-2 border-blue-100 pl-8">
              {c.nedenler.donemler.map((p, i) => (
                <Reveal as="li" key={`${p.t}-${i}`} delay={i * 0.08} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[2.6rem] top-1 grid size-8 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-white ring-4 ring-white"
                  >
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-semibold text-heading">{p.t}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {p.items.map((x, j) => (
                      <li key={`${x}-${j}`} className="chip bg-tint text-heading">
                        {x}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </ol>
            <p className="mt-8 leading-relaxed">{c.nedenler.altMetin}</p>
          </section>

          {/* ÖZELLİKLER */}
          <section>
            <SectionTitle id="ozellikler" kicker={c.ozellikler.kicker} title={c.ozellikler.title}>
              {c.ozellikler.lead}
            </SectionTitle>
            <Reveal className="mt-8">
              <Tabs
                label="Gelişim alanları"
                items={c.ozellikler.alanlar.map((d) => ({
                  id: d.id,
                  label: d.label,
                  icon: domainIcons[d.id],
                  content: (
                    <div className="rounded-2xl bg-tint/60 p-5">
                      <ul className="grid gap-3 sm:grid-cols-2">
                        {d.items.map((x, idx) => (
                          <li key={`${x}-${idx}`} className="flex gap-3 rounded-xl bg-surface p-4 ring-1 ring-line">
                            <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-blue-500" />
                            <span className="leading-relaxed">{x}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                }))}
              />
            </Reveal>
          </section>

          {/* SAĞLIK */}
          <section>
            <SectionTitle id="saglik" kicker={c.saglik.kicker} title={c.saglik.title}>
              {c.saglik.lead}
            </SectionTitle>
            <Reveal>
              <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                {c.saglik.sorunlar.map((x, i) => (
                  <li key={`${x}-${i}`} className="card flex items-center gap-3 p-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent">
                      {i + 1}
                    </span>
                    <span className="min-w-0 break-words font-semibold [hyphens:auto]">{x}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="mt-6">
              <Callout title={c.saglik.calloutTitle}>
                {renderHighlight(c.saglik.calloutBody, "%22–40’ında epilepsi", "")}
              </Callout>
            </Reveal>
          </section>

          <NextPage href="/egitim" label={c.sonraki.label} desc={c.sonraki.desc} />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}

export function EgitimView() {
  const { content } = useSiteContent();
  const c = content.egitim;
  const toc = [
    { id: "tanilama", label: c.tanilama.title },
    { id: "ortamlar", label: c.ortamlar.title },
    { id: "bep", label: "BEP" },
    { id: "yontemler", label: c.yontemler.title },
    { id: "aac", label: c.aac.title },
    { id: "destek", label: c.destek.title },
  ];

  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          {/* TANILAMA */}
          <section>
            <SectionTitle id="tanilama" kicker={c.tanilama.kicker} title={c.tanilama.title}>
              {c.tanilama.lead}
            </SectionTitle>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.tanilama.adimlar.map((s, i) => (
                <Reveal as="li" key={`${s.t}-${i}`} delay={i * 0.05} className="card relative p-5">
                  <span className="font-mono text-sm font-semibold text-blue-500">Adım {i + 1}</span>
                  <p className="mt-1 text-lg font-semibold text-heading">{s.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
                </Reveal>
              ))}
            </ol>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <Reveal>
                <Callout tone="warn" title={c.tanilama.callout1Title}>
                  {c.tanilama.callout1Body}
                </Callout>
              </Reveal>
              <Reveal delay={0.08}>
                <Callout title={c.tanilama.callout2Title}>{c.tanilama.callout2Body}</Callout>
              </Reveal>
            </div>
            <Reveal className="card mt-6 p-6">
              <p className="font-semibold text-heading">{c.tanilama.sinifBaslik}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {c.tanilama.sinifYontemler.map((x, i) => (
                  <li key={`${x}-${i}`} className="chip bg-tint text-heading">
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-muted">{c.tanilama.sinifAciklama}</p>
            </Reveal>
          </section>

          {/* ORTAMLAR */}
          <section>
            <SectionTitle id="ortamlar" kicker={c.ortamlar.kicker} title={c.ortamlar.title} />
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {c.ortamlar.kartlar.map((x, i) => (
                <Reveal key={`${x.t}-${i}`} delay={i * 0.07} className="card flex flex-col p-6">
                  <p className="chip w-fit bg-navy-900 text-white">{x.c}</p>
                  <p className="mt-3 text-lg font-semibold text-heading">{x.t}</p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed">{x.d}</p>
                </Reveal>
              ))}
            </div>
            {c.ortamlar.istatistikler.some((x) => x.v.trim() || x.l.trim()) && (
              <Reveal className="card mt-6 overflow-hidden">
                <div className="grid md:grid-cols-3">
                  {c.ortamlar.istatistikler
                    .filter((x) => x.v.trim() || x.l.trim())
                    .map((x, i) => (
                      <div key={`${x.v}-${i}`} className="border-line p-6 last:border-r-0 md:border-r">
                        {x.v.trim() && <p className="font-display text-4xl font-semibold text-brand">{x.v}</p>}
                        {x.l.trim() && <p className="mt-2 text-sm leading-relaxed">{x.l}</p>}
                      </div>
                    ))}
                </div>
              </Reveal>
            )}
            <p className="mt-6 leading-relaxed">{c.ortamlar.altMetin}</p>
          </section>

          {/* BEP */}
          <section>
            <SectionTitle id="bep" kicker={c.bep.kicker} title={c.bep.title}>
              {c.bep.lead}
            </SectionTitle>
            <Reveal className="mt-6">
              <div className="surface-dark rounded-3xl p-8">
                {c.bep.kutuUst.trim() && <p className="text-sm font-semibold text-blue-300">{c.bep.kutuUst}</p>}
                <p className={`${c.bep.kutuUst.trim() ? "mt-3" : ""} font-display text-xl font-semibold leading-relaxed`}>{c.bep.kutuMetin}</p>
              </div>
            </Reveal>
            <p className="mt-6 leading-relaxed">{c.bep.altMetin}</p>
          </section>

          {/* YÖNTEMLER */}
          <section>
            <SectionTitle id="yontemler" kicker={c.yontemler.kicker} title={c.yontemler.title} />
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {c.yontemler.kartlar.map((x, i) => (
                <Reveal key={`${x.t}-${i}`} delay={(i % 2) * 0.07} className="card p-6">
                  <p className="text-lg font-semibold text-heading">{x.t}</p>
                  <p className="mt-2 leading-relaxed">{x.d}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6">
              <Callout tone="success" title={c.yontemler.calloutTitle}>
                {c.yontemler.calloutBody}
              </Callout>
            </Reveal>
          </section>

          {/* AAC */}
          <section>
            <SectionTitle id="aac" kicker={c.aac.kicker} title={c.aac.title}>
              {c.aac.lead}
            </SectionTitle>
            <Reveal className="mt-8">
              <div className="grid gap-0 overflow-hidden rounded-3xl ring-1 ring-line md:grid-cols-4">
                {c.aac.duzeyler.map((l, i) => (
                  <div
                    key={`${l.t}-${i}`}
                    className="p-6"
                    style={{ background: ["#f2f4fe", "#e4e9fc", "#bcc8f6", "#4c63c9"][i % 4], color: i % 4 === 3 ? "#fff" : undefined }}
                  >
                    <p className="font-mono text-sm opacity-70">0{i + 1}</p>
                    <p className="mt-1 text-lg font-semibold">{l.t}</p>
                    <p className="mt-2 text-sm leading-relaxed">{l.ex}</p>
                  </div>
                ))}
              </div>
              {c.aac.altNot.trim() && <p className="mt-3 text-sm text-muted">{c.aac.altNot}</p>}
            </Reveal>
            {(c.aac.ornekBaslik.trim() || c.aac.ornekMetin.trim()) && (
              <Reveal className="card mt-6 p-6">
                {c.aac.ornekBaslik.trim() && <p className="text-lg font-semibold text-heading">{c.aac.ornekBaslik}</p>}
                {c.aac.ornekMetin.trim() && <p className="mt-2 leading-relaxed">{c.aac.ornekMetin}</p>}
              </Reveal>
            )}
          </section>

          {/* DESTEK */}
          <section>
            <SectionTitle id="destek" kicker={c.destek.kicker} title={c.destek.title}>
              {c.destek.lead}
            </SectionTitle>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {c.destek.kartlar.map((k, i) => (
                <Reveal key={`${k.t}-${i}`} delay={i * 0.07} className="card p-6">
                  <p className="font-semibold text-heading">{k.t}</p>
                  <p className="mt-2 text-sm leading-relaxed">{k.d}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <NextPage href="/aileler" label={c.sonraki.label} desc={c.sonraki.desc} />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}
