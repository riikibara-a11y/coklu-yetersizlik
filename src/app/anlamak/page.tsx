import type { Metadata } from "next";
import { Activity, Brain, HeartPulse, MessageCircle, Users } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Tabs } from "@/components/Tabs";
import { Callout, Cite, NextPage, OnThisPage, PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Çoklu Yetersizliği Anlamak" };

const toc = [
  { id: "yayginlik", label: "Yaygınlık" },
  { id: "nedenler", label: "Nedenler" },
  { id: "ozellikler", label: "Özellikler" },
  { id: "saglik", label: "Sağlık boyutu" },
];

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((x) => (
        <li key={x} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
          <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-blue-500" />
          <span className="leading-relaxed">{x}</span>
        </li>
      ))}
    </ul>
  );
}

const domains = [
  {
    id: "bilissel",
    label: "Bilişsel",
    icon: <Brain className="size-4" aria-hidden />,
    items: [
      "Dikkati yöneltme ve odaklanmada güçlük",
      "Gözleyerek öğrenme ve bellekte sınırlılık",
      "Becerileri birleştirme ve genellemede güçlük",
      "Yeni beceriler için daha fazla zaman ve tekrar ihtiyacı",
      "Soyut bilgilerin somut öğelerle sunulması gereği",
      "Öğrenileni farklı ortam, kişi ve materyale aktarmak için ek öğretim",
    ],
    cite: ["meb2024"],
  },
  {
    id: "iletisim",
    label: "Dil ve iletişim",
    icon: <MessageCircle className="size-4" aria-hidden />,
    items: [
      "Konuşmayı anlamlı biçimde kullanmada sınırlılık",
      "Bakış, nefes alıp verme, beden hareketi gibi sembolik olmayan iletişim",
      "Kişiye özgü sinyaller: “evet” için dil çıkarma, “hayır” için başını çevirme gibi",
      "Bu sinyaller tanınmadığında ilişki kurmada ve sürdürmede güçlük",
    ],
    cite: ["meb2024"],
  },
  {
    id: "motor",
    label: "Psiko-motor",
    icon: <Activity className="size-4" aria-hidden />,
    items: [
      "Büyük kas becerilerinde (oturma, ayakta durma, yürüme) güçlük",
      "Küçük kas becerilerinde (tutma, kavrama) güçlük",
      "Duruş bozuklukları",
      "Tekerlekli sandalye ya da uyarlanmış hareket araçları ihtiyacı",
    ],
    cite: ["meb2024"],
  },
  {
    id: "sosyal",
    label: "Sosyal ve davranışsal",
    icon: <Users className="size-4" aria-hidden />,
    items: [
      "Sınırlı iletişime bağlı sosyal etkileşim ve oyun güçlükleri",
      "Zamanın çoğunu evde, pasif etkinliklerle geçirme riski",
      "Kendine ya da çevreye yönelik problem davranışlar",
      "Problem davranışın çoğu zaman bir iletişim çabası olması",
    ],
    cite: ["meb2024"],
  },
  {
    id: "saglikalan",
    label: "Sağlık",
    icon: <HeartPulse className="size-4" aria-hidden />,
    items: [
      "Epilepsi nöbetleri ve kasılmalar",
      "Beslenme, solunum ve reflü sorunları",
      "Görme ve işitme problemleri, serebral görme bozukluğu",
      "Kullanılan ilaçlara bağlı yorgunluk ve konsantrasyon güçlüğü",
      "Ameliyat ya da uzun hastane yatışları",
    ],
    cite: ["meb2024"],
  },
];

