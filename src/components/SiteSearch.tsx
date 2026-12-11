"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { games, navItems } from "@/data/nav";

/*
 * Sitede kelime tabanlı arama.
 * Pencere ilk açıldığında sitenin statik sayfaları indirilip metinleri bölüm bölüm dizinlenir;
 * böylece sayfalardaki her yazı, ayrı bir liste tutmadan aranabilir.
 */

type Entry = { path: string; page: string; section: string; anchor: string; text: string; norm: string; heading: boolean };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const PAGES: { path: string; page: string }[] = [
  { path: "/", page: "Ana sayfa" },
  ...navItems.map((n) => ({ path: n.href, page: n.label })),
  ...games.map((g) => ({ path: `/oyunlar/${g.slug}`, page: g.title })),
  { path: "/hakkimizda", page: "Hakkımızda" },
];

/** Türkçe harfleri sadeleştirir: "Görme" ve "gorme" aynı sonucu verir. */
const fold = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/[ıİ]/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[âà]/g, "a")
    .replace(/[îì]/g, "i")
    .replace(/[ûù]/g, "u")
    .replace(/[’'`]/g, "'");

let cache: Promise<Entry[]> | null = null;

function buildIndex(): Promise<Entry[]> {
  if (cache) return cache;
  cache = Promise.all(
    PAGES.map(async ({ path, page }) => {
      try {
        const res = await fetch(`${BASE}${path === "/" ? "" : path}/`);
        if (!res.ok) return [];
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        const main = doc.querySelector("main") ?? doc.body;
        const out: Entry[] = [];
        let section = page;
        let anchor = "";
        const seen = new Set<string>();
        main.querySelectorAll("h1, h2, h3, h4, p, li, blockquote, dt, dd, td, figcaption, summary").forEach((el) => {
          if (el.closest("[aria-hidden='true'], script, style, nav[aria-label='Bu sayfada']")) return;
          // İç içe öğeler aynı metni iki kez eklemesin
          if (el.tagName === "LI" && el.querySelector("p, li")) return;
          if (el.tagName === "P" && el.closest("li, blockquote")) return;
          const text = (el.textContent || "").replace(/\s+/g, " ").trim();
          if (text.length < 3) return;
          const isHeading = /^H[1-4]$/.test(el.tagName);
          if (isHeading) {
            section = text;
            const id = el.id || el.closest("[id]")?.id || "";
            if (id && !/^(icerik|__next)$/.test(id)) anchor = id;
          }
          const key = `${section}|${text}`;
          if (seen.has(key)) return;
          seen.add(key);
          out.push({ path, page, section, anchor, text, norm: fold(text), heading: isHeading });
        });
        return out;
      } catch {
        return [];
      }
    }),
  ).then((r) => r.flat());
  return cache;
}

function snippet(text: string, words: string[]) {
  const norm = fold(text);
  let first = text.length;
  for (const w of words) {
    const i = norm.indexOf(w);
    if (i >= 0 && i < first) first = i;
  }
  const start = Math.max(0, first - 60);
  const end = Math.min(text.length, start + 180);
  const part = (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
  // Eşleşen kelimeleri işaretle (katlanmış metin aynı uzunlukta olduğu için konumlar örtüşür)
  const pn = fold(part);
  const marks: [number, number][] = [];
  for (const w of words) {
    let i = pn.indexOf(w);
    while (i >= 0) {
      marks.push([i, i + w.length]);
      i = pn.indexOf(w, i + w.length);
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  const nodes: React.ReactNode[] = [];
  let pos = 0;
  marks.forEach(([a, b], k) => {
    if (a < pos) return;
    nodes.push(part.slice(pos, a));
    nodes.push(
      <mark key={k} className="rounded-sm bg-butter/70 px-0.5 text-inherit">
        {part.slice(a, b)}
      </mark>,
    );
    pos = b;
  });
  nodes.push(part.slice(pos));
  return nodes;
}

export function SearchButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Search className="size-4" strokeWidth={1.75} aria-hidden />
        <span className="hidden sm:inline">Ara</span>
        <kbd className="ml-2 hidden rounded border border-white/20 px-1.5 font-mono text-[11px] text-white/60 lg:inline">Ctrl K</kbd>
      </button>
      <AnimatePresence>{open && <SearchDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<Entry[] | null>(null);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    input.current?.focus();
    let alive = true;
    buildIndex().then((r) => alive && setIndex(r));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      alive = false;
      document.body.style.overflow = prev;
    };
  }, []);

  const words = useMemo(
    () =>
      fold(q)
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    [q],
  );

  const results = useMemo(() => {
    if (!index || !words.length) return [];
    const scored = index
      .filter((e) => words.every((w) => e.norm.includes(w) || fold(e.section).includes(w)))
      .map((e) => {
        let s = 0;
        for (const w of words) {
          if (e.norm.includes(w)) s += 2;
          if (new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(e.norm)) s += 2;
          if (fold(e.section).includes(w)) s += 1;
        }
        if (e.heading) s += 3;
        return { e, s };
      })
      .sort((a, b) => b.s - a.s);
    // Aynı bölümden en fazla iki sonuç göster
    const per = new Map<string, number>();
    const out: Entry[] = [];
    for (const { e } of scored) {
      const k = e.path + e.section;
      const n = per.get(k) ?? 0;
      if (n >= 2) continue;
      per.set(k, n + 1);
      out.push(e);
      if (out.length >= 40) break;
    }
    return out;
  }, [index, words]);

  const go = useCallback(
    (i: number) => {
      const el = list.current?.querySelectorAll<HTMLAnchorElement>("a")[i];
      el?.click();
    },
    [],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    }
    if (e.key === "Enter" && results.length) {
      e.preventDefault();
      go(active);
    }
  };

  useEffect(() => {
    list.current?.querySelectorAll("li")[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-navy-950/50 px-4 pt-[12vh] backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={onKey}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Sitede ara"
        className="flex max-h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_64px_-24px_rgba(22,27,51,0.45)]"
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            placeholder="Ara"
            aria-label="Aranacak kelime"
            className="h-14 w-full bg-transparent text-base text-heading outline-none placeholder:text-muted"
          />
          {!index && words.length > 0 && <Loader2 className="size-4 shrink-0 animate-spin text-muted" aria-label="Dizin hazırlanıyor" />}
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted transition-colors hover:bg-tint hover:text-heading" aria-label="Aramayı kapat">
            <X className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {!words.length && (
            <div className="px-5 py-6 text-sm text-muted">
              <p>Tanımlar, oyunlar, aileler, filmler… sitedeki her yazıda arar.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["AAC", "BEP", "görme-işitme", "RAM", "serebral palsi", "kaynaştırma"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQ(s)}
                    className="rounded-lg border border-line px-3 py-1.5 text-ink transition-colors hover:bg-tint"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {words.length > 0 && index && results.length === 0 && (
            <p className="px-5 py-6 text-sm text-muted">“{q}” için sonuç bulunamadı</p>
          )}
          {results.length > 0 && (
            <ul ref={list} role="listbox" aria-label="Arama sonuçları" className="p-2">
              {results.map((r, i) => (
                <li key={`${r.path}-${i}`} role="option" aria-selected={i === active}>
                  <Link
                    href={`${r.path}${r.path === "/" ? "" : "/"}${r.anchor ? `#${r.anchor}` : ""}`}
                    onClick={onClose}
                    onMouseEnter={() => setActive(i)}
                    className={`flex gap-3 rounded-xl px-3 py-3 transition-colors ${i === active ? "bg-tint" : ""}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-muted">
                        {r.page}
                        {r.section !== r.page && <> · {r.section}</>}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-ink">{snippet(r.text, words)}</span>
                    </span>
                    {i === active && <CornerDownLeft className="mt-5 size-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="border-t border-line px-4 py-2 text-xs text-muted">
          <kbd className="font-mono">↑ ↓</kbd> seç · <kbd className="font-mono">Enter</kbd> git · <kbd className="font-mono">Esc</kbd> kapat
        </p>
      </motion.div>
    </motion.div>
  );
}
