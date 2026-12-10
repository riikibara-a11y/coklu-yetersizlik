import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Callout, Cite, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";
import { sourceById } from "@/data/sources";

export const metadata: Metadata = { title: "Aileler" };

const toc = [
  { id: "deneyim", label: "Ailelerin deneyimi" },
  { id: "isbirligi", label: "Okul-aile iş birliği" },
  { id: "evde", label: "Evde yapılabilecekler" },
  { id: "rehberler", label: "MEB aile rehberleri" },
];

const challenges = [
  { t: "Tanı sonrası süreç", d: "Tanının ardından ne yapılacağını bilememe ve yönlendirme eksikliği." },
  { t: "Eğitim ve sağlık", d: "Uygun eğitim kurumu ve sağlık hizmetlerine erişimde güçlükler." },
  { t: "Ulaşım ve çevre", d: "Çocukla birlikte ulaşım ve çevrenin tutumlarından kaynaklanan sorunlar." },
  { t: "Aile ilişkileri", d: "Eş ve diğer aile üyeleriyle ilişkilerde yaşanan zorlanmalar." },
  { t: "Maddi güçlükler", d: "Bakım, tedavi ve ulaşım masraflarının yarattığı ekonomik yük." },
  { t: "Gelecek kaygısı", d: "“Ben olmadığımda çocuğuma kim bakacak?” sorusunun yarattığı endişe." },
];

const homeTips = [
  "Çocuğunuzun kendine özgü sinyallerini (bakış, ses, hareket) not alın ve okulla paylaşın.",
  "Gün içindeki rutinleri öğrenme fırsatına çevirin: yemek, giyinme, alışveriş.",
  "Seçim fırsatları sunun: iki tişört, iki yiyecek, iki oyuncak. Seçimi o yapsın.",
  "Okulda kullanılan iletişim kartlarını ya da panoyu evde de kullanın; tutarlılık öğrenmeyi hızlandırır.",
  "Nöbet, beslenme ve ilaç bilgilerini yazılı bir sağlık planında toplayın.",
  "Kendinize de zaman ayırın; aile danışmanlığı ve aile eğitimi programlarından yararlanın.",
];

const guides = ["meb2025a", "meb2025c", "meb2025e"];

