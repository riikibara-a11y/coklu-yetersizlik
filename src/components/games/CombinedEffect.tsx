"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { kartlar, senaryolar, ucluNot, type KartKodu } from "@/data/oyunlar/birlesik-etki";

const keyOf = (a: KartKodu, b: KartKodu) => [a, b].sort().join("+");

const positions = {
  1: [{ x: 200, y: 150 }],
  2: [
    { x: 155, y: 150 },
    { x: 245, y: 150 },
  ],
  3: [
    { x: 160, y: 120 },
    { x: 240, y: 120 },
    { x: 200, y: 190 },
  ],
} as const;

export function CombinedEffect() {
  const [selected, setSelected] = useState<KartKodu[]>([]);

  const toggle = (k: KartKodu) => setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : s.length >= 3 ? s : [...s, k]));

  const combos: [KartKodu, KartKodu][] = [];
  for (let i = 0; i < selected.length; i++) for (let j = i + 1; j < selected.length; j++) combos.push([selected[i], selected[j]]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
      <div>
        <h2 className="text-lg font-bold text-heading">1. Kartları seç (en fazla 3)</h2>
        <div role="group" aria-label="Yetersizlik kartları" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(Object.keys(kartlar) as KartKodu[]).map((k) => {
            const c = kartlar[k];
            const on = selected.includes(k);
            const disabled = !on && selected.length >= 3;
            return (
              <motion.button
                key={k}
                type="button"
                aria-pressed={on}
                disabled={disabled}
                onClick={() => toggle(k)}
                whileTap={{ scale: 0.96 }}
                className={`relative overflow-hidden rounded-2xl border-2 p-4 text-left transition ${on ? "text-white shadow-lg" : "bg-surface hover:-translate-y-0.5"} ${
                  disabled ? "cursor-not-allowed opacity-40" : ""
                }`}
                style={{ borderColor: c.renk, background: on ? c.renk : undefined }}
              >
                <span className="block text-lg font-bold">{c.ad}</span>
                <span className={`mt-1 block text-xs leading-snug ${on ? "text-white/90" : "text-muted"}`}>{c.tekBasina}</span>
                {on && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-white/25 text-sm">✓</span>}
              </motion.button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-muted">Kartların altında, o yetersizlik tek başına olsaydı işe yarayacak destek yazıyor.</p>

        <div className="card mt-6 p-4">
          <svg viewBox="0 0 400 300" className="w-full" role="img" aria-label={selected.length ? `Seçilen: ${selected.map((k) => kartlar[k].ad).join(", ")}` : "Henüz kart seçilmedi"}>
            <AnimatePresence>
              {selected.map((k, i) => {
                const pos = positions[selected.length as 1 | 2 | 3][i];
                return (
                  <motion.circle
                    key={k}
                    initial={{ r: 0, opacity: 0 }}
                    animate={{ r: 85, opacity: 0.6, cx: pos.x, cy: pos.y }}
                    exit={{ r: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 120, damping: 16 }}
                    cx={pos.x}
                    cy={pos.y}
                    fill={kartlar[k].renk}
                    style={{ mixBlendMode: "multiply" }}
                  />
                );
              })}
            </AnimatePresence>
            {selected.length === 0 && (
              <text x="200" y="155" textAnchor="middle" fill="currentColor" opacity="0.6" fontSize="15">
                Kart seçtikçe daireler burada kesişecek
              </text>
            )}
            {selected.map((k, i) => {
              const pos = positions[selected.length as 1 | 2 | 3][i];
              const dx = selected.length === 1 ? 0 : (pos.x - 200) * 1.1;
              const dy = selected.length === 3 ? (pos.y - 143) * 1.0 : 0;
              return (
                <text key={k} x={pos.x + dx} y={pos.y + dy + 5} textAnchor="middle" fontWeight="700" fontSize="15" fill="#161b33">
                  {kartlar[k].ad}
                </text>
              );
            })}
            {selected.length >= 2 && (
              <text x="200" y={selected.length === 3 ? 150 : 155} textAnchor="middle" fontWeight="700" fontSize="22" fill="#fff">
                ?
              </text>
            )}
          </svg>
        </div>
      </div>

      <div aria-live="polite">
        <h2 className="text-lg font-bold text-heading">2. Kesişimde bir gün</h2>
        {selected.length < 2 ? (
          <div className="mt-4 rounded-2xl bg-tint p-6">
            <p className="leading-relaxed">
              {selected.length === 0
                ? "İki ya da üç kart seç. Her kesişim için okuldan gerçekçi bir an göreceksin: tek başına işe yarayan destek neden yetmedi, sonunda ne işe yaradı?"
                : `${kartlar[selected[0]].ad} tek başına olsaydı: ${kartlar[selected[0]].tekBasina.toLocaleLowerCase("tr-TR")}. Şimdi ikinci bir kart ekle.`}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {combos.map(([a, b]) => {
                const s = senaryolar[keyOf(a, b)];
                if (!s) return null;
                return (
                  <motion.article
                    key={keyOf(a, b)}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="card overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-tint px-5 py-3">
                      <span
                        className="grid size-9 place-items-center rounded-full text-base font-bold text-white"
                        style={{ background: `linear-gradient(135deg, ${kartlar[a].renk}, ${kartlar[b].renk})` }}
                        aria-hidden
                      >
                        {s.cocuk[0]}
                      </span>
                      <div>
                        <p className="font-bold text-heading">{s.cocuk}</p>
                        <p className="text-xs text-muted">
                          {kartlar[a].ad} + {kartlar[b].ad} · {s.an}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-4 p-5">
                      <p className="leading-relaxed">{s.sahne}</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-accent/10 p-3">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent">Neden olmadı?</p>
                          <p className="mt-1 text-sm leading-relaxed">{s.neden}</p>
                        </div>
                        <div className="rounded-xl bg-success/10 p-3">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-success">Ne işe yaradı?</p>
                          <p className="mt-1 text-sm leading-relaxed">{s.cozum}</p>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
            {selected.length === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="surface-dark rounded-2xl p-5">
                <p className="text-sm leading-relaxed text-blue-100/90">{ucluNot}</p>
              </motion.div>
            )}
            <button
              type="button"
              onClick={() => setSelected([])}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-bold text-heading hover:bg-tint"
            >
              <RotateCcw className="size-4" aria-hidden /> Baştan başla
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
