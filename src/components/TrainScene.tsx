/**
 * Ana sayfa illüstrasyonu (poster temasıyla aynı):
 * Vagonlar = farklı yetersizlikler, köprü ayakları = destek hizmetleri,
 * raylar = BEP, sağdaki köy = toplum ve kaynaştırma.
 */
const pillars = [
  { label: "Aile", color: "#2f7de1" },
  { label: "Öğretmen", color: "#5b9cf0" },
  { label: "RAM", color: "#18467a" },
  { label: "Fizyoterapist", color: "#8fc1f5" },
  { label: "Dil Terapisti", color: "#1e5aa8" },
  { label: "AAC", color: "#d7263d" },
];

const wagons = [
  { label: "Zihinsel", color: "#2f7de1" },
  { label: "Görme", color: "#8fc1f5" },
  { label: "Bedensel", color: "#d7263d" },
  { label: "İşitme", color: "#5b9cf0" },
];

export function TrainScene() {
  return (
    <svg
      viewBox="0 0 1200 460"
      className="h-auto w-full"
      role="img"
      aria-labelledby="scene-title scene-desc"
    >
      <title id="scene-title">Destek köprüsünden geçen tren</title>
      <desc id="scene-desc">
        Dört renkli vagonlu bir tren, altı ayaklı bir köprünün üzerinden köye doğru ilerliyor. Vagonlar farklı yetersizlikleri, köprü
        ayakları aile, öğretmen, RAM, fizyoterapist, dil terapisti ve AAC desteğini temsil ediyor.
      </desc>
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#12355b" />
          <stop offset="1" stopColor="#2f7de1" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="river" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5b9cf0" />
          <stop offset="1" stopColor="#12355b" />
        </linearGradient>
      </defs>

      {/* Gökyüzü ve yıldızlar */}
      <rect width="1200" height="460" fill="url(#sky)" rx="28" />
      {Array.from({ length: 22 }).map((_, i) => (
        <circle key={i} cx={(i * 137) % 1200} cy={20 + ((i * 53) % 120)} r={i % 3 === 0 ? 1.8 : 1.1} fill="#fff" opacity={0.55} />
      ))}

      {/* Dağlar: aşılması gereken engeller */}
      <path d="M0 300 L140 150 L250 260 L360 120 L520 300 Z" fill="#0b1f3a" opacity="0.85" />
      <path d="M330 140 L360 120 L392 150 L372 146 L360 156 L346 146 Z" fill="#dcebfc" opacity="0.8" />
      <path d="M110 180 L140 150 L170 182 L150 176 L140 186 L128 176 Z" fill="#dcebfc" opacity="0.7" />

      {/* Köy: toplum */}
      <g transform="translate(900 205)">
        {[
          { x: 0, h: 70, c: "#dcebfc" },
          { x: 70, h: 95, c: "#8fc1f5" },
          { x: 150, h: 62, c: "#fde8eb" },
          { x: 215, h: 85, c: "#dcebfc" },
        ].map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${95 - b.h})`}>
            <rect width="58" height={b.h} fill={b.c} rx="4" />
            <path d={`M-6 4 L29 -26 L64 4 Z`} fill={i % 2 ? "#d7263d" : "#1e5aa8"} />
            <rect x="12" y="18" width="12" height="12" fill="#ffd66b" rx="2" />
            <rect x="34" y="18" width="12" height="12" fill="#ffd66b" rx="2" opacity={i === 2 ? 0.4 : 1} />
          </g>
        ))}
        <circle cx="-30" cy="72" r="20" fill="#13795b" />
        <rect x="-33" y="80" width="6" height="18" fill="#4a3426" />
        <circle cx="300" cy="70" r="18" fill="#13795b" />
      </g>

      {/* Zemin ve nehir vadisi */}
      <path d="M0 300 L180 300 C230 300 250 330 260 460 L0 460 Z" fill="#0b1f3a" />
      <path d="M1200 300 L1000 300 C950 300 935 330 925 460 L1200 460 Z" fill="#0b1f3a" />
      <path d="M260 460 C300 400 880 400 925 460 Z" fill="url(#river)" opacity="0.9" />

      {/* Köprü ayakları: destek hizmetleri */}
      {pillars.map((p, i) => {
        const x = 230 + i * 130;
        return (
          <g key={p.label}>
            <rect x={x} y="300" width="60" height="160" fill={p.color} rx="6" />
            <rect x={x + 6} y="318" width="48" height="30" rx="6" fill="#fff" opacity="0.92" />
            <text x={x + 30} y="337" textAnchor="middle" fontSize={p.label.length > 9 ? 9 : 12} fontWeight="700" fill="#0b1f3a">
              {p.label}
            </text>
          </g>
        );
      })}
      {/* Köprü tabliyesi ve raylar (BEP) */}
      <rect x="170" y="286" width="860" height="18" fill="#dcebfc" rx="4" />
      <rect x="170" y="280" width="860" height="4" fill="#8fc1f5" />
      {Array.from({ length: 43 }).map((_, i) => (
        <rect key={i} x={176 + i * 20} y="277" width="10" height="4" fill="#5b9cf0" opacity="0.8" />
      ))}

      {/* İstasyon tabelaları */}
      <g transform="translate(60 230)">
        <rect x="18" y="20" width="6" height="52" fill="#dcebfc" />
        <rect width="96" height="28" rx="6" fill="#fff" />
        <text x="48" y="19" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0b1f3a">
          Tanılama
        </text>
      </g>
      <g transform="translate(1050 230)">
        <rect x="70" y="20" width="6" height="52" fill="#dcebfc" />
        <rect width="120" height="28" rx="6" fill="#fff" />
        <text x="60" y="19" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0b1f3a">
          Bağımsız Yaşam
        </text>
      </g>

      {/* Tren: kenetli vagonlar = birleşik etki */}
      <g className="train-move">
        {wagons.map((w, i) => {
          const x = i * 92;
          return (
            <g key={w.label} transform={`translate(${x} 0)`}>
              <rect x="0" y="232" width="82" height="44" rx="8" fill={w.color} />
              <rect x="8" y="240" width="66" height="16" rx="4" fill="#fff" opacity="0.9" />
              <text x="41" y="252" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0b1f3a">
                {w.label}
              </text>
              <circle cx="20" cy="278" r="7" fill="#06111f" />
              <circle cx="62" cy="278" r="7" fill="#06111f" />
              <rect x="82" y="258" width="10" height="5" fill="#06111f" />
            </g>
          );
        })}
        {/* Lokomotif ve çocuk */}
        <g transform="translate(368 0)">
          <rect x="0" y="222" width="104" height="54" rx="10" fill="#0b1f3a" stroke="#8fc1f5" strokeWidth="3" />
          <rect x="62" y="200" width="34" height="30" rx="6" fill="#0b1f3a" stroke="#8fc1f5" strokeWidth="3" />
          <rect x="14" y="232" width="34" height="26" rx="5" fill="#dcebfc" />
          <circle cx="31" cy="242" r="7" fill="#f2c49b" />
          <path d="M24 238 Q31 230 38 238" fill="#4a3426" />
          <path d="M28 245 Q31 248 34 245" stroke="#4a3426" strokeWidth="1.5" fill="none" />
          <rect x="18" y="186" width="14" height="38" rx="3" fill="#d7263d" />
          <circle cx="25" cy="176" r="8" fill="#fff" opacity="0.5" className="animate-float" />
          <circle cx="22" cy="278" r="9" fill="#06111f" />
          <circle cx="78" cy="278" r="9" fill="#06111f" />
          <path d="M104 262 L120 276 L104 276 Z" fill="#d7263d" />
        </g>
      </g>
    </svg>
  );
}
