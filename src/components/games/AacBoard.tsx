"use client";

import { AnimatePresence, motion } from "motion/react";
import { Hand, MousePointerClick, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Cite } from "@/components/ui";

type Cell = { id: string; emoji: string; label: string; speak?: string };

const rows: Cell[][] = [
  [
    { id: "ben", emoji: "🙋", label: "Ben" },
    { id: "istiyorum", emoji: "👉", label: "İstiyorum" },
    { id: "evet", emoji: "👍", label: "Evet" },
    { id: "hayir", emoji: "✋", label: "Hayır" },
  ],
  [
    { id: "tost", emoji: "🥪", label: "Tost" },
    { id: "ayran", emoji: "🥛", label: "Ayran" },
    { id: "su", emoji: "💧", label: "Su" },
    { id: "oynamak", emoji: "⚽", label: "Oynamak" },
  ],
  [
    { id: "yardim", emoji: "🆘", label: "Yardım" },
    { id: "basim", emoji: "🤕", label: "Başım ağrıyor" },
    { id: "komik", emoji: "😂", label: "Komik!" },
    { id: "tekrar", emoji: "🔁", label: "Tekrar" },
  ],
  [{ id: "sil", emoji: "⌫", label: "Sil", speak: "" }],
];

const cellById = Object.fromEntries(rows.flat().map((c) => [c.id, c])) as Record<string, Cell>;

const scenarios = [
  { id: "kantin", place: "Kantin", prompt: "Teneffüste kantindesin. Görevliye tost ve ayran istediğini söyle.", target: ["ben", "tost", "ayran", "istiyorum"] },
  { id: "bahce", place: "Bahçe", prompt: "Arkadaşların top oynuyor. Sen de oynamak istediğini söyle.", target: ["ben", "oynamak", "istiyorum"] },
  { id: "agri", place: "Sınıf", prompt: "Dersin ortasında başın ağrımaya başladı. Öğretmenine haber ver.", target: ["yardim", "basim"] },
  { id: "saka", place: "Sohbet", prompt: "Arkadaşın çok komik bir şaka yaptı. Güldüğünü ve bir daha anlatmasını istediğini söyle.", target: ["komik", "tekrar"] },
];

type Mode = "direct" | "scan";
type Result = { ms: number; presses: number };

