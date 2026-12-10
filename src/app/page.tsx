import Link from "next/link";
import { ArrowRight, BookOpen, Gamepad2, Users, Landmark, GraduationCap, Brain, Film } from "lucide-react";
import { TrainScene } from "@/components/TrainScene";
import { Reveal } from "@/components/Reveal";
import { SectionTitle } from "@/components/ui";
import { games } from "@/data/nav";

const stats = [
  { value: "%0,5–1", label: "Okul çağındaki çocuklar içinde tahmini oran" },
  { value: "%20–40", label: "İşitme yetersizliği olan çocuklarda ek yetersizlik görülme oranı" },
  { value: "%16", label: "ABD’de zamanının çoğunu genel sınıfta geçiren çoklu yetersizliği olan öğrenciler" },
  { value: "?", label: "Türkiye’de kesin sayı ve oran bilinmiyor" },
];

const sections = [
  { href: "/tanimlar", title: "Tanımlar", desc: "IDEA, MEB ve Türk mevzuatına göre çoklu yetersizlik; aranabilir terimler sözlüğü.", icon: BookOpen },
  { href: "/anlamak", title: "Çoklu Yetersizliği Anlamak", desc: "Yaygınlık, nedenler, beş gelişim alanında özellikler ve sağlık boyutu.", icon: Brain },
  { href: "/egitim", title: "Eğitim ve Destek", desc: "Tanılama, eğitim ortamları, BEP, öğretim yöntemleri, AAC ve yardımcı teknoloji.", icon: GraduationCap },
  { href: "/aileler", title: "Aileler", desc: "Ailelerin yaşadığı güçlükler, iş birliği ve MEB’in aile rehberleri.", icon: Users },
  { href: "/turkiye", title: "Türkiye’de Durum", desc: "Mevzuattaki boşluk, MEB programları ve Türkçe araştırmalar.", icon: Landmark },
  { href: "/oyunlar", title: "Oyunlar", desc: "Konuyu oynayarak öğrenmek için kısa oyunlar.", icon: Gamepad2 },
  { href: "/medya", title: "Film, Kitap ve Video", desc: "Filmler, kitaplar ve kısa eğitim videoları.", icon: Film },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="surface-dark relative overflow-hidden">
        <div className="container-page grid items-center gap-12 pb-16 pt-14 lg:grid-cols-[1fr_1.15fr] lg:pb-24 lg:pt-20">
          <Reveal>
            <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-6xl">
              Yetersizlikler <span className="text-blue-300">toplanmaz,</span> etkileşir.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-blue-100/90">
              Çoklu yetersizlik, birden fazla yetersizliğin aynı bireyde birlikte görülmesidir. Asıl mesele sayıları değil, birlikte
              yarattıkları <strong className="text-white">yeni ihtiyaçlardır</strong>.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/tanimlar"
                className="inline-flex items-center gap-2 rounded-full bg-surface px-6 py-3 font-bold text-heading shadow-lg transition hover:-translate-y-0.5"
              >
                Tanımlarla başla <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/oyunlar"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-bold text-white transition hover:bg-white/10"
              >
                <Gamepad2 className="size-5" aria-hidden /> Oyunları keşfet
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="rounded-[2rem] bg-white/5 p-2 ring-1 ring-white/10 shadow-2xl">
              <TrainScene />
            </div>
          </Reveal>
        </div>
      </section>

      {/* SAYILAR */}
      <section aria-labelledby="sayilar" className="container-page -mt-10 relative z-10">
        <h2 id="sayilar" className="sr-only">
          Sayılarla çoklu yetersizlik
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal as="li" key={s.label} delay={i * 0.08} className="card p-6">
              <p className={`font-display text-4xl font-extrabold ${s.value === "?" ? "text-accent" : "text-brand"}`}>{s.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{s.label}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* 1+1≠2 */}
      <section className="container-page mt-24 grid items-center gap-12 lg:grid-cols-2">
        <SectionTitle kicker="Ana fikir" title="Neden 1 + 1 ≠ 2?">
          ABD’nin IDEA düzenlemesine göre çoklu yetersizlikte belirleyici olan, yetersizliklerin <em>birleşik etkisinin</em> tek bir
          yetersizliğe yönelik özel eğitim programıyla karşılanamayacak ihtiyaçlar doğurmasıdır. Görme
          yetersizliğinde kullanılan Braille, ince motor güçlüğü de olan bir çocuk için tek başına çözüm olmaz. İki ayrı çözüm yan yana
          konunca ortaya yeni bir ihtiyaç çıkar.
        </SectionTitle>
        <Reveal delay={0.1}>
          <div className="card p-8">
            <svg viewBox="0 0 400 280" className="w-full" role="img" aria-label="Kesişen iki daire: görme ve bedensel yetersizlik; kesişimde yeni ihtiyaçlar">
              <circle cx="150" cy="140" r="105" fill="#6d84e3" opacity="0.7" />
              <circle cx="250" cy="140" r="105" fill="#f08a7e" opacity="0.65" />
              <text x="95" y="145" textAnchor="middle" fontWeight="800" fontSize="17" fill="var(--color-heading)">
                Görme
              </text>
              <text x="305" y="145" textAnchor="middle" fontWeight="800" fontSize="17" fill="var(--color-heading)">
                Bedensel
              </text>
              <text x="200" y="128" textAnchor="middle" fontWeight="800" fontSize="14" fill="#fff">
                Yeni
              </text>
              <text x="200" y="148" textAnchor="middle" fontWeight="800" fontSize="14" fill="#fff">
                ihtiyaçlar
              </text>
              <text x="200" y="168" textAnchor="middle" fontSize="11" fill="#fff">
                sesli kitap, switch
              </text>
            </svg>
            <Link href="/oyunlar/birlesik-etki" className="mt-4 inline-flex items-center gap-2 font-bold text-brand hover:underline">
              Birleşik Etki Laboratuvarı’nda kendin dene <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* BÖLÜMLER */}
      <section className="container-page mt-24">
        <SectionTitle kicker="Keşfet" title="Sitede neler var?" />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s, i) => (
            <Reveal as="li" key={s.href} delay={(i % 4) * 0.06}>
              <Link href={s.href} className="group card flex h-full flex-col p-6 transition hover:-translate-y-1 hover:border-blue-400">
                <span className="grid size-12 place-items-center rounded-2xl bg-tint text-brand transition group-hover:bg-blue-600 group-hover:text-white">
                  <s.icon className="size-6" aria-hidden />
                </span>
                <span className="mt-4 text-lg font-extrabold text-heading">{s.title}</span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.desc}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand">
                  Git <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* OYUNLAR */}
      <section className="mt-24">
        <div className="surface-dark">
          <div className="container-page py-16">
            <Reveal>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Oynayarak öğren</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Oyunlar</h2>
            </Reveal>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {games.map((g, i) => (
                <Reveal as="li" key={g.slug} delay={i * 0.06}>
                  <Link
                    href={`/oyunlar/${g.slug}`}
                    className={`group flex h-full flex-col rounded-2xl bg-gradient-to-br ${g.color} p-5 ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-white/40`}
                  >
                    <span className="text-sm font-bold text-white/75">
                      0{i + 1} · {g.genre}
                    </span>
                    <span className="mt-2 text-lg font-extrabold leading-snug">{g.title}</span>
                    <span className="mt-2 flex-1 text-sm text-white/85">{g.short}</span>
                    <span className="mt-4 text-sm font-bold">Oyna →</span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ALINTI */}
      <section className="container-page mt-24">
        <Reveal>
          <figure className="mx-auto max-w-3xl text-center">
            <blockquote className="font-display text-2xl font-bold leading-snug text-heading sm:text-3xl">
              “Eğitim görmek tipik gelişen bireylerin hakkı olduğu kadar tek yetersizlikten etkilenen ve hatta çoklu yetersizlikten
              etkilenen bireylerin de temel hakkıdır.”
            </blockquote>
          </figure>
        </Reveal>
      </section>
    </>
  );
}
