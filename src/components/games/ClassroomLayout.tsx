"use client";

import { AnimatePresence, motion } from "motion/react";
import { Accessibility, DoorOpen, RotateCcw, Sun } from "lucide-react";
import { useState } from "react";
import { Cite } from "@/components/ui";

const ROWS = 4;
const COLS = 4;

type Adj = { id: string; label: string; good: boolean; why: string; cite: string[] };

const adjustments: Adj[] = [
  {
    id: "aralik",
    label: "Sıralar arasında tekerlekli sandalyenin geçeceği kadar boşluk bırak",
    good: true,
    why: "Ali sınıfta kendi başına hareket edebilmeli. Dar geçitler bağımsızlığı engeller.",
    cite: ["meb2024"],
  },
  {
    id: "masa",
    label: "Masa yüksekliğini tekerlekli sandalyeye uygun ayarla",
    good: true,
    why: "Uygun yükseklikteki masa doğru oturuşu destekler, yorgunluğu azaltır.",
    cite: ["meb2025a"],
  },
  {
    id: "materyal",
    label: "Büyük puntolu, yüksek kontrastlı materyal hazırla",
    good: true,
    why: "Az gören öğrenciler için büyütülmüş ve net kontrastlı materyal temel uyarlamadır.",
    cite: ["meb2025c"],
  },
  {
    id: "kopya",
    label: "Tahtadaki yazıların bir kopyasını masasına ver",
    good: true,
    why: "Yakın kopya, hem görme hem de yazma hızındaki güçlüğü birlikte karşılar.",
    cite: ["meb2025c"],
  },
  {
    id: "yol",
    label: "Yere çanta ve kablo bırakılmamasını sınıf kuralı yap",
    good: true,
    why: "Az görme + tekerlekli sandalye: yerdeki engeller hem görülmeyebilir hem de geçişi kapatır.",
    cite: ["meb2024"],
  },
  {
    id: "ayri",
    label: "Ali’yi rahat etsin diye arkada, ayrı bir masaya oturt",
    good: false,
    why: "Ayırmak dışlar ve tahtayı görmesini zorlaştırır. Kaynaştırmanın amacı akranlarla birlikte öğrenmektir.",
    cite: ["meb2024"],
  },
  {
    id: "yerine",
    label: "Zaman kaybı olmasın diye seçimleri ve işleri onun yerine yap",
    good: false,
    why: "Çok zaman alsa bile öğrenciye seçim fırsatı tanınmalı, onun yerine seçim yapılmamalıdır.",
    cite: ["meb2024"],
  },
  {
    id: "los",
    label: "Dikkati dağılmasın diye sınıfı loş tut",
    good: false,
    why: "Az görmede genellikle iyi ve parlamasız aydınlatma gerekir. Işık ihtiyacı kişiye göre değişir; uzman görüşü alınmalıdır.",
    cite: ["meb2025c"],
  },
];

function evaluateSeat(r: number, c: number) {
  const notes: { ok: boolean; text: string }[] = [];
  let score = 0;
  if (r === 0) {
    score += 25;
    notes.push({ ok: true, text: "Ön sıra: tahtaya yakın oturmak az gören öğrenci için önemlidir." });
  } else if (r === 1) {
    score += 12;
    notes.push({ ok: false, text: "İkinci sıra fena değil ama az görmede tahtaya mümkün olduğunca yakın oturmak daha iyi." });
  } else {
    notes.push({ ok: false, text: "Arka sıralar: tahtayı görmek zorlaşır." });
  }
  if (c <= 1) {
    score += 15;
    notes.push({ ok: true, text: "Kapıya yakın: tekerlekli sandalyeyle giriş-çıkış rotası kısa ve kalabalıktan uzak." });
  } else {
    notes.push({ ok: false, text: "Kapıdan uzak: sınıfın içinden, sıraların arasından geçmesi gerekir." });
  }
  if (c === COLS - 1) {
    score -= 10;
    notes.push({ ok: false, text: "Pencere kenarı: arkadan ya da yandan gelen ışık tahtada parlama yapar ve gözü yorar." });
  }
  return { score: Math.max(0, score), notes };
}