export default function AnlamakPage() {
  return (
    <>
      <PageHero
        eyebrow="Bölüm 2"
        title="Çoklu yetersizliği anlamak"
        lead="Ne kadar yaygın? Neden ortaya çıkar? Çoklu yetersizliği olan bireyler hangi özellikleri gösterir? Kısa cevap: her birey farklıdır; ama bazı ortak örüntüler vardır."
      />

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-20">
          {/* YAYGINLIK */}
          <section>
            <SectionTitle id="yayginlik" kicker="Sayılar" title="Ne kadar yaygın?">
              Çoklu yetersizlik için evrensel bir tanı ölçütü yoktur; bireyler çoğu zaman başat yetersizlikleriyle tanılanır. Bu yüzden
              sayıları kesin olarak bilmek zordur <Cite ids={["meb2024"]} />.
            </SectionTitle>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <Reveal className="card p-6">
                <p className="font-display text-5xl font-extrabold text-blue-600">%0,5–1</p>
                <p className="mt-3 leading-relaxed">Okul çağındaki çocuklar içinde çoklu yetersizliği olanların tahmini oranı.</p>
                <p className="mt-2 text-sm">
                  <Cite ids={["meb2024"]} />
                </p>
              </Reveal>
              <Reveal delay={0.07} className="card p-6">
                <p className="font-display text-5xl font-extrabold text-blue-600">≤ %2</p>
                <p className="mt-3 leading-relaxed">ABD’de IDEA kapsamında hizmet alan 3–21 yaş öğrenciler içindeki pay (2022–23).</p>
                <p className="mt-2 text-sm">
                  <Cite ids={["nces2024"]} />
                </p>
              </Reveal>
              <Reveal delay={0.14} className="card border-accent/40 p-6">
                <p className="font-display text-5xl font-extrabold text-accent">Bilinmiyor</p>
                <p className="mt-3 leading-relaxed">Türkiye’de çoklu yetersizliği olan bireylerin genel nüfus içindeki sayısı ve oranı.</p>
                <p className="mt-2 text-sm">
                  <Cite ids={["meb2024"]} />
                </p>
              </Reveal>
            </div>
            <Reveal className="mt-6">
              <Callout title="Sayım kuralı neden önemli?">
                ABD istatistiklerinde birden fazla yetersizliği olduğu hâlde yalnızca birinden hizmet alan çocuk o kategoride sayılır; ancak
                birden fazla kategoride hizmet alan çocuk “çoklu yetersizlik” olarak kaydedilir <Cite ids={["nces2024"]} />. Yani resmî
                rakamlar gerçek yaygınlığı olduğundan düşük gösterebilir.
              </Callout>
            </Reveal>
            <Reveal className="mt-4">
              <Callout tone="success" title="Ek yetersizlik istisna değil">
                MEB’e göre işitme yetersizliği olan çocukların yaklaşık <strong>%20–40’ında</strong> otizm, zihinsel yetersizlik, DEHB,
                serebral palsi, Down sendromu ya da öğrenme güçlüğü gibi ek yetersizlikler görülebilir <Cite ids={["meb2025d"]} />.
                Zihinsel yetersizliğe ek yetersizlik ve sağlık sorunlarının eşlik etmesi de “oldukça fazla rastlanılan” bir durumdur{" "}
                <Cite ids={["meb2025e"]} />.
              </Callout>
            </Reveal>
          </section>

          {/* NEDENLER */}
          <section>
            <SectionTitle id="nedenler" kicker="Etiyoloji" title="Neden ortaya çıkar?">
              Nedenlerin çoğu bilinmez <Cite ids={["cpir"]} />. Bilinenler ise üç döneme ayrılır <Cite ids={["meb2024"]} />:
            </SectionTitle>
            <ol className="relative mt-10 space-y-8 border-l-2 border-blue-100 pl-8">
              {[
                {
                  t: "Doğum öncesi",
                  items: ["Kızamıkçık (rubella) gibi viral enfeksiyonlar", "Annenin yetersiz beslenmesi", "Toksik maddelere maruz kalma", "Kromozom anomalileri ve genetik bozukluklar"],
                },
                {
                  t: "Doğum sırası",
                  items: ["Erken doğum (prematürite)", "Düşük doğum ağırlığı", "Oksijensiz kalma (hipoksi)", "Göbek kordonunun dolanması gibi komplikasyonlar"],
                },
                {
                  t: "Doğum sonrası",
                  items: ["Menenjit gibi enfeksiyonlar", "Yetersiz beslenme ve çevresel yoksunluk", "Yüksek ateş ya da havale", "Beyin hasarları ve kazalara bağlı yaralanmalar"],
                },
              ].map((p, i) => (
                <Reveal as="li" key={p.t} delay={i * 0.08} className="relative">
                  <span aria-hidden className="absolute -left-[2.6rem] top-1 grid size-8 place-items-center rounded-full bg-navy-900 text-sm font-bold text-white ring-4 ring-white">
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-extrabold text-navy-900">{p.t}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {p.items.map((x) => (
                      <li key={x} className="chip bg-blue-50 text-navy-800">
                        {x}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </ol>
            <p className="mt-8 leading-relaxed">
              Bu etmenler tek başına ya da bir arada etkili olabilir <Cite ids={["meb2024", "cpir"]} />. Tıptaki ilerlemeler sayesinde
              eskiden yaşama şansı düşük olan çocukların artık daha uzun yaşaması, çoklu yetersizliği olan çocukların sayısında artışa yol
              açmıştır <Cite ids={["meb2024"]} />.
            </p>
          </section>

          {/* ÖZELLİKLER */}
          <section>
            <SectionTitle id="ozellikler" kicker="Gelişim alanları" title="Hangi özellikleri gösterir?">
              Çoklu yetersizliği olan bireylerin farklılıkları benzerliklerinden fazladır. Yine de beş gelişim alanında sık görülen ortak
              özellikler vardır. Sekmeler arasında ok tuşlarıyla gezinebilirsiniz.
            </SectionTitle>
            <Reveal className="mt-8">
              <Tabs
                label="Gelişim alanları"
                items={domains.map((d) => ({
                  id: d.id,
                  label: d.label,
                  icon: d.icon,
                  content: (
                    <div className="rounded-2xl bg-blue-50/60 p-5">
                      <Bullets items={d.items} />
                      <p className="mt-4 text-sm">
                        <Cite ids={d.cite} />
                      </p>
                    </div>
                  ),
                }))}
              />
            </Reveal>
          </section>

          {/* SAĞLIK */}
          <section>
            <SectionTitle id="saglik" kicker="Sağlık" title="Eğitim ve sağlık birlikte planlanmalı">
              Zandbelt ve arkadaşlarının (2025) 22 çalışmayı ve 894 çocuğu kapsayan derlemesinde, ağır ve çoklu yetersizliği olan çocuklarda
              en sık bildirilen sağlık sorunları şunlardır <Cite ids={["zandbelt2025"]} />:
            </SectionTitle>
            <Reveal>
              <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                {["Epilepsi", "Solunum yolu enfeksiyonları", "Beslenme güçlükleri", "Gastroözofageal reflü", "Skolyoz", "Görme yetersizliği"].map(
                  (x, i) => (
                    <li key={x} className="card flex items-center gap-3 p-4">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft font-bold text-accent">{i + 1}</span>
                      <span className="min-w-0 break-words font-semibold [hyphens:auto]">{x}</span>
                    </li>
                  ),
                )}
              </ul>
            </Reveal>
            <Reveal className="mt-6">
              <Callout title="Örnek: serebral palsi">
                Serebral palsiye beslenme sorunları, bilişsel sorunlar, epilepsi, dil-konuşma ve görme sorunları eşlik edebilir. Serebral
                palsili çocukların <strong>%22–40’ında epilepsi</strong> görülür. Ancak her serebral palsili çocukta bilişsel sorun yoktur;
                bazılarında zekâ ortalamanın üzerindedir <Cite ids={["meb2025a"]} />.
              </Callout>
            </Reveal>
          </section>

          <NextPage href="/egitim" label="Eğitim ve Destek" desc="Tanılama, eğitim ortamları, BEP, öğretim yöntemleri ve AAC." />
        </div>
        <aside>
          <OnThisPage items={toc} />
        </aside>
      </div>
    </>
  );
}
