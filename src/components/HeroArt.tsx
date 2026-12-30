"use client";

import { usePathname } from "next/navigation";

/*
 * Sayfa başlıklarının sağındaki konuya özel gerçekçi illüstrasyonlar.
 * Çok katmanlı ışık-gölge geçişleri, malzeme dokuları (kağıt, ahşap, pirinç, cam, kumaş)
 * ve yumuşak derinlik gölgeleriyle gerçekçi editoryal sahneler oluşturur.
 */

function F({ d = 0, children }: { d?: number; children: React.ReactNode }) {
  return (
    <g className="hero-float" style={{ animationDelay: `${d}s` }}>
      {children}
    </g>
  );
}

function SharedDefs() {
  return (
    <defs>
      {/* Yumuşak derinlik gölgeleri */}
      <filter id="ha-shadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#070a18" floodOpacity="0.46" />
      </filter>
      <filter id="ha-shadow-sm" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="4" stdDeviation="4.5" floodColor="#070a18" floodOpacity="0.36" />
      </filter>
      <filter id="ha-glow-blur" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="16" />
      </filter>

      {/* Arka plan ortam ışığı */}
      <radialGradient id="ha-ambient" cx="52%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#7b93f5" stopOpacity="0.24" />
        <stop offset="60%" stopColor="#4c63c9" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#232a4d" stopOpacity="0" />
      </radialGradient>

      {/* Kitap sayfaları (orta cilt oluğu gölgeli) */}
      <linearGradient id="ha-paper-l" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#efe9da" />
        <stop offset="18%" stopColor="#fbf8f1" />
        <stop offset="82%" stopColor="#f5f0e4" />
        <stop offset="100%" stopColor="#cfc7b4" />
      </linearGradient>
      <linearGradient id="ha-paper-r" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#c8bfa9" />
        <stop offset="16%" stopColor="#f6f2e7" />
        <stop offset="84%" stopColor="#fcfaf4" />
        <stop offset="100%" stopColor="#eae3d2" />
      </linearGradient>
      <linearGradient id="ha-page-edge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e5decb" />
        <stop offset="50%" stopColor="#cfc6b0" />
        <stop offset="100%" stopColor="#b5ab94" />
      </linearGradient>

      {/* Metaller: Pirinç / Altın & Fırçalanmış Çelik */}
      <linearGradient id="ha-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff3bd" />
        <stop offset="25%" stopColor="#ebb948" />
        <stop offset="52%" stopColor="#b67f18" />
        <stop offset="78%" stopColor="#f5d271" />
        <stop offset="100%" stopColor="#8d5d0b" />
      </linearGradient>
      <linearGradient id="ha-gold-v" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#9c6b12" />
        <stop offset="28%" stopColor="#f8dc81" />
        <stop offset="52%" stopColor="#fff4c4" />
        <stop offset="76%" stopColor="#d7a02e" />
        <stop offset="100%" stopColor="#87580a" />
      </linearGradient>
      <linearGradient id="ha-silver" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f7f9fd" />
        <stop offset="35%" stopColor="#c4cde0" />
        <stop offset="68%" stopColor="#828da6" />
        <stop offset="100%" stopColor="#dfe5f2" />
      </linearGradient>

      {/* Ahşap dokuları: Ceviz, Meşe, Sedir */}
      <linearGradient id="ha-walnut" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#432312" />
        <stop offset="35%" stopColor="#7d492a" />
        <stop offset="65%" stopColor="#5c331b" />
        <stop offset="100%" stopColor="#32180b" />
      </linearGradient>
      <linearGradient id="ha-oak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dfa66c" />
        <stop offset="50%" stopColor="#be8046" />
        <stop offset="100%" stopColor="#8e5927" />
      </linearGradient>

      {/* Optik cam ve buzlu kart yüzeyleri */}
      <linearGradient id="ha-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e8f4ff" stopOpacity="0.38" />
        <stop offset="45%" stopColor="#9bc5f8" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id="ha-card-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#333e6e" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#1e2547" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id="ha-frosted" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#c7d3f8" stopOpacity="0.08" />
      </linearGradient>

      {/* Doğal ten tonları */}
      <linearGradient id="ha-skin-1" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#fad9c1" />
        <stop offset="55%" stopColor="#e8b696" />
        <stop offset="100%" stopColor="#c98e6b" />
      </linearGradient>
      <linearGradient id="ha-skin-2" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#f1c7a8" />
        <stop offset="55%" stopColor="#daa07a" />
        <stop offset="100%" stopColor="#b87c56" />
      </linearGradient>
      <linearGradient id="ha-skin-3" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#fce2ce" />
        <stop offset="55%" stopColor="#ecc0a3" />
        <stop offset="100%" stopColor="#cf9878" />
      </linearGradient>
      <linearGradient id="ha-skin-4" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#e0ac87" />
        <stop offset="55%" stopColor="#c38862" />
        <stop offset="100%" stopColor="#9d6643" />
      </linearGradient>

      {/* Kumaş, cilt, elma, tahta ve çatı malzemeleri */}
      <linearGradient id="ha-crimson" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e34a5f" />
        <stop offset="55%" stopColor="#b8253a" />
        <stop offset="100%" stopColor="#7d1424" />
      </linearGradient>
      <linearGradient id="ha-royal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#637be3" />
        <stop offset="55%" stopColor="#3c51b5" />
        <stop offset="100%" stopColor="#233178" />
      </linearGradient>
      <linearGradient id="ha-slate-board" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
        <stop offset="0%" stopColor="#254d42" />
        <stop offset="55%" stopColor="#1a3930" />
        <stop offset="100%" stopColor="#112721" />
      </linearGradient>
      <radialGradient id="ha-apple" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#ff7b7b" />
        <stop offset="38%" stopColor="#e02f3f" />
        <stop offset="78%" stopColor="#9e1422" />
        <stop offset="100%" stopColor="#680b15" />
      </radialGradient>
      <linearGradient id="ha-roof" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e0745a" />
        <stop offset="55%" stopColor="#bc4f38" />
        <stop offset="100%" stopColor="#8c3523" />
      </linearGradient>
      <linearGradient id="ha-stucco" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#faf6ee" />
        <stop offset="65%" stopColor="#eae2d3" />
        <stop offset="100%" stopColor="#cfc5b2" />
      </linearGradient>
      <linearGradient id="ha-flag-wave" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#cf1a29" />
        <stop offset="28%" stopColor="#f02d3d" />
        <stop offset="60%" stopColor="#a8101d" />
        <stop offset="88%" stopColor="#e42535" />
        <stop offset="100%" stopColor="#b91523" />
      </linearGradient>
      <linearGradient id="ha-pad-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f2f5fc" />
        <stop offset="52%" stopColor="#d4dcf0" />
        <stop offset="100%" stopColor="#a7b3d1" />
      </linearGradient>
      <linearGradient id="ha-pad-grip" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2e3860" />
        <stop offset="100%" stopColor="#161b33" />
      </linearGradient>
    </defs>
  );
}

