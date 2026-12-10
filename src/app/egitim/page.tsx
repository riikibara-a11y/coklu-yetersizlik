import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Callout, Cite, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Eğitim ve Destek" };

const toc = [
  { id: "tanilama", label: "Tanılama ve değerlendirme" },
  { id: "ortamlar", label: "Eğitim ortamları" },
  { id: "bep", label: "BEP" },
  { id: "yontemler", label: "Öğretim yöntemleri" },
  { id: "aac", label: "AAC ve yardımcı teknoloji" },
  { id: "destek", label: "Destek hizmetleri" },
];

const steps = [
  { t: "Aile görüşmesi", d: "Ailenin gözlemleri ve gelişim öyküsü alınır." },
  { t: "Tıbbi muayene", d: "Sağlık durumu ve eşlik eden hastalıklar belirlenir." },
  { t: "Gelişimsel tarama", d: "Hangi alanlarda yetersizlik olduğu taranır." },
  { t: "Psikolojik değerlendirme", d: "Bilişsel ve duygusal gelişim değerlendirilir." },
  { t: "Fiziksel değerlendirme", d: "Fizyoterapist ya da ortopedist motor durumu inceler." },
  { t: "Eğitsel değerlendirme", d: "Okuldaki performans ve öğrenme ihtiyaçları belirlenir." },
];

const aacLevels = [
  { t: "Teknoloji gerektirmeyen", ex: "Jestler, işaretler, bakışla seçim, nesne referansları" },
  { t: "Düşük teknoloji", ex: "Resim kartları, iletişim panoları, iletişim defteri" },
  { t: "Orta teknoloji", ex: "Kayıtlı mesaj çalan basit cihazlar, anahtarla (switch) çalışan oyuncaklar" },
  { t: "Yüksek teknoloji", ex: "Sesli çıktı veren tabletler, göz takip sistemleri, tarama yazılımları" },
];

