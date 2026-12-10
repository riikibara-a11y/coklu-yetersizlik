"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Cite } from "@/components/ui";

type Item = { text: string; fact: boolean; why: string; cite: string[] };

const items: Item[] = [
  {
    text: "Çoklu yetersizlikte etkiler toplanır: iki yetersizlik = iki kat ihtiyaç.",
    fact: false,
    why: "Etkiler toplanmaz, etkileşir. Birleşik etki, tek bir yetersizliğe yönelik programla karşılanamayacak yeni ihtiyaçlar doğurur.",
    cite: ["cfr300"],
  },
  {
    text: "Türkiye’de çoklu yetersizliği olan bireylerin sayısı kesin olarak bilinmiyor.",
    fact: true,
    why: "MEB’e göre sayı ve oran kesin olarak bilinmiyor; bireyler çoğu zaman başat yetersizlikleriyle tanılanıyor.",
    cite: ["meb2024"],
  },
  {
    text: "ABD’nin IDEA düzenlemesinde işitme-görme yetersizliği çoklu yetersizliğin içinde sayılır.",
    fact: false,
    why: "IDEA, işitme-görme yetersizliğini (deaf-blindness) ayrı bir kategori olarak tanımlar ve çoklu yetersizlikten açıkça hariç tutar.",
    cite: ["cfr300"],
  },
  {
    text: "Konuşamayan bir çocuk iletişim kuramaz.",
    fact: false,
    why: "Bakış, jest, nefes, beden hareketi ve AAC araçlarıyla iletişim kurulabilir. Önemli olan bu sinyalleri tanımaktır.",
    cite: ["meb2024", "harding2011"],
  },
  {
    text: "Ağır yetersizliği olan öğrencilere akademik beceri öğretilemez.",
    fact: false,
    why: "Görev analizi, sistematik ipucu gibi kanıta dayalı yöntemlerle akademik içerik de öğretilebilir.",
    cite: ["knight2010", "bowman2019"],
  },
  {
    text: "İşitme yetersizliği olan çocukların yaklaşık %20–40’ında ek bir yetersizlik görülebilir.",
    fact: true,
    why: "MEB’in ortaöğretim rehberine göre otizm, zihinsel yetersizlik, serebral palsi gibi ek yetersizlikler bu oranda görülebilir.",
    cite: ["meb2025d"],
  },
  {
    text: "Problem davranış çoğu zaman bir iletişim çabasıdır.",
    fact: true,
    why: "Sınırlı iletişim becerisi problem davranışlara yol açabilir; iletişim arttıkça problem davranışlar azalır.",
    cite: ["meb2024"],
  },
  {
    text: "Standart zekâ testleri ağır ve çoklu yetersizliği olan öğrencileri doğru ölçer.",
    fact: false,
    why: "Bu öğrenciler testlerin norm gruplarında yer almaz; duyusal ya da fiziksel nedenlerle düşük performans yanlış yorumlanabilir.",
    cite: ["meb2025b"],
  },
  {
    text: "Serebral palsisi olan her çocukta zihinsel yetersizlik vardır.",
    fact: false,
    why: "Her serebral palsili çocukta bilişsel sorun yoktur; bazılarının zekâsı ortalamanın üzerindedir.",
    cite: ["meb2025a"],
  },
  {
    text: "Çoklu yetersizliğin nedeni çoğu zaman bilinmez.",
    fact: true,
    why: "Bilinen nedenler (genetik, enfeksiyon, erken doğum, kaza…) olsa da pek çok durumda neden belirlenemez.",
    cite: ["cpir"],
  },
  {
    text: "ABD’de çoklu yetersizliği olan öğrencilerin çoğu zamanını genel sınıfta geçirir.",
    fact: false,
    why: "Yalnızca yaklaşık %16’sı okul gününün %80’inden fazlasını genel sınıfta geçirir; bu oran diğer gruplara göre düşüktür.",
    cite: ["nces2024"],
  },
  {
    text: "Zaman kazanmak için öğrencinin yerine seçim yapmak doğru bir yaklaşımdır.",
    fact: false,
    why: "Çok zaman alsa bile seçim fırsatı öğrenciye bırakılmalıdır; bu öz saygıyı ve motivasyonu artırır.",
    cite: ["meb2024"],
  },
];

