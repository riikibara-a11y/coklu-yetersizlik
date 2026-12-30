"use client";

import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { GlossaryTerm } from "@/data/glossary";
import { useSiteContent } from "./ContentProvider";

const categories: ("Tümü" | GlossaryTerm["category"])[] = [
  "Tümü",
  "Temel kavram",
  "Mevzuat ve hizmet",
  "İletişim ve teknoloji",
  "Öğretim",
  "Sağlık",
];

const norm = (s: string) => s.toLocaleLowerCase("tr-TR");

export function Glossary() {
  const { content } = useSiteContent();
  const glossary = content.sozluk;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof categories)[number]>("Tümü");

  const list = useMemo(() => {
    const nq = norm(q.trim());
    return [...glossary]
      .filter((t) => cat === "Tümü" || t.category === cat)
      .filter((t) => !nq || norm(`${t.term} ${t.aka ?? ""} ${t.definition}`).includes(nq))
      .sort((a, b) => a.term.localeCompare(b.term, "tr"));
  }, [q, cat, glossary]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <label className="relative block md:w-80">
          <span className="sr-only">Sözlükte ara</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Terim ara: AAC, BEP, RAM…"
            className="w-full rounded-xl border border-line bg-surface py-3 pl-11 pr-4 text-ink shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <div role="group" aria-label="Kategori filtresi" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`chip border transition ${
                cat === c ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-surface text-heading hover:border-blue-400"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {list.length} terim gösteriliyor
      </p>

      <motion.dl layout className="mt-4 grid gap-4 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((t) => (
            <motion.div
              layout
              key={t.term}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="card p-5"
            >
              <dt>
                <span className="text-lg font-semibold text-heading">{t.term}</span>
                {t.aka && <span className="ml-2 text-sm text-muted">({t.aka})</span>}
                <span className="chip ml-0 mt-2 block w-fit bg-tint text-brand md:ml-2 md:mt-0 md:inline-flex">{t.category}</span>
              </dt>
              <dd className="mt-2 leading-relaxed text-ink">
                {t.definition}
              </dd>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.dl>
      {list.length === 0 && <p className="mt-6 rounded-xl bg-tint p-5 text-heading">Aramanızla eşleşen terim bulunamadı.</p>}
    </div>
  );
}