export default function AilelerPage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 4"
        title="Aileler"
        lead="Çoklu yetersizliği olan bir çocuğun en sürekli öğretmeni ailesidir. Bu bölüm ailelerin deneyimlerini, okulla iş birliğini ve MEB’in ailelere yönelik rehberlerini ele alıyor."
      />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          <section>
            <SectionTitle id="deneyim" kicker="Araştırmalar ne diyor?" title="Ailelerin deneyimi">
              Bakımın en büyük yükü çoğu zaman birincil bakıcı olan annelere düşer. Ağır ve çoklu yetersizliği olan çocuğu bulunan beş
              anneyle yapılan nitel bir çalışmada anneler aşağıdaki alanlarda sorun yaşadıklarını anlattı; kendilerini yalnız ve güçsüz
              hisseden annelerin baş etme yollarının oldukça sınırlı olduğu görüldü <Cite ids={["kizir2018"]} />.
            </SectionTitle>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {challenges.map((c, i) => (
                <Reveal key={c.t} delay={(i % 3) * 0.07} className="card p-6">
                  <p className="text-lg font-extrabold text-navy-900">{c.t}</p>
                  <p className="mt-2 leading-relaxed text-muted">{c.d}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6">
              <Callout tone="warn" title="Tek yetersizliğe göre seçilen kurum yetmeyebilir">
                MEB’in görme yetersizliği aile rehberi, ek yetersizliği olan çocuklar için bütün yetersizlik alanlarında programı bulunan
                kurumların seçilmesini önerir; aksi hâlde bazı alanlardaki çalışmalar eksik kalır <Cite ids={["meb2025c"]} />.
              </Callout>
            </Reveal>
          </section>

          <section>
            <SectionTitle id="isbirligi" kicker="Ortak dil" title="Okul-aile iş birliği">
              Çoklu yetersizlikte aile, ekibin vazgeçilmez üyesidir. Aile görüşmesi öğretmenlerin en sık başvurduğu değerlendirme
              yöntemlerinden biridir; ama aileyle iş birliği eksikliği de en sık bildirilen sorunlar arasındadır{" "}
              <Cite ids={["isitan2023"]} />. Ailelerin eğitim ekibiyle düzenli buluşup çocuğun ilerlemesini birlikte değerlendirmesi
              önerilir <Cite ids={["cpir"]} />.
            </SectionTitle>
            <Reveal className="mt-8">
              <ol className="grid gap-0 overflow-hidden rounded-3xl ring-1 ring-line md:grid-cols-4">
                {[
                  { t: "Bilgi paylaş", d: "Ailenin gözlemleri eğitsel değerlendirmenin ilk adımıdır." },
                  { t: "BEP’e katıl", d: "Aile BEP geliştirme biriminin doğal üyesidir." },
                  { t: "Evde sürdür", d: "Okulda öğretilen beceriler evde de çalışılır." },
                  { t: "Birlikte izle", d: "İlerleme düzenli olarak okul ve aile arasında konuşulur." },
                ].map((x, i) => (
                  <li key={x.t} className={`p-6 ${i % 2 ? "bg-blue-50" : "bg-white"}`}>
                    <p className="font-mono text-sm text-blue-500">0{i + 1}</p>
                    <p className="mt-1 text-lg font-extrabold text-navy-900">{x.t}</p>
                    <p className="mt-1 text-sm leading-relaxed">{x.d}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-sm text-muted">
                BEP geliştirme biriminin üyeleri ve aile katılımı Özel Eğitim Hizmetleri Yönetmeliği’nde tanımlanır{" "}
                <Cite ids={["oehy2018"]} />.
              </p>
            </Reveal>
          </section>

          <section>
            <SectionTitle id="evde" kicker="Pratik öneriler" title="Evde yapılabilecekler">
              Aşağıdaki öneriler sitedeki kaynaklarda öne çıkan ilkelerden derlenmiştir (işlevsel beceriler, seçim yapma, tutarlı iletişim,
              sağlık planı) <Cite ids={["meb2024", "harding2011"]} />.
            </SectionTitle>
            <ul className="mt-8 grid gap-3 md:grid-cols-2">
              {homeTips.map((t, i) => (
                <Reveal as="li" key={t} delay={(i % 2) * 0.06} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-soft font-bold text-success">✓</span>
                  <span className="leading-relaxed">{t}</span>
                </Reveal>
              ))}
            </ul>
          </section>

          <section>
            <SectionTitle id="rehberler" kicker="Resmî kaynaklar" title="MEB aile rehber kitapçıkları">
              MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürlüğü’nün ailelere yönelik ücretsiz kitapçıklarından çoklu yetersizlikle en
              ilgili olanlar:
            </SectionTitle>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {guides.map((id, i) => {
                const s = sourceById[id];
                return (
                  <Reveal as="li" key={id} delay={i * 0.07}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group card flex h-full flex-col p-6 transition hover:-translate-y-1 hover:border-blue-400"
                    >
                      <span className="chip w-fit bg-blue-50 text-blue-600">PDF · MEB</span>
                      <span className="mt-3 flex-1 font-extrabold leading-snug text-navy-900">{s.italic}</span>
                      <span className="mt-3 text-sm text-muted">{s.note}</span>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blue-600">
                        Kitapçığı aç <ExternalLink className="size-4" aria-hidden />
                        <span className="sr-only">(yeni sekmede açılır)</span>
                      </span>
                    </a>
                  </Reveal>
                );
              })}
            </ul>
          </section>

          <NextPage href="/turkiye" label="Türkiye’de Durum" desc="Mevzuat, hizmetler ve Türkçe araştırmalar." />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}
