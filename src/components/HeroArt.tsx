"use client";

import { usePathname } from "next/navigation";

/* Sayfa başlıklarının sağındaki konuya özel süsleme. Renkler: pastel paletin kendisi. */
const P = { peach: "#f6b89c", mint: "#93d3be", lav: "#c3b4ef", butter: "#f4d985", blue: "#97a9ef", coral: "#e0566a" };
const S = { stroke: "rgba(255,255,255,0.75)", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function F({ d = 0, children }: { d?: number; children: React.ReactNode }) {
  return (
    <g className="hero-float" style={{ animationDelay: `${d}s` }}>
      {children}
    </g>
  );
}

const Dots = ({ x, y, on }: { x: number; y: number; on: number[] }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={x + (i % 2) * 14} cy={y + Math.floor(i / 2) * 14} r={4.5} fill={on.includes(i) ? "#fff" : "rgba(255,255,255,0.18)"} />
    ))}
  </g>
);

const arts: Record<string, React.ReactNode> = {
  // Tanımlar: açık kitap, tırnak, Braille harfleri
  tanimlar: (
    <>
      <F>
        <path d="M120 200c30-18 60-18 80 0v-110c-20-18-50-18-80 0z" fill={P.lav} fillOpacity={0.35} {...S} />
        <path d="M280 200c-30-18-60-18-80 0v-110c20-18 50-18 80 0z" fill={P.blue} fillOpacity={0.35} {...S} />
        <path d="M140 110h40M140 128h40M140 146h30M220 110h40M220 128h40M220 146h30" {...S} strokeWidth={2} />
      </F>
      <F d={1.2}>
        <text x="300" y="80" fontSize="80" fontFamily="Georgia, serif" fill={P.butter} fillOpacity={0.8}>
          “
        </text>
      </F>
      <F d={0.6}>
        <Dots x={60} y={60} on={[0, 2]} />
        <Dots x={95} y={60} on={[0, 1, 3]} />
        <Dots x={320} y={220} on={[0, 1, 4]} />
      </F>
    </>
  ),
  // Anlamak: kesişen daireler, göz, kulak
  anlamak: (
    <>
      <F>
        <circle cx="170" cy="130" r="60" fill={P.blue} fillOpacity={0.3} {...S} />
        <circle cx="240" cy="130" r="60" fill={P.peach} fillOpacity={0.3} {...S} />
        <circle cx="205" cy="190" r="60" fill={P.mint} fillOpacity={0.3} {...S} />
      </F>
      <F d={0.8}>
        <path d="M40 70c20-20 50-20 70 0-20 20-50 20-70 0z" fill={P.lav} fillOpacity={0.4} {...S} />
        <circle cx="75" cy="70" r="9" fill="#fff" />
      </F>
      <F d={1.6}>
        <path d="M330 210c0-22 34-25 34 3 0 15-15 18-15 30 0 9-6 14-12 14" fill="none" {...S} />
        <path d="M340 216c0-9 14-9 14 0" fill="none" {...S} />
      </F>
    </>
  ),
  // Eğitim: kara tahta, kalem, ABC blokları
  egitim: (
    <>
      <F>
        <rect x="110" y="60" width="180" height="110" rx="10" fill={P.mint} fillOpacity={0.3} {...S} />
        <path d="M130 95h70M130 120h110M130 145h50" {...S} strokeWidth={2} />
        <path d="M200 170v40M170 210h60" {...S} />
      </F>
      <F d={0.9}>
        {["A", "B", "C"].map((l, i) => (
          <g key={l} transform={`translate(${40 + i * 44} ${215 - (i === 1 ? 40 : 0)})`}>
            <rect width="40" height="40" rx="7" fill={[P.peach, P.butter, P.lav][i]} fillOpacity={0.75} {...S} />
            <text x="20" y="28" textAnchor="middle" fontSize="22" fontWeight="700" fill="#232a4d">
              {l}
            </text>
          </g>
        ))}
      </F>
      <F d={1.7}>
        <g transform="rotate(35 330 110)">
          <rect x="318" y="40" width="24" height="120" rx="4" fill={P.butter} fillOpacity={0.7} {...S} />
          <path d="M318 160l12 24 12-24z" fill="#fff" fillOpacity={0.8} {...S} />
        </g>
      </F>
    </>
  ),
  // Aileler: ev, aile figürleri, kalp
  aileler: (
    <>
      <F>
        <path d="M120 140l90-70 90 70v90H120z" fill={P.peach} fillOpacity={0.3} {...S} />
        <rect x="190" y="180" width="40" height="50" rx="4" fill={P.butter} fillOpacity={0.5} {...S} />
      </F>
      <F d={0.7}>
        {[
          [150, 0, 1],
          [270, 0, 1],
          [205, 30, 0.7],
        ].map(([x, dy, sc], i) => (
          <g key={i} transform={`translate(${x} ${245 + dy}) scale(${sc})`}>
            <circle cx="0" cy="-48" r="12" fill="#fff" fillOpacity={0.85} />
            <path d="M-16 0v-18a16 16 0 0 1 32 0v18z" fill={[P.blue, P.lav, P.mint][i]} fillOpacity={0.8} {...S} />
          </g>
        ))}
      </F>
      <F d={1.4}>
        <path d="M330 70c-10-10-26-2-18 11l18 16 18-16c8-13-8-21-18-11z" fill={P.coral} fillOpacity={0.6} {...S} />
        <path d="M70 90c-7-7-18-1-12 8l12 11 12-11c6-9-5-15-12-8z" fill={P.peach} fillOpacity={0.6} {...S} />
      </F>
    </>
  ),
  // Türkiye: belge, terazi, konum işaretleri
  turkiye: (
    <>
      <F>
        <rect x="140" y="50" width="130" height="170" rx="10" fill={P.blue} fillOpacity={0.28} {...S} />
        <path d="M165 90h80M165 115h80M165 140h60M165 165h70" {...S} strokeWidth={2} />
        <circle cx="240" cy="195" r="16" fill={P.coral} fillOpacity={0.6} {...S} />
      </F>
      <F d={0.9}>
        <path d="M70 120v90M40 210h60M40 130h60M40 130l-14 34h28zM100 130l-14 34h28z" fill={P.butter} fillOpacity={0.35} {...S} />
      </F>
      <F d={1.6}>
        {[
          [320, 90, P.mint],
          [350, 170, P.peach],
          [300, 230, P.lav],
        ].map(([x, y, c], i) => (
          <path key={i} d={`M${x} ${y}c-12 0-20 9-20 20 0 15 20 32 20 32s20-17 20-32c0-11-8-20-20-20z`} fill={c as string} fillOpacity={0.6} {...S} />
        ))}
      </F>
    </>
  ),
  // Medya: film şeridi, oynat düğmesi, kitap
  medya: (
    <>
      <F>
        <rect x="100" y="70" width="200" height="120" rx="12" fill={P.lav} fillOpacity={0.3} {...S} />
        <path d="M185 105v50l42-25z" fill="#fff" fillOpacity={0.85} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={112 + i * 30} y={78} width="14" height="10" rx="2" fill="#fff" fillOpacity={0.5} />
            <rect x={112 + i * 30} y={172} width="14" height="10" rx="2" fill="#fff" fillOpacity={0.5} />
          </g>
        ))}
      </F>
      <F d={0.8}>
        <path d="M40 230l20-70h40l-20 70z" fill={P.peach} fillOpacity={0.55} {...S} />
        <path d="M60 230l20-70" {...S} />
      </F>
      <F d={1.5}>
        <rect x="310" y="190" width="60" height="44" rx="5" fill={P.butter} fillOpacity={0.6} {...S} />
        <path d="M310 202l60-18M325 196l6 10M345 190l6 10" {...S} />
      </F>
    </>
  ),
  // Oyunlar: oyun kolu, zar, yıldızlar
  oyunlar: (
    <>
      <F>
        <path d="M130 120h140a40 40 0 0 1 38 52l-10 30a22 22 0 0 1-38 6l-20-24h-80l-20 24a22 22 0 0 1-38-6l-10-30a40 40 0 0 1 38-52z" fill={P.blue} fillOpacity={0.35} {...S} />
        <path d="M150 150v30M135 165h30" {...S} strokeWidth={4} />
        <circle cx="245" cy="155" r="8" fill={P.coral} />
        <circle cx="265" cy="175" r="8" fill={P.butter} />
      </F>
      <F d={0.9}>
        <rect x="40" y="50" width="56" height="56" rx="12" fill={P.mint} fillOpacity={0.6} {...S} transform="rotate(-14 68 78)" />
        <circle cx="58" cy="70" r="5" fill="#fff" />
        <circle cx="78" cy="86" r="5" fill="#fff" />
      </F>
      <F d={1.7}>
        <path d="M340 60l8 16 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3z" fill={P.butter} fillOpacity={0.8} {...S} />
        <path d="M80 230l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill={P.peach} fillOpacity={0.8} {...S} />
      </F>
    </>
  ),
  // Hakkımızda: dört kişi ve konuşma balonları
  hakkimizda: (
    <>
      <F>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${110 + i * 60} ${230})`}>
            <circle cx="0" cy="-60" r="16" fill="#fff" fillOpacity={0.85} />
            <path d="M-22 0v-22a22 22 0 0 1 44 0v22z" fill={[P.blue, P.peach, P.mint, P.lav][i]} fillOpacity={0.75} {...S} />
          </g>
        ))}
      </F>
      <F d={1}>
        <path d="M120 70h90a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14h-56l-18 16v-16h-16a14 14 0 0 1-14-14v-26a14 14 0 0 1 14-14z" fill={P.butter} fillOpacity={0.5} {...S} />
        <path d="M230 50h80a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-14v14l-16-14h-50a14 14 0 0 1-14-14v-22a14 14 0 0 1 14-14z" fill={P.lav} fillOpacity={0.5} {...S} />
      </F>
    </>
  ),
};

export function HeroArt() {
  const path = usePathname() ?? "";
  const key = Object.keys(arts).find((k) => path.includes(`/${k}`));
  if (!key) return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 300"
      className="pointer-events-none absolute -right-10 top-1/2 h-[86%] max-h-[300px] -translate-y-1/2 opacity-25 sm:right-0 md:opacity-90 lg:right-[4%]"
    >
      {arts[key]}
    </svg>
  );
}
