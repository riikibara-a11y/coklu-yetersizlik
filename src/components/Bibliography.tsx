"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { sources, sourceTypeLabel, type SourceType } from "@/data/sources";

type Filter = "all" | SourceType;

export function Bibliography() {
  const [filter, setFilter] = useState<Filter>("all");
  const [lang, setLang] = useState<"all" | "tr" | "en">("all");

  const list = sources
    .filter((s) => filter === "all" || s.type === filter)
    .filter((s) => lang === "all" || s.lang === lang)
    .sort((a, b) => a.pre.localeCompare(b.pre, "tr"));

  const types: Filter[] = ["all", "makale", "meb", "mevzuat", "kurum", "istatistik"];

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Kaynak türü" className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
              className={`chip border transition ${
                filter === t ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-navy-800 hover:border-blue-400"
              }`}
            >
              {t === "all" ? "Tümü" : sourceTypeLabel[t]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Dil" className="flex gap-2">
          {(["all", "tr", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
              className={`chip border transition ${
                lang === l ? "border-blue-600 bg-blue-600 text-white" : "border-line bg-white text-navy-800 hover:border-blue-400"
              }`}
            >
              {l === "all" ? "Her dil" : l === "tr" ? "Türkçe" : "İngilizce"}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {list.length} kaynak
      </p>
      <ol className="mt-4 space-y-3">
        {list.map((s) => (
          <li key={s.id} id={s.id} className="card scroll-mt-24 p-5 target:border-accent target:ring-4 target:ring-accent-soft">
            <p className="pl-8 -indent-8 leading-relaxed">
              {s.pre}
              <em>{s.italic}</em>
              {s.post}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all text-blue-600 underline underline-offset-2 hover:text-navy-900">
                {s.url}
              </a>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="chip bg-blue-50 text-blue-600">{sourceTypeLabel[s.type]}</span>
              <span className="chip bg-blue-50 text-navy-800">{s.lang === "tr" ? "Türkçe" : "İngilizce"}</span>
              <span className="text-muted">{s.note}</span>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
              >
                Aç <ExternalLink className="size-3.5" aria-hidden />
                <span className="sr-only">(yeni sekmede açılır)</span>
              </a>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
