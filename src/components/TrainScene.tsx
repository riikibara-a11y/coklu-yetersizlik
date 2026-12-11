/**
 * Ana sayfa illüstrasyonu (poster temasıyla aynı):
 * Vagonlar = farklı yetersizlikler, köprü ayakları = destek hizmetleri,
 * raylar = BEP, sağdaki köy = toplum ve kaynaştırma.
 * Tren soldaki "Tanılama" istasyonunda durur, sonra köprüden geçip köye gider.
 */
const pillars = [
  { label: "Aile", color: "#6d84e3" },
  { label: "Öğretmen", color: "#97a9ef" },
  { label: "RAM", color: "#4a5486" },
  { label: "Fizyoterapist", color: "#bcc8f6" },
  { label: "Dil Terapisti", color: "#4c63c9" },
  { label: "AAC", color: "#e0566a" },
];

const wagons = [
  { label: "Zihinsel", color: "#6d84e3" },
  { label: "Görme", color: "#bcc8f6" },
  { label: "Bedensel", color: "#e0566a" },
  { label: "İşitme", color: "#97a9ef" },
];

const RAIL_Y = 280;

function Wheel({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g className="wheel-spin" style={{ ["--k" as string]: 7 / r }}>
        <circle r={r} fill="#161b33" />
        <circle r={r - 2.2} fill="none" stroke="#4a5486" strokeWidth="1.4" />
        {[0, 60, 120].map((a) => (
          <rect key={a} x={-0.8} y={-(r - 2)} width="1.6" height={(r - 2) * 2} fill="#7d86b3" transform={`rotate(${a})`} />
        ))}
        <circle r={r * 0.28} fill="#bcc8f6" />
      </g>
    </g>
  );
}

