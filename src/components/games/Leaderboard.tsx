"use client";

import { useEffect, useState } from "react";

/*
 * Skor tablosu: oyun bittiğinde oyuncu adını yazıp skorunu tabloya ekler.
 * Skorlar tarayıcıda (bu cihazda) saklanır; her oyunun kendi tablosu vardır.
 */

export type ScoreRow = { name: string; score: number; date: number; note?: string };

const MAX_ROWS = 10;
const key = (game: string) => `cy-skor-${game}`;

function read(game: string): ScoreRow[] {
  try {
    const rows = JSON.parse(localStorage.getItem(key(game)) || "[]") as ScoreRow[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export function useLeaderboard(game: string) {
  const [rows, setRows] = useState<ScoreRow[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposundan tek seferlik okuma
    setRows(read(game));
  }, [game]);
  const add = (row: ScoreRow) => {
    const next = [...read(game), row].sort((a, b) => b.score - a.score).slice(0, 50);
    try {
      localStorage.setItem(key(game), JSON.stringify(next));
    } catch {
      /* depolama kapalı */
    }
    setRows(next);
    return next;
  };
  return { rows: rows.slice(0, MAX_ROWS), all: rows, add };
}

/**
 * Oyun sonu paneli. `blocked` verilirse (ör. "kaldığın yerden devam et" ile oynandıysa)
 * isim yazılamaz ve nedeni gösterilir.
 */
export function ScorePanel({ game, score, note, blocked }: { game: string; score: number; note?: string; blocked?: string }) {
  const { rows, all, add } = useLeaderboard(game);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- son kullanılan ad tarayıcıda saklanır
    setName(localStorage.getItem("cy-oyuncu-adi") || "");
  }, []);

  const canSave = !blocked && score > 0 && saved === null;
  const rank = all.filter((r) => r.score > score).length + 1;

  const save = () => {
    const n = name.trim().slice(0, 18);
    if (!n) return;
    const date = Date.now();
    add({ name: n, score, date, note });
    try {
      localStorage.setItem("cy-oyuncu-adi", n);
    } catch {
      /* boş */
    }
    setSaved(date);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-white/[0.06] p-4 text-left ring-1 ring-white/10">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold text-white">Skor tablosu</p>
        <p className="text-xs text-white/50">Bu cihazda saklanır</p>
      </div>

      {canSave && (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            placeholder="Adın"
            aria-label="Skor tablosu için adın"
            className="h-10 min-w-0 flex-1 rounded-lg bg-white/10 px-3 text-sm text-white outline-none ring-1 ring-white/15 placeholder:text-white/40 focus:ring-white/40"
            onKeyDown={(e) => e.stopPropagation()}
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-navy-900 transition-[opacity,transform] active:scale-[0.97] disabled:opacity-40"
          >
            Tabloya yaz
          </button>
        </form>
      )}
      {canSave && rank <= MAX_ROWS && <p className="mt-2 text-xs text-mint">Bu skorla tabloda {rank}. sıraya girersin</p>}
      {blocked && <p className="mt-3 rounded-lg bg-white/5 px-3 py-2 text-xs leading-relaxed text-peach">{blocked}</p>}

      {rows.length > 0 ? (
        <ol className="mt-3 divide-y divide-white/5 text-sm">
          {rows.map((r, i) => (
            <li key={`${r.date}-${i}`} className={`flex items-center gap-3 py-1.5 ${r.date === saved ? "text-butter" : "text-white/85"}`}>
              <span className="w-5 text-right font-mono text-xs text-white/45 tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              {r.note && <span className="text-xs text-white/45">{r.note}</span>}
              <span className="font-mono tabular-nums">{r.score.toLocaleString("tr-TR")}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-white/50">Henüz kimse yok. İlk sen yaz.</p>
      )}
    </div>
  );
}