/** Hakkımızda ve Aileler için gerçekçi oranlı, gölgeli insan büstü */
function RealisticPerson({
  x,
  y,
  scale = 1,
  skin,
  hairColor,
  hairStyle,
  coatColor,
  shirtColor,
}: {
  x: number;
  y: number;
  scale?: number;
  skin: string;
  hairColor: string;
  hairStyle: "short-part" | "wavy-long" | "curly" | "child";
  coatColor: string;
  shirtColor: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Uzun saç arka katmanı */}
      {hairStyle === "wavy-long" && (
        <path
          d="M-19 -54 C-22 -36, -23 -20, -18 -12 L18 -12 C23 -20, 22 -36, 19 -54 Z"
          fill={hairColor}
        />
      )}

      {/* Omuzlar ve ceket / kazak */}
      <path
        d="M-31 0 C-31 -18, -21 -28, -9 -30 L9 -30 C21 -28, 31 -18, 31 0 Z"
        fill={coatColor}
      />
      {/* Kumaş omuz ışığı ve kol dikiş gölgesi */}
      <path
        d="M-29 0 C-29 -16, -20 -26, -9 -28 L0 -28 L0 0 Z"
        fill="#ffffff"
        fillOpacity="0.07"
      />
      <path d="M-19 -17 L-17 0 M19 -17 L17 0" stroke="#0c1022" strokeOpacity="0.22" strokeWidth="1.4" strokeLinecap="round" />

      {/* İç gömlek / yaka */}
      <path d="M-9 -30 L0 -13 L9 -30 Z" fill={shirtColor} />
      <path d="M-11 -30 L-3 -17 L-9 -21 Z M11 -30 L3 -17 L9 -21 Z" fill="#000000" fillOpacity="0.16" />

      {/* Boyun ve çene altı gölgesi */}
      <rect x="-6.5" y="-39" width="13" height="13" rx="5" fill={skin} />
      <path d="M-6.5 -35 Q0 -30 6.5 -35 L6.5 -39 L-6.5 -39 Z" fill="#6e3d24" fillOpacity="0.26" />

      {/* Kulaklar */}
      <ellipse cx="-14.5" cy="-49" rx="2.8" ry="4.5" fill={skin} />
      <ellipse cx="14.5" cy="-49" rx="2.8" ry="4.5" fill={skin} />

      {/* Baş */}
      <path
        d="M-14.5 -52 C-14.5 -63, -8.5 -69, 0 -69 C8.5 -69, 14.5 -63, 14.5 -52 C14.5 -42, 9 -34.5, 0 -34.5 C-9 -34.5, -14.5 -42, -14.5 -52 Z"
        fill={skin}
      />

      {/* Yüz hatları: doğal kaş, göz, burun gölgesi ve sıcak tebessüm */}
      <path d="M-8.5 -54.5 Q-5.5 -56 -2.8 -54.8 M2.8 -54.8 Q5.5 -56 8.5 -54.5" fill="none" stroke={hairColor} strokeWidth="1.35" strokeLinecap="round" opacity="0.85" />
      <ellipse cx="-5.5" cy="-51.2" rx="1.65" ry="1.45" fill="#1f2338" />
      <ellipse cx="5.5" cy="-51.2" rx="1.65" ry="1.45" fill="#1f2338" />
      <circle cx="-6" cy="-51.7" r="0.55" fill="#ffffff" />
      <circle cx="5" cy="-51.7" r="0.55" fill="#ffffff" />
      <path d="M0 -51 L-1 -45.5 Q0 -44.7 1.4 -45.5" fill="none" stroke="#8c5236" strokeOpacity="0.45" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M-4.2 -41.5 Q0 -38.8 4.2 -41.5" fill="none" stroke="#8f4638" strokeWidth="1.4" strokeLinecap="round" />

      {/* Saç modelleri */}
      {hairStyle === "short-part" && (
        <path
          d="M-15 -51 C-16 -64, -8 -71.5, 1 -71 C10 -71, 16 -64, 15 -51 C14 -57, 10 -61, 4 -62 C-2 -63, -8 -61, -12 -57 C-13.5 -55, -14.2 -53, -15 -51 Z"
          fill={hairColor}
        />
      )}
      {hairStyle === "wavy-long" && (
        <path
          d="M-15.5 -50 C-16.5 -64, -9 -71.5, 0 -71.5 C9.5 -71.5, 16.5 -64, 15.5 -50 C13.5 -58, 8 -62, 1 -63 C-5 -59, -11 -57, -15.5 -50 Z"
          fill={hairColor}
        />
      )}
      {hairStyle === "curly" && (
        <path
          d="M-15.5 -51 C-18 -58, -15 -67, -8 -70 C-4 -73, 4 -73, 8 -70 C15 -67, 18 -58, 15.5 -51 C13 -58, 7 -62, 0 -62 C-7 -62, -13 -58, -15.5 -51 Z"
          fill={hairColor}
        />
      )}
      {hairStyle === "child" && (
        <path
          d="M-15 -51 C-15.5 -63, -8.5 -70, 0 -70 C8.5 -70, 15.5 -63, 15 -51 C12 -58, 6 -61, 0 -61 C-6 -61, -12 -58, -15 -51 Z"
          fill={hairColor}
        />
      )}
    </g>
  );
}

