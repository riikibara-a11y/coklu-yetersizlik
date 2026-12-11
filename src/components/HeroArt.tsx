"use client";

import { usePathname } from "next/navigation";

/*
 * Sayfa başlıklarının sağındaki konuya özel süsleme.
 * Düz çizgi stili: yarı saydam pastel dolgu + beyaz kontur. Her sahnede bir ana nesne,
 * onu tamamlayan küçük nesneler ve sahneyi dengeleyen ufak süsler (nokta, halka, artı, kıvrım) bulunur.
 */
const P = { peach: "#f6b89c", mint: "#93d3be", lav: "#c3b4ef", butter: "#f4d985", blue: "#97a9ef", coral: "#e0566a" };
const INK = "#232a4d";
const S = { stroke: "rgba(255,255,255,0.75)", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const T = { ...S, strokeWidth: 2 } as const;

function F({ d = 0, children }: { d?: number; children: React.ReactNode }) {
  return (
    <g className="hero-float" style={{ animationDelay: `${d}s` }}>
      {children}
    </g>
  );
}

/* ---------- Küçük süsler ---------- */
const Plus = ({ x, y, s = 6, c }: { x: number; y: number; s?: number; c: string }) => (
  <path d={`M${x - s} ${y}h${s * 2}M${x} ${y - s}v${s * 2}`} stroke={c} strokeWidth={2.6} strokeLinecap="round" />
);
const Ring = ({ x, y, r = 6, c }: { x: number; y: number; r?: number; c: string }) => <circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={2.4} />;
const Dot = ({ x, y, r = 3.5, c }: { x: number; y: number; r?: number; c: string }) => <circle cx={x} cy={y} r={r} fill={c} />;
const Squiggle = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <path d={`M${x} ${y}q5 -8 10 0t10 0t10 0t10 0`} fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" />
);
const Spark = ({ x, y, r = 8, c = "#fff" }: { x: number; y: number; r?: number; c?: string }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`} fill={c} fillOpacity={0.85} />
);
const DotGrid = ({ x, y, cols, rows }: { x: number; y: number; cols: number; rows: number }) => (
  <g fill="#fff" fillOpacity={0.28}>
    {Array.from({ length: cols * rows }, (_, i) => (
      <circle key={i} cx={x + (i % cols) * 11} cy={y + Math.floor(i / cols) * 11} r={2} />
    ))}
  </g>
);
/** Beyaz noktalı altılı Braille hücresi */
const Dots = ({ x, y, on }: { x: number; y: number; on: number[] }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={x + (i % 2) * 14} cy={y + Math.floor(i / 2) * 14} r={4.5} fill={on.includes(i) ? "#fff" : "rgba(255,255,255,0.18)"} />
    ))}
  </g>
);
/** Gövde + baş: aile figürleri */
const Figure = ({ x, y, s = 1, c, hair }: { x: number; y: number; s?: number; c: string; hair?: "long" | "short" | "buns" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {hair === "long" && <path d="M-15 -46c0-12 6-19 15-19s15 7 15 19v14h-30z" fill={P.peach} fillOpacity={0.7} />}
    <path d="M-20 0v-20a20 20 0 0 1 40 0v20z" fill={c} fillOpacity={0.75} {...S} />
    <circle cx="0" cy="-48" r="13" fill="#fff" fillOpacity={0.88} />
    {hair === "short" && <path d="M-13 -50c0-10 6-14 13-14s13 4 13 14c-6-5-20-5-26 0z" fill={INK} fillOpacity={0.55} />}
    {hair === "buns" && (
      <>
        <circle cx="-11" cy="-58" r="5" fill={P.lav} />
        <circle cx="11" cy="-58" r="5" fill={P.lav} />
      </>
    )}
    <circle cx="-4.5" cy="-48" r="1.6" fill={INK} />
    <circle cx="4.5" cy="-48" r="1.6" fill={INK} />
    <path d="M-4 -43q4 3 8 0" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
  </g>
);

const arts: Record<string, React.ReactNode> = {
  /* Tanımlar: açık kitap, tırnak, Braille harfleri, büyüteç, harf kartı */
  tanimlar: (
    <>
      <F>
        <path d="M120 200c30-18 60-18 80 0v-110c-20-18-50-18-80 0z" fill={P.lav} fillOpacity={0.35} {...S} />
        <path d="M280 200c-30-18-60-18-80 0v-110c20-18 50-18 80 0z" fill={P.blue} fillOpacity={0.35} {...S} />
        <path d="M140 110h40M140 128h40M140 146h30M220 110h40M220 128h40" {...T} />
        <circle cx="228" cy="158" r="9" fill={P.blue} fillOpacity={0.7} />
        <circle cx="244" cy="158" r="9" fill={P.peach} fillOpacity={0.7} />
        <circle cx="236" cy="170" r="9" fill={P.mint} fillOpacity={0.7} />
        <path d="M140 164h28M140 178h18" {...T} strokeOpacity={0.5} />
        <path d="M114 214c30-14 60-14 86 0 26-14 56-14 86 0" fill="none" {...T} strokeOpacity={0.45} />
      </F>
      <F d={1.2}>
        <text x="300" y="80" fontSize="80" fontFamily="Georgia, serif" fill={P.butter} fillOpacity={0.8}>
          “
        </text>
      </F>
      <F d={0.6}>
        <Dots x={60} y={60} on={[0, 2]} />
        <Dots x={95} y={60} on={[0, 1, 3]} />
        <Dots x={318} y={222} on={[0, 1, 4]} />
      </F>
      <F d={0.9}>
        <circle cx="330" cy="150" r="22" fill={P.mint} fillOpacity={0.3} {...S} />
        <path d="M346 166l18 18" {...S} strokeWidth={6} />
        <path d="M320 145h20M320 155h14" {...T} />
      </F>
      <F d={1.6}>
        <g transform="rotate(-10 66 208)">
          <rect x="48" y="190" width="36" height="36" rx="7" fill={P.peach} fillOpacity={0.7} {...S} />
          <text x="66" y="216" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>
            A
          </text>
        </g>
      </F>
      <F d={2.2}>
        <DotGrid x={22} y={124} cols={3} rows={4} />
        <Plus x={372} y={40} c={P.butter} />
        <Ring x={252} y={42} c={P.mint} />
        <Squiggle x={150} y={256} c={P.lav} />
        <Spark x={110} y={30} r={7} />
        <Dot x={378} y={252} c={P.coral} />
      </F>
    </>
  ),

  /* Anlamak: kesişen daireler, göz, kulak, el, yapboz parçası */
  anlamak: (
    <>
      <F>
        <circle cx="170" cy="130" r="60" fill={P.blue} fillOpacity={0.3} {...S} />
        <circle cx="240" cy="130" r="60" fill={P.peach} fillOpacity={0.3} {...S} />
        <circle cx="205" cy="190" r="60" fill={P.mint} fillOpacity={0.3} {...S} />
        <circle cx="205" cy="150" r="5" fill="#fff" />
      </F>
      <F d={0.8}>
        <path d="M40 70c20-20 50-20 70 0-20 20-50 20-70 0z" fill={P.lav} fillOpacity={0.4} {...S} />
        <circle cx="75" cy="70" r="9" fill="#fff" />
        <path d="M48 52l-5-7M62 46l-2-8M75 44v-8M88 46l2-8M102 52l5-7" {...T} />
      </F>
      <F d={1.6}>
        <path d="M330 210c0-22 34-25 34 3 0 15-15 18-15 30 0 9-6 14-12 14" fill="none" {...S} />
        <path d="M340 216c0-9 14-9 14 0" fill="none" {...S} />
        <path d="M374 206q8 14 0 28M384 198q13 22 0 44" fill="none" {...T} strokeOpacity={0.6} />
      </F>
      <F d={1.1}>
        <path
          d="M56 254v-36a6 6 0 0 1 12 0v-22a6 6 0 0 1 12 0v-6a6 6 0 0 1 12 0v6a6 6 0 0 1 12 0v34c0 16-10 26-24 26h-8c-10 0-16-8-16-14z"
          fill={P.peach}
          fillOpacity={0.35}
          {...S}
        />
        <path d="M56 234c-8-8-18-2-12 7l12 13" fill="none" {...S} />
        <path d="M80 196v20M92 190v26" {...T} strokeOpacity={0.5} />
      </F>
      <F d={0.4}>
        <path d="M312 50h14a6 6 0 1 1 12 0h14v14a6 6 0 1 0 0 12v14h-40z" fill={P.butter} fillOpacity={0.55} {...S} />
      </F>
      <F d={2.2}>
        <Plus x={136} y={38} c={P.peach} />
        <Ring x={290} y={252} c={P.lav} />
        <Spark x={372} y={120} r={7} />
        <DotGrid x={150} y={258} cols={4} rows={2} />
        <Squiggle x={16} y={140} c={P.mint} />
        <Dot x={116} y={118} r={4} c={P.butter} />
      </F>
    </>
  ),

  /* Eğitim: kara tahta, ABC blokları, kalem, mezuniyet kepi, cetvel, elma */
  egitim: (
    <>
      <F>
        <rect x="110" y="60" width="180" height="110" rx="10" fill={P.mint} fillOpacity={0.3} {...S} />
        <path d="M130 95h60M130 120h80M130 145h40" {...T} />
        <circle cx="252" cy="100" r="11" fill="none" {...T} />
        <path d="M240 150l12-22 12 22z" fill="none" {...T} />
        <path d="M200 170v40M170 210h60" {...S} />
      </F>
      <F d={0.9}>
        {["A", "B", "C"].map((l, i) => (
          <g key={l} transform={`translate(${40 + i * 44} ${215 - (i === 1 ? 40 : 0)})`}>
            <rect width="40" height="40" rx="7" fill={[P.peach, P.butter, P.lav][i]} fillOpacity={0.75} {...S} />
            <text x="20" y="28" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>
              {l}
            </text>
          </g>
        ))}
      </F>
      <F d={1.7}>
        <g transform="rotate(35 330 110)">
          <rect x="318" y="40" width="24" height="120" rx="4" fill={P.butter} fillOpacity={0.7} {...S} />
          <path d="M318 160l12 24 12-24z" fill="#fff" fillOpacity={0.8} {...S} />
          <path d="M318 58h24" {...T} />
        </g>
      </F>
      <F d={0.5}>
        <path d="M24 60l32-15 32 15-32 15z" fill={P.lav} fillOpacity={0.5} {...S} />
        <path d="M37 66v13c0 7 38 7 38 0v-13" fill="none" {...S} />
        <path d="M88 60v18" {...T} />
        <circle cx="88" cy="81" r="3.5" fill={P.butter} />
      </F>
      <F d={1.3}>
        <g transform="rotate(-8 300 262)">
          <rect x="250" y="254" width="100" height="16" rx="3" fill={P.blue} fillOpacity={0.4} {...S} />
          <path d="M262 254v6M274 254v9M286 254v6M298 254v9M310 254v6M322 254v9M334 254v6" {...T} strokeWidth={1.6} />
        </g>
      </F>
      <F d={2}>
        <path d="M372 206c-10-6-24 0-22 16 2 14 12 22 22 18 10 4 20-4 22-18 2-16-12-22-22-16z" fill={P.coral} fillOpacity={0.55} {...S} />
        <path d="M372 206v-8" {...S} />
        <path d="M374 200c4-6 12-6 14-2-4 4-10 5-14 2z" fill={P.mint} fillOpacity={0.8} />
      </F>
      <F d={2.4}>
        <Plus x={200} y={30} c={P.butter} />
        <Ring x={20} y={150} c={P.peach} />
        <Spark x={384} y={146} r={6} />
        <DotGrid x={150} y={20} cols={3} rows={2} />
        <Squiggle x={186} y={272} c={P.mint} />
      </F>
    </>
  ),

  /* Aileler: ev, aile figürleri, kalpler, ağaç, güneş, bulut */
  aileler: (
    <>
      <F>
        <rect x="255" y="84" width="16" height="32" fill={P.peach} fillOpacity={0.45} {...S} />
        <path d="M120 140l90-70 90 70v90H120z" fill={P.peach} fillOpacity={0.3} {...S} />
        <rect x="190" y="180" width="40" height="50" rx="4" fill={P.butter} fillOpacity={0.5} {...S} />
        <circle cx="222" cy="206" r="2.5" fill="#fff" />
        {[140, 250].map((x) => (
          <g key={x}>
            <rect x={x} y="150" width="30" height="26" rx="3" fill={P.blue} fillOpacity={0.35} {...T} />
            <path d={`M${x + 15} 150v26M${x} 163h30`} {...T} />
          </g>
        ))}
        <circle cx="210" cy="112" r="9" fill={P.butter} fillOpacity={0.55} {...T} />
      </F>
      <F d={0.7}>
        <Figure x={150} y={262} c={P.blue} hair="short" />
        <Figure x={270} y={262} c={P.lav} hair="long" />
        <Figure x={210} y={282} s={0.7} c={P.mint} hair="buns" />
      </F>
      <F d={1.4}>
        <path d="M330 70c-10-10-26-2-18 11l18 16 18-16c8-13-8-21-18-11z" fill={P.coral} fillOpacity={0.6} {...S} />
        <path d="M70 90c-7-7-18-1-12 8l12 11 12-11c6-9-5-15-12-8z" fill={P.peach} fillOpacity={0.6} {...S} />
      </F>
      <F d={1}>
        <rect x="346" y="190" width="8" height="44" rx="3" fill={P.peach} fillOpacity={0.6} {...T} />
        <circle cx="350" cy="174" r="26" fill={P.mint} fillOpacity={0.45} {...S} />
        <circle cx="342" cy="166" r="4" fill={P.coral} fillOpacity={0.8} />
        <circle cx="358" cy="180" r="4" fill={P.coral} fillOpacity={0.8} />
      </F>
      <F d={2}>
        <circle cx="42" cy="168" r="12" fill={P.butter} fillOpacity={0.65} {...T} />
        <path d="M42 146v-6M42 196v-6M20 168h-6M70 168h-6M26 152l-4-4M58 152l4-4M26 184l-4 4M58 184l4 4" {...T} />
        <path d="M30 40a12 12 0 0 1 22-6 10 10 0 0 1 16 8h2a8 8 0 0 1 0 16H32a10 10 0 0 1-2-18z" fill="#fff" fillOpacity={0.18} {...T} />
      </F>
      <F d={2.4}>
        <Plus x={292} y={36} c={P.coral} />
        <Ring x={112} y={58} c={P.mint} />
        <Spark x={200} y={30} r={7} />
        <DotGrid x={330} y={252} cols={3} rows={2} />
        <Dot x={22} y={250} c={P.lav} />
        <path d="M100 236h220" {...T} strokeOpacity={0.4} />
      </F>
    </>
  ),

  /* Türkiye: belge, terazi, konum işaretleri, bayrak, bakanlık binası */
  turkiye: (
    <>
      <F>
        <rect x="140" y="50" width="130" height="170" rx="10" fill={P.blue} fillOpacity={0.28} {...S} />
        <path d="M165 90h80M165 115h80M165 140h60M165 165h70" {...T} />
        <rect x="160" y="64" width="40" height="8" rx="4" fill="#fff" fillOpacity={0.55} />
        <circle cx="240" cy="195" r="16" fill={P.coral} fillOpacity={0.6} {...S} />
        <path d="M233 195l5 5 9-10" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M165 196c6-8 10 4 15-3s8 2 13-2" fill="none" {...T} />
      </F>
      <F d={0.9}>
        <path d="M70 120v90M40 210h60M40 130h60M40 130l-14 34h28zM100 130l-14 34h28z" fill={P.butter} fillOpacity={0.35} {...S} />
        <circle cx="70" cy="118" r="5" fill={P.butter} />
      </F>
      <F d={1.6}>
        <path d="M320 122c22 14 34 28 30 48M346 222c-12 12-30 12-46 8" fill="none" {...T} strokeDasharray="4 6" strokeOpacity={0.6} />
        {[
          [320, 90, P.mint],
          [350, 170, P.peach],
          [300, 230, P.lav],
        ].map(([x, y, c], i) => (
          <g key={i}>
            <path d={`M${x} ${y}c-12 0-20 9-20 20 0 15 20 32 20 32s20-17 20-32c0-11-8-20-20-20z`} fill={c as string} fillOpacity={0.6} {...S} />
            <circle cx={x as number} cy={(y as number) + 19} r="5" fill="#fff" />
          </g>
        ))}
      </F>
      <F d={0.4}>
        <path d="M60 110V54" {...S} />
        <rect x="60" y="54" width="56" height="36" rx="3" fill={P.coral} fillOpacity={0.55} {...S} />
        <path d="M90 64a9 9 0 1 0 0 16a7 7 0 1 1 0-16z" fill="#fff" />
        <path d="M98 68.5l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z" fill="#fff" />
      </F>
      <F d={2}>
        <path d="M348 36l24-14 24 14z" fill={P.lav} fillOpacity={0.5} {...T} />
        <path d="M354 40v18M366 40v18M378 40v18M390 40v18M346 62h52" {...T} />
      </F>
      <F d={2.4}>
        <Plus x={132} y={28} c={P.mint} />
        <Ring x={290} y={30} c={P.butter} />
        <Spark x={18} y={246} r={7} />
        <DotGrid x={160} y={242} cols={4} rows={2} />
        <Squiggle x={200} y={272} c={P.peach} />
      </F>
    </>
  ),

  /* Medya: film şeridi, oynat düğmesi, kitap, klaket, kulaklık, nota, puan yıldızları */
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
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            transform={`translate(${160 + i * 20} 212)`}
            d="M0 -8l2.4 5 5.4.8-3.9 3.8.9 5.4L0 4.4l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"
            fill={i < 4 ? P.butter : "none"}
            fillOpacity={0.85}
            stroke={P.butter}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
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
      <F d={0.4}>
        <path d="M34 78a24 24 0 0 1 48 0" fill="none" {...S} />
        <rect x="28" y="74" width="12" height="22" rx="5" fill={P.blue} fillOpacity={0.55} {...T} />
        <rect x="76" y="74" width="12" height="22" rx="5" fill={P.blue} fillOpacity={0.55} {...T} />
      </F>
      <F d={2}>
        <path d="M336 72V40l26-6v30" fill="none" {...S} />
        <ellipse cx="330" cy="72" rx="8" ry="6" fill={P.lav} fillOpacity={0.75} {...T} />
        <ellipse cx="356" cy="64" rx="8" ry="6" fill={P.lav} fillOpacity={0.75} {...T} />
      </F>
      <F d={2.4}>
        <Plus x={200} y={34} c={P.butter} />
        <Ring x={384} y={140} c={P.mint} />
        <Spark x={20} y={150} r={7} />
        <DotGrid x={240} y={250} cols={3} rows={2} />
        <Squiggle x={130} y={262} c={P.lav} />
      </F>
    </>
  ),

  /* Oyunlar: oyun kolu, zar, yıldızlar, kupa, altınlar, can kalbi, yapboz */
  oyunlar: (
    <>
      <F>
        <path d="M130 120h140a40 40 0 0 1 38 52l-10 30a22 22 0 0 1-38 6l-20-24h-80l-20 24a22 22 0 0 1-38-6l-10-30a40 40 0 0 1 38-52z" fill={P.blue} fillOpacity={0.35} {...S} />
        <path d="M150 150v30M135 165h30" {...S} strokeWidth={4} />
        <circle cx="245" cy="155" r="8" fill={P.coral} />
        <circle cx="265" cy="175" r="8" fill={P.butter} />
        <circle cx="265" cy="138" r="6" fill={P.mint} fillOpacity={0.9} />
        <circle cx="285" cy="157" r="6" fill={P.lav} fillOpacity={0.9} />
        <path d="M190 142h8M204 142h8" {...T} />
      </F>
      <F d={0.9}>
        <rect x="40" y="50" width="56" height="56" rx="12" fill={P.mint} fillOpacity={0.6} {...S} transform="rotate(-14 68 78)" />
        <circle cx="58" cy="70" r="5" fill="#fff" />
        <circle cx="78" cy="86" r="5" fill="#fff" />
        <circle cx="68" cy="78" r="5" fill="#fff" />
      </F>
      <F d={1.7}>
        <path d="M340 60l8 16 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3z" fill={P.butter} fillOpacity={0.8} {...S} />
        <path d="M80 230l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill={P.peach} fillOpacity={0.8} {...S} />
      </F>
      <F d={1.2}>
        <path d="M338 172h36v14a18 18 0 0 1-36 0z" fill={P.butter} fillOpacity={0.6} {...S} />
        <path d="M338 178h-8a8 8 0 0 0 8 12M374 178h8a8 8 0 0 1-8 12" fill="none" {...T} />
        <path d="M356 204v12M344 222h24" {...S} />
      </F>
      <F d={0.4}>
        {[
          [172, 62],
          [196, 50],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="11" fill={P.butter} fillOpacity={0.6} {...T} />
            <circle cx={x} cy={y} r="5.5" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.6} />
          </g>
        ))}
        <path d="M250 52c-6-6-16-1-11 7l11 10 11-10c5-8-5-13-11-7z" fill={P.coral} fillOpacity={0.65} {...T} />
      </F>
      <F d={2}>
        <path d="M18 146h12a5 5 0 1 1 10 0h12v12a5 5 0 1 0 0 10v12H18z" fill={P.lav} fillOpacity={0.5} {...T} />
      </F>
      <F d={2.4}>
        <Plus x={300} y={30} c={P.mint} />
        <Ring x={130} y={270} c={P.lav} />
        <Spark x={384} y={124} r={7} />
        <DotGrid x={214} y={246} cols={4} rows={2} />
        <Squiggle x={250} y={272} c={P.peach} />
      </F>
    </>
  ),

  /* Hakkımızda: dört kişi, konuşma balonları, kep, kalp, ampul */
  hakkimizda: (
    <>
      <F>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${110 + i * 60} ${230})`}>
            <circle cx="0" cy="-60" r="16" fill="#fff" fillOpacity={0.85} />
            <path d="M-22 0v-22a22 22 0 0 1 44 0v22z" fill={[P.blue, P.peach, P.mint, P.lav][i]} fillOpacity={0.75} {...S} />
            <circle cx="-5" cy="-61" r="1.8" fill={INK} />
            <circle cx="5" cy="-61" r="1.8" fill={INK} />
            <path d="M-5 -55q5 3.5 10 0" fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" />
          </g>
        ))}
        <path d="M80 232h240" {...T} strokeOpacity={0.4} />
      </F>
      <F d={1}>
        <path d="M120 70h90a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14h-56l-18 16v-16h-16a14 14 0 0 1-14-14v-26a14 14 0 0 1 14-14z" fill={P.butter} fillOpacity={0.5} {...S} />
        {[146, 164, 182].map((x) => (
          <circle key={x} cx={x} cy="97" r="4" fill="#fff" fillOpacity={0.85} />
        ))}
        <path d="M230 50h80a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-14v14l-16-14h-50a14 14 0 0 1-14-14v-22a14 14 0 0 1 14-14z" fill={P.lav} fillOpacity={0.5} {...S} />
        <path d="M240 68h54M240 82h38" {...T} />
      </F>
      <F d={0.5}>
        <path d="M14 60l30-14 30 14-30 14z" fill={P.blue} fillOpacity={0.5} {...S} />
        <path d="M26 66v12c0 6 36 6 36 0v-12" fill="none" {...S} />
        <path d="M74 60v16" {...T} />
        <circle cx="74" cy="79" r="3.5" fill={P.butter} />
      </F>
      <F d={1.6}>
        <path d="M60 140c-8-8-21-2-15 9l15 13 15-13c6-11-7-17-15-9z" fill={P.coral} fillOpacity={0.6} {...S} />
      </F>
      <F d={2}>
        <circle cx="358" cy="148" r="17" fill={P.butter} fillOpacity={0.6} {...S} />
        <path d="M350 166v8h16v-8M352 180h12" {...T} />
        <path d="M358 120v-8M380 132l6-5M336 132l-6-5" {...T} />
      </F>
      <F d={2.4}>
        <Plus x={380} y={40} c={P.peach} />
        <Ring x={218} y={30} c={P.mint} />
        <Spark x={22} y={220} r={7} />
        <DotGrid x={334} y={232} cols={3} rows={2} />
        <Squiggle x={130} y={266} c={P.butter} />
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
      className="pointer-events-none relative z-0 mx-auto mb-8 block h-36 w-auto max-w-[88%] sm:mb-10 sm:h-44 md:absolute md:max-w-none md:right-0 md:top-1/2 md:m-0 md:h-[94%] md:max-h-[400px] md:w-auto md:-translate-y-1/2 md:opacity-40 lg:right-[2%] lg:opacity-95"
    >
      {arts[key]}
    </svg>
  );
}
