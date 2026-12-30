"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { SettingsButton } from "./A11yPanel";
import { useSiteContent } from "./ContentProvider";
import { Logo } from "./Logo";

export function Header() {
  const { content } = useSiteContent();
  const navItems = content.genel.nav;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sayfa değişince mobil menüyü kapat
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className={`surface-dark sticky top-0 z-50 transition-shadow ${scrolled ? "shadow-[0_1px_0_rgba(255,255,255,0.06),0_4px_12px_-6px_rgba(6,17,31,0.5)]" : ""}`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-white" aria-label={`${content.genel.siteAdi} – ana sayfa`}>
          <Logo className="size-9" />
          <span className="text-[1.05rem] font-semibold tracking-tight">{content.genel.siteAdi}</span>
        </Link>

        <nav aria-label="Ana menü" className="hidden xl:block">
          {/* Düğmeler tek bir sakin rayda; etkin olanın altında kayan hap ve küçük vurgu çizgisi */}
          <ul className="flex items-center gap-0.5 rounded-xl bg-white/[0.04] p-1 ring-1 ring-inset ring-white/[0.08]">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative isolate block rounded-lg px-3 py-1.5 text-sm font-semibold tracking-[-0.005em] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                      active ? "text-white" : "text-blue-100/75 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-lg bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(6,17,31,0.35)] ring-1 ring-inset ring-white/15"
                        transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                      >
                        <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-peach" />
                      </motion.span>
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <SettingsButton />
          <button
            type="button"
            className="rounded-lg p-2 text-white outline-none ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/70 xl:hidden"
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={open}
            aria-controls="mobil-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobil-menu"
            aria-label="Mobil menü"
            className="overflow-hidden border-t border-white/10 xl:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="container-page grid gap-1 py-3 sm:grid-cols-2">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`block rounded-xl px-4 py-3 font-semibold ${
                      isActive(item.href) ? "bg-white/12 text-white" : "text-blue-100 hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
