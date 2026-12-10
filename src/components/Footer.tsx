import Link from "next/link";
import { navItems } from "@/data/nav";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="surface-dark mt-24">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="size-10" />
            <p className="font-display text-lg font-extrabold">Çoklu Yetersizlik</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-blue-100/80">
            Necmettin Erbakan Üniversitesi, Özel Eğitim ve Kaynaştırma dersi kapsamında 8. Grup tarafından hazırlanmış bir bilgilendirme
            sitesidir. Tıbbi ya da hukuki danışmanlık yerine geçmez.
          </p>
        </div>
        <nav aria-label="Alt menü">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Bölümler</p>
          <ul className="mt-3 grid gap-1.5 text-sm">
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
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Grup 8</p>
          <ul className="mt-3 grid gap-1.5 text-sm text-blue-100/85">
            <li>Berat Mercan</li>
            <li>Semih Bayoğlu</li>
            <li>Zelluh Ölgün</li>
            <li>Fahrettin Serin</li>
          </ul>
          <p className="mt-4 text-xs text-blue-100/60">4. Sınıf A Şubesi · Sunum: 14 Aralık</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-xs text-blue-100/60">
          Tüm bilgiler sitedeki kaynakçada listelenen, erişimi doğrulanmış kaynaklara dayanır.
        </p>
      </div>
    </footer>
  );
}
