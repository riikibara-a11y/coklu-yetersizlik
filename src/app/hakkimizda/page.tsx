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
        lead="Necmettin Erbakan Üniversitesi, Özel Eğitim ve Kaynaştırma dersi kapsamında, 4. sınıf A şubesi 8. Grup olarak “Çoklu Yetersizlik” konusunu çalıştık."
      />
      <div className="container-page mt-16 space-y-16">
        <section>
          <SectionTitle kicker="Grup 8" title="Ekip" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((n, i) => (
              <Reveal as="li" key={n} delay={i * 0.06} className="card flex items-center gap-4 p-5">
                <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-navy-800 font-display text-lg font-semibold text-white">
                  {n
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                <span className="font-semibold text-heading">{n}</span>
              </Reveal>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