const arts: Record<string, React.ReactNode> = {
  /* 1. TANIMLAR: Ciltli açık ansiklopedi/sözlük, pirinç büyüteç ve dolma kalem */
  tanimlar: (
    <>
      <ellipse cx="212" cy="154" rx="175" ry="120" fill="url(#ha-ambient)" />

      {/* Açık ciltli referans sözlük / ansiklopedi */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Sert deri cilt kapağı */}
          <path
            d="M58 84 L188 92 Q202 98 216 92 L346 84 C351 84, 355 88, 355 93 L355 220 C355 225, 351 229, 346 229 L218 225 Q202 233 186 225 L58 229 C53 229, 49 225, 49 220 L49 93 C49 88, 53 84, 58 84 Z"
            fill="url(#ha-royal)"
          />
          {/* Altın varak köşe işlemeleri */}
          <path d="M53 96 L53 88 L62 88 M351 96 L351 88 L342 88 M53 216 L53 224 L62 224 M351 216 L351 224 L342 224" fill="none" stroke="url(#ha-gold)" strokeWidth="1.6" />

          {/* Sayfa bloğu kalınlığı (alt ve yan katmanlar) */}
          <path d="M60 207 C106 198, 158 200, 202 216 C246 200, 298 198, 344 207 L340 221 C296 213, 246 215, 202 226 C158 215, 108 213, 64 221 Z" fill="url(#ha-page-edge)" />
          <path d="M65 213 C110 205, 158 207, 202 220 C246 207, 294 205, 339 213" fill="none" stroke="#9e947e" strokeWidth="0.9" />
          <path d="M60 80 L65 76 L65 207 L60 212 Z" fill="#d7cfbc" />
          <path d="M344 80 L339 76 L339 207 L344 212 Z" fill="#c9c0ab" />

          {/* Sol ve sağ kavisli kağıt sayfalar */}
          <path d="M65 76 C112 65, 162 69, 202 86 L202 216 C162 199, 112 196, 65 207 Z" fill="url(#ha-paper-l)" />
          <path d="M202 86 C242 69, 292 65, 339 76 L339 207 C292 196, 242 199, 202 216 Z" fill="url(#ha-paper-r)" />
          {/* Orta cilt oluğu çizgisi */}
          <line x1="202" y1="86" x2="202" y2="216" stroke="#9c937f" strokeWidth="1.1" />

          {/* Sol sayfa tipografisi ve küçük Venn şeması */}
          <rect x="82" y="88" width="44" height="5.5" rx="2" fill="#3c51b5" opacity="0.85" />
          <rect x="82" y="101" width="102" height="3.2" rx="1.5" fill="#4f5673" opacity="0.65" />
          <rect x="82" y="109" width="96" height="3.2" rx="1.5" fill="#4f5673" opacity="0.5" />
          <rect x="82" y="117" width="84" height="3.2" rx="1.5" fill="#4f5673" opacity="0.5" />

          <rect x="82" y="131" width="36" height="4.5" rx="1.8" fill="#232a4d" opacity="0.8" />
          <rect x="82" y="140" width="98" height="3" rx="1.5" fill="#4f5673" opacity="0.5" />
          <rect x="82" y="148" width="90" height="3" rx="1.5" fill="#4f5673" opacity="0.45" />

          {/* Basılı diyagram kutusu */}
          <rect x="82" y="160" width="102" height="34" rx="5" fill="#e9e3d3" opacity="0.7" />
          <circle cx="116" cy="177" r="10.5" fill="#4c63c9" fillOpacity="0.65" />
          <circle cx="129" cy="177" r="10.5" fill="#e0566a" fillOpacity="0.6" />
          <circle cx="122.5" cy="184" r="9.5" fill="#2b8a6c" fillOpacity="0.55" />
          <rect x="147" y="170" width="28" height="3" rx="1.5" fill="#3a415e" opacity="0.6" />
          <rect x="147" y="177" width="22" height="2.8" rx="1.4" fill="#3a415e" opacity="0.45" />

          {/* Sağ sayfa tipografisi */}
          <rect x="218" y="88" width="52" height="5.5" rx="2" fill="#b8253a" opacity="0.8" />
          <rect x="218" y="101" width="102" height="3.2" rx="1.5" fill="#4f5673" opacity="0.55" />
          <rect x="218" y="109" width="96" height="3.2" rx="1.5" fill="#4f5673" opacity="0.5" />
          <rect x="218" y="117" width="100" height="3.2" rx="1.5" fill="#4f5673" opacity="0.45" />
          <rect x="218" y="131" width="44" height="4.5" rx="1.8" fill="#232a4d" opacity="0.8" />
          <rect x="218" y="140" width="98" height="3.2" rx="1.5" fill="#4f5673" opacity="0.5" />
          <rect x="218" y="148" width="92" height="3.2" rx="1.5" fill="#4f5673" opacity="0.48" />
          <rect x="218" y="156" width="80" height="3.2" rx="1.5" fill="#4f5673" opacity="0.45" />
          <rect x="218" y="170" width="40" height="4.5" rx="1.8" fill="#232a4d" opacity="0.75" />
          <rect x="218" y="179" width="95" height="3" rx="1.5" fill="#4f5673" opacity="0.45" />
          <rect x="218" y="187" width="76" height="3" rx="1.5" fill="#4f5673" opacity="0.4" />

          {/* Bordo saten ayraç kurdelesi */}
          <path
            d="M199 88 C198 138, 191 196, 183 252 L193 243 L201 254 C206 198, 206 138, 205 88 Z"
            fill="url(#ha-crimson)"
          />
        </g>
      </F>

      {/* Pirinç çerçeveli, ceviz saplı optik büyüteç */}
      <F d={0.7}>
        <g>
          {/* Sayfa üzerindeki yumuşak mercek gölgesi */}
          <ellipse cx="274" cy="158" rx="43" ry="39" fill="#231d14" fillOpacity="0.18" />

          <clipPath id="ha-lens-clip">
            <circle cx="280" cy="146" r="37" />
          </clipPath>

          {/* Mercek içinde büyütülmüş sözlük maddesi */}
          <g clipPath="url(#ha-lens-clip)">
            <rect x="240" y="106" width="82" height="82" fill="#fdfbf5" />
            <rect x="248" y="120" width="66" height="14" rx="4" fill="#dfe6fc" />
            <rect x="253" y="124" width="44" height="6" rx="2.5" fill="#2c3e99" />
            <rect x="250" y="141" width="62" height="4.8" rx="2" fill="#232a4d" opacity="0.85" />
            <rect x="250" y="151" width="58" height="4.8" rx="2" fill="#232a4d" opacity="0.72" />
            <rect x="250" y="161" width="48" height="4.8" rx="2" fill="#232a4d" opacity="0.6" />
          </g>

          {/* Optik cam kırılması ve parlama yansıması */}
          <circle cx="280" cy="146" r="37" fill="url(#ha-glass)" />
          <path d="M254 126 C264 114, 286 112, 300 120 C284 118, 266 124, 255 138 Z" fill="#ffffff" fillOpacity="0.55" />
          <path d="M258 167 L299 126" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="6" strokeLinecap="round" />

          {/* Sap ve pirinç bilezik */}
          <g transform="translate(308 174) rotate(43)" filter="url(#ha-shadow-sm)">
            <rect x="-6.5" y="0" width="13" height="14" rx="2" fill="url(#ha-gold-v)" />
            <rect x="-7.5" y="13" width="15" height="62" rx="6.5" fill="url(#ha-walnut)" />
            <rect x="-2.5" y="16" width="3" height="54" rx="1.5" fill="#ffffff" fillOpacity="0.16" />
            <rect x="-6.5" y="70" width="13" height="7" rx="3" fill="url(#ha-gold-v)" />
          </g>

          {/* Pirinç mercek kasnağı */}
          <circle cx="280" cy="146" r="39.5" fill="none" stroke="url(#ha-gold)" strokeWidth="6.5" filter="url(#ha-shadow-sm)" />
          <circle cx="280" cy="146" r="36.2" fill="none" stroke="#5e3e08" strokeOpacity="0.55" strokeWidth="1.2" />
        </g>
      </F>

      {/* Sol altta klasik lake dolma kalem */}
      <F d={1.3}>
        <g transform="translate(88 248) rotate(-24)" filter="url(#ha-shadow-sm)">
          {/* Altın uç (nib) */}
          <path d="M-46 0 L-28 -5.5 L-24 0 L-28 5.5 Z" fill="url(#ha-gold)" />
          <line x1="-46" y1="0" x2="-33" y2="0" stroke="#4a3005" strokeWidth="0.9" />
          <circle cx="-33" cy="0" r="1.2" fill="#232a4d" />
          {/* Tutma gövdesi ve hazne */}
          <rect x="-25" y="-5.5" width="16" height="11" rx="2" fill="#171c33" />
          <rect x="-10" y="-6" width="3.5" height="12" fill="url(#ha-gold-v)" />
          <rect x="-6.5" y="-6.5" width="76" height="13" rx="6" fill="#1f2952" />
          <rect x="-3" y="-4" width="66" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.24" />
          {/* Altın klips */}
          <rect x="28" y="-8" width="32" height="2.5" rx="1.2" fill="url(#ha-gold)" />
          <circle cx="28" cy="-6.8" r="2" fill="url(#ha-gold)" />
        </g>
      </F>
    </>
  ),

  /* 2. ANLAMAK: Ceviz sekreterlik ve gelişim raporu, gerçekçi stetoskop, yaşamsal nabız ekranı ve Montessori gelişim halkaları */
  anlamak: (
    <>
      <ellipse cx="212" cy="152" rx="180" ry="125" fill="url(#ha-ambient)" />

      {/* Merkez: Ceviz ahşap sekreterlik (clipboard), yaygınlık grafiği ve 5 gelişim alanı şeması */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Ceviz ahşap tabla */}
          <rect x="128" y="46" width="158" height="202" rx="12" fill="url(#ha-walnut)" stroke="#9e643c" strokeOpacity="0.45" strokeWidth="1.2" />
          {/* Alttaki hafif açılı ikinci kağıt katmanı */}
          <rect x="140" y="60" width="136" height="176" rx="4" fill="#ddd5c3" transform="rotate(1.4 208 148)" />
          {/* Üstteki ana rapor sayfası */}
          <rect x="138" y="58" width="138" height="176" rx="4" fill="url(#ha-paper-l)" />

          {/* Metal kıskaç gölgesi ve fırçalanmış çelik sekreterlik klipsi */}
          <rect x="173" y="61" width="68" height="5" rx="2" fill="#181d33" fillOpacity="0.18" />
          <path d="M195 42 V35 C195 30, 219 30, 219 35 V42" fill="none" stroke="url(#ha-silver)" strokeWidth="3.2" />
          <path d="M177 45 C177 41, 181 39, 186 39 H228 C233 39, 237 41, 237 45 L241 61 H173 Z" fill="url(#ha-silver)" />
          <rect x="180" y="44" width="54" height="3" rx="1.5" fill="#ffffff" fillOpacity="0.55" />
          <circle cx="183" cy="53" r="2" fill="#5e6882" />
          <circle cx="231" cy="53" r="2" fill="#5e6882" />

          {/* Rapor başlığı */}
          <rect x="152" y="73" width="12" height="12" rx="3" fill="url(#ha-royal)" />
          <rect x="169" y="74" width="68" height="4.5" rx="2" fill="#232a4d" opacity="0.85" />
          <rect x="169" y="81.5" width="46" height="3" rx="1.5" fill="#5a6180" opacity="0.6" />

          {/* Yaygınlık ve veri sütun grafiği kutusu */}
          <rect x="152" y="93" width="110" height="52" rx="6" fill="#ebe5d6" opacity="0.85" />
          <line x1="160" y1="135" x2="254" y2="135" stroke="#b5ad9c" strokeWidth="1.1" />
          <rect x="165" y="117" width="10" height="18" rx="2" fill="#4c63c9" />
          <rect x="180" y="106" width="10" height="29" rx="2" fill="#3db595" />
          <rect x="195" y="112" width="10" height="23" rx="2" fill="#e5856b" />
          <rect x="210" y="101" width="10" height="34" rx="2" fill="#846ee0" />
          <rect x="227" y="107" width="22" height="3.2" rx="1.5" fill="#3c4463" opacity="0.65" />
          <rect x="227" y="114" width="17" height="3" rx="1.5" fill="#3c4463" opacity="0.45" />
          <rect x="227" y="121" width="20" height="3" rx="1.5" fill="#3c4463" opacity="0.45" />

          {/* Alt bölüm: 5 Gelişim Alanı bütüncül etkileşim şeması */}
          <circle cx="207" cy="186" r="24" fill="none" stroke="#9aa4c7" strokeWidth="1.3" strokeDasharray="3 3" />
          {[
            { x: 207, y: 162, c: "#4c63c9" },
            { x: 230, y: 178, c: "#3db595" },
            { x: 221, y: 205, c: "#e6a82e" },
            { x: 193, y: 205, c: "#9c6ade" },
            { x: 184, y: 178, c: "#e0566a" },
          ].map((n, i) => (
            <g key={i}>
              <line x1="207" y1="186" x2={n.x} y2={n.y} stroke="#8f99bd" strokeWidth="1.4" />
              <circle cx={n.x} cy={n.y} r="6.2" fill={n.c} />
              <circle cx={n.x} cy={n.y} r="2.3" fill="#ffffff" />
            </g>
          ))}
          <circle cx="207" cy="186" r="8.5" fill="#232f63" />
          <circle cx="207" cy="186" r="3.2" fill="#ffffff" />

          <rect x="156" y="220" width="102" height="3" rx="1.5" fill="#4f5673" opacity="0.45" />
        </g>
      </F>

      {/* Sol: Gerçekçi paslanmaz çelik ve bordo tıbbi stetoskop */}
      <F d={0.7}>
        <g filter="url(#ha-shadow)">
          {/* Metal kulaklık boruları (binaurals) */}
          <path d="M50 62 C38 90, 44 120, 68 139" fill="none" stroke="url(#ha-silver)" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M94 62 C106 90, 100 120, 76 139" fill="none" stroke="url(#ha-silver)" strokeWidth="4.2" strokeLinecap="round" />
          {/* Yumuşak silikon kulak uçları */}
          <ellipse cx="53" cy="59" rx="5.5" ry="3.6" transform="rotate(-24 53 59)" fill="#181d33" />
          <ellipse cx="91" cy="59" rx="5.5" ry="3.6" transform="rotate(24 91 59)" fill="#181d33" />
          {/* Y-bağlantı çelik bileziği */}
          <rect x="67" y="135" width="10" height="11" rx="3" fill="url(#ha-silver)" />

          {/* 3 katmanlı silindirik esnek akustik hortum */}
          <path
            d="M72 145 C72 184, 34 206, 48 238 C60 264, 102 258, 113 226"
            fill="none"
            stroke="#7d1424"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M72 145 C72 184, 34 206, 48 238 C60 264, 102 258, 113 226"
            fill="none"
            stroke="#cf2e46"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M72 145 C72 184, 34 206, 48 238 C60 264, 102 258, 113 226"
            fill="none"
            stroke="#ff9aa8"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* Çelik diyafram tamburu (chestpiece) */}
          <g transform="translate(116 216)">
            <rect x="-6" y="6" width="8" height="12" rx="2" transform="rotate(24)" fill="url(#ha-silver)" />
            <circle r="21" fill="url(#ha-silver)" />
            <circle r="16.8" fill="#232a4a" />
            <circle r="13.8" fill="#eef2fc" />
            <path d="M-9 -9 L9 9" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="3.5" strokeLinecap="round" />
            <circle r="5.2" fill="url(#ha-silver)" stroke="#8b95ad" strokeWidth="0.8" />
          </g>
        </g>
      </F>

      {/* Sağ üst: Sağlık ve yaşamsal gelişim nabız monitörü kartı */}
      <F d={1.1}>
        <g transform="translate(292 46)" filter="url(#ha-shadow-sm)">
          <rect width="104" height="74" rx="15" fill="url(#ha-card-dark)" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1.2" />
          {/* Kalp rozeti */}
          <circle cx="23" cy="22" r="10" fill="#e0566a" fillOpacity="0.22" />
          <path
            d="M23 28 L17.2 22.4 C14.8 20, 16.5 15.8, 19.8 16.2 C21.3 16.4, 22.4 17.3, 23 18.3 C23.6 17.3, 24.7 16.4, 26.2 16.2 C29.5 15.8, 31.2 20, 28.8 22.4 Z"
            fill="url(#ha-crimson)"
          />
          <rect x="39" y="17" width="46" height="4" rx="2" fill="#ffffff" opacity="0.82" />
          <rect x="39" y="24" width="30" height="3" rx="1.5" fill="#93d3be" opacity="0.75" />
          {/* Parlak EKG dalga formu */}
          <path d="M14 52 H32 L37 42 L43 61 L50 37 L56 55 L61 48 L66 52 H90" fill="none" stroke="#5ce0b8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </F>

      {/* Sağ alt: 3B ahşap Montessori gelişim kulesi (bilişsel ve motor gelişim) */}
      <F d={1.5}>
        <g transform="translate(342 238)" filter="url(#ha-shadow)">
          {/* Meşe ahşap taban ve dikey çubuk */}
          <ellipse cx="0" cy="10" rx="44" ry="9" fill="#7d492a" />
          <rect x="-44" y="3" width="88" height="7" fill="url(#ha-oak)" />
          <ellipse cx="0" cy="3" rx="44" ry="8.5" fill="#e8b37b" />
          <rect x="-5" y="-76" width="10" height="78" rx="4" fill="url(#ha-oak)" />

          {/* Üst üste dizilmiş 3B renkli ahşap gelişim halkaları */}
          {[
            { y: -6, w: 37, c1: "#5c76e8", c2: "#2d409e" },
            { y: -22, w: 31, c1: "#49bf9c", c2: "#237a61" },
            { y: -38, w: 25, c1: "#f5cc5c", c2: "#b88714" },
            { y: -53, w: 19, c1: "#eb6a7d", c2: "#a8283c" },
          ].map((ring, idx) => (
            <g key={idx} transform={`translate(0 ${ring.y})`}>
              <rect x={-ring.w} y="-8" width={ring.w * 2} height="15" rx="7.5" fill={ring.c1} />
              <path
                d={`M${-ring.w} 0 C${-ring.w} 5, ${ring.w} 5, ${ring.w} 0 V1 C${ring.w} 7.5, ${-ring.w} 7.5, ${-ring.w} 1 Z`}
                fill={ring.c2}
                fillOpacity="0.45"
              />
              <rect x={-ring.w + 6} y="-5.5" width={ring.w * 0.65} height="3.2" rx="1.6" fill="#ffffff" fillOpacity="0.38" />
            </g>
          ))}

          {/* En üstteki ahşap küre başlık */}
          <circle cx="0" cy="-73" r="11" fill="url(#ha-oak)" />
          <circle cx="-3.5" cy="-76.5" r="3" fill="#ffffff" fillOpacity="0.35" />
        </g>
      </F>
    </>
  ),

  /* 3. EĞİTİM: Meşe çerçeveli sınıf tahtası, ciltli ders kitapları + kep, kurşun kalem ve elma */
  egitim: (
    <>
      <ellipse cx="210" cy="152" rx="180" ry="125" fill="url(#ha-ambient)" />

      {/* Meşe çerçeveli yeşil sınıf tahtası */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Ahşap dış çerçeve */}
          <rect x="86" y="38" width="232" height="146" rx="8" fill="url(#ha-oak)" />
          {/* İç gölge ve arduvaz yeşil tahta yüzeyi */}
          <rect x="96" y="48" width="212" height="126" rx="3" fill="url(#ha-slate-board)" stroke="#0d1f1a" strokeWidth="1.5" />
          {/* Hafif tebeşir tozu bulutu */}
          <ellipse cx="198" cy="108" rx="76" ry="38" fill="#ffffff" fillOpacity="0.045" filter="url(#ha-glow-blur)" />

          {/* Tahta üstündeki gerçekçi tebeşir ders çizimleri (BEP akışı & geometri) */}
          <g stroke="#edf5f0" strokeOpacity="0.72" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <rect x="114" y="66" width="46" height="24" rx="3" strokeWidth="1.7" />
            <path d="M122 75 H150 M122 82 H142" strokeWidth="1.5" />
            <path d="M164 78 H182 M178 74 L183 78 L178 82" strokeWidth="1.7" />
            <rect x="188" y="66" width="48" height="24" rx="3" strokeWidth="1.7" stroke="#f6e39c" strokeOpacity="0.82" />
            <path d="M196 75 H226 M196 82 H218" strokeWidth="1.5" stroke="#f6e39c" strokeOpacity="0.82" />

            {/* Alt kontrol listesi */}
            <path d="M116 112 L120 116 L128 107" stroke="#9be0c6" strokeWidth="2.1" />
            <line x1="136" y1="113" x2="202" y2="113" strokeWidth="1.8" />
            <path d="M116 130 L120 134 L128 125" stroke="#9be0c6" strokeWidth="2.1" />
            <line x1="136" y1="131" x2="190" y2="131" strokeWidth="1.8" />
            <path d="M116 148 L120 152 L128 143" stroke="#9be0c6" strokeWidth="2.1" />
            <line x1="136" y1="149" x2="212" y2="149" strokeWidth="1.8" />

            {/* Sağda geometrik çizim */}
            <circle cx="268" cy="108" r="19" strokeWidth="1.6" strokeDasharray="3 3" />
            <path d="M250 148 L268 114 L286 148 Z" stroke="#f6c5ad" strokeOpacity="0.8" strokeWidth="1.7" />
          </g>

          {/* Alt ahşap tebeşirlik rafı, silgi ve tebeşirler */}
          <rect x="78" y="180" width="248" height="10" rx="3" fill="url(#ha-oak)" />
          <rect x="78" y="180" width="248" height="2.2" rx="1" fill="#f7cfa0" fillOpacity="0.45" />
          {/* Keçeli tahta silgisi */}
          <rect x="250" y="170" width="32" height="6" rx="1.5" fill="url(#ha-walnut)" />
          <rect x="250" y="176" width="32" height="4.5" fill="#2b303d" />
          {/* Tebeşirler */}
          <rect x="196" y="176.5" width="20" height="3.8" rx="1.6" fill="#f5f7fa" />
          <rect x="222" y="176.5" width="16" height="3.8" rx="1.6" fill="#f6de8c" />
        </g>
      </F>

      {/* Sol ön: Üst üste ciltli kitaplar ve akademik mezuniyet kepi */}
      <F d={0.8}>
        <g transform="translate(26 176)" filter="url(#ha-shadow)">
          {/* Alt kitap (lacivert cilt) */}
          <path d="M8 62 H120 C124 62, 126 65, 126 69 V78 C126 82, 124 85, 120 85 H8 C3 85, 0 80, 0 73.5 C0 67, 3 62, 8 62 Z" fill="url(#ha-royal)" />
          <rect x="12" y="65.5" width="111" height="16" rx="2" fill="url(#ha-page-edge)" />
          <line x1="15" y1="71" x2="121" y2="71" stroke="#b5ab93" strokeWidth="0.9" />
          <line x1="15" y1="76" x2="121" y2="76" stroke="#b5ab93" strokeWidth="0.9" />

          {/* Üst kitap (bordo cilt) */}
          <path d="M16 40 H114 C118 40, 120 43, 120 47 V56 C120 60, 118 62, 114 62 H16 C11 62, 8 57, 8 51 C8 45, 11 40, 16 40 Z" fill="url(#ha-crimson)" />
          <rect x="20" y="43.5" width="97" height="15" rx="2" fill="#f5efe2" />
          <rect x="13" y="40" width="3" height="22" fill="url(#ha-gold-v)" opacity="0.8" />

          {/* 3B Mezuniyet Kepi (Mortarboard) */}
          <g transform="translate(64 20)">
            {/* Alt başlık (skullcap) */}
            <path d="M-24 4 V16 C-24 23, 24 23, 24 16 V4 Z" fill="#1b2242" />
            <path d="M-24 16 C-24 23, 24 23, 24 16" fill="none" stroke="#4a578f" strokeWidth="1.2" />
            {/* Üst eşkenar dörtgen tabla + kalınlık */}
            <path d="M-46 2 L0 18 L46 2 L46 5 L0 21 L-46 5 Z" fill="#12172e" />
            <path d="M0 -14 L46 2 L0 18 L-46 2 Z" fill="#27315c" stroke="#4e5c96" strokeWidth="0.9" />
            {/* Altın düğme ve ipek püskül */}
            <ellipse cx="0" cy="2" rx="3.5" ry="2" fill="url(#ha-gold)" />
            <path d="M0 2 Q18 7 29 14 V31" fill="none" stroke="url(#ha-gold)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M26 31 H32 L33.5 39 H24.5 Z" fill="url(#ha-gold)" />
          </g>
        </g>
      </F>

      {/* Sağ ön: Altıgen ahşap kurşun kalem ve parlak kırmızı elma */}
      <F d={1.4}>
        <g>
          {/* Altıgen kurşun kalem */}
          <g transform="translate(348 118) rotate(26)" filter="url(#ha-shadow-sm)">
            {/* Silgi */}
            <path d="M-8 -58 C-8 -63, 8 -63, 8 -58 V-48 H-8 Z" fill="#e58796" />
            {/* Metal bilezik (ferrule) */}
            <rect x="-8.2" y="-49" width="16.4" height="13" rx="1" fill="url(#ha-silver)" />
            <line x1="-8" y1="-45" x2="8" y2="-45" stroke="#68728a" strokeWidth="1" />
            <line x1="-8" y1="-40" x2="8" y2="-40" stroke="#68728a" strokeWidth="1" />
            {/* Üç yüzeyli altıgen sarı gövde */}
            <rect x="-8" y="-36" width="5.4" height="84" fill="#fbe172" />
            <rect x="-2.6" y="-36" width="5.2" height="84" fill="#eab836" />
            <rect x="2.6" y="-36" width="5.4" height="84" fill="#c29018" />
            {/* Açılmış sedir ahşap uç ve grafit kurşun */}
            <path d="M-8 48 Q-5.3 51 -2.6 48 Q0 51 2.6 48 Q5.3 51 8 48 L0 72 Z" fill="#e7be92" />
            <path d="M0 48 L8 48 L0 72 Z" fill="#c79768" fillOpacity="0.55" />
            <path d="M-3.1 62.5 L3.1 62.5 L0 72 Z" fill="#262a38" />
          </g>

          {/* Gerçekçi 3B kırmızı elma */}
          <g transform="translate(342 232)" filter="url(#ha-shadow-sm)">
            <path
              d="M0 -21 C-13 -28, -29 -18, -27 2 C-25 19, -13 29, -3 26 C0 25, 0 25, 3 26 C13 29, 25 19, 27 2 C29 -18, 13 -28, 0 -21 Z"
              fill="url(#ha-apple)"
            />
            {/* Sap çukuru gölgesi */}
            <path d="M-8 -20 Q0 -15 8 -20" fill="none" stroke="#4f070f" strokeOpacity="0.6" strokeWidth="2.2" strokeLinecap="round" />
            {/* Ahşap sap ve damarlı yaprak */}
            <path d="M0 -18 C0 -25, 3 -30, 6 -33" fill="none" stroke="#5e3a1e" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M2 -25 C10 -33, 22 -31, 24 -22 C16 -18, 7 -19, 2 -25 Z" fill="#43a876" />
            <path d="M3 -25 Q13 -25 22 -22.5" fill="none" stroke="#9be3be" strokeWidth="1" strokeLinecap="round" />
            {/* Parlak pencere yansıması */}
            <path d="M-17 -12 C-15 -18, -9 -21, -5 -19 C-9 -16, -13 -11, -14 -4 C-16 -5, -18 -8, -17 -12 Z" fill="#ffffff" fillOpacity="0.48" />
          </g>
        </g>
      </F>
    </>
  ),

  /* 4. AİLELER: Sıcak mimari ev, katmanlı bahçe ağacı, güneş-bulut ve gerçekçi aile portresi */
  aileler: (
    <>
      <ellipse cx="212" cy="154" rx="180" ry="125" fill="url(#ha-ambient)" />

      {/* Sol üstte bulutun arkasından parlayan sıcak güneş */}
      <F d={1.6}>
        <circle cx="84" cy="48" r="26" fill="#ffd97d" fillOpacity="0.26" filter="url(#ha-glow-blur)" />
        <circle cx="84" cy="48" r="14" fill="#ffe188" />
        <g filter="url(#ha-shadow-sm)">
          <path
            d="M36 78 H84 A10 10 0 0 0 86 58 A14 14 0 0 0 60 52 A11 11 0 0 0 40 60 A9 9 0 0 0 36 78 Z"
            fill="#eef2fc"
            fillOpacity="0.94"
          />
        </g>
      </F>

      {/* Ev ve ağacın oturduğu bahçe çimi zemini */}
      <F>
        <ellipse cx="238" cy="216" rx="146" ry="10" fill="#2c7a5f" fillOpacity="0.55" />
      </F>

      {/* Mimari sıcak aile evi */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Tuğla baca */}
          <rect x="254" y="54" width="18" height="36" rx="2" fill="#9c412f" />
          <rect x="251" y="51" width="24" height="5" rx="1.5" fill="#702b1e" />

          {/* Evin taş/sıva cephesi */}
          <rect x="118" y="118" width="176" height="94" rx="3" fill="url(#ha-stucco)" />
          {/* Çatı saçağı gölgesi */}
          <path d="M118 118 H294 V127 H118 Z" fill="#8c7f6a" fillOpacity="0.45" />
          {/* Alt taş subasman */}
          <rect x="115" y="202" width="182" height="12" rx="2" fill="#b8afa0" />

          {/* Kiremit çatı ve alınlık */}
          <path d="M98 124 L206 46 L314 124 Z" fill="url(#ha-roof)" />
          <path d="M103 124 L206 50 L309 124" fill="none" stroke="#f7efe3" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Kiremit doku çizgileri */}
          <path d="M142 94 H270 M126 108 H286" stroke="#782919" strokeOpacity="0.32" strokeWidth="1.4" strokeDasharray="8 6" />

          {/* Çatı katı yuvarlak penceresi */}
          <circle cx="206" cy="92" r="11" fill="#ffe194" stroke="#f7efe3" strokeWidth="3" />
          <path d="M195 92 H217 M206 81 V103" stroke="#8c6d46" strokeWidth="1.4" />

          {/* Sol ve sağ sıcak ışıklı pencereler + çiçeklikler */}
          {[136, 244].map((wx) => (
            <g key={wx} transform={`translate(${wx} 138)`}>
              <rect width="34" height="36" rx="3" fill="#ffdf8e" stroke="#7c5634" strokeWidth="2.4" />
              <rect x="3" y="3" width="28" height="14" fill="#fff3c4" fillOpacity="0.65" />
              <path d="M17 0 V36 M0 18 H34" stroke="#7c5634" strokeWidth="2" />
              {/* Pencere denizliği ve çiçeklik */}
              <rect x="-3" y="35" width="40" height="5" rx="1.5" fill="#9c6334" />
              <circle cx="7" cy="34" r="3.5" fill="#3f9e74" />
              <circle cx="17" cy="33" r="4" fill="#52b788" />
              <circle cx="27" cy="34" r="3.5" fill="#3f9e74" />
              <circle cx="12" cy="33" r="2" fill="#e85d75" />
              <circle cx="22" cy="33" r="2" fill="#f4a261" />
            </g>
          ))}

          {/* Ahşap giriş kapısı ve basamak */}
          <path d="M189 212 V154 A17 17 0 0 1 223 154 V212 Z" fill="url(#ha-walnut)" stroke="#f7efe3" strokeWidth="2.5" />
          <path d="M193 154 A13 13 0 0 1 219 154 Z" fill="#ffe49e" />
          <rect x="195" y="160" width="10" height="18" rx="1.5" fill="#361b0d" fillOpacity="0.45" />
          <rect x="207" y="160" width="10" height="18" rx="1.5" fill="#361b0d" fillOpacity="0.45" />
          <circle cx="216" cy="184" r="2.1" fill="url(#ha-gold)" />
          <rect x="182" y="210" width="48" height="6" rx="2" fill="#d8d0c1" />
        </g>
      </F>

      {/* Sağda çok katmanlı bahçe ağacı */}
      <F d={1.0}>
        <g filter="url(#ha-shadow-sm)">
          <path d="M350 216 L352 158 L342 144 M356 164 L367 148 M358 216 L356 158" stroke="#5e3a20" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="338" cy="142" r="20" fill="#23634d" />
          <circle cx="370" cy="144" r="19" fill="#287057" />
          <circle cx="354" cy="124" r="24" fill="#3a9674" />
          <circle cx="348" cy="118" r="15" fill="#63be98" fillOpacity="0.7" />
        </g>
      </F>

      {/* Ön planda gerçekçi oranlı aile bireyleri (baba, anne ve çocuk) */}
      <F d={0.5}>
        <g filter="url(#ha-shadow)">
          <RealisticPerson
            x={158}
            y={278}
            scale={0.96}
            skin="url(#ha-skin-2)"
            hairColor="#2b1e19"
            hairStyle="short-part"
            coatColor="#3d5499"
            shirtColor="#f3f5fc"
          />
          <RealisticPerson
            x={256}
            y={278}
            scale={0.94}
            skin="url(#ha-skin-1)"
            hairColor="#592e20"
            hairStyle="wavy-long"
            coatColor="#9c6ade"
            shirtColor="#fdf7f2"
          />
          <RealisticPerson
            x={207}
            y={278}
            scale={0.76}
            skin="url(#ha-skin-3)"
            hairColor="#38251c"
            hairStyle="child"
            coatColor="#40a887"
            shirtColor="#fff3c4"
          />
          <rect x="114" y="277" width="186" height="5" rx="2.5" fill="#4f5f9e" fillOpacity="0.5" />
        </g>
      </F>
    </>
  ),

  /* 5. TÜRKİYE: Dalgalanan Türk bayrağı, resmî mevzuat belgesi, pirinç terazi, kamu binası ve konumlar */
  turkiye: (
    <>
      <ellipse cx="212" cy="150" rx="180" ry="125" fill="url(#ha-ambient)" />

      {/* Merkez: Resmî mevzuat klasörü, kıvrık köşeli belge ve kabartma mühür */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Deri klasör altlığı */}
          <rect x="136" y="46" width="142" height="186" rx="10" fill="#232f63" stroke="url(#ha-gold)" strokeOpacity="0.5" strokeWidth="1.4" />
          {/* Belge sayfası (sağ üst köşesi kıvrık) */}
          <path d="M146 56 H248 L268 76 V220 H146 Z" fill="url(#ha-paper-l)" />
          <path d="M248 56 V76 H268 Z" fill="#d4ccb8" />
          {/* Üst kırmızı resmî başlık şeridi */}
          <rect x="160" y="68" width="66" height="8" rx="3" fill="url(#ha-crimson)" />
          <rect x="160" y="84" width="92" height="4" rx="2" fill="#232a4d" opacity="0.82" />
          <rect x="160" y="96" width="94" height="3.2" rx="1.5" fill="#4f5673" opacity="0.6" />
          <rect x="160" y="105" width="88" height="3.2" rx="1.5" fill="#4f5673" opacity="0.55" />
          <rect x="160" y="114" width="92" height="3.2" rx="1.5" fill="#4f5673" opacity="0.5" />

          <rect x="160" y="129" width="52" height="4" rx="2" fill="#3c51b5" opacity="0.85" />
          <rect x="160" y="139" width="92" height="3.2" rx="1.5" fill="#4f5673" opacity="0.55" />
          <rect x="160" y="148" width="84" height="3.2" rx="1.5" fill="#4f5673" opacity="0.5" />
          <rect x="160" y="157" width="76" height="3.2" rx="1.5" fill="#4f5673" opacity="0.45" />

          {/* Islak imza */}
          <path d="M162 196 C170 184, 174 199, 181 190 C186 184, 189 195, 198 189" fill="none" stroke="#2c3e99" strokeWidth="1.9" strokeLinecap="round" />

          {/* Kabartma kırmızı mum mühür ve kurdele uçları */}
          <path d="M236 196 L229 218 L236 213 L241 220 Z M244 196 L247 220 L252 213 L258 217 Z" fill="#9e182a" />
          <circle cx="241" cy="192" r="15" fill="url(#ha-crimson)" />
          <circle cx="241" cy="192" r="11.5" fill="none" stroke="url(#ha-gold)" strokeWidth="1.4" strokeDasharray="2.5 1.8" />
          <path d="M236 192 L239.8 195.8 L247 188" fill="none" stroke="#fff4c4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </F>

      {/* Sol üst: Dalgalanan gerçekçi Türk bayrağı */}
      <F d={0.5}>
        <g filter="url(#ha-shadow-sm)">
          {/* Çelik bayrak direği ve pirinç alem */}
          <rect x="38" y="38" width="4.2" height="86" rx="2" fill="url(#ha-silver)" />
          <circle cx="40.1" cy="35.5" r="3.5" fill="url(#ha-gold)" />
          {/* Kumaş dalgalı bayrak gövdesi */}
          <path
            d="M42 42 C64 36, 86 48, 114 41 L114 89 C86 96, 64 84, 42 90 Z"
            fill="url(#ha-flag-wave)"
          />
          {/* Ay-Yıldız */}
          <path
            d="M77 54.5 A11.5 11.5 0 1 0 77 75.5 A9.2 9.2 0 1 1 77 54.5 Z"
            fill="#ffffff"
          />
          <polygon
            points="88,60 89.7,63.7 93.7,64.2 90.7,66.9 91.5,70.9 88,68.9 84.5,70.9 85.3,66.9 82.3,64.2 86.3,63.7"
            fill="#ffffff"
            transform="rotate(-14 88 65.5)"
          />
        </g>
      </F>

      {/* Sol alt: Pirinç adalet ve mevzuat terazisi */}
      <F d={1.0}>
        <g transform="translate(74 146)" filter="url(#ha-shadow-sm)">
          {/* Ahşap-pirinç kaide */}
          <rect x="-26" y="100" width="52" height="7" rx="3" fill="url(#ha-walnut)" />
          <path d="M-18 100 C-16 93, 16 93, 18 100 Z" fill="url(#ha-gold)" />
          {/* Orta sütun */}
          <rect x="-3" y="12" width="6" height="84" rx="2" fill="url(#ha-gold-v)" />
          <circle cx="0" cy="10" r="5.5" fill="url(#ha-gold)" />
          {/* Kavisli terazi kolu */}
          <path d="M-40 18 C-24 12, -10 15, 0 12 C10 15, 24 12, 40 18" fill="none" stroke="url(#ha-gold)" strokeWidth="4" strokeLinecap="round" />
          {/* Sol ve sağ kefeler */}
          {[-38, 38].map((bx) => (
            <g key={bx} transform={`translate(${bx} 18)`}>
              <line x1="0" y1="0" x2="-13" y2="34" stroke="#e9c86b" strokeWidth="1.2" />
              <line x1="0" y1="0" x2="0" y2="34" stroke="#e9c86b" strokeWidth="1.1" />
              <line x1="0" y1="0" x2="13" y2="34" stroke="#e9c86b" strokeWidth="1.2" />
              <path d="M-16 34 H16 C14 43, -14 43, -16 34 Z" fill="url(#ha-gold)" />
            </g>
          ))}
        </g>
      </F>

      {/* Sağ: Taş sütunlu kamu / bakanlık binası ve 3B konum işaretleri */}
      <F d={1.5}>
        <g filter="url(#ha-shadow-sm)">
          {/* Klasik taş alınlık ve sütunlar */}
          <g transform="translate(296 42)">
            <rect x="6" y="28" width="84" height="44" fill="#171d38" />
            <path d="M0 26 L48 0 L96 26 Z" fill="url(#ha-stucco)" />
            <path d="M9 23 L48 4.5 L87 23 Z" fill="#cfc6b4" />
            <rect x="2" y="25" width="92" height="6" rx="1.5" fill="#e6decb" />
            {[12, 33, 55, 76].map((cx) => (
              <g key={cx} transform={`translate(${cx} 31)`}>
                <rect x="-2" y="0" width="12" height="3.5" rx="1" fill="#f3ede0" />
                <rect x="0" y="3.5" width="8" height="35" fill="url(#ha-stucco)" />
                <rect x="5" y="3.5" width="3" height="35" fill="#9c9382" fillOpacity="0.35" />
                <rect x="-2" y="38.5" width="12" height="3.5" rx="1" fill="#dfd7c5" />
              </g>
            ))}
            <rect x="0" y="73" width="96" height="5" rx="1.5" fill="#e6decb" />
            <rect x="-4" y="78" width="104" height="5" rx="1.5" fill="#cfc6b4" />
          </g>

          {/* Bağlantı rotası ve 3B parlak konum iğneleri */}
          <path d="M322 174 C346 186, 356 204, 344 228 C334 244, 316 248, 304 244" fill="none" stroke="#bcc8f6" strokeOpacity="0.5" strokeWidth="1.8" strokeDasharray="4 5" />
          {[
            { x: 322, y: 142, c1: "#68d8b5", c2: "#22785d" },
            { x: 364, y: 184, c1: "#ff9b82", c2: "#c44536" },
            { x: 306, y: 214, c1: "#8ca4ff", c2: "#3950b8" },
          ].map((pin, idx) => (
            <g key={idx} transform={`translate(${pin.x} ${pin.y})`}>
              <ellipse cx="0" cy="41" rx="8" ry="3" fill="#090c1c" fillOpacity="0.4" />
              <path
                d="M0 0 C-11 0, -19 8.5, -19 19 C-19 31, 0 41, 0 41 C0 41, 19 31, 19 19 C19 8.5, 11 0, 0 0 Z"
                fill={pin.c1}
              />
              <path
                d="M0 0 C11 0, 19 8.5, 19 19 C19 31, 0 41, 0 41 V0 Z"
                fill={pin.c2}
                fillOpacity="0.42"
              />
              <circle cx="0" cy="18.5" r="7" fill="#ffffff" />
              <circle cx="-5" cy="9" r="2.5" fill="#ffffff" fillOpacity="0.45" />
            </g>
          ))}
        </g>
      </F>
    </>
  ),

  /* 6. MEDYA: Sinema ekranı ve 35mm film şeridi, yönetmen klaketi, kulaklık ve ciltli kitap */
  medya: (
    <>
      <ellipse cx="212" cy="152" rx="180" ry="125" fill="url(#ha-ambient)" />

      {/* Arka planda kıvrılan 35mm film şeridi */}
      <F d={0.4}>
        <g opacity="0.82">
          <path d="M56 126 C110 42, 290 36, 376 112" fill="none" stroke="#14182e" strokeWidth="28" />
          <path d="M56 126 C110 42, 290 36, 376 112" fill="none" stroke="#637be3" strokeOpacity="0.35" strokeWidth="18" strokeDasharray="24 6" />
          <path d="M56 126 C110 42, 290 36, 376 112" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="24" strokeDasharray="2 7" />
        </g>
      </F>

      {/* Merkez: Sinema ekranı ve oynatıcı */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Alüminyum çerçeve */}
          <rect x="102" y="64" width="208" height="128" rx="14" fill="#181d36" stroke="#7d8ec9" strokeOpacity="0.45" strokeWidth="1.6" />
          {/* İç ekran görüntüsü */}
          <rect x="111" y="73" width="190" height="102" rx="8" fill="#232f63" />
          {/* Sinematik ışık ve sahne silüeti */}
          <ellipse cx="206" cy="116" rx="74" ry="38" fill="#6d84e3" fillOpacity="0.35" filter="url(#ha-glow-blur)" />
          <path d="M111 154 L156 126 L196 148 L248 118 L301 152 V175 H111 Z" fill="#161d40" fillOpacity="0.75" />
          {/* Cam ekran yansıması */}
          <path d="M111 73 H216 L166 175 H111 Z" fill="#ffffff" fillOpacity="0.05" />

          {/* Buzlu cam oynat düğmesi */}
          <circle cx="206" cy="122" r="23" fill="url(#ha-frosted)" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M200 111 L219 122 L200 133 Z" fill="#ffffff" />

          {/* Alt zaman çizgisi (scrubber) */}
          <rect x="122" y="181" width="168" height="3.5" rx="1.75" fill="#ffffff" fillOpacity="0.18" />
          <rect x="122" y="181" width="104" height="3.5" rx="1.75" fill="#e85d75" />
          <circle cx="226" cy="182.75" r="4.5" fill="#ffffff" />

          {/* Altın değerlendirme yıldızları */}
          {[0, 1, 2, 3, 4].map((i) => (
            <polygon
              key={i}
              points="0,-8 2.4,-2.6 8.2,-1.9 3.9,2.1 5,7.9 0,5 -5,7.9 -3.9,2.1 -8.2,-1.9 -2.4,-2.6"
              transform={`translate(${162 + i * 22} 210)`}
              fill={i < 4 ? "url(#ha-gold)" : "#353e6b"}
              stroke="#ebb948"
              strokeWidth="0.8"
            />
          ))}
        </g>
      </F>

      {/* Sol üst: Stüdyo kulaklık */}
      <F d={0.9}>
        <g transform="translate(24 38)" filter="url(#ha-shadow-sm)">
          <path d="M12 46 A28 28 0 0 1 68 46" fill="none" stroke="#1e2442" strokeWidth="7" strokeLinecap="round" />
          <path d="M15 44 A25 25 0 0 1 65 44" fill="none" stroke="#7f92d4" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          {/* Metal kızaklar */}
          <rect x="10" y="44" width="4" height="10" fill="url(#ha-silver)" />
          <rect x="66" y="44" width="4" height="10" fill="url(#ha-silver)" />
          {/* Kulak yastıkları ve dış kapaklar */}
          <rect x="4" y="48" width="14" height="28" rx="7" fill="url(#ha-royal)" />
          <rect x="14" y="50" width="6" height="24" rx="3" fill="#14182b" />
          <rect x="62" y="48" width="14" height="28" rx="7" fill="url(#ha-royal)" />
          <rect x="60" y="50" width="6" height="24" rx="3" fill="#14182b" />
        </g>
      </F>

      {/* Sol alt: 3B dik duran ciltli kitap */}
      <F d={1.4}>
        <g transform="translate(30 162)" filter="url(#ha-shadow)">
          {/* Arka kapak ve sayfa bloğu */}
          <path d="M16 8 L66 0 L74 4 L74 84 L24 94 L14 88 Z" fill="#f3ede0" />
          {/* Ön bordo kapak ve sırt */}
          <path d="M10 10 L18 14 L18 96 L10 90 Z" fill="#7d1424" />
          <path d="M18 14 L68 5 L68 88 L18 96 Z" fill="url(#ha-crimson)" />
          {/* Kapak üstü altın çerçeve ve başlık */}
          <path d="M25 21 L61 14.5 L61 80 L25 86.5 Z" fill="none" stroke="url(#ha-gold)" strokeOpacity="0.7" strokeWidth="1.2" />
          <rect x="30" y="29" width="25" height="4" rx="1.5" fill="url(#ha-gold)" transform="skewY(-10)" />
          <rect x="30" y="37" width="18" height="3" rx="1.5" fill="#fbd7dc" opacity="0.75" transform="skewY(-10)" />
        </g>
      </F>

      {/* Sağ alt: Sinema yönetmen klaketi */}
      <F d={1.2}>
        <g transform="translate(296 170)" filter="url(#ha-shadow)">
          {/* Alt yazı levhası */}
          <rect x="0" y="24" width="88" height="60" rx="5" fill="#191e33" stroke="#536091" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="10" y1="42" x2="78" y2="42" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.3" />
          <line x1="10" y1="58" x2="78" y2="58" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.3" />
          <line x1="38" y1="58" x2="38" y2="76" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.3" />
          <line x1="62" y1="58" x2="62" y2="76" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.3" />
          <rect x="12" y="32" width="28" height="4" rx="1.5" fill="#f4d985" opacity="0.85" />
          <rect x="12" y="48" width="44" height="3.5" rx="1.5" fill="#dce3f9" opacity="0.7" />

          {/* Sabit alt şerit */}
          <rect x="0" y="16" width="88" height="9" rx="2" fill="#232945" />
          {[10, 32, 54, 76].map((sx) => (
            <polygon key={sx} points={`${sx},16 ${sx + 10},16 ${sx + 5},25 ${sx - 5},25`} fill="#f4f6fb" />
          ))}

          {/* Açılır üst şakşak kolu */}
          <g transform="rotate(-11 4 16)">
            <rect x="0" y="6" width="88" height="10" rx="2" fill="#1c2138" />
            {[10, 32, 54, 76].map((sx) => (
              <polygon key={sx} points={`${sx - 5},6 ${sx + 5},6 ${sx + 10},16 ${sx},16`} fill="#f4f6fb" />
            ))}
          </g>

          {/* Metal menteşe plakası */}
          <path d="M0 10 L15 10 L8 27 L0 27 Z" fill="url(#ha-silver)" />
          <circle cx="4" cy="14" r="1.4" fill="#3a4159" />
          <circle cx="10" cy="14" r="1.4" fill="#3a4159" />
          <circle cx="4" cy="23" r="1.4" fill="#3a4159" />
        </g>
      </F>
    </>
  ),

  /* 7. OYUNLAR: Modern ergonomik oyun kolu, izometrik 3B zar, altın kupa ve madalyonlar */
  oyunlar: (
    <>
      <ellipse cx="212" cy="152" rx="180" ry="125" fill="url(#ha-ambient)" />

      {/* Merkez: Ergonomik kablosuz oyun kolu */}
      <F>
        <g filter="url(#ha-shadow)">
          {/* Üst tetik düğmeleri (L1 / R1) */}
          <path d="M130 104 C134 95, 154 94, 162 102 L158 110 H128 Z" fill="#2c355c" />
          <path d="M290 104 C286 95, 266 94, 258 102 L262 110 H292 Z" fill="#2c355c" />

          {/* Alt koyu dokulu kavrama kolları */}
          <path
            d="M118 132 L102 188 C97 208, 114 224, 132 214 L162 184 L258 184 L288 214 C306 224, 323 208, 318 188 L302 132 Z"
            fill="url(#ha-pad-grip)"
          />

          {/* Üst inci-gri ergonomik gövde kabuğu */}
          <path
            d="M142 102 H278 C298 102, 312 116, 314 138 L317 166 C318 178, 308 188, 297 183 L268 170 H152 L123 183 C112 188, 102 178, 103 166 L106 138 C108 116, 122 102, 142 102 Z"
            fill="url(#ha-pad-body)"
          />

          {/* Orta dokunmatik yüzey (touchpad) ve mavi LED ışık şeritleri */}
          <path d="M174 105 H246 L242 136 C241 140, 238 142, 234 142 H186 C182 142, 179 140, 178 136 Z" fill="#232b4d" />
          <line x1="173" y1="107" x2="177" y2="138" stroke="#5b8cff" strokeWidth="2" strokeLinecap="round" />
          <line x1="247" y1="107" x2="243" y2="138" stroke="#5b8cff" strokeWidth="2" strokeLinecap="round" />

          {/* Hoparlör delikleri ve orta düğme */}
          <circle cx="210" cy="153" r="4.5" fill="#232b4d" />
          <rect x="163" y="114" width="6" height="3" rx="1.5" fill="#637099" />
          <rect x="251" y="114" width="6" height="3" rx="1.5" fill="#637099" />

          {/* Sol yön tuşları (D-Pad) */}
          <g transform="translate(144 136)">
            <rect x="-5.5" y="-16" width="11" height="32" rx="3" fill="#252e52" />
            <rect x="-16" y="-5.5" width="32" height="11" rx="3" fill="#252e52" />
            <path d="M0 -12 L-3 -8 H3 Z M0 12 L-3 8 H3 Z M-12 0 L-8 -3 V3 Z M12 0 L8 -3 V3 Z" fill="#9aa7cf" />
          </g>

          {/* Sol ve sağ içbükey analog çubuklar */}
          {[178, 242].map((sx) => (
            <g key={sx} transform={`translate(${sx} 166)`}>
              <circle r="15.5" fill="#181e36" />
              <circle r="12.5" fill="#2b345c" stroke="#4c598a" strokeWidth="1.2" />
              <circle r="8.5" fill="#1e2545" />
            </g>
          ))}

          {/* Sağ aksiyon düğmeleri (parlak kubbeli) */}
          {[
            { cx: 276, cy: 121, c: "#3ec49d" },
            { cx: 291, cy: 136, c: "#eb576d" },
            { cx: 276, cy: 151, c: "#5b82f2" },
            { cx: 261, cy: 136, c: "#b57df2" },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.cx} ${b.cy})`}>
              <circle r="6.5" fill={b.c} />
              <circle cx="-1.8" cy="-2" r="2" fill="#ffffff" fillOpacity="0.55" />
            </g>
          ))}
        </g>
      </F>

      {/* Sol üst: İzometrik 3B yuvarlatılmış zar */}
      <F d={0.9}>
        <g transform="translate(64 74)" filter="url(#ha-shadow-sm)">
          {/* Üst yüzey */}
          <path d="M0 -30 L30 -14 L0 2 L-30 -14 Z" fill="#fcfbf7" />
          {/* Sol yüzey */}
          <path d="M-30 -14 L0 2 V36 L-30 20 Z" fill="#e5dfd2" />
          {/* Sağ yüzey */}
          <path d="M30 -14 L0 2 V36 L30 20 Z" fill="#cbc3b2" />
          {/* Zar noktaları (pips) */}
          <ellipse cx="0" cy="-14" rx="4.2" ry="2.6" fill="#be293d" />
          <ellipse cx="-20" cy="1" rx="2.8" ry="3.6" fill="#202747" />
          <ellipse cx="-15" cy="11" rx="2.8" ry="3.6" fill="#202747" />
          <ellipse cx="-10" cy="21" rx="2.8" ry="3.6" fill="#202747" />
          <ellipse cx="11" cy="7" rx="2.8" ry="3.6" fill="#202747" />
          <ellipse cx="20" cy="17" rx="2.8" ry="3.6" fill="#202747" />
        </g>
      </F>

      {/* Sağ alt: Parlak altın şampiyonluk kupası */}
      <F d={1.3}>
        <g transform="translate(352 178)" filter="url(#ha-shadow)">
          {/* Yan kulplar */}
          <path d="M-24 -22 C-38 -22, -38 2, -20 6" fill="none" stroke="url(#ha-gold)" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M24 -22 C38 -22, 38 2, 20 6" fill="none" stroke="url(#ha-gold)" strokeWidth="4.2" strokeLinecap="round" />
          {/* Kupa çanağı */}
          <path d="M-25 -28 H25 V-6 C25 11, 14 22, 0 22 C-14 22, -25 11, -25 -6 Z" fill="url(#ha-gold-v)" />
          <ellipse cx="0" cy="-28" rx="25" ry="5" fill="#b57e16" stroke="#fff3bd" strokeWidth="1" />
          {/* Dikey metal parlama */}
          <path d="M-11 -22 V8 C-8 11, -5 12, -4 12 V-22 Z" fill="#ffffff" fillOpacity="0.38" />
          {/* Gövde ayağı ve maun kaide */}
          <rect x="-4.5" y="21" width="9" height="17" fill="url(#ha-gold-v)" />
          <path d="M-16 38 H16 L19 43 H-19 Z" fill="url(#ha-gold)" />
          <path d="M-22 43 H22 L25 58 H-25 Z" fill="url(#ha-walnut)" />
          <rect x="-13" y="47.5" width="26" height="6" rx="1" fill="url(#ha-gold)" />
        </g>
      </F>

      {/* Sağ üst: Kabartma yıldızlı altın madalyonlar */}
      <F d={1.7}>
        <g filter="url(#ha-shadow-sm)">
          {[
            { x: 326, y: 66 },
            { x: 356, y: 52 },
          ].map((m, i) => (
            <g key={i} transform={`translate(${m.x} ${m.y})`}>
              <circle r="16" fill="url(#ha-gold)" />
              <circle r="12.2" fill="none" stroke="#8d5d0b" strokeOpacity="0.55" strokeWidth="1.3" />
              <polygon points="0,-7 2,-2.2 7.2,-1.6 3.3,1.8 4.4,6.9 0,4.3 -4.4,6.9 -3.3,1.8 -7.2,-1.6 -2,-2.2" fill="#fff4c4" />
            </g>
          ))}
        </g>
      </F>
    </>
  ),

  /* 8. HAKKIMIZDA: Dört kişilik üniversite ekibi, akademik kep & diploma, araştırma kartları ve Edison ampulü */
  hakkimizda: (
    <>
      <ellipse cx="212" cy="152" rx="185" ry="125" fill="url(#ha-ambient)" />

      {/* Üstte buzlu cam iş birliği ve araştırma not kartları */}
      <F d={0.9}>
        <g filter="url(#ha-shadow-sm)">
          <rect x="108" y="48" width="106" height="54" rx="13" fill="url(#ha-card-dark)" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1.2" />
          <circle cx="128" cy="67" r="7" fill="#5e79e6" fillOpacity="0.85" />
          <circle cx="136" cy="67" r="7" fill="#ee8768" fillOpacity="0.8" />
          <rect x="150" y="61" width="48" height="4.5" rx="2" fill="#ffffff" opacity="0.85" />
          <rect x="150" y="70" width="36" height="3.5" rx="1.75" fill="#bcc8f6" opacity="0.65" />
          <rect x="122" y="84" width="76" height="3.5" rx="1.75" fill="#93d3be" opacity="0.7" />

          <rect x="224" y="36" width="98" height="50" rx="13" fill="url(#ha-frosted)" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.2" />
          <rect x="238" y="50" width="58" height="4.5" rx="2" fill="#fff4c4" opacity="0.9" />
          <rect x="238" y="60" width="70" height="3.5" rx="1.75" fill="#ffffff" opacity="0.7" />
          <rect x="238" y="69" width="46" height="3.5" rx="1.75" fill="#ffffff" opacity="0.55" />
        </g>
      </F>

      {/* Sol üst: Akademik mezuniyet kepi ve kurdeleli diploma rulosu */}
      <F d={0.5}>
        <g transform="translate(54 68)" filter="url(#ha-shadow-sm)">
          <path d="M-20 4 V14 C-20 20, 20 20, 20 14 V4 Z" fill="#1b2242" />
          <path d="M0 -12 L38 2 L0 16 L-38 2 Z" fill="#2c386b" stroke="#6374b8" strokeWidth="0.9" />
          <ellipse cx="0" cy="2" rx="3" ry="1.8" fill="url(#ha-gold)" />
          <path d="M0 2 Q15 6 24 12 V26" fill="none" stroke="url(#ha-gold)" strokeWidth="2" strokeLinecap="round" />

          {/* Rulo diploma */}
          <g transform="translate(-4 36) rotate(-14)">
            <rect x="-26" y="-5.5" width="52" height="11" rx="5" fill="#f7f1e1" />
            <ellipse cx="25" cy="0" rx="2.8" ry="5.2" fill="#d4cab4" />
            <rect x="-4" y="-6" width="7" height="12" rx="1.5" fill="url(#ha-crimson)" />
          </g>
        </g>
      </F>

      {/* Sağda sıcak flamanlı cam fikir ampulü */}
      <F d={1.4}>
        <g transform="translate(362 108)" filter="url(#ha-shadow-sm)">
          <circle cx="0" cy="-4" r="32" fill="#ffd978" fillOpacity="0.24" filter="url(#ha-glow-blur)" />
          {/* Cam ampul haznesi */}
          <path
            d="M0 -28 C-14 -28, -23 -18, -23 -5 C-23 5, -14 11, -11 20 H11 C14 11, 23 5, 23 -5 C23 -18, 14 -28, 0 -28 Z"
            fill="#ffe596"
            fillOpacity="0.34"
            stroke="#fff4cc"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          {/* İç tungsten flaman parlaması */}
          <path d="M-5 19 L-6 2 M5 19 L6 2" stroke="#d9c69c" strokeWidth="1.1" />
          <path d="M-6 2 Q-3 -5 0 2 Q3 -5 6 2" fill="none" stroke="#fff7d6" strokeWidth="2" strokeLinecap="round" />
          {/* Cam yansıması */}
          <path d="M-15 -14 C-13 -20, -8 -23, -4 -22" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" />
          {/* Metal duy (screw base) */}
          <rect x="-10" y="20" width="20" height="11" rx="2.5" fill="url(#ha-silver)" />
          <line x1="-10" y1="24" x2="10" y2="24" stroke="#6c768f" strokeWidth="1.1" />
          <line x1="-10" y1="28" x2="10" y2="28" stroke="#6c768f" strokeWidth="1.1" />
          <path d="M-6 31 H6 L3.5 35 H-3.5 Z" fill="#23283d" />
        </g>
      </F>

      {/* Ön planda Grup 8 dört kişilik üniversite ekibi */}
      <F>
        <g filter="url(#ha-shadow)">
          <RealisticPerson
            x={94}
            y={254}
            scale={0.96}
            skin="url(#ha-skin-2)"
            hairColor="#231a16"
            hairStyle="short-part"
            coatColor="#354b8c"
            shirtColor="#f4f6fc"
          />
          <RealisticPerson
            x={168}
            y={254}
            scale={0.98}
            skin="url(#ha-skin-1)"
            hairColor="#3a261d"
            hairStyle="curly"
            coatColor="#c95b4b"
            shirtColor="#fbf6ef"
          />
          <RealisticPerson
            x={242}
            y={254}
            scale={0.95}
            skin="url(#ha-skin-3)"
            hairColor="#4f291c"
            hairStyle="wavy-long"
            coatColor="#338f73"
            shirtColor="#fdf8f4"
          />
          <RealisticPerson
            x={316}
            y={254}
            scale={0.96}
            skin="url(#ha-skin-4)"
            hairColor="#1e1817"
            hairStyle="short-part"
            coatColor="#584b94"
            shirtColor="#f2f4fc"
          />
          {/* Alt masa/sahne kenarı çizgisi */}
          <rect x="46" y="253" width="320" height="5" rx="2.5" fill="#4f5f9e" fillOpacity="0.45" />
        </g>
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
      viewBox="0 0 420 300"
      className="pointer-events-none relative z-0 mx-auto mb-8 block h-40 w-auto max-w-[90%] sm:mb-10 sm:h-48 md:absolute md:right-0 md:top-1/2 md:m-0 md:h-[94%] md:max-h-[390px] md:w-auto md:max-w-none md:-translate-y-1/2 md:opacity-45 lg:right-[2%] lg:opacity-100"
    >
      <SharedDefs />
      {arts[key]}
    </svg>
  );
}
