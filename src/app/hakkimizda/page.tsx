import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Hakkımızda" };

const team = ["Berat Mercan", "Semih Bayoğlu", "Zelluh Ölgün", "Fahrettin Serin"];

export default function HakkimizdaPage() {
  return (
    <>
      <PageHero
        eyebrow="Hakkımızda"
        title="Bu siteyi kim, neden hazırladı?"
        lead="Necmettin Erbakan Üniversitesi, Özel Eğitim ve Kaynaştırma dersi kapsamında, 4. sınıf A şubesi 8. Grup olarak “Çoklu Yetersizlik” konusunu çalıştık. Sunumumuzu, posterimizi ve bu siteyi aynı kaynaklardan hazırladık."
      />
      <div className="container-page mt-16 space-y-16">
        <section>
          <SectionTitle kicker="Grup 8" title="Ekip" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((n, i) => (
              <Reveal as="li" key={n} delay={i * 0.06} className="card flex items-center gap-4 p-5">
                <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-navy-800 font-display text-lg font-extrabold text-white">
                  {n
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                <span className="font-bold text-navy-900">{n}</span>
              </Reveal>
            ))}
          </ul>
        </section>
        <section>
          <SectionTitle kicker="İlkeler" title="Nasıl hazırladık?" />
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { t: "Kaynağa dayalı", d: "Her bilgi doğrulanmış bir kaynağa bağlandı; kaynakçadaki her bağlantı tek tek kontrol edildi." },
              { t: "Herkes için erişilebilir", d: "Yazı boyutu, okunaklı yazı tipi, yüksek kontrast, hareket azaltma ve klavyeyle tam kullanım." },
              { t: "Yasal medya", d: "Filmler için yalnızca resmî fragmanlar ve yasal izleme bağlantıları kullanıldı." },
            ].map((x, i) => (
              <Reveal as="li" key={x.t} delay={i * 0.07} className="card p-6">
                <p className="text-lg font-extrabold text-navy-900">{x.t}</p>
                <p className="mt-2 leading-relaxed text-muted">{x.d}</p>
              </Reveal>
            ))}
          </ul>
        </section>
        <p className="rounded-2xl bg-blue-50 p-5 text-sm leading-relaxed text-navy-800">
          Bu site bir ders projesidir; tıbbi, hukuki ya da tanısal danışmanlık yerine geçmez. Çocuğunuzla ilgili kararlar için Rehberlik ve
          Araştırma Merkezi’ne (RAM) ve uzman hekimlere başvurunuz.
        </p>
      </div>
    </>
  );
}