function speak(text: string, enabled: boolean) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "tr-TR";
  const tr = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
  if (tr) u.voice = tr;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function AacBoard() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [mode, setMode] = useState<Mode>("direct");
  const [message, setMessage] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  const [presses, setPresses] = useState(0);
  const [results, setResults] = useState<Record<string, Partial<Record<Mode, Result>>>>({});
  const [voice, setVoice] = useState(true);
  const [speed, setSpeed] = useState(1200);

  // Tarama durumu
  const [phase, setPhase] = useState<"row" | "item">("row");
  const [rowIdx, setRowIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const loops = useRef(0);
  const switchRef = useRef<HTMLButtonElement>(null);

  const scenario = scenarios[scenarioIdx];
  const done = message.length === scenario.target.length && message.every((m, i) => m === scenario.target[i]);

  // Zamanlayıcı
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [running]);

  // Tarama döngüsü
  useEffect(() => {
    if (!running || mode !== "scan") return;
    const t = setTimeout(() => {
      setTick((n) => n + 1); // tek kutulu satırda da döngünün sürmesi için
      if (phase === "row") {
        setRowIdx((rowIdx + 1) % rows.length);
        return;
      }
      const next = (itemIdx + 1) % rows[rowIdx].length;
      if (next === 0) {
        loops.current += 1;
        if (loops.current >= 2) {
          // Satırda iki tur seçim yapılmazsa satır taramasına dön
          loops.current = 0;
          setPhase("row");
          return;
        }
      }
      setItemIdx(next);
    }, speed);
    return () => clearTimeout(t);
  }, [running, mode, phase, rowIdx, itemIdx, speed, tick]);

  const finish = useCallback(
    (finalMsg: string[]) => {
      setRunning(false);
      const ms = Date.now() - start;
      setResults((r) => ({ ...r, [scenario.id]: { ...r[scenario.id], [mode]: { ms, presses: presses + 1 } } }));
      speak(finalMsg.map((id) => cellById[id].speak ?? cellById[id].label).join(" "), voice);
    },
    [start, scenario.id, mode, presses, voice],
  );

  const choose = useCallback(
    (id: string) => {
      if (!running) return;
      setPresses((p) => p + 1);
      if (id === "sil") {
        setMessage((m) => m.slice(0, -1));
        return;
      }
      const cell = cellById[id];
      const next = [...message, id];
      setMessage(next);
      if (next.length === scenario.target.length && next.every((m, i) => m === scenario.target[i])) {
        finish(next);
      } else {
        speak(cell.label, voice);
      }
    },
    [running, message, scenario.target, finish, voice],
  );

  const pressSwitch = useCallback(() => {
    if (!running || mode !== "scan") return;
    if (phase === "row") {
      setPresses((p) => p + 1);
      setPhase("item");
      setItemIdx(0);
      loops.current = 0;
    } else {
      choose(rows[rowIdx][itemIdx].id);
      setPhase("row");
      setRowIdx(0);
    }
  }, [running, mode, phase, rowIdx, itemIdx, choose]);

  // Boşluk tuşu = anahtar (switch)
  useEffect(() => {
    if (!running || mode !== "scan") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "BUTTON" || tag === "INPUT" || tag === "SELECT") return;
      e.preventDefault();
      pressSwitch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, mode, pressSwitch]);

  const begin = () => {
    setMessage([]);
    setPresses(0);
    setPhase("row");
    setRowIdx(0);
    setItemIdx(0);
    loops.current = 0;
    const t = Date.now();
    setStart(t);
    setNow(t);
    setRunning(true);
    if (mode === "scan") setTimeout(() => switchRef.current?.focus(), 50);
  };

  const changeMode = (m: Mode) => {
    setRunning(false);
    setMode(m);
    setMessage([]);
  };
  const changeScenario = (i: number) => {
    setRunning(false);
    setScenarioIdx(i);
    setMessage([]);
  };

  const elapsed = running ? now - start : results[scenario.id]?.[mode]?.ms ?? 0;
  const r = results[scenario.id];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        {/* Senaryo seçimi */}
        <div role="group" aria-label="Senaryolar" className="flex flex-wrap gap-2">
          {scenarios.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scenarioIdx === i}
              onClick={() => changeScenario(i)}
              className={`chip border transition ${scenarioIdx === i ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white hover:border-blue-400"}`}
            >
              {i + 1}. {s.place}
              {results[s.id]?.direct && results[s.id]?.scan ? " ✓" : ""}
            </button>
          ))}
        </div>

        <div className="card mt-4 p-5">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-600">Görev</p>
          <p className="mt-1 text-lg font-bold text-navy-900">{scenario.prompt}</p>
          <p className="mt-2 text-sm text-muted">
            Hedef cümle: <span className="font-semibold text-ink">{scenario.target.map((id) => cellById[id].label).join(" ")}</span>
          </p>
        </div>

        {/* Mesaj şeridi */}
        <div
          className="mt-4 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl bg-navy-900 p-3 text-white"
          aria-live="polite"
          aria-label="Oluşturulan mesaj"
        >
          {message.length === 0 && <span className="px-2 text-blue-100/70">Mesajın burada oluşacak…</span>}
          <AnimatePresence>
            {message.map((id, i) => (
              <motion.span
                key={`${id}-${i}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 font-semibold"
              >
                <span aria-hidden>{cellById[id].emoji}</span>
                {cellById[id].label}
              </motion.span>
            ))}
          </AnimatePresence>
          {done && <span className="ml-auto rounded-full bg-success px-3 py-1 text-sm font-bold">Mesaj iletildi ✓</span>}
        </div>

        {/* Pano */}
        <div className="mt-4 space-y-2" role="grid" aria-label="İletişim panosu">
          {rows.map((row, ri) => {
            const rowLit = running && mode === "scan" && phase === "row" && rowIdx === ri;
            return (
              <div
                key={ri}
                role="row"
                className={`grid grid-cols-4 gap-2 rounded-2xl p-1.5 transition ${rowLit ? "bg-accent/15 ring-4 ring-accent" : ""}`}
              >
                {row.map((c, ci) => {
                  const itemLit = running && mode === "scan" && phase === "item" && rowIdx === ri && itemIdx === ci;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="gridcell"
                      disabled={!running || mode === "scan"}
                      onClick={() => choose(c.id)}
                      className={`flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border-2 bg-white p-2 text-center transition ${
                        itemLit ? "scale-105 border-accent bg-accent text-white shadow-lg" : "border-line"
                      } ${mode === "direct" && running ? "hover:border-blue-500 hover:bg-blue-50" : ""} ${
                        c.id === "sil" ? "col-span-1 bg-blue-50" : ""
                      } disabled:cursor-default`}
                    >
                      <span className="text-3xl" aria-hidden>
                        {c.emoji}
                      </span>
                      <span className="text-sm font-bold leading-tight">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Kontrol paneli */}
      <div className="space-y-4">
        <div className="card p-5">
          <p className="font-extrabold text-navy-900">Erişim yöntemi</p>
          <div role="group" aria-label="Erişim yöntemi" className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={mode === "direct"}
              onClick={() => changeMode("direct")}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-sm font-bold ${mode === "direct" ? "border-blue-600 bg-blue-50" : "border-line"}`}
            >
              <MousePointerClick className="size-5" aria-hidden /> Doğrudan seçim
            </button>
            <button
              type="button"
              aria-pressed={mode === "scan"}
              onClick={() => changeMode("scan")}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-sm font-bold ${mode === "scan" ? "border-accent bg-accent-soft" : "border-line"}`}
            >
              <Hand className="size-5" aria-hidden /> Tek anahtarla tarama
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {mode === "direct"
              ? "Sembollere doğrudan dokunarak cümle kur. Elini ve parmağını rahatça kullanabilen biri böyle seçer."
              : "Satırlar sırayla yanar. Doğru satır yanınca anahtara bas; sonra kutular sırayla yanar, doğru kutuda tekrar bas. Ellerini kullanamayan biri başıyla, dizi ya da yanağıyla bir anahtara basarak böyle iletişim kurabilir."}
          </p>
          {mode === "scan" && (
            <label className="mt-3 block text-sm font-semibold">
              Tarama hızı
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-line bg-white p-2"
              >
                <option value={1800}>Yavaş (1,8 sn)</option>
                <option value={1200}>Orta (1,2 sn)</option>
                <option value={800}>Hızlı (0,8 sn)</option>
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => setVoice((v) => !v)}
            aria-pressed={voice}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-navy-800"
          >
            {voice ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />} Sesli çıktı {voice ? "açık" : "kapalı"}
          </button>
        </div>

        <div className="card p-5 text-center">
          <p className="font-mono text-4xl font-bold text-navy-900" aria-live="off">
            {(elapsed / 1000).toFixed(1)} sn
          </p>
          <p className="text-sm text-muted">{presses} basış</p>
          {!running ? (
            <button type="button" onClick={begin} className="mt-4 w-full rounded-full bg-navy-900 px-5 py-3 font-bold text-white hover:bg-navy-800">
              {done ? "Tekrar dene" : "Başla"}
            </button>
          ) : mode === "scan" ? (
            <button
              ref={switchRef}
              type="button"
              onClick={pressSwitch}
              className="mt-4 grid aspect-square w-full place-items-center rounded-full bg-accent text-xl font-extrabold text-white shadow-[0_10px_0_#8f1526] transition active:translate-y-2 active:shadow-[0_2px_0_#8f1526]"
            >
              ANAHTAR
              <span className="block text-xs font-semibold opacity-80">(veya Boşluk tuşu)</span>
            </button>
          ) : (
            <p className="mt-4 text-sm font-semibold text-blue-600">Panodan sembolleri seç</p>
          )}
        </div>

        {r && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
            <p className="font-extrabold text-navy-900">Karşılaştırma</p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-blue-50 p-3">
                <dt className="font-semibold">Doğrudan</dt>
                <dd className="font-mono text-lg">{r.direct ? `${(r.direct.ms / 1000).toFixed(1)} sn` : "—"}</dd>
              </div>
              <div className="rounded-lg bg-accent-soft p-3">
                <dt className="font-semibold">Tarama</dt>
                <dd className="font-mono text-lg">{r.scan ? `${(r.scan.ms / 1000).toFixed(1)} sn` : "—"}</dd>
              </div>
            </dl>
            {r.direct && r.scan ? (
              <p className="mt-3 text-sm leading-relaxed">
                Aynı kısa cümle tarama ile yaklaşık <strong>{Math.max(1, Math.round(r.scan.ms / r.direct.ms))} kat</strong> uzun sürdü.
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">Diğer yöntemle de dene ve süreleri karşılaştır.</p>
            )}
          </motion.div>
        )}
      </div>

      {/* Yansıtma */}
      <section className="lg:col-span-2">
        <div className="surface-dark rounded-3xl p-7">
          <h2 className="text-2xl font-extrabold">Ne öğrendik?</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            <li className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="font-bold">Bekle, tamamlama</p>
              <p className="mt-1 text-sm text-blue-100/85">
                Tarama yavaştır. Karşınızdaki kişinin cümlesini onun yerine tamamlamayın; seçim fırsatını ona bırakın{" "}
                <Cite ids={["meb2024"]} />.
              </p>
            </li>
            <li className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="font-bold">İletişim = öz saygı</p>
              <p className="mt-1 text-sm text-blue-100/85">
                İletişim becerisi arttıkça öz saygı ve sosyal kabul artar, problem davranışlar azalır <Cite ids={["meb2024"]} />.
              </p>
            </li>
            <li className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="font-bold">Tutarlılık şart</p>
              <p className="mt-1 text-sm text-blue-100/85">
                Aynı semboller okulda da evde de kullanılmalı; ekip üyeleri tek bir yaklaşımda uzlaşmalı <Cite ids={["harding2011"]} />.
              </p>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
