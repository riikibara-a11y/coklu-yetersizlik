import Link from "next/link";
import { navItems } from "@/data/nav";
import { Logo } from "./Logo";

/** Üç yetersizlik alanı birbirine yaklaşıp uzaklaşır; kesişimleri yeni bir renk doğurur. */
function OverlapArt() {
  const circles = [
    { cx: 92, cy: 78, c: "#6d84e3", label: "Görme", lx: 72, ly: 66, cls: "orbit-a" },
    { cx: 148, cy: 78, c: "#f6b89c", label: "İşitme", lx: 168, ly: 66, cls: "orbit-b" },
    { cx: 120, cy: 126, c: "#93d3be", label: "Hareket", lx: 120, ly: 150, cls: "orbit-c" },
  ];
  return (
    <svg viewBox="0 0 240 190" className="h-auto w-full max-w-[16rem]" role="img" aria-label="Kesişen üç daire: görme, işitme ve hareket">
      {circles.map((c) => (
        <g key={c.label} className={c.cls}>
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
  return (
    <footer className="surface-dark mt-24">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="size-10" />
            <p className="font-display text-lg font-extrabold">Çoklu Yetersizlik</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-blue-100/85">
            Bu site Özel Eğitim ve Kaynaştırma dersi kapsamında yapılmıştır. Siteye dair herhangi bir hatayı tespit ederseniz aşağıdaki
            iletişim adresimden bana ulaşabilirsiniz.
          </p>
        </div>
        <nav aria-label="Alt menü">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Bölümler</p>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-sm md:grid-cols-1">
            {navItems.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-blue-100/85 hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/hakkimizda" className="text-blue-100/85 hover:text-white">
                Hakkımızda
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex justify-center md:justify-end">
          <OverlapArt />
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-center text-sm">
          <a href="mailto:riikibara@gmail.com" className="font-semibold text-blue-100/90 hover:text-white">
            riikibara@gmail.com
          </a>
        </p>
      </div>
    </footer>
  );
}
