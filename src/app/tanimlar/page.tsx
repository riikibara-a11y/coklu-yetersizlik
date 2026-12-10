import type { Metadata } from "next";
import { Glossary } from "@/components/Glossary";
import { Reveal } from "@/components/Reveal";
import { Callout, Cite, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Tanımlar" };

const toc = [
  { id: "idea", label: "IDEA tanımı" },
  { id: "meb", label: "MEB tanımı" },
  { id: "mevzuat", label: "Türk mevzuatı" },
  { id: "acy", label: "Ağır ve çoklu yetersizlik" },
  { id: "ortak", label: "Tanımların ortak noktası" },
  { id: "sozluk", label: "Terimler sözlüğü" },
];

const combos = [
  "Zihin + işitme yetersizliği",
  "Zihin + görme yetersizliği",
  "Zihin + bedensel yetersizlik",
  "Zihin + otizm spektrum bozukluğu",
  "İşitme yetersizliği + otizm spektrum bozukluğu",
  "Görme + bedensel yetersizlik",
];

export default function TanimlarPage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 1"
        title="Çoklu yetersizlik nedir?"
        lead={
          <>
            Tek bir cümleyle: birden fazla yetersizliğin aynı bireyde <strong className="text-white">eş zamanlı</strong> görülmesi. Ama
            farklı kurumlar bu cümleyi farklı ayrıntılarla tamamlıyor. Bu bölümde ABD’nin IDEA düzenlemesini, MEB’in tanımını ve Türk
            mevzuatını yan yana koyuyoruz.
          </>
        }
      />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          {/* IDEA */}
          <section>
            <SectionTitle id="idea" kicker="ABD · IDEA" title="IDEA’ya göre çoklu yetersizlik" />
            <Reveal>
              <figure className="card mt-6 overflow-hidden">
                <div className="bg-navy-900 p-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-300">34 C.F.R. § 300.8(c)(7) · Özgün metin</p>
                  <blockquote className="mt-3 font-display text-lg leading-relaxed">
                    “Multiple disabilities means concomitant impairments (such as intellectual disability-blindness or intellectual
                    disability-orthopedic impairment), the combination of which causes such severe educational needs that they cannot be
                    accommodated in special education programs solely for one of the impairments. Multiple disabilities does not include
                    deaf-blindness.”
                  </blockquote>
                </div>
                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">Türkçe açıklama</p>
                  <p className="mt-2 leading-relaxed">
                    Çoklu yetersizlik; zihinsel yetersizlik–körlük ya da zihinsel yetersizlik–ortopedik yetersizlik gibi{" "}
                    <strong>eş zamanlı görülen yetersizliklerin, birleşik etkileri nedeniyle</strong> yalnızca bu yetersizliklerden birine
                    yönelik özel eğitim programlarında karşılanamayacak kadar ağır eğitsel ihtiyaçlar doğurmasıdır. İşitme-görme
                    yetersizliği bu kategoriye dâhil değildir. <Cite ids={["cfr300"]} />
                  </p>
                </div>
              </figure>
            </Reveal>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                { t: "Eş zamanlılık", d: "Yetersizlikler aynı anda vardır; biri diğerinin geçici sonucu değildir." },
                { t: "Birleşik etki", d: "Belirleyici olan, yetersizliklerin birlikte yarattığı eğitsel ihtiyaçtır." },
                { t: "Bir istisna", d: "İşitme-görme yetersizliği IDEA’da ayrı bir kategori olarak tanımlanır." },
              ].map((x, i) => (
                <Reveal key={x.t} delay={i * 0.07} className="rounded-2xl bg-blue-50 p-5">
                  <p className="font-extrabold text-navy-900">{x.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{x.d}</p>
                </Reveal>
              ))}
            </div>
            <div className="mt-6">
              <Callout title="Terimin söylemedikleri">
                “Çoklu yetersizlik” geniş bir terimdir: kaç yetersizlik olduğunu, hangileri olduğunu ya da her birinin ne kadar ağır
                olduğunu tek başına söylemez <Cite ids={["cpir"]} />. Bu yüzden her çocuk ayrı ayrı tanınmalıdır.
              </Callout>
            </div>
          </section>

          {/* MEB */}
          <section>
            <SectionTitle id="meb" kicker="Türkiye · MEB" title="MEB’e göre çoklu yetersizlik">
              MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürlüğü’nün 2024 kitapçığında çoklu yetersizlik, “birden fazla yetersizlik
              türünün bireyde eş zamanlı olarak görülmesi durumu” olarak tanımlanır <Cite ids={["meb2024"]} />.
            </SectionTitle>
            <Reveal>
              <div className="card mt-6 p-6">
                <p className="leading-relaxed">
                  Aynı kaynağa göre çoklu yetersizliği olan bireyler, <strong>tek bir yetersizlikten etkilenen bireylere sunulan özel eğitim
                  hizmetlerinden yararlanamayan</strong> ve kendilerine özel hazırlanmış programlara ve uyarlamalara ihtiyaç duyan
                  bireylerdir. Her birey, etkilendiği yetersizlik türü ve derecesi bakımından biriciktir <Cite ids={["meb2024"]} />.
                </p>
                <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-blue-600">Örnek kombinasyonlar</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {combos.map((c) => (
                    <li key={c} className="chip bg-navy-900 text-white">
                      {c}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted">
                  Sardohan Yıldırım ve Eldeniz Çetin (2022) ise çoklu yetersizliği “bir yetersizliğe başka bir ya da daha fazla sayıda
                  yetersizliğin eşlik etmesi” olarak ifade eder <Cite ids={["sardohan2022"]} />.
                </p>
              </div>
            </Reveal>
          </section>

          {/* MEVZUAT */}
          <section>
            <SectionTitle id="mevzuat" kicker="Türk mevzuatı" title="Yönetmelikte çoklu yetersizlik">
              Özel Eğitim Hizmetleri Yönetmeliği’nin iki metnini karşılaştırınca dikkat çekici bir fark görülür.
            </SectionTitle>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Reveal className="card p-6">
                <p className="chip bg-blue-50 text-blue-600">2006 · Resmî Gazete 26184</p>
                <p className="mt-4 font-display text-lg font-bold leading-snug text-navy-900">
                  “Birden fazla yetersizliği olan birey: Birden fazla alanda görülen yetersizlik nedeniyle özel eğitim ve destek eğitim
                  hizmetine ihtiyacı olan bireyi”
                </p>
                <p className="mt-3 text-sm">
                  <Cite ids={["oehy2006"]} />
                </p>
              </Reveal>
              <Reveal delay={0.08} className="card border-accent/40 p-6">
                <p className="chip bg-accent-soft text-accent">2018 · Resmî Gazete 30471 (yürürlükte)</p>
                <p className="mt-4 leading-relaxed">
                  Tanımlar maddesinde (Madde 4) bu ifadeye <strong>ayrı bir tanım olarak yer verilmez</strong>. Konu,{" "}
                  <strong>Madde 13 “Birden fazla yetersizliği olan bireylerin eğitimi”</strong> başlığı altında yalnızca eğitim ortamı
                  açısından düzenlenir.
                </p>
                <p className="mt-3 text-sm">
                  <Cite ids={["oehy2018"]} />
                </p>
              </Reveal>
            </div>
            <Reveal className="mt-5">
              <Callout tone="warn" title="Neden önemli?">
                Kizir ve Çifci Tekinarslan (2018), mevzuatta “ağır ve çoklu yetersizlik” adı altında ayrı bir grup bulunmadığını; ağır
                düzeyde yetersizliğin daha çok zihinsel yetersizliğin bir alt dalı olarak ele alındığını vurgular{" "}
                <Cite ids={["kizir2018"]} />. Tanımın olmaması, hizmetlerin planlanmasını ve istatistik tutulmasını zorlaştırır.
              </Callout>
            </Reveal>
            <Reveal className="mt-5">
              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="font-bold text-navy-900">MEB yayınlarında en yakın tanım</p>
                <p className="mt-1 leading-relaxed">
                  MEB’in ortaöğretim kaynaştırma rehberinde <em>çok ağır düzeyde zihinsel yetersizliği olan birey</em>, zihinsel
                  yetersizliğin yanı sıra diğer yetersizlikleri de taşıyan; öz bakım, günlük yaşam ve temel akademik becerileri
                  edinemediği için ömür boyu bakım ve sürekli gözetime ihtiyaç duyan birey olarak tanımlanır{" "}
                  <Cite ids={["meb2025d"]} />.
                </p>
              </div>
            </Reveal>
          </section>

          {/* AÇY */}
          <section>
            <SectionTitle id="acy" kicker="İlişkili kavram" title="Ağır ve çoklu yetersizlik (PIMD)">
              Uluslararası alanyazında, ileri düzeyde zihinsel ve motor yetersizliğin birlikte görüldüğü grup için “profound intellectual
              and multiple disabilities” (PIMD) terimi kullanılır.
            </SectionTitle>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Reveal className="card p-6">
                <p className="font-display text-3xl font-extrabold text-blue-600">IQ / GB &lt; 35</p>
                <p className="mt-2 text-sm">ya da gelişim yaşı 24 ayın altında: ağır veya ileri düzey zihinsel yetersizlik</p>
              </Reveal>
              <Reveal delay={0.08} className="card p-6">
                <p className="font-display text-3xl font-extrabold text-blue-600">GMFCS IV–V</p>
                <p className="mt-2 text-sm">desteksiz yürüyememe: ileri düzey motor yetersizlik</p>
              </Reveal>
            </div>
            <p className="mt-4 leading-relaxed">
              Zandbelt ve arkadaşlarının (2025) kapsam derlemesi bu ölçütleri kullanmış, ancak incelenen çalışmalarda PIMD’nin tanım ve
              terminolojisinde birlik olmadığını saptamıştır <Cite ids={["zandbelt2025"]} />.
            </p>
          </section>

          {/* ORTAK */}
          <section>
            <SectionTitle id="ortak" kicker="Özet" title="Tanımların ortak noktası" />
            <Reveal>
              <ol className="mt-6 grid gap-4 md:grid-cols-3">
                {[
                  { n: "1", t: "Birden fazla yetersizlik", d: "Aynı bireyde, aynı anda." },
                  { n: "2", t: "Birleşik etki", d: "Etkiler toplanmaz, etkileşir; yeni ihtiyaçlar doğar." },
                  { n: "3", t: "Bireyselleştirme", d: "Tek yetersizliğe göre hazırlanmış hizmet yetmez; programlar kişiye özel olmalıdır." },
                ].map((x) => (
                  <li key={x.n} className="card relative overflow-hidden p-6">
                    <span aria-hidden className="absolute -right-2 -top-6 font-display text-8xl font-extrabold text-blue-50">
                      {x.n}
                    </span>
                    <p className="relative text-lg font-extrabold text-navy-900">{x.t}</p>
                    <p className="relative mt-1 text-muted">{x.d}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>

          {/* SÖZLÜK */}
          <section>
            <SectionTitle id="sozluk" kicker="Başvuru" title="Terimler sözlüğü">
              Sitede ve kaynaklarda sık geçen terimler. Arayabilir ya da kategoriye göre süzebilirsiniz.
            </SectionTitle>
            <div className="mt-8">
              <Glossary />
            </div>
          </section>

          <NextPage href="/anlamak" label="Çoklu Yetersizliği Anlamak" desc="Ne kadar yaygın, neden olur, hangi özellikleri gösterir?" />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}