export function TrainScene() {
  return (
    <svg viewBox="0 0 1200 460" className="h-auto w-full" role="img" aria-labelledby="scene-title scene-desc">
      <title id="scene-title">Destek köprüsünden geçen tren</title>
      <desc id="scene-desc">
        Dört renkli vagonlu bir tren, altı ayaklı bir köprünün üzerinden köye doğru ilerliyor. Vagonlar farklı yetersizlikleri, köprü
        ayakları aile, öğretmen, RAM, fizyoterapist, dil terapisti ve AAC desteğini temsil ediyor.
      </desc>
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2b3359" />
          <stop offset="0.7" stopColor="#4c5c9e" />
          <stop offset="1" stopColor="#7e8fd6" />
        </linearGradient>
        <linearGradient id="river" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#97a9ef" />
          <stop offset="1" stopColor="#343d68" />
        </linearGradient>
        <linearGradient id="loco" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#343d68" />
          <stop offset="1" stopColor="#1c2242" />
        </linearGradient>
        <linearGradient id="wagonShade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id="lamp">
          <stop offset="0" stopColor="#ffe6a3" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffe6a3" stopOpacity="0" />
        </radialGradient>
        <clipPath id="scene-clip">
          <rect width="1200" height="460" rx="28" />
        </clipPath>
      </defs>

      <g clipPath="url(#scene-clip)">
        {/* Gökyüzü, yıldızlar, ay */}
        <rect width="1200" height="460" fill="url(#sky)" />
        {Array.from({ length: 34 }).map((_, i) => (
          <circle
            key={i}
            className="star-twinkle"
            style={{ animationDelay: `${(i * 0.37) % 4}s`, animationDuration: `${3 + (i % 4)}s` }}
            cx={(i * 137 + 40) % 1200}
            cy={14 + ((i * 53) % 140)}
            r={i % 5 === 0 ? 1.9 : 1.1}
            fill="#fff"
          />
        ))}
        <circle cx="1040" cy="70" r="26" fill="#f6efd8" />
        <circle cx="1052" cy="62" r="24" fill="#3a4677" opacity="0.9" />

        {/* Süzülen bulutlar */}
        <g className="cloud-drift" opacity="0.35">
          <ellipse cx="200" cy="90" rx="70" ry="12" fill="#e4e9fc" />
          <ellipse cx="235" cy="80" rx="40" ry="12" fill="#e4e9fc" />
        </g>
        <g className="cloud-drift cloud-drift--slow" opacity="0.25">
          <ellipse cx="700" cy="120" rx="90" ry="12" fill="#e4e9fc" />
          <ellipse cx="660" cy="110" rx="46" ry="12" fill="#e4e9fc" />
        </g>

        {/* Dağlar: aşılması gereken engeller (iki katman) */}
        <path d="M0 300 L90 200 L170 250 L280 170 L420 300 Z" fill="#2e3763" opacity="0.8" />
        <path d="M0 300 L140 150 L250 260 L360 120 L520 300 Z" fill="#232a4d" opacity="0.9" />
        <path d="M330 140 L360 120 L392 150 L372 146 L360 156 L346 146 Z" fill="#e4e9fc" opacity="0.8" />
        <path d="M110 180 L140 150 L170 182 L150 176 L140 186 L128 176 Z" fill="#e4e9fc" opacity="0.7" />

        {/* Köy: toplum */}
        <g transform="translate(900 205)">
          {[
            { x: 0, h: 70, c: "#e4e9fc" },
            { x: 70, h: 95, c: "#bcc8f6" },
            { x: 150, h: 62, c: "#fde8eb" },
            { x: 215, h: 85, c: "#e4e9fc" },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${95 - b.h})`}>
              <rect width="58" height={b.h} fill={b.c} rx="4" />
              <rect width="10" height={b.h} fill="#000" opacity="0.06" x="48" />
              <path d="M-6 4 L29 -26 L64 4 Z" fill={i % 2 ? "#e0566a" : "#4c63c9"} />
              <rect x="40" y="-22" width="8" height="16" fill="#4a5486" />
              <rect className="window-glow" style={{ animationDelay: `${i * 1.3}s` }} x="12" y="18" width="12" height="12" fill="#ffd66b" rx="2" />
              <rect className="window-glow" style={{ animationDelay: `${i * 0.7 + 2}s` }} x="34" y="18" width="12" height="12" fill="#ffd66b" rx="2" />
              <rect x="22" y={b.h - 22} width="14" height="22" rx="2" fill="#4a5486" />
            </g>
          ))}
          <circle cx="-30" cy="72" r="20" fill="#13795b" />
          <circle cx="-38" cy="66" r="10" fill="#1f9a74" />
          <rect x="-33" y="80" width="6" height="18" fill="#4a3426" />
          <circle cx="300" cy="70" r="18" fill="#13795b" />
          <circle cx="294" cy="64" r="8" fill="#1f9a74" />
        </g>

        {/* Zemin ve nehir vadisi */}
        <path d="M0 300 L180 300 C230 300 250 330 260 460 L0 460 Z" fill="#232a4d" />
        <path d="M1200 300 L1000 300 C950 300 935 330 925 460 L1200 460 Z" fill="#232a4d" />
        <path d="M260 460 C300 400 880 400 925 460 Z" fill="url(#river)" opacity="0.9" />
        {/* Nehir parıltısı */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            className="river-glint"
            style={{ animationDelay: `${i * 0.9}s` }}
            x={360 + i * 95}
            y={428 + (i % 2) * 12}
            width={36 + (i % 3) * 10}
            height="2.4"
            rx="1.2"
            fill="#e4e9fc"
          />
        ))}

        {/* Köprü ayakları: destek hizmetleri */}
        {pillars.map((p, i) => {
          const x = 230 + i * 130;
          return (
            <g key={p.label}>
              <rect x={x} y="300" width="60" height="160" fill={p.color} rx="6" />
              <rect x={x + 44} y="300" width="16" height="160" fill="#000" opacity="0.12" rx="6" />
              <rect x={x + 6} y="318" width="48" height="30" rx="6" fill="#fff" opacity="0.94" />
              <text x={x + 30} y="337" textAnchor="middle" fontSize={p.label.length > 9 ? 9 : 12} fontWeight="700" fill="#232a4d">
                {p.label}
              </text>
            </g>
          );
        })}
        {/* Köprü kemerleri */}
        {pillars.slice(0, -1).map((_, i) => {
          const x = 290 + i * 130;
          return <path key={i} d={`M${x} 304 Q${x + 35} 340 ${x + 70} 304`} fill="none" stroke="#bcc8f6" strokeWidth="3" opacity="0.6" />;
        })}

        {/* Toprak set (köprünün iki yanında ray yatağı) */}
        <path d="M0 286 L190 286 L200 300 L0 300 Z" fill="#3a4370" />
        <path d="M1010 286 L1200 286 L1200 300 L1000 300 Z" fill="#3a4370" />
        {/* Köprü tabliyesi */}
        <rect x="170" y="286" width="860" height="18" fill="#e4e9fc" rx="4" />
        <rect x="170" y="300" width="860" height="4" fill="#97a9ef" opacity="0.6" />
        {/* Traversler ve raylar: tüm sahne boyunca kesintisiz */}
        {Array.from({ length: 61 }).map((_, i) => (
          <rect key={i} x={i * 20} y={RAIL_Y + 2} width="11" height="5" rx="1" fill="#7d86b3" />
        ))}
        <rect x="0" y={RAIL_Y} width="1200" height="3" fill="#cfd8fb" />
        <rect x="0" y={RAIL_Y + 3} width="1200" height="1" fill="#6d7ab8" />

        {/* İstasyonlar: tabela + fener */}
        <g transform="translate(60 210)">
          <circle cx="21" cy="0" r="26" fill="url(#lamp)" className="lamp-flicker" />
          <rect x="18" y="0" width="6" height="76" fill="#e4e9fc" />
          <rect x="13" y="-4" width="16" height="8" rx="2" fill="#ffe6a3" />
          <g transform="translate(0 20)">
            <rect width="96" height="28" rx="6" fill="#fff" />
            <text x="48" y="19" textAnchor="middle" fontSize="12" fontWeight="800" fill="#232a4d">
              Tanılama
            </text>
          </g>
        </g>
        <g transform="translate(1050 210)">
          <circle cx="73" cy="0" r="26" fill="url(#lamp)" className="lamp-flicker" style={{ animationDelay: "1.7s" }} />
          <rect x="70" y="0" width="6" height="76" fill="#e4e9fc" />
          <rect x="65" y="-4" width="16" height="8" rx="2" fill="#ffe6a3" />
          <g transform="translate(0 20)">
            <rect width="120" height="28" rx="6" fill="#fff" />
            <text x="60" y="19" textAnchor="middle" fontSize="12" fontWeight="800" fill="#232a4d">
              Bağımsız Yaşam
            </text>
          </g>
        </g>

        {/* Tren: kenetli vagonlar = birleşik etki */}
        <g className="train-move">
          {wagons.map((w, i) => {
            const x = i * 92;
            return (
              <g key={w.label} transform={`translate(${x} 0)`}>
                <g className="wagon-rattle" style={{ animationDelay: `${i * 0.13}s` }}>
                  <rect x="0" y="232" width="82" height="44" rx="8" fill={w.color} />
                  <rect x="0" y="232" width="82" height="44" rx="8" fill="url(#wagonShade)" />
                  <rect x="4" y="228" width="74" height="6" rx="3" fill="#232a4d" opacity="0.55" />
                  <rect x="8" y="240" width="66" height="16" rx="4" fill="#fff" opacity="0.92" />
                  <text x="41" y="252" textAnchor="middle" fontSize="10" fontWeight="800" fill="#232a4d">
                    {w.label}
                  </text>
                  <rect x="6" y="262" width="70" height="2" fill="#000" opacity="0.15" />
                </g>
                <rect x="10" y="272" width="62" height="5" rx="2" fill="#161b33" />
                <Wheel cx={20} cy={RAIL_Y - 7} r={7} />
                <Wheel cx={62} cy={RAIL_Y - 7} r={7} />
                <rect x="82" y="258" width="10" height="5" fill="#161b33" />
              </g>
            );
          })}
          {/* Lokomotif ve çocuk */}
          <g transform="translate(368 0)">
            {/* Duman: bacadan yükselip geriye doğru dağılır */}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} className="smoke-puff" style={{ animationDelay: `${i * 0.5}s` }} cx="25" cy="180" r="8" fill="#e4e9fc" />
            ))}
            <g className="wagon-rattle" style={{ animationDelay: "0.5s" }}>
              <rect x="0" y="222" width="104" height="54" rx="10" fill="url(#loco)" stroke="#bcc8f6" strokeWidth="3" />
              <rect x="62" y="200" width="34" height="30" rx="6" fill="url(#loco)" stroke="#bcc8f6" strokeWidth="3" />
              <rect x="68" y="206" width="22" height="14" rx="3" fill="#ffe6a3" opacity="0.85" />
              <rect x="14" y="232" width="34" height="26" rx="5" fill="#e4e9fc" />
              <circle cx="31" cy="242" r="7" fill="#f2c49b" />
              <path d="M24 238 Q31 230 38 238" fill="#4a3426" />
              <path d="M28 245 Q31 248 34 245" stroke="#4a3426" strokeWidth="1.5" fill="none" />
              <rect x="18" y="186" width="14" height="38" rx="3" fill="#e0566a" />
              <rect x="15" y="184" width="20" height="6" rx="2" fill="#c8455a" />
              <circle cx="100" cy="250" r="5" fill="#ffe6a3" />
              <path d="M104 244 L170 232 L170 268 L104 256 Z" fill="#ffe6a3" opacity="0.14" />
              <path d="M104 262 L120 276 L104 276 Z" fill="#e0566a" />
            </g>
            <rect x="10" y="272" width="84" height="5" rx="2" fill="#161b33" />
            <Wheel cx={22} cy={RAIL_Y - 9} r={9} />
            <Wheel cx={50} cy={RAIL_Y - 9} r={9} />
            <Wheel cx={78} cy={RAIL_Y - 9} r={9} />
            <rect className="piston" x="20" y="275" width="60" height="2.5" rx="1" fill="#bcc8f6" />
          </g>
        </g>
      </g>
    </svg>
  );
}
