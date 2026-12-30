"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useSiteContent } from "./ContentProvider";
import { EmailCopy } from "./EmailCopy";
import { Logo } from "./Logo";

/** Üç yetersizlik alanı birbirine yaklaşıp uzaklaşır; kesişimleri yeni bir renk doğurur. */
function OverlapArt({ labels }: { labels: [string, string, string] }) {
  const circles = [
    { cx: 92, cy: 78, c: "#6d84e3", label: labels[0], lx: 72, ly: 66, cls: "orbit-a" },
    { cx: 148, cy: 78, c: "#f6b89c", label: labels[1], lx: 168, ly: 66, cls: "orbit-b" },
    { cx: 120, cy: 126, c: "#93d3be", label: labels[2], lx: 120, ly: 150, cls: "orbit-c" },
  ];
  return (
    <svg viewBox="0 0 240 190" className="h-auto w-full max-w-[16rem]" role="img" aria-label={`Kesişen üç daire: ${labels.join(", ")}`}>
      {circles.map((c, idx) => (
        <g key={idx} className={c.cls}>
          <circle cx={c.cx} cy={c.cy} r="46" fill={c.c} opacity="0.75" style={{ mixBlendMode: "screen" }} />
          <text x={c.lx} y={c.ly} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="800" fill="#fff">
            {c.label}
          </text>
        </g>
      ))}
      <circle className="pulse-dot" cx="120" cy="94" r="6" fill="#fff" />
    </svg>
  );
}

export function Footer() {
  const { content } = useSiteContent();
  const g = content.genel;

  return (
    <footer className="surface-dark mt-24">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="size-10" />
            <p className="font-display text-lg font-semibold">{g.siteAdi}</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-blue-100/85">{g.footerAciklama}</p>
        </div>
        <nav aria-label="Alt menü">
          <p className="text-sm font-semibold text-blue-300">{g.footerBolumlerBaslik}</p>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-sm md:grid-cols-1">
            {g.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-blue-100/85 hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/hakkimizda" className="text-blue-100/85 hover:text-white">
                {g.hakkimizdaEtiketi}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex justify-center md:justify-end">
          <OverlapArt labels={g.footerDaireler} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-center gap-4 py-5 text-center text-sm sm:justify-between">
          <EmailCopy email={g.iletisimEposta} />
          <Link
            href="/yonetim"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-blue-200/60 transition hover:bg-white/10 hover:text-white"
          >
            <Lock className="size-3.5" aria-hidden /> Yönetim Paneli
          </Link>
        </div>
      </div>
    </footer>
  );
}