export default function EgitimPage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 3"
        title="Eğitim ve destek"
        lead="Çoklu yetersizliği olan bireyler yoğun, tutarlı ve sürekli desteğe ihtiyaç duyar. Bu bölüm, tanılamadan sınıftaki öğretime kadar sürecin her adımını kaynaklara dayanarak özetliyor."
      />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          {/* TANILAMA */}
          <section>
            <SectionTitle id="tanilama" kicker="Adım adım" title="Tanılama ve değerlendirme">
              Çoklu yetersizliğin tanılanması çok disiplinli bir yaklaşım ve uzman iş birliği gerektirir <Cite ids={["meb2024"]} />. Karar
              verilirken yetersizliklerin tek tek değil, birlikte öğrenmeyi nasıl etkilediğine bakılır <Cite ids={["cpir"]} />.
            </SectionTitle>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((s, i) => (
                <Reveal as="li" key={s.t} delay={i * 0.05} className="card relative p-5">
                  <span className="font-mono text-sm font-bold text-blue-500">Adım {i + 1}</span>
                  <p className="mt-1 text-lg font-extrabold text-navy-900">{s.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
                </Reveal>
              ))}
            </ol>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <Reveal>
                <Callout tone="warn" title="Standart testlerin sınırı">
                  Standart testlerin norm gruplarında ağır ve çoklu yetersizliği olan bireyler yer almaz; testler belirli süre ve kurallarla
                  uygulanır. Öğrencinin düşük performansının duyu kaybından mı yoksa fiziksel yetersizlikten mi kaynaklandığı
                  anlaşılamadığında sonuçlar doğru yorumlanamaz <Cite ids={["meb2025b"]} />.
                </Callout>
              </Reveal>
              <Reveal delay={0.08}>
                <Callout title="Türkiye’de RAM süreci">
                  Antalya’daki üç RAM’da yapılan bir çalışma, ağır ve çoklu yetersizliği olan bireylerin değerlendirme sürecinin bütün
                  aşamalarında sorun yaşandığını gösterdi. Öneriler: RAM öğretmenlerine uygulamalı eğitim, bu gruba özgü değerlendirme
                  prosedürü ve ölçme araçları <Cite ids={["yurekli2022"]} />.
                </Callout>
              </Reveal>
            </div>
            <Reveal className="card mt-6 p-6">
              <p className="font-extrabold text-navy-900">Sınıfta en sık kullanılan değerlendirme yöntemleri</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {["Aile görüşmesi", "Öğrenci gözlemi", "Kaba değerlendirme araçları", "Önceki kurumdan bilgi", "Portfolyo"].map((x) => (
                  <li key={x} className="chip bg-blue-50 text-navy-800">
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Öğretmenlerin en çok yaşadığı sorunlar: uzman ve aileyle iş birliği eksikliği, çocuğun fiziksel olarak hazır olmaması,
                materyal yetersizliği ve okulda uzman bulunmaması <Cite ids={["isitan2023"]} />. Değerlendirmenin sık ve öğretim sırasında
                yapılması, bu öğrencilerde ilerlemenin daha net görülmesini sağlar <Cite ids={["meb2025b"]} />.
              </p>
            </Reveal>
          </section>

          {/* ORTAMLAR */}
          <section>
            <SectionTitle id="ortamlar" kicker="Nerede öğrenir?" title="Eğitim ortamları ve kaynaştırma" />
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                {
                  t: "Özel eğitim okulu / sınıfı",
                  d: "İlköğretim veya ortaöğretim programlarına devam edemeyecek öğrenciler için öncelikle özel eğitim okulları; okul yoksa diğer okullarda özel eğitim sınıfları.",
                  c: "Madde 13",
                },
                {
                  t: "Kaynaştırma / bütünleştirme",
                  d: "Destek eğitim hizmetleri de sunularak akranlarla tam zamanlı ya da özel eğitim sınıfında yarı zamanlı eğitim.",
                  c: "Madde 4",
                },
                {
                  t: "Evde eğitim",
                  d: "Sağlık sorunu nedeniyle en az 12 hafta örgün eğitime devam edemeyeceği uzman hekimlerce belgelenen öğrenciler için.",
                  c: "Madde 14",
                },
              ].map((x, i) => (
                <Reveal key={x.t} delay={i * 0.07} className="card flex flex-col p-6">
                  <p className="chip w-fit bg-navy-900 text-white">{x.c}</p>
                  <p className="mt-3 text-lg font-extrabold text-navy-900">{x.t}</p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed">{x.d}</p>
                  <p className="mt-3 text-xs">
                    <Cite ids={["oehy2018"]} />
                  </p>
                </Reveal>
              ))}
            </div>
            <Reveal className="card mt-6 overflow-hidden">
              <div className="grid md:grid-cols-3">
                {[
                  { v: "%16", l: "okul gününün %80’inden fazlasını genel sınıfta geçiriyor" },
                  { v: "%40", l: "standart lise diplomasıyla mezun oluyor (tüm gruplar içinde en düşük)" },
                  { v: "%39", l: "alternatif belgeyle mezun oluyor (tüm gruplar içinde en yüksek)" },
                ].map((x) => (
                  <div key={x.v} className="border-line p-6 md:border-r last:border-r-0">
                    <p className="font-display text-4xl font-extrabold text-blue-600">{x.v}</p>
                    <p className="mt-2 text-sm leading-relaxed">{x.l}</p>
                  </div>
                ))}
              </div>
              <p className="border-t border-line bg-blue-50 px-6 py-3 text-sm">
                ABD’de çoklu yetersizliği olan öğrenciler, 2021–23 verileri <Cite ids={["nces2024"]} />
              </p>
            </Reveal>
            <p className="mt-6 leading-relaxed">
              MEB (2024), öğrencilerin öğrendikleri becerileri akranlarıyla birlikte sergileyebilmeleri için kaynaştırma/bütünleştirme
              uygulamalarının sürdürülmesi gerektiğini vurgular <Cite ids={["meb2024"]} />. Ek yetersizliği olan çocuklar için aileye
              önerilen ise bütün yetersizlik alanlarında programı bulunan kurumları seçmektir; aksi hâlde bazı alanlardaki çalışmalar eksik
              kalır <Cite ids={["meb2025c"]} />.
            </p>
          </section>

          {/* BEP */}
          <section>
            <SectionTitle id="bep" kicker="Kişiye özel plan" title="Bireyselleştirilmiş Eğitim Programı (BEP)">
              BEP; bireyin gelişim özellikleri, eğitim ihtiyaçları ve performansı doğrultusunda hazırlanan, destek eğitim hizmetlerini de
              içeren özel eğitim programıdır <Cite ids={["oehy2018"]} />.
            </SectionTitle>
            <Reveal className="mt-6">
              <div className="surface-dark rounded-3xl p-8">
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">MEB destek eğitim programından bir kural</p>
                <p className="mt-3 font-display text-xl font-bold leading-relaxed">
                  Bedensel yetersizliği olan bireyin zihinsel, görme, işitme gibi başka bir yetersizliği de varsa, o ek yetersizlik alanının
                  programındaki modüllerden uygun hedefler seçilerek bireyin eğitim programına eklenmelidir.
                </p>
                <p className="mt-3 text-sm text-blue-100/80">
                  <Cite ids={["meb2021"]} page="s. 25" />
                </p>
              </div>
            </Reveal>
            <p className="mt-6 leading-relaxed">
              Yani MEB’in çoklu yetersizliğe ayrılmış bir destek eğitim programı yoktur; çoklu yetersizlikte BEP, tek yetersizliğe göre
              hazırlanmış programlardan hedefler birleştirilerek, ekip çalışmasıyla oluşturulur. BEP işlevsel becerileri, iletişimi, öz
              bakımı, hareketi ve sağlık gereksinimlerini birlikte ele almalıdır <Cite ids={["meb2024", "cpir"]} />.
            </p>
            <Reveal className="mt-6">
              <Link href="/oyunlar/bep-ustasi" className="inline-flex items-center gap-2 font-bold text-blue-600 hover:underline">
                BEP Ustası oyununda bir BEP hazırla <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Reveal>
          </section>

          {/* YÖNTEMLER */}
          <section>
            <SectionTitle id="yontemler" kicker="Nasıl öğretilir?" title="Öğretim yöntemleri" />
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {[
                {
                  t: "İşlevsel program",
                  d: "Günlük yaşamda kullanılacak becerilere öncelik verilir. Bağımsız yemek yiyemeyen bir öğrenci için kaşıkla yemek yemek önceliklidir.",
                  c: ["meb2024"],
                },
                {
                  t: "Toplum temelli öğretim",
                  d: "Beceriler kullanılacakları gerçek ortamlarda öğretilir: para hesaplama markette, sipariş verme restoranda.",
                  c: ["meb2024"],
                },
                {
                  t: "Seçim yapma ve karar verme",
                  d: "Çok zaman alsa bile öğrenciye seçim fırsatı tanınmalı, onun yerine seçim yapılmamalıdır. Bu, öz saygıyı ve motivasyonu artırır.",
                  c: ["meb2024"],
                },
                {
                  t: "Akademik beceriler de öğretilir",
                  d: "Görev analizi ve sistematik ipucu gibi kanıta dayalı yöntemlerle ağır yetersizliği olan öğrenciler de akademik içerik öğrenebilir.",
                  c: ["knight2010"],
                },
              ].map((x, i) => (
                <Reveal key={x.t} delay={(i % 2) * 0.07} className="card p-6">
                  <p className="text-lg font-extrabold text-navy-900">{x.t}</p>
                  <p className="mt-2 leading-relaxed">
                    {x.d} <Cite ids={x.c} />
                  </p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6">
              <Callout tone="success" title="Matematik örneği">
                2005–2017 araştırmalarını inceleyen bir sistematik derleme, somut temsiller, demirlenmiş (anchored) öğretim ve öğretim
                teknolojisinin umut verici olduğunu bildirdi <Cite ids={["bowman2019"]} />. Türkçe bir derleme de manipülatifleri, görsel
                temsilleri, şema temelli strateji öğretimini, sabit bekleme süreli öğretimi ve eş zamanlı ipucuyla öğretimi etkili buldu{" "}
                <Cite ids={["altindag2023"]} />.
              </Callout>
            </Reveal>
          </section>

          {/* AAC */}
          <section>
            <SectionTitle id="aac" kicker="İletişim" title="AAC ve yardımcı teknoloji">
              Konuşarak iletişim kuramayan öğrenciler için alternatif ve destekleyici iletişim (AAC) teknikleri kullanılabilir. İletişim
              becerilerinin artması öz saygıyı ve sosyal kabulü artırır, problem davranışları azaltır <Cite ids={["meb2024"]} />.
            </SectionTitle>
            <Reveal className="mt-8">
              <div className="grid gap-0 overflow-hidden rounded-3xl ring-1 ring-line md:grid-cols-4">
                {aacLevels.map((l, i) => (
                  <div
                    key={l.t}
                    className="p-6"
                    style={{ background: ["#eef5fd", "#dcebfc", "#8fc1f5", "#1e5aa8"][i], color: i === 3 ? "#fff" : undefined }}
                  >
                    <p className="font-mono text-sm opacity-70">0{i + 1}</p>
                    <p className="mt-1 text-lg font-extrabold">{l.t}</p>
                    <p className="mt-2 text-sm leading-relaxed">{l.ex}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted">
                AAC tek bir cihaz değil, bir yelpazedir. Çocuğa uygun olan çoğu zaman birkaç yöntemin birlikte kullanılmasıdır.
              </p>
            </Reveal>
            <Reveal className="card mt-6 p-6">
              <p className="text-lg font-extrabold text-navy-900">Araştırmadan bir örnek</p>
              <p className="mt-2 leading-relaxed">
                Ağır ve çoklu öğrenme yetersizliği olan altı yaşındaki iki çocukla yapılan bir çalışmada nesne referansları, jestler ve
                işaretlerden oluşan bir AAC planı uygulandı ve her iki çocuğun iletişim becerileri gelişti. Başarının anahtarları: çocuğun
                alıcı dil düzeyini anlamak ve ekip üyelerinin uzlaştığı tutarlı bir yaklaşım <Cite ids={["harding2011"]} />.
              </p>
              <Link href="/oyunlar/denizin-sesi" className="mt-4 inline-flex items-center gap-2 font-bold text-blue-600 hover:underline">
                Deniz’in Sesi oyununda AAC’yi dene <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Reveal>
          </section>

          {/* DESTEK */}
          <section>
            <SectionTitle id="destek" kicker="Ekip" title="Destek hizmetleri ve öğretmenler">
              Çoklu yetersizliği olan bireyler için iyi yetiştirilmiş eğitimciler, ilişkili hizmetler (fizyoterapi, dil ve konuşma terapisi,
              sağlık hizmetleri) ve yoğun, tutarlı, sürekli eğitim gereklidir <Cite ids={["meb2024"]} />.
            </SectionTitle>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <Reveal className="card p-6">
                <p className="font-extrabold text-navy-900">Uzaktan eğitim</p>
                <p className="mt-2 text-sm leading-relaxed">
                  Görme ve çoklu yetersizliği olan öğrencilerle çalışan öğretmenler; yetersizlik düzeyi, internete erişim ve teknoloji
                  kullanımında olumsuz deneyimler bildirdi, aile desteğiyle uyarlamalar yaptı <Cite ids={["toret2025"]} />.
                </p>
              </Reveal>
              <Reveal delay={0.07} className="card p-6">
                <p className="font-extrabold text-navy-900">Öğretmen adayları</p>
                <p className="mt-2 text-sm leading-relaxed">
                  Bu öğrencilerle yapılan öğretmenlik uygulaması adayların algılarını olumlu yönde değiştirdi; adaylar kuramsal derslerin
                  uygulamayla desteklenmesi gerektiğini belirtti <Cite ids={["demiryurek2023"]} />.
                </p>
              </Reveal>
              <Reveal delay={0.14} className="card p-6">
                <p className="font-extrabold text-navy-900">Öğretmen algıları</p>
                <p className="mt-2 text-sm leading-relaxed">
                  218 özel eğitim öğretmeninin metaforları “yoğun ilgi ve destek gereksinimi”, “bireysel farklılık” ve “eşsiz ve biriciklik”
                  gibi kategorilerde toplandı <Cite ids={["sardohan2022"]} />.
                </p>
              </Reveal>
            </div>
          </section>

          <NextPage href="/aileler" label="Aileler" desc="Ailelerin yaşadığı güçlükler ve iş birliğinin önemi." />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}
