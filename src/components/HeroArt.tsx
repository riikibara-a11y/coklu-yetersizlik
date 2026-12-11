"use client";

import { usePathname } from "next/navigation";

/*
 * Sayfa başlıklarının sağındaki konuya özel çizimler.
 * Pastel palet korunur; hacim için degrade, ışık ve gölge, ayrıntı için doku ve küçük parçalar kullanılır.
 */
const P = { peach: "#f6b89c", mint: "#93d3be", lav: "#c3b4ef", butter: "#f4d985", blue: "#97a9ef", coral: "#e0566a" };
const LINE = "rgba(255,255,255,0.8)";
const INK = "#232a4d";

/* Doğrusal degrade: üst açık, alt koyu */
const Lin = ({ id, a, b, x2 = 0, y2 = 1 }: { id: string; a: string; b: string; x2?: number; y2?: number }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);
/* Kabarık yüzey: sol üstten ışık alan küre */
const Rad = ({ id, a, b, cx = 0.35, cy = 0.3 }: { id: string; a: string; b: string; cx?: number; cy?: number }) => (
  <radialGradient id={id} cx={cx} cy={cy} r="0.75">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </radialGradient>
);

function Defs() {
  return (
    <defs>
      <filter id="ha-sh" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#06111f" floodOpacity="0.38" />
      </filter>
      <filter id="ha-sh-s" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#06111f" floodOpacity="0.35" />
      </filter>
      <filter id="ha-blur">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <Lin id="g-lav" a="#e3dbfc" b="#9d8cdb" />
      <Lin id="g-blue" a="#ccd6ff" b="#6a7fd0" />
      <Lin id="g-peach" a="#ffdccb" b="#e0906f" />
      <Lin id="g-mint" a="#cdf1e4" b="#5fa98f" />
      <Lin id="g-butter" a="#fff2c2" b="#d6af4c" />
      <Lin id="g-coral" a="#f59aa6" b="#b8394d" />
      <Lin id="g-paper" a="#fffdf7" b="#e6dfcf" />
      <Lin id="g-wood" a="#d8a777" b="#8e5e3a" />
      <Lin id="g-metal" a="#f3f5ff" b="#8c95bf" />
      <Lin id="g-board" a="#36685a" b="#1f3f37" />
      <Lin id="g-dark" a="#3a4270" b="#191d38" />
      <Lin id="g-skin" a="#ffe0cc" b="#e7b08f" />
      <Lin id="g-glass" a="#e9f3ff" b="#8fb0e8" />
      <Rad id="r-white" a="#ffffff" b="#c9cee6" />
      <Rad id="r-coral" a="#ff9fac" b="#c13f53" />
      <Rad id="r-butter" a="#fff4c8" b="#d9a93f" />
      <Rad id="r-mint" a="#d6f6ea" b="#4f9c80" />
      <Rad id="r-lav" a="#efe9ff" b="#8f7fd0" />
      <Rad id="r-blue" a="#dbe2ff" b="#5d72c6" />
      <Rad id="r-peach" a="#ffe4d6" b="#d98b6b" />
      <radialGradient id="r-gloss" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="g-spine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0.38" stopColor="#000" stopOpacity="0" />
        <stop offset="0.5" stopColor="#1b1f3a" stopOpacity="0.28" />
        <stop offset="0.62" stopColor="#000" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function F({ d = 0, children }: { d?: number; children: React.ReactNode }) {
  return (
    <g className="hero-float" style={{ animationDelay: `${d}s` }}>
      {children}
    </g>
  );
}

/* Sunucu ve tarayıcı aynı metni üretsin diye hesaplanan koordinatlar yuvarlanır */
const r2 = (n: number) => Math.round(n * 100) / 100;

/* Zemindeki yumuşak gölge */
const Ground = ({ cx, cy, rx, ry = 6 }: { cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#06111f" opacity={0.35} filter="url(#ha-blur)" />
);
/* Parlak yüzey yansıması */
const Gloss = ({ cx, cy, rx, ry, o = 0.6 }: { cx: number; cy: number; rx: number; ry: number; o?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#r-gloss)" opacity={o} />
);
/* Küçük parıltı */
const Spark = ({ x, y, r = 6, c = "#fff" }: { x: number; y: number; r?: number; c?: string }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`} fill={c} opacity={0.9} />
);

/* Kabartma Braille hücresi: açık noktalar kabarık, kapalılar hafif çukur */
const Braille = ({ x, y, on }: { x: number; y: number; on: number[] }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const cx = x + (i % 2) * 15;
      const cy = y + Math.floor(i / 2) * 15;
      return on.includes(i) ? (
        <g key={i}>
          <circle cx={cx + 1} cy={cy + 1.6} r={5.2} fill="#7d7461" opacity={0.35} />
          <circle cx={cx} cy={cy} r={5} fill="url(#r-white)" />
          <circle cx={cx - 1.6} cy={cy - 1.8} r={1.5} fill="#fff" />
        </g>
      ) : (
        <circle key={i} cx={cx} cy={cy} r={3} fill="#cfc6b0" opacity={0.55} />
      );
    })}
  </g>
);

/* Göğüs hizasına kadar insan figürü (aile ve ekip çizimleri için) */
function Person({ x, y, s = 1, shirt, hair, style }: { x: number; y: number; s?: number; shirt: string; hair: string; style: 0 | 1 | 2 | 3 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* uzun saç arkada */}
      {style === 1 && <path d="M-19 -62c-4 22 0 40 4 50h30c4-10 8-28 4-50z" fill={hair} />}
      {/* gövde ve omuzlar */}
      <path d="M-30 0v-16c0-16 12-26 30-26s30 10 30 26v16z" fill={`url(#${shirt})`} stroke={LINE} strokeWidth={1.6} />
      <path d="M-30 0v-16c0-9 4-16 11-20" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
      {/* yaka */}
      <path d="M-9 -41l9 11 9-11" fill="#fff" fillOpacity={0.85} />
      {/* kollar */}
      <path d="M-22 -24v24M22 -24v24" stroke="#06111f" strokeOpacity={0.18} strokeWidth={2} />
      {/* boyun */}
      <rect x="-6" y="-50" width="12" height="11" rx="4" fill="url(#g-skin)" />
      {/* baş */}
      <circle cx="0" cy="-64" r="17" fill="url(#g-skin)" stroke={LINE} strokeWidth={1.4} />
      <ellipse cx="-17" cy="-62" rx="3" ry="4.5" fill="#e7b08f" />
      <ellipse cx="17" cy="-62" rx="3" ry="4.5" fill="#e7b08f" />
      {/* saç modelleri */}
      {style === 0 && <path d="M-17 -66c-2-16 10-22 18-22 11 0 19 8 16 22-6-8-16-11-34 0z" fill={hair} />}
      {style === 1 && <path d="M-18 -60c-4-18 7-28 18-28 12 0 22 9 18 28-4-10-10-14-18-16-8 4-12 10-18 16z" fill={hair} />}
      {style === 2 && (
        <>
          <path d="M-17 -64c-2-17 9-24 17-24s19 7 17 24c-8-9-24-9-34 0z" fill={hair} />
          <circle cx="-19" cy="-70" r="7" fill={hair} />
          <circle cx="19" cy="-70" r="7" fill={hair} />
        </>
      )}
      {style === 3 && <path d="M-17 -68c0-14 8-20 17-20s17 6 17 20c-3-4-8-6-12-6-4 3-10 4-16 2-3 1-5 2-6 4z" fill={hair} />}
      {/* yüz */}
      <circle cx="-6" cy="-63" r="1.9" fill={INK} />
      <circle cx="6" cy="-63" r="1.9" fill={INK} />
      <circle cx="-9" cy="-57" r="3" fill="#f28c8c" opacity={0.35} />
      <circle cx="9" cy="-57" r="3" fill="#f28c8c" opacity={0.35} />
      <path d="M-5 -55q5 4 10 0" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      <ellipse cx="-6" cy="-74" rx="6" ry="3" fill="#fff" opacity={0.18} />
    </g>
  );
}

const arts: Record<string, React.ReactNode> = {
  /* ---------------- Tanımlar: açık kitap, tırnak, Braille harfleri ---------------- */
  tanimlar: (
    <>
      <F>
        <Ground cx={200} cy={246} rx={118} ry={9} />
        <g filter="url(#ha-sh)">
          {/* kapak */}
          <path d="M86 88v146c44-10 86-6 114 8 28-14 70-18 114-8V88c-44-10-86-6-114 8-28-14-70-18-114-8z" fill="url(#g-blue)" stroke={LINE} strokeWidth={1.6} />
          {/* sayfa yığını kenarları */}
          {[10, 7, 4].map((o) => (
            <path key={o} d={`M96 ${220 + o * 0.3}c40-9 78-6 104 ${8 + o * 0.5} 26-${14 - o * 0.5} 64-17 104-${8 - o * 0.3}`} fill="none" stroke="#d9d0bd" strokeWidth={1.4} />
          ))}
          {/* sayfalar */}
          <path d="M200 96c-30-16-68-19-100-10v130c32-8 70-6 100 10z" fill="url(#g-paper)" />
          <path d="M200 96c30-16 68-19 100-10v130c-32-8-70-6-100 10z" fill="url(#g-paper)" />
          <path d="M100 86c32-9 70-6 100 10 30-16 68-19 100-10v130c-32-8-70-6-100 10-30-16-68-18-100-10z" fill="url(#g-spine)" />
          <path d="M100 86c32-9 70-6 100 10 30-16 68-19 100-10v130c-32-8-70-6-100 10-30-16-68-18-100-10z" fill="none" stroke={LINE} strokeWidth={1.6} />
          {/* sol sayfa: başlık, büyük harf ve satırlar */}
          <rect x="114" y="104" width="46" height="6" rx="3" fill="#6a7fd0" opacity={0.75} />
          <rect x="114" y="120" width="18" height="18" rx="3" fill={P.coral} opacity={0.8} />
          <text x="123" y="134" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="Georgia, serif" fill="#fff">
            Ç
          </text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} x={i < 2 ? 138 : 114} y={122 + i * 10} width={(i < 2 ? 48 : 72) - ((i * 13) % 22)} height="3" rx="1.5" fill="#8a8fb8" opacity={0.55} />
          ))}
          {/* sağ sayfa: şekil ve satırlar */}
          <g opacity={0.85}>
            <circle cx="232" cy="124" r="11" fill={P.blue} opacity={0.6} />
            <circle cx="246" cy="124" r="11" fill={P.peach} opacity={0.6} />
            <circle cx="239" cy="135" r="11" fill={P.mint} opacity={0.6} />
          </g>
          <rect x="262" y="116" width="26" height="3" rx="1.5" fill="#8a8fb8" opacity={0.55} />
          <rect x="262" y="124" width="20" height="3" rx="1.5" fill="#8a8fb8" opacity={0.55} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x="216" y={154 + i * 10} width={72 - ((i * 17) % 26)} height="3" rx="1.5" fill="#8a8fb8" opacity={0.55} />
          ))}
          <text x="150" y="208" fontSize="7" fill="#8a8fb8" textAnchor="middle">
            12
          </text>
          <text x="252" y="208" fontSize="7" fill="#8a8fb8" textAnchor="middle">
            13
          </text>
          {/* ayraç kurdelesi */}
          <path d="M205 214v40l-6-7-6 7v-38c5 0 9-1 12-2z" fill="url(#g-coral)" />
        </g>
      </F>
      <F d={1.2}>
        <g filter="url(#ha-sh)">
          <text x="296" y="128" fontSize="140" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" fill="url(#g-butter)" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5}>
            “
          </text>
        </g>
        <Spark x={372} y={52} r={7} />
        <Spark x={300} y={46} r={4} c={P.butter} />
      </F>
      <F d={0.6}>
        <g transform="rotate(-8 70 70)" filter="url(#ha-sh-s)">
          <rect x="28" y="38" width="86" height="62" rx="7" fill="url(#g-paper)" stroke={LINE} strokeWidth={1.4} />
          <Braille x={42} y={52} on={[0, 2]} />
          <Braille x={78} y={52} on={[0, 1, 3]} />
        </g>
        <g transform="rotate(10 334 236)" filter="url(#ha-sh-s)">
          <rect x="304" y="206" width="58" height="62" rx="7" fill="url(#g-paper)" stroke={LINE} strokeWidth={1.4} />
          <Braille x={320} y={221} on={[0, 1, 4]} />
        </g>
      </F>
    </>
  ),

  /* ---------------- Anlamak: kesişen daireler, göz, kulak ---------------- */
  anlamak: (
    <>
      <F>
        <Ground cx={210} cy={270} rx={100} ry={8} />
        <g style={{ mixBlendMode: "screen" }}>
          <circle cx="172" cy="128" r="66" fill="url(#r-blue)" opacity={0.62} />
          <circle cx="248" cy="128" r="66" fill="url(#r-peach)" opacity={0.62} />
          <circle cx="210" cy="192" r="66" fill="url(#r-mint)" opacity={0.62} />
        </g>
        {[
          [172, 128],
          [248, 128],
          [210, 192],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="66" fill="none" stroke={LINE} strokeWidth={2.2} />
            <circle cx={cx} cy={cy} r="60" fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={1} strokeDasharray="2 5" />
            <path d={`M${cx - 46} ${cy - 30}a56 56 0 0 1 40-28`} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" />
            <Gloss cx={cx - 26} cy={cy - 30} rx={20} ry={11} o={0.35} />
          </g>
        ))}
        {/* üçünün kesiştiği yer */}
        <circle cx="210" cy="150" r="9" fill="#fff" opacity={0.9} />
        <circle cx="210" cy="150" r="18" fill="url(#r-gloss)" opacity={0.7} />
      </F>
      <F d={0.8}>
        <g filter="url(#ha-sh)">
          <clipPath id="eye-clip">
            <path d="M14 82c26-38 98-38 124 0-26 38-98 38-124 0z" />
          </clipPath>
          <path d="M14 82c26-38 98-38 124 0-26 38-98 38-124 0z" fill="url(#r-white)" />
          <g clipPath="url(#eye-clip)">
            <circle cx="76" cy="82" r="25" fill="url(#r-lav)" />
            <circle cx="76" cy="82" r="25" fill="none" stroke="#5f4fa8" strokeWidth={3} opacity={0.7} />
            {Array.from({ length: 28 }, (_, i) => {
              const a = (i / 28) * Math.PI * 2;
              return <path key={i} d={`M${r2(76 + Math.cos(a) * 11)} ${r2(82 + Math.sin(a) * 11)}L${r2(76 + Math.cos(a) * 22)} ${r2(82 + Math.sin(a) * 22)}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={1} />;
            })}
            <circle cx="76" cy="82" r="10" fill="#141831" />
            <circle cx="84" cy="74" r="5" fill="#fff" />
            <circle cx="70" cy="89" r="2" fill="#fff" opacity={0.7} />
            <path d="M14 82c26-38 98-38 124 0" fill="none" stroke="#06111f" strokeOpacity={0.25} strokeWidth={10} />
          </g>
          {/* göz kapakları, kirpikler ve kapak çizgisi */}
          <path d="M14 82c26-38 98-38 124 0" fill="none" stroke={LINE} strokeWidth={3} />
          <path d="M14 82c26 38 98 38 124 0" fill="none" stroke={LINE} strokeWidth={1.8} />
          <path d="M24 62c24-26 82-26 106 0" fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={1.6} />
          {[30, 40, 51, 63, 76, 89, 101, 112, 122].map((x, i) => {
            const t = (x - 14) / 124;
            const y = r2(82 - Math.sin(t * Math.PI) * 28.5);
            const dx = r2((t - 0.5) * 26);
            return <path key={i} d={`M${x} ${y}q${r2(dx * 0.2)} -6 ${dx} -9`} fill="none" stroke="#2c2f45" strokeWidth={2.2} strokeLinecap="round" />;
          })}
        </g>
      </F>
      <F d={1.6}>
        <g filter="url(#ha-sh)" transform="translate(0 -16)">
          <path d="M340 158c32-2 50 24 48 58-2 28-18 40-26 58-5 14-18 22-32 18-12-3-14-16-7-25 7-9 9-18 4-27-7-12-21-18-21-40 0-25 12-41 34-42z" fill="url(#g-peach)" stroke={LINE} strokeWidth={2} />
          {/* sarmal (helix) kıvrımı */}
          <path d="M328 176c26-8 48 10 46 38-1 18-13 30-18 44" fill="none" stroke="#c5765a" strokeWidth={3.2} strokeLinecap="round" opacity={0.75} />
          <path d="M330 175c26-8 46 10 44 37" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round" />
          {/* anti-helix ve kulak kepçesi */}
          <path d="M334 192c18-4 30 8 26 26-3 13-12 18-16 30" fill="none" stroke="#c5765a" strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
          <ellipse cx="340" cy="224" rx="13" ry="17" fill="#b8664c" opacity={0.55} />
          <ellipse cx="337" cy="226" rx="7" ry="10" fill="#8f4a36" opacity={0.45} />
          {/* tragus ve kulak memesi */}
          <path d="M322 222c7-6 13-1 11 7" fill="none" stroke="#c5765a" strokeWidth={2.4} strokeLinecap="round" />
          <ellipse cx="334" cy="284" rx="9" ry="6" fill="#fff" opacity={0.18} />
          <Gloss cx={356} cy={176} rx={10} ry={6} o={0.5} />
        </g>
      </F>
    </>
  ),

  /* ---------------- Eğitim: kara tahta, kalem, ABC blokları ---------------- */
  egitim: (
    <>
      <F>
        {/* şövale ayakları */}
        <path d="M150 168l-26 82M250 168l26 82M200 170v82M136 224h128" stroke="url(#g-wood)" strokeWidth={7} strokeLinecap="round" />
        <path d="M150 168l-26 82M250 168l26 82" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5} />
        <Ground cx={200} cy={256} rx={90} ry={6} />
        <g filter="url(#ha-sh)">
          <rect x="96" y="44" width="208" height="132" rx="10" fill="url(#g-wood)" stroke={LINE} strokeWidth={1.6} />
          <rect x="99" y="47" width="202" height="4" rx="2" fill="#fff" opacity={0.3} />
          <rect x="108" y="56" width="184" height="108" rx="4" fill="url(#g-board)" />
          {/* tebeşir lekeleri */}
          <ellipse cx="150" cy="140" rx="34" ry="10" fill="#fff" opacity={0.06} />
          <ellipse cx="250" cy="92" rx="30" ry="12" fill="#fff" opacity={0.05} />
          {/* tebeşirle yazılar */}
          <g fill="none" stroke="#f4f7ef" strokeLinecap="round" strokeLinejoin="round" opacity={0.92}>
            <path d="M124 104l9-28 9 28M128 94h10" strokeWidth={2.4} />
            <path d="M152 76v28M152 76c14 0 14 13 0 13M152 89c16 0 16 15 0 15" strokeWidth={2.4} />
            <path d="M196 80c-6-6-20-4-20 10s14 16 20 10" strokeWidth={2.4} />
            <path d="M126 128h8M130 124v8M142 128h8M160 125h8M160 131h8M178 122c6-3 10 2 6 6l-6 6h8" strokeWidth={1.8} />
            <path d="M126 148c20-4 44-4 66 0" strokeWidth={1.4} opacity={0.6} />
          </g>
          <g transform="translate(250 108)" fill="none" stroke={P.butter} strokeWidth={2} strokeLinecap="round">
            <circle r="11" />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <path key={i} d={`M${r2(Math.cos(a) * 15)} ${r2(Math.sin(a) * 15)}L${r2(Math.cos(a) * 21)} ${r2(Math.sin(a) * 21)}`} />;
            })}
          </g>
          <path d="M212 140c10-10 22-10 32 0s22 10 32 0" fill="none" stroke={P.mint} strokeWidth={2} strokeLinecap="round" />
          {/* tebeşir rafı, tebeşirler ve silgi */}
          <rect x="104" y="166" width="192" height="8" rx="3" fill="#7a4f33" />
          <rect x="120" y="161" width="22" height="5" rx="2.5" fill="#fff" />
          <rect x="148" y="161" width="14" height="5" rx="2.5" fill={P.peach} />
          <rect x="238" y="156" width="36" height="10" rx="2" fill="url(#g-wood)" />
          <rect x="238" y="163" width="36" height="5" rx="1.5" fill="#2f3a66" />
        </g>
      </F>
      <F d={0.9}>
        {[
          { l: "A", x: 40, y: 216, c: "peach" },
          { l: "C", x: 94, y: 216, c: "lav" },
          { l: "B", x: 67, y: 172, c: "butter" },
        ].map(({ l, x, y, c }) => (
          <g key={l} filter="url(#ha-sh-s)">
            {/* üst ve yan yüzler: küp hacmi */}
            <path d={`M${x} ${y}l10-8h42l-10 8z`} fill={`url(#g-${c})`} opacity={0.9} />
            <path d={`M${x + 42} ${y}l10-8v42l-10 8z`} fill={`url(#g-${c})`} />
            <path d={`M${x + 42} ${y}l10-8v42l-10 8z`} fill="#06111f" opacity={0.22} />
            <rect x={x} y={y} width="42" height="42" rx="4" fill={`url(#g-${c})`} stroke={LINE} strokeWidth={1.6} />
            <rect x={x + 5} y={y + 5} width="32" height="32" rx="3" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4} />
            {/* ahşap damarları */}
            <path d={`M${x + 4} ${y + 12}q19 4 34 0M${x + 4} ${y + 30}q19 -4 34 0`} stroke="#06111f" strokeOpacity={0.08} strokeWidth={1.2} fill="none" />
            <text x={x + 21} y={y + 30} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK} fontFamily="Georgia, serif">
              {l}
            </text>
            <text x={x + 22} y={y + 31} textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff" opacity={0.25} fontFamily="Georgia, serif">
              {l}
            </text>
          </g>
        ))}
      </F>
      <F d={1.7}>
        <g transform="rotate(35 330 110)" filter="url(#ha-sh)">
          {/* silgi ve metal halka */}
          <rect x="318" y="24" width="24" height="16" rx="5" fill="url(#r-coral)" />
          <rect x="316" y="38" width="28" height="14" rx="2" fill="url(#g-metal)" />
          {[41, 45, 49].map((y) => (
            <rect key={y} x="316" y={y} width="28" height="1.4" fill="#6b739c" opacity={0.6} />
          ))}
          {/* altıgen gövde: üç yüz */}
          <rect x="318" y="52" width="8" height="104" fill="#fff2c2" />
          <rect x="326" y="52" width="8" height="104" fill={P.butter} />
          <rect x="334" y="52" width="8" height="104" fill="#cfa947" />
          <text x="330" y="100" fontSize="7" fontWeight="700" fill={INK} opacity={0.55} transform="rotate(90 330 100)" textAnchor="middle">
            HB · OKUL
          </text>
          {/* açılmış ahşap uç ve grafit */}
          <path d="M318 156l12 26 12-26z" fill="url(#g-peach)" />
          <path d="M326 156l4 26 4-26z" fill="#fff" opacity={0.25} />
          <path d="M325 172l5 12 5-12z" fill="#2c2f45" />
        </g>
        <Spark x={378} y={196} r={6} c={P.butter} />
      </F>
    </>
  ),

  /* ---------------- Aileler: ev, aile figürleri, kalp ---------------- */
  aileler: (
    <>
      <F>
        <Ground cx={210} cy={236} rx={110} ry={7} />
        {/* bacadan duman */}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={268 + i * 9} cy={70 - i * 14} r={7 + i * 3} fill="#fff" opacity={0.28 - i * 0.07} />
        ))}
        <g filter="url(#ha-sh)">
          <rect x="256" y="78" width="20" height="44" fill="url(#g-peach)" stroke={LINE} strokeWidth={1.4} />
          <rect x="252" y="74" width="28" height="7" rx="2" fill="#c97b5d" />
          {/* duvar ve tuğla izleri */}
          <rect x="132" y="136" width="156" height="96" fill="url(#g-peach)" stroke={LINE} strokeWidth={1.6} />
          {[0, 1, 2, 3, 4, 5, 6].map((r) => (
            <path key={r} d={`M134 ${148 + r * 12}h152`} stroke="#c97b5d" strokeOpacity={0.18} strokeWidth={1} />
          ))}
          {[0, 1, 2, 3, 4, 5, 6].map((r) =>
            [0, 1, 2, 3, 4, 5, 6, 7].map((c) => <path key={`${r}-${c}`} d={`M${142 + c * 20 + (r % 2) * 10} ${136 + r * 12}v12`} stroke="#c97b5d" strokeOpacity={0.14} strokeWidth={1} />),
          )}
          {/* çatı ve kiremit sıraları */}
          <clipPath id="roof-clip">
            <path d="M112 142L210 64l98 78z" />
          </clipPath>
          <path d="M112 142L210 64l98 78z" fill="url(#g-coral)" />
          <g clipPath="url(#roof-clip)" stroke="#7d2333" strokeOpacity={0.35} strokeWidth={1.2}>
            {[0, 1, 2, 3, 4, 5, 6].map((r) => (
              <path key={r} d={`M100 ${78 + r * 11}h220`} />
            ))}
            {[0, 1, 2, 3, 4, 5, 6].map((r) =>
              Array.from({ length: 14 }, (_, c) => <path key={`${r}-${c}`} d={`M${108 + c * 16 + (r % 2) * 8} ${67 + r * 11}v11`} />),
            )}
          </g>
          <path d="M112 142L210 64l98 78" fill="none" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M104 146l106-86 106 86" fill="none" stroke="#7d2333" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
          {/* çatı penceresi */}
          <circle cx="210" cy="108" r="12" fill="url(#g-glass)" stroke="#fff" strokeWidth={2.4} />
          <path d="M210 96v24M198 108h24" stroke="#fff" strokeWidth={1.8} />
          {/* pencereler: çerçeve, cam yansıması, perde, çiçeklik */}
          {[148, 242].map((x) => (
            <g key={x}>
              <rect x={x} y="154" width="32" height="30" rx="2" fill="url(#g-glass)" stroke="#fff" strokeWidth={2.6} />
              <path d={`M${x + 3} ${157}h8l-8 10z`} fill="#fff" opacity={0.5} />
              <path d={`M${x} 154c6 8 6 22 4 30M${x + 32} 154c-6 8-6 22-4 30`} fill={P.lav} fillOpacity={0.7} stroke="none" />
              <path d={`M${x + 16} 154v30M${x} 169h32`} stroke="#fff" strokeWidth={1.8} />
              <rect x={x - 3} y="184" width="38" height="5" rx="1.5" fill="#fff" />
              <rect x={x} y="189" width="32" height="7" rx="2" fill="#8e5e3a" />
              {[0, 1, 2, 3, 4].map((f) => (
                <circle key={f} cx={x + 4 + f * 6} cy={187} r="2.6" fill={[P.coral, P.butter, "#f7a1bf", P.coral, P.butter][f]} />
              ))}
            </g>
          ))}
          {/* kapı: paneller, cam, tokmak, basamak */}
          <rect x="192" y="176" width="36" height="56" rx="3" fill="url(#g-butter)" stroke={LINE} strokeWidth={1.8} />
          <path d="M196 184a14 10 0 0 1 28 0z" fill="url(#g-glass)" />
          <rect x="197" y="192" width="11" height="15" rx="1.5" fill="none" stroke="#b08a2c" strokeWidth={1.2} />
          <rect x="212" y="192" width="11" height="15" rx="1.5" fill="none" stroke="#b08a2c" strokeWidth={1.2} />
          <rect x="197" y="212" width="26" height="14" rx="1.5" fill="none" stroke="#b08a2c" strokeWidth={1.2} />
          <circle cx="222" cy="206" r="2.6" fill="url(#g-metal)" />
          <rect x="184" y="231" width="52" height="5" rx="2" fill="#9aa3c7" />
          {/* çimen */}
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M${128 + i * 7.6} 233l${(i % 3) - 1} -${5 + (i % 4)}`} stroke={P.mint} strokeWidth={1.6} strokeLinecap="round" />
          ))}
        </g>
      </F>
      <F d={0.7}>
        <g filter="url(#ha-sh-s)">
          <Person x={146} y={262} shirt="g-blue" hair="#3b2a20" style={0} />
          <Person x={274} y={262} shirt="g-lav" hair="#7a4a26" style={1} />
          <Person x={210} y={282} s={0.72} shirt="g-mint" hair="#2c2c3a" style={2} />
        </g>
      </F>
      <F d={1.4}>
        {[
          { x: 340, y: 74, s: 1.25, g: "r-coral" },
          { x: 62, y: 92, s: 0.95, g: "r-peach" },
        ].map((h, i) => (
          <g key={i} transform={`translate(${h.x} ${h.y}) scale(${h.s})`} filter="url(#ha-sh-s)">
            <path d="M0 26L-22 6c-12-12-2-30 12-26 5 1 8 4 10 8 2-4 5-7 10-8 14-4 24 14 12 26z" fill={`url(#${h.g})`} stroke={LINE} strokeWidth={1.6} />
            <ellipse cx="-10" cy="-6" rx="6" ry="3.5" fill="#fff" opacity={0.6} transform="rotate(-30 -10 -6)" />
          </g>
        ))}
        <Spark x={370} y={110} r={6} />
        <Spark x={34} y={70} r={4} c={P.butter} />
      </F>
    </>
  ),

  /* ---------------- Türkiye: belge, terazi, konum işaretleri ---------------- */
  turkiye: (
    <>
      <F>
        <Ground cx={206} cy={236} rx={78} ry={7} />
        <g filter="url(#ha-sh)">
          {/* alttaki ikinci sayfa */}
          <rect x="148" y="48" width="132" height="176" rx="8" fill="#e6dfcf" transform="rotate(4 214 136)" />
          <path d="M140 54a8 8 0 0 1 8-8h96l30 30v142a8 8 0 0 1-8 8H148a8 8 0 0 1-8-8z" fill="url(#g-paper)" stroke={LINE} strokeWidth={1.6} />
          {/* kıvrık köşe */}
          <path d="M244 46v22a8 8 0 0 0 8 8h22z" fill="#d9d0bd" />
          <path d="M244 46v22a8 8 0 0 0 8 8h22" fill="none" stroke="#fff" strokeWidth={1.2} />
          {/* başlık şeridi ve amblem */}
          <rect x="140" y="58" width="104" height="26" fill="url(#g-blue)" opacity={0.85} />
          <circle cx="160" cy="71" r="9" fill="#fff" />
          <circle cx="161" cy="71" r="6" fill={P.coral} />
          <circle cx="163" cy="71" r="4.6" fill="#fff" />
          <path d="M168 71l-3 1 2-2.6-.1 3.2-1.9-2.5z" fill={P.coral} />
          <rect x="174" y="66" width="52" height="4" rx="2" fill="#fff" opacity={0.9} />
          <rect x="174" y="74" width="36" height="3" rx="1.5" fill="#fff" opacity={0.7} />
          {/* madde numaraları ve satırlar */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              {i % 3 === 0 && <rect x="154" y={96 + i * 11} width="8" height="4" rx="1" fill="#6a7fd0" opacity={0.7} />}
              <rect x={i % 3 === 0 ? 166 : 154} y={96 + i * 11} width={(i % 3 === 0 ? 84 : 96) - ((i * 23) % 34)} height="3.4" rx="1.7" fill="#8a8fb8" opacity={0.55} />
            </g>
          ))}
          {/* imza */}
          <path d="M156 200c8-12 12 6 18-4 4-7 6 4 11-1 4-4 8 2 14-2" fill="none" stroke="#3a4270" strokeWidth={1.6} strokeLinecap="round" />
          <rect x="154" y="208" width="48" height="1.4" fill="#8a8fb8" opacity={0.6} />
          {/* mühür ve kurdeleler */}
          <path d="M240 206l-10 28 10-6 6 10 4-28zM252 206l10 28-10-6-6 10-4-28z" fill="url(#g-coral)" />
          <circle cx="246" cy="198" r="18" fill="url(#r-coral)" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.6} />
          <circle cx="246" cy="198" r="12" fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} strokeDasharray="2 2.5" />
          <path d="M240 198l4 4 8-9" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </F>
      <F d={0.9}>
        <Ground cx={72} cy={244} rx={40} ry={5} />
        <g filter="url(#ha-sh)">
          {/* kaide ve direk */}
          <path d="M44 236h56l-6-12H50z" fill="url(#g-butter)" stroke={LINE} strokeWidth={1.4} />
          <rect x="40" y="236" width="64" height="7" rx="3" fill="#b8902f" />
          <rect x="68" y="112" width="8" height="114" rx="3" fill="url(#g-butter)" />
          <rect x="69" y="112" width="2.5" height="114" fill="#fff" opacity={0.45} />
          <circle cx="72" cy="108" r="8" fill="url(#r-butter)" />
          {/* kol (hafif eğik) */}
          <g transform="rotate(-4 72 124)">
            <rect x="28" y="120" width="88" height="7" rx="3.5" fill="url(#g-butter)" stroke={LINE} strokeWidth={1.2} />
            {[
              [36, 1],
              [108, -1],
            ].map(([x]) => (
              <g key={x}>
                <circle cx={x} cy="124" r="3.5" fill="#b8902f" />
                <path d={`M${x} 127L${x - 18} 168M${x} 127L${x + 18} 168`} stroke="#d6af4c" strokeWidth={1.4} strokeDasharray="3 2" />
                <path d={`M${x - 24} 168h48a24 12 0 0 1-48 0z`} fill="url(#g-butter)" stroke={LINE} strokeWidth={1.4} />
                <ellipse cx={x} cy="168" rx="24" ry="4" fill="#fff2c2" />
              </g>
            ))}
          </g>
        </g>
      </F>
      <F d={1.6}>
        <path d="M322 112c30 10 40 40 28 72s-48 34-50 64" fill="none" stroke={LINE} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="4 6" strokeLinecap="round" />
        {[
          { x: 322, y: 74, g: "g-mint", r: 1 },
          { x: 352, y: 156, g: "g-peach", r: 0.9 },
          { x: 300, y: 216, g: "g-lav", r: 1.05 },
        ].map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.r})`}>
            <ellipse cx="0" cy="54" rx="12" ry="4" fill="#06111f" opacity={0.35} filter="url(#ha-blur)" />
            <g filter="url(#ha-sh-s)">
              <path d="M0 52S-24 26-24 4a24 24 0 0 1 48 0C24 26 0 52 0 52z" fill={`url(#${p.g})`} stroke={LINE} strokeWidth={1.8} />
              <circle cx="0" cy="3" r="9" fill="#fff" />
              <circle cx="0" cy="3" r="4" fill={INK} opacity={0.75} />
              <ellipse cx="-10" cy="-8" rx="6" ry="9" fill="#fff" opacity={0.35} transform="rotate(25 -10 -8)" />
            </g>
          </g>
        ))}
      </F>
    </>
  ),

  /* ---------------- Medya: film şeridi, oynat düğmesi, kitap, klaket ---------------- */
  medya: (
    <>
      <F>
        <Ground cx={200} cy={214} rx={110} ry={7} />
        <g filter="url(#ha-sh)">
          {/* film şeridinin kıvrılan ucu */}
          <path d="M296 96c34-4 50 18 44 44" fill="none" stroke="url(#g-dark)" strokeWidth={26} strokeLinecap="round" />
          <path d="M296 84c40-4 60 22 56 52M296 108c28-2 42 14 38 30" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="5 7" />
          <rect x="92" y="62" width="216" height="136" rx="12" fill="url(#g-dark)" stroke={LINE} strokeWidth={1.8} />
          {/* delikler */}
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <rect x={104 + i * 22.5} y="70" width="12" height="9" rx="2.5" fill="#e9ecff" opacity={0.75} />
              <rect x={104 + i * 22.5} y="181" width="12" height="9" rx="2.5" fill="#e9ecff" opacity={0.75} />
            </g>
          ))}
          {/* üç kare: ortadaki büyük sahne */}
          <rect x="104" y="88" width="40" height="84" rx="3" fill="url(#g-blue)" opacity={0.55} />
          <rect x="256" y="88" width="40" height="84" rx="3" fill="url(#g-peach)" opacity={0.55} />
          <clipPath id="scene-clip">
            <rect x="150" y="88" width="100" height="84" rx="3" />
          </clipPath>
          <g clipPath="url(#scene-clip)">
            <rect x="150" y="88" width="100" height="84" fill="url(#g-lav)" />
            <circle cx="226" cy="108" r="10" fill={P.butter} />
            <path d="M150 172l26-36 18 20 14-14 42 30z" fill="#5f4fa8" opacity={0.7} />
            <path d="M150 172l38-26 26 18 36-12v20z" fill="#3d3478" opacity={0.65} />
          </g>
          {/* oynat düğmesi */}
          <circle cx="200" cy="130" r="22" fill="#fff" opacity={0.92} />
          <circle cx="200" cy="130" r="22" fill="none" stroke="#fff" strokeWidth={4} opacity={0.4} />
          <path d="M193 117v26l21-13z" fill={P.coral} />
          <Gloss cx={193} cy={118} rx={10} ry={5} o={0.7} />
        </g>
      </F>
      <F d={0.8}>
        <Ground cx={70} cy={250} rx={42} ry={6} />
        <g filter="url(#ha-sh)" transform="rotate(-10 70 200)">
          {/* kitap: kapak, sırt, sayfa kenarı, başlık */}
          <rect x="44" y="150" width="62" height="88" rx="4" fill="url(#g-peach)" stroke={LINE} strokeWidth={1.6} />
          <rect x="44" y="150" width="11" height="88" rx="3" fill="#c97b5d" />
          <path d="M106 154v80" stroke="#fffdf7" strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M104 ${156 + i * 20}v14`} stroke="#d9d0bd" strokeWidth={1} />
          ))}
          <rect x="62" y="166" width="36" height="22" rx="3" fill="#fff" opacity={0.85} />
          <rect x="67" y="172" width="26" height="3" rx="1.5" fill={INK} opacity={0.6} />
          <rect x="67" y="179" width="18" height="3" rx="1.5" fill={INK} opacity={0.4} />
          <circle cx="80" cy="212" r="9" fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={1.6} />
          <circle cx="80" cy="212" r="3" fill="#fff" opacity={0.8} />
          <path d="M92 150v26l5-5 5 5v-26" fill={P.coral} />
        </g>
      </F>
      <F d={1.5}>
        <Ground cx={342} cy={252} rx={38} ry={5} />
        <g filter="url(#ha-sh)">
          {/* klaket gövdesi */}
          <rect x="308" y="198" width="68" height="50" rx="4" fill="url(#g-dark)" stroke={LINE} strokeWidth={1.6} />
          <rect x="308" y="198" width="68" height="10" fill="#fff" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${312 + i * 17} 198l8 10h8l-8-10z`} fill={INK} />
          ))}
          <path d="M314 216h56M314 228h56M342 208v40" stroke="#fff" strokeOpacity={0.45} strokeWidth={1} />
          <text x="318" y="225" fontSize="7" fill="#fff" opacity={0.85} fontWeight="700">
            SAHNE
          </text>
          <text x="350" y="225" fontSize="7" fill={P.butter} fontWeight="700">
            1
          </text>
          <text x="318" y="240" fontSize="7" fill="#fff" opacity={0.85} fontWeight="700">
            ÇEKİM
          </text>
          <text x="350" y="240" fontSize="7" fill={P.butter} fontWeight="700">
            3
          </text>
          {/* açık çıta */}
          <g transform="rotate(-18 310 196)">
            <rect x="308" y="186" width="68" height="10" rx="2" fill="#fff" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${312 + i * 17} 186l8 10h8l-8-10z`} fill={INK} />
            ))}
          </g>
          <circle cx="310" cy="197" r="3" fill="url(#g-metal)" />
        </g>
      </F>
    </>
  ),

  /* ---------------- Oyunlar: oyun kolu, zar, yıldızlar ---------------- */
  oyunlar: (
    <>
      <F>
        <Ground cx={200} cy={236} rx={110} ry={8} />
        <g filter="url(#ha-sh)">
          {/* omuz tuşları */}
          <rect x="112" y="104" width="52" height="16" rx="8" fill="url(#g-dark)" stroke={LINE} strokeWidth={1.4} />
          <rect x="236" y="104" width="52" height="16" rx="8" fill="url(#g-dark)" stroke={LINE} strokeWidth={1.4} />
          {/* gövde */}
          <path d="M126 112h148c26 0 44 22 40 48l-8 40c-4 22-30 30-44 14l-22-22h-80l-22 22c-14 16-40 8-44-14l-8-40c-4-26 14-48 40-48z" fill="url(#g-blue)" stroke={LINE} strokeWidth={2} />
          <path d="M126 116h148c20 0 34 14 36 32" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} strokeLinecap="round" />
          <path d="M116 196c6 14 22 16 30 6M284 196c-6 14-22 16-30 6" fill="none" stroke="#06111f" strokeOpacity={0.2} strokeWidth={4} strokeLinecap="round" />
          {/* yön tuşu */}
          <g transform="translate(140 150)">
            <circle r="22" fill="#06111f" opacity={0.18} />
            <path d="M-6 -18h12v12h12v12h-12v12h-12v-12h-12v-12h12z" fill="url(#g-dark)" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} />
            <path d="M0 -14l3 4h-6zM0 14l3-4h-6zM-14 0l4 3v-6zM14 0l-4 3v-6z" fill="#fff" opacity={0.55} />
            <circle r="3" fill="#06111f" opacity={0.3} />
          </g>
          {/* dört renkli tuş */}
          {[
            [262, 136, "r-coral", "Y"],
            [282, 154, "r-butter", "B"],
            [262, 172, "r-mint", "A"],
            [242, 154, "r-lav", "X"],
          ].map(([x, y, g, l]) => (
            <g key={l as string}>
              <circle cx={x as number} cy={(y as number) + 2} r="10" fill="#06111f" opacity={0.25} />
              <circle cx={x as number} cy={y as number} r="10" fill={`url(#${g})`} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} />
              <text x={x as number} y={(y as number) + 3.5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" opacity={0.85}>
                {l}
              </text>
            </g>
          ))}
          {/* analog çubuklar */}
          {[176, 224].map((x) => (
            <g key={x}>
              <circle cx={x} cy="186" r="15" fill="#06111f" opacity={0.25} />
              <circle cx={x} cy="184" r="13" fill="url(#g-dark)" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.2} />
              <circle cx={x} cy="183" r="8" fill="#2f3866" stroke="#fff" strokeOpacity={0.25} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={i} cx={r2(x + Math.cos(i) * 5)} cy={r2(183 + Math.sin(i) * 5)} r="0.9" fill="#fff" opacity={0.35} />
              ))}
            </g>
          ))}
          {/* orta tuşlar ve ışık */}
          <rect x="182" y="138" width="14" height="6" rx="3" fill="url(#g-dark)" />
          <rect x="204" y="138" width="14" height="6" rx="3" fill="url(#g-dark)" />
          <circle cx="200" cy="158" r="7" fill="url(#g-dark)" stroke={P.mint} strokeWidth={1.6} />
          <rect x="186" y="122" width="28" height="3" rx="1.5" fill={P.mint} opacity={0.9} />
          <Gloss cx={160} cy={122} rx={30} ry={6} o={0.45} />
        </g>
      </F>
      <F d={0.9}>
        <Ground cx={70} cy={124} rx={34} ry={5} />
        <g transform="rotate(-12 68 78)" filter="url(#ha-sh)">
          {/* zar: üst, sol ve sağ yüzler */}
          <path d="M68 40l34 16-34 16-34-16z" fill="#d6f6ea" stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M34 56l34 16v40l-34-16z" fill="url(#g-mint)" stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M102 56l-34 16v40l34-16z" fill="#4f9c80" stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
          <ellipse cx="68" cy="56" rx="7" ry="3.5" fill={P.coral} />
          <circle cx="44" cy="70" r="3.6" fill="#fff" />
          <circle cx="58" cy="96" r="3.6" fill="#fff" />
          <circle cx="76" cy="98" r="3.4" fill="#fff" opacity={0.9} />
          <circle cx="85" cy="84" r="3.4" fill="#fff" opacity={0.9} />
          <circle cx="94" cy="70" r="3.4" fill="#fff" opacity={0.9} />
        </g>
      </F>
      <F d={1.7}>
        {[
          { x: 344, y: 82, s: 1.35, g: "r-butter" },
          { x: 84, y: 238, s: 0.85, g: "r-peach" },
          { x: 360, y: 200, s: 0.6, g: "r-lav" },
        ].map((st, i) => (
          <g key={i} transform={`translate(${st.x} ${st.y}) scale(${st.s}) rotate(${i * 9})`} filter="url(#ha-sh)">
            <path d="M0 -26l8 16 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3z" fill={`url(#${st.g})`} stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
            {/* yüzeyler: merkezden uçlara açık-koyu dilimler */}
            <path d="M0 0L0 -26l8 16zM0 0l26 -7 -13 12zM0 0l10 24 -10-5zM0 0l-16 15 3-18zM0 0l-26-7 18-3z" fill="#fff" opacity={0.28} />
          </g>
        ))}
        <Spark x={310} y={50} r={6} />
        <Spark x={118} y={270} r={4} c={P.butter} />
        <Spark x={380} y={150} r={4} />
      </F>
    </>
  ),

  /* ---------------- Hakkımızda: dört kişi ve konuşma balonları ---------------- */
  hakkimizda: (
    <>
      <F>
        <Ground cx={200} cy={262} rx={140} ry={7} />
        <g filter="url(#ha-sh-s)">
          <Person x={110} y={258} shirt="g-blue" hair="#3b2a20" style={0} />
          <Person x={170} y={258} shirt="g-peach" hair="#7a4a26" style={1} />
          <Person x={230} y={258} shirt="g-mint" hair="#1f1a17" style={3} />
          <Person x={290} y={258} shirt="g-lav" hair="#c58f4e" style={2} />
        </g>
      </F>
      <F d={1}>
        <g filter="url(#ha-sh)">
          <path d="M112 54h98a16 16 0 0 1 16 16v32a16 16 0 0 1-16 16h-58l-20 18v-18h-20a16 16 0 0 1-16-16V70a16 16 0 0 1 16-16z" fill="url(#g-butter)" stroke={LINE} strokeWidth={1.8} />
          <path d="M104 64c4-6 10-8 18-8h40" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" />
          {[140, 160, 180].map((x, i) => (
            <circle key={x} cx={x} cy="86" r="5.5" fill={INK} opacity={0.75 - i * 0.15} />
          ))}
        </g>
        <g filter="url(#ha-sh)">
          <path d="M240 30h84a16 16 0 0 1 16 16v28a16 16 0 0 1-16 16h-14v18l-20-18h-50a16 16 0 0 1-16-16V46a16 16 0 0 1 16-16z" fill="url(#g-lav)" stroke={LINE} strokeWidth={1.8} />
          <path d="M232 40c4-6 10-8 18-8h36" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" />
          <rect x="242" y="46" width="56" height="4" rx="2" fill="#fff" opacity={0.85} />
          <rect x="242" y="56" width="70" height="4" rx="2" fill="#fff" opacity={0.7} />
          <rect x="242" y="66" width="40" height="4" rx="2" fill="#fff" opacity={0.7} />
          <path d="M318 74l-6-5c-3-3 0-7 3-6 1 0 2 1 3 2 1-1 2-2 3-2 3-1 6 3 3 6z" fill={P.coral} transform="translate(0 -12) scale(1.4) translate(-91 0)" />
        </g>
        <Spark x={92} y={44} r={5} c={P.butter} />
        <Spark x={356} y={30} r={6} />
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
      className="pointer-events-none absolute -right-16 top-1/2 h-[94%] max-h-[400px] -translate-y-1/2 opacity-25 sm:right-0 md:opacity-60 lg:right-[2%] lg:opacity-95"
    >
      <Defs />
      {arts[key]}
    </svg>
  );
}
