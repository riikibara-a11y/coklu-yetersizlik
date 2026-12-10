import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { Callout, Cite, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Türkiye’de Durum" };

const toc = [
  { id: "zaman", label: "Zaman çizelgesi" },
  { id: "boslik", label: "Veri ve tanım boşluğu" },
  { id: "arastirmalar", label: "Türkçe araştırmalar" },
  { id: "ihtiyaclar", label: "Öne çıkan ihtiyaçlar" },
];

const timeline = [
  { y: "2006", t: "Özel Eğitim Hizmetleri Yönetmeliği", d: "“Birden fazla yetersizliği olan birey” ilk kez tanımlar maddesinde yer aldı.", c: ["oehy2006"] },
  { y: "2018", t: "Yeni yönetmelik", d: "Tanım maddesi kaldırıldı; konu Madde 13’te eğitim ortamı açısından düzenlendi.", c: ["oehy2018"] },
  { y: "2021", t: "Destek eğitim programları", d: "Bedensel yetersizlik programına ek yetersizlik alanlarından hedef ekleme kuralı yazıldı.", c: ["meb2021"] },
  { y: "2024", t: "“Çoklu Yetersizlik” kitapçığı", d: "MEB ÖERHGM konuya özgü ilk bilgilendirme kitapçığını yayımladı.", c: ["meb2024"] },
  { y: "2025", t: "Aile ve öğretmen rehberleri", d: "Aile kitapçıkları, eğitsel değerlendirme kitapçığı ve ortaöğretim kaynaştırma rehberi yenilendi.", c: ["meb2025a", "meb2025b", "meb2025d"] },
];

const research = [
  { t: "Tanılama ve değerlendirme", c: ["yurekli2022", "isitan2023"] },
  { t: "Öğretmen ve aday algıları", c: ["sardohan2022", "demiryurek2023"] },
  { t: "Görme + çoklu yetersizlik, uzaktan eğitim", c: ["toret2025"] },
  { t: "Matematik öğretimi", c: ["altindag2023"] },
  { t: "Ailelerin güçlükleri", c: ["kizir2018"] },
  { t: "Lisansüstü tezlerin haritası", c: ["yersel2025"] },
];

export default function TurkiyePage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 5"
        title="Türkiye’de çoklu yetersizlik"
        lead="Mevzuatta tanımın kaybolmasından MEB’in son yıllardaki yayınlarına, Türkiye’de çoklu yetersizliğin nerede durduğuna bakıyoruz."
      />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          <section>
            <SectionTitle id="zaman" kicker="2006 → 2025" title="Zaman çizelgesi" />
            <ol className="relative mt-10 space-y-6 before:absolute before:bottom-2 before:left-[3.25rem] before:top-2 before:w-0.5 before:bg-blue-100">
              {timeline.map((e, i) => (
                <Reveal as="li" key={e.y} delay={i * 0.06} className="relative grid grid-cols-[6.5rem_1fr] items-start gap-4">
                  <span className="relative z-10 mx-auto grid h-10 w-20 place-items-center rounded-full bg-navy-900 font-display font-extrabold text-white">
                    {e.y}
                  </span>
                  <div className="card p-5">
                    <p className="text-lg font-extrabold text-navy-900">{e.t}</p>
                    <p className="mt-1 leading-relaxed">
                      {e.d} <Cite ids={e.c} />
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>

          <section>
            <SectionTitle id="boslik" kicker="Sorun" title="Veri ve tanım boşluğu" />
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <Reveal>
                <Callout tone="warn" title="Sayı bilinmiyor">
                  Türkiye’de çoklu yetersizliği olan bireylerin sayısı ve oranı kesin olarak bilinmemektedir. Bireyler çoğu zaman başat
                  yetersizlikleriyle tanılanır <Cite ids={["meb2024"]} />.
                </Callout>
              </Reveal>
              <Reveal delay={0.08}>
                <Callout tone="warn" title="Ayrı bir kategori yok">
                  Mevzuatta “ağır ve çoklu yetersizlik” adı altında ayrı bir grup bulunmaz; ağır düzey çoğunlukla zihinsel yetersizliğin bir
                  alt dalı olarak ele alınır <Cite ids={["kizir2018"]} />.
                </Callout>
              </Reveal>
            </div>
            <Reveal className="mt-5">
              <Callout tone="success" title="RAM raporuna yazılır">
                MEB’in zihinsel yetersizlik aile rehberine göre, çocukta zihinsel yetersizliğe ek yetersizlik ya da sağlık sorunu varsa bu
                durum RAM raporunda belirtilir <Cite ids={["meb2025e"]} />.
              </Callout>
            </Reveal>
          </section>

          <section>
            <SectionTitle id="arastirmalar" kicker="Alanyazın" title="Türkçe araştırmalar neye odaklanıyor?">
              Türkiye’deki araştırmaların çoğu nitel desende ve görece küçük örneklemlerle yürütülmüş; deneysel müdahale araştırmaları ise
              sınırlı kalmıştır.
            </SectionTitle>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {research.map((r, i) => (
                <Reveal as="li" key={r.t} delay={(i % 3) * 0.06} className="card p-5">
                  <p className="font-extrabold text-navy-900">{r.t}</p>
                  <p className="mt-2 text-sm">
                    <Cite ids={r.c} />
                  </p>
                </Reveal>
              ))}
            </ul>
          </section>

          <section>
            <SectionTitle id="ihtiyaclar" kicker="Öneriler" title="Öne çıkan ihtiyaçlar" />
            <ol className="mt-8 space-y-3">
              {[
                { t: "RAM’larda bu gruba özgü değerlendirme prosedürü ve ölçme araçları", c: ["yurekli2022"] },
                { t: "Öğretmenlere hizmet öncesi ve hizmet içi uygulamalı eğitim", c: ["demiryurek2023", "yurekli2022"] },
                { t: "Ailelere yönelik destek hizmetlerinin güçlendirilmesi", c: ["kizir2018"] },
                { t: "Uzaktan eğitimde öğretmen eğitimi ve öğrencilerin dijital erişimi", c: ["toret2025"] },
                { t: "Mevzuatta çoklu yetersizlik tanımının ve hizmetlerin açıkça düzenlenmesi", c: ["oehy2018", "kizir2018"] },
              ].map((x, i) => (
                <Reveal as="li" key={x.t} delay={i * 0.05} className="flex items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-bold text-white">{i + 1}</span>
                  <span className="leading-relaxed">
                    <strong className="text-navy-900">{x.t}</strong> <Cite ids={x.c} />
                  </span>
                </Reveal>
              ))}
            </ol>
          </section>

          <NextPage href="/oyunlar" label="İnteraktif Oyunlar" desc="Öğrendiklerini beş oyunla dene." />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}
