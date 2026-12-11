"use client";

import { useCallback, useEffect, useState } from "react";
import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp } from "firebase/firestore/lite";
import { firebaseEnabled, getDb } from "@/lib/firebase";

/*
 * Skor tablosu: oyun bittiğinde oyuncu adını yazıp skorunu tabloya ekler.
 * Firebase yapılandırıldıysa skorlar Firestore'da (leaderboards/<oyun>/scores) herkesle
 * paylaşılır; yapılandırılmadıysa ya da bağlantı yoksa bu cihazda saklanır.
 */

export type ScoreRow = { name: string; score: number; date: number; note?: string };

const MAX_ROWS = 10;
const key = (game: string) => `cy-skor-${game}`;

function readLocal(game: string): ScoreRow[] {
  try {
    const rows = JSON.parse(localStorage.getItem(key(game)) || "[]") as ScoreRow[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function addLocal(game: string, row: ScoreRow): ScoreRow[] {
  const next = [...readLocal(game), row].sort((a, b) => b.score - a.score).slice(0, 50);
  try {
    localStorage.setItem(key(game), JSON.stringify(next));
  } catch {
    /* depolama kapalı */
  }
  return next;
}

const scoresRef = (game: string) => {
  const db = getDb();
  return db ? collection(db, "leaderboards", game, "scores") : null;
};

async function readOnline(game: string): Promise<ScoreRow[]> {
  const ref = scoresRef(game);
  if (!ref) throw new Error("firebase kapalı");
  const snap = await getDocs(query(ref, orderBy("score", "desc"), limit(MAX_ROWS)));
  return snap.docs.map((d) => {
    const v = d.data();
    return { name: String(v.name), score: Number(v.score), date: Number(v.date), note: v.note ? String(v.note) : undefined };
  });
}

async function addOnline(game: string, row: ScoreRow) {
  const ref = scoresRef(game);
  if (!ref) throw new Error("firebase kapalı");
  await addDoc(ref, { name: row.name, score: row.score, date: row.date, ...(row.note ? { note: row.note } : {}), createdAt: serverTimestamp() });
}

type Mode = "loading" | "online" | "local";

export function useLeaderboard(game: string) {
  const [rows, setRows] = useState<ScoreRow[]>([]);
  const [mode, setMode] = useState<Mode>(firebaseEnabled ? "loading" : "local");

  const refresh = useCallback(async () => {
    if (!firebaseEnabled) {
      setRows(readLocal(game));
      setMode("local");
      return;
    }
    try {
      setRows(await readOnline(game));
      setMode("online");
    } catch {
      setRows(readLocal(game));
      setMode("local");
    }
  }, [game]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tabloyu ilk açılışta bir kez yükle
    void refresh();
  }, [refresh]);

  const add = async (row: ScoreRow) => {
    if (mode === "online") {
      try {
        await addOnline(game, row);
        await refresh();
        return;
      } catch {
        /* çevrimiçi yazılamadı: cihaza kaydet */
      }
    }
    setRows(addLocal(game, row));
    setMode("local");
  };

  return { rows: rows.slice(0, MAX_ROWS), mode, add };
}

/**
 * Oyun sonu paneli. `blocked` verilirse (ör. "kaldığın yerden devam et" ile oynandıysa)
 * isim yazılamaz ve nedeni gösterilir.
 */
export function ScorePanel({ game, score, note, blocked }: { game: string; score: number; note?: string; blocked?: string }) {
  const { rows, mode, add } = useLeaderboard(game);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- son kullanılan ad tarayıcıda saklanır
    setName(localStorage.getItem("cy-oyuncu-adi") || "");
  }, []);

  const canSave = !blocked && score > 0 && saved === null && mode !== "loading";
  const rank = rows.filter((r) => r.score > score).length + 1;

  const save = async () => {
    const n = name.trim().slice(0, 18);
    if (!n || busy) return;
    const date = Date.now();
    setBusy(true);
    await add({ name: n, score: Math.round(score), date, note });
    setBusy(false);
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
        <p className="text-xs text-white/50">{mode === "online" ? "Herkesle paylaşılır" : mode === "loading" ? "Yükleniyor…" : "Bu cihazda saklanır"}</p>
      </div>

      {canSave && (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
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
            disabled={!name.trim() || busy}
            className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-navy-900 transition-[opacity,transform] active:scale-[0.97] disabled:opacity-40"
          >
            {busy ? "Yazılıyor…" : "Tabloya yaz"}
          </button>
        </form>
      )}
      {canSave && (rank <= MAX_ROWS || rows.length < MAX_ROWS) && <p className="mt-2 text-xs text-mint">Bu skorla tabloda {rank}. sıraya girersin</p>}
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
      ) : mode === "loading" ? (
        <p className="mt-3 text-sm text-white/50">Tablo yükleniyor…</p>
      ) : (
        <p className="mt-3 text-sm text-white/50">Henüz kimse yok. İlk sen yaz.</p>
      )}
    </div>
  );
}