export function ClassroomLayout() {
  const [seat, setSeat] = useState<[number, number] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const toggle = (id: string) => {
    setChecked(false);
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  };

  const seatEval = seat ? evaluateSeat(seat[0], seat[1]) : null;
  const goodPicked = adjustments.filter((a) => a.good && chosen.includes(a.id)).length;
  const badPicked = adjustments.filter((a) => !a.good && chosen.includes(a.id)).length;
  const totalGood = adjustments.filter((a) => a.good).length;
  const adjScore = Math.max(0, Math.round((goodPicked / totalGood) * 60) - badPicked * 15);
  const total = Math.min(100, (seatEval?.score ?? 0) + adjScore);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      {/* Sınıf planı */}
      <div>
        <h2 className="text-lg font-extrabold text-navy-900">1. Ali için bir sıra seç</h2>
        <div className="card mt-4 p-4">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-navy-900 px-4 py-3 text-white">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <DoorOpen className="size-5" aria-hidden /> Kapı
            </span>
            <span className="rounded bg-success/90 px-6 py-1 text-sm font-bold">Tahta</span>
            <span className="text-sm opacity-0">Kapı</span>
          </div>
          <div className="relative mt-4 flex gap-3">
            <div
              role="grid"
              aria-label="Sınıf oturma planı, üstte tahta, sol üstte kapı, sağda pencereler"
              className="grid flex-1 gap-2"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: ROWS }).map((_, r) =>
                Array.from({ length: COLS }).map((__, c) => {
                  const on = seat?.[0] === r && seat?.[1] === c;
                  return (
                    <motion.button
                      key={`${r}-${c}`}
                      type="button"
                      role="gridcell"
                      aria-selected={on}
                      aria-label={`${r + 1}. sıra, ${c + 1}. sütun${c === COLS - 1 ? ", pencere kenarı" : ""}${c <= 1 ? ", kapıya yakın" : ""}`}
                      onClick={() => {
                        setSeat([r, c]);
                        setChecked(false);
                      }}
                      whileTap={{ scale: 0.95 }}
                      className={`grid h-14 place-items-center rounded-lg border-2 text-xs font-bold transition ${
                        on ? "border-accent bg-accent text-white shadow-lg" : "border-line bg-blue-50 text-navy-800 hover:border-blue-400"
                      }`}
                    >
                      {on ? <Accessibility className="size-6" aria-hidden /> : `${r + 1}-${c + 1}`}
                    </motion.button>
                  );
                }),
              )}
            </div>
            <div className="flex w-8 flex-col items-center justify-around rounded-lg bg-[#fff6d6] py-2 text-[#b38600]" aria-hidden>
              <Sun className="size-5" />
              <span className="text-[0.65rem] font-bold [writing-mode:vertical-rl]">Pencere</span>
              <Sun className="size-5" />
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-blue-50 p-5">
          <p className="font-bold text-navy-900">Ali’yi tanıyalım</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            <li>9 yaşında, 3. sınıfta, kaynaştırma öğrencisi.</li>
            <li>Serebral palsisi var; tekerlekli sandalye kullanıyor, ince motor becerileri sınırlı.</li>
            <li>Az görüyor: yakındaki büyük yazıları okuyabiliyor, uzaktaki ve parlayan yüzeylerdeki yazıları okumakta zorlanıyor.</li>
            <li>Arkadaşlarıyla birlikte olmayı ve hikâye dinlemeyi çok seviyor.</li>
          </ul>
        </div>
      </div>

      {/* Uyarlamalar */}
      <div>
        <h2 className="text-lg font-extrabold text-navy-900">2. Uyarlamaları seç</h2>
        <p className="mt-1 text-sm text-muted">Doğru olduğunu düşündüklerini işaretle. Hepsi doğru değil!</p>
        <ul className="mt-4 space-y-2">
          {adjustments.map((a) => {
            const on = chosen.includes(a.id);
            const show = checked && (on || a.good);
            return (
              <li key={a.id}>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition ${
                    show ? (a.good ? (on ? "border-success bg-success-soft" : "border-dashed border-success/60 bg-white") : "border-accent bg-accent-soft") : on ? "border-blue-500 bg-blue-50" : "border-line bg-white hover:border-blue-300"
                  }`}
                >
                  <input type="checkbox" checked={on} onChange={() => toggle(a.id)} className="mt-1 size-4 accent-blue-600" />
                  <span className="text-sm">
                    <span className="font-semibold">{a.label}</span>
                    <AnimatePresence>
                      {show && (
                        <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="block overflow-hidden">
                          <span className={`mt-1 block font-bold ${a.good ? "text-success" : "text-accent"}`}>
                            {a.good ? (on ? "✓ Doğru seçim" : "Bunu atladın") : "✗ Uygun değil"}
                          </span>
                          <span className="block text-muted">
                            {a.why} <Cite ids={a.cite} />
                          </span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!seat}
            onClick={() => setChecked(true)}
            className="rounded-full bg-navy-900 px-6 py-3 font-bold text-white hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {seat ? "Değerlendir" : "Önce bir sıra seç"}
          </button>
          <button
            type="button"
            onClick={() => {
              setSeat(null);
              setChosen([]);
              setChecked(false);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 font-bold text-navy-900 hover:bg-blue-50"
          >
            <RotateCcw className="size-4" aria-hidden /> Sıfırla
          </button>
        </div>
      </div>

      <AnimatePresence>
        {checked && seatEval && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            aria-live="polite"
            className="surface-dark rounded-3xl p-7 lg:col-span-2"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Erişilebilirlik puanı</p>
                <p className="font-display text-6xl font-extrabold">
                  {total}
                  <span className="text-2xl text-blue-300">/100</span>
                </p>
              </div>
              <p className="max-w-md text-blue-100/90">
                {total >= 85
                  ? "Harika! Ali bu sınıfta hem tahtayı görebilir hem de kendi başına hareket edebilir."
                  : total >= 55
                    ? "İyi bir başlangıç. Aşağıdaki notlara bakarak sınıfı daha da erişilebilir yapabilirsin."
                    : "Ali bu düzende zorlanır. Oturma yerini ve uyarlamaları tekrar düşün."}
              </p>
            </div>
            <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-accent via-blue-400 to-success" initial={{ width: 0 }} animate={{ width: `${total}%` }} transition={{ duration: 0.8 }} />
            </div>
            <ul className="mt-6 grid gap-2 md:grid-cols-2">
              {seatEval.notes.map((n) => (
                <li key={n.text} className="flex gap-2 rounded-xl bg-white/5 p-3 text-sm ring-1 ring-white/10">
                  <span aria-hidden className={n.ok ? "text-[#6ee7b7]" : "text-[#ff9aa8]"}>
                    {n.ok ? "✓" : "!"}
                  </span>
                  {n.text}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-blue-100/80">
              Ders: Görme için en iyi yer ile hareket için en iyi yer aynı olmayabilir. Çoklu yetersizlikte iki ihtiyacı birlikte
              düşünmek gerekir. Bu yüzden sınıf düzeni, öğrencinin bütün ekibiyle (fizyoterapist, görme uzmanı, aile) birlikte planlanır{" "}
              <Cite ids={["meb2024", "meb2025d"]} />.
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