export function MythOrFact() {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<boolean[]>([]);
  const finished = i >= items.length;
  const item = items[Math.min(i, items.length - 1)];

  const choose = (v: boolean) => {
    if (answer !== null) return;
    setAnswer(v);
    const ok = v === item.fact;
    if (ok) setScore((s) => s + 1);
    setHistory((h) => [...h, ok]);
  };
  const next = () => {
    setAnswer(null);
    setI(i + 1);
  };
  const reset = () => {
    setI(0);
    setAnswer(null);
    setScore(0);
    setHistory([]);
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* İlerleme */}
      <div className="flex gap-1.5" aria-hidden>
        {items.map((_, k) => (
          <span
            key={k}
            className={`h-2 flex-1 rounded-full ${
              k < history.length ? (history[k] ? "bg-success" : "bg-accent") : k === i ? "bg-blue-400" : "bg-line"
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        {finished ? "Bitti" : `${i + 1} / ${items.length}`} · Puan: {score}
      </p>

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div key={i} initial={{ opacity: 0, rotateX: -12, y: 20 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <div className="card mt-6 p-8 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">Bu ifade…</p>
              <p className="mt-4 font-display text-2xl font-bold leading-snug text-navy-900 sm:text-3xl">“{item.text}”</p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[
                  { v: false, label: "Mit", sub: "Yanlış inanış" },
                  { v: true, label: "Gerçek", sub: "Kaynaklarla doğru" },
                ].map((b) => {
                  const picked = answer === b.v;
                  const correct = answer !== null && b.v === item.fact;
                  return (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => choose(b.v)}
                      disabled={answer !== null}
                      className={`rounded-2xl border-2 p-5 transition ${
                        answer === null
                          ? b.v
                            ? "border-success/40 hover:-translate-y-0.5 hover:bg-success-soft"
                            : "border-accent/40 hover:-translate-y-0.5 hover:bg-accent-soft"
                          : correct
                            ? "border-success bg-success text-white"
                            : picked
                              ? "border-accent bg-accent text-white"
                              : "border-line opacity-50"
                      }`}
                    >
                      <span className="block text-2xl font-extrabold">{b.label}</span>
                      <span className="block text-sm opacity-80">{b.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <AnimatePresence>
              {answer !== null && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4" aria-live="polite">
                  <div className={`rounded-2xl border-l-4 p-5 ${answer === item.fact ? "border-success bg-success-soft" : "border-accent bg-accent-soft"}`}>
                    <p className="font-extrabold text-navy-900">
                      {answer === item.fact ? "Doğru bildin!" : "Tam tersi."} Bu bir {item.fact ? "gerçek" : "mit"}.
                    </p>
                    <p className="mt-1 leading-relaxed">
                      {item.why} <Cite ids={item.cite} />
                    </p>
                  </div>
                  <button type="button" onClick={next} autoFocus className="mt-4 rounded-full bg-navy-900 px-6 py-3 font-bold text-white hover:bg-navy-800">
                    {i === items.length - 1 ? "Sonucu gör" : "Sonraki ifade →"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div key="end" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="surface-dark mt-6 rounded-3xl p-8 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Sonuç</p>
            <p className="mt-2 font-display text-6xl font-extrabold">
              {score}
              <span className="text-2xl text-blue-300">/{items.length}</span>
            </p>
            <p className="mx-auto mt-4 max-w-lg text-blue-100/90">
              {score >= 10
                ? "Mitleri ayırt etmekte çok iyisin. Bu bilgiyi çevrenle paylaşmaya ne dersin?"
                : score >= 7
                  ? "İyi gidiyorsun! Yanlış yaptığın ifadelerin kaynaklarına göz atabilirsin."
                  : "Bu mitler çok yaygın; yalnız değilsin. Tanımlar ve Anlamak bölümleri iyi bir başlangıç olur."}
            </p>
            <button type="button" onClick={reset} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-navy-900">
              <RotateCcw className="size-4" aria-hidden /> Tekrar oyna
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
