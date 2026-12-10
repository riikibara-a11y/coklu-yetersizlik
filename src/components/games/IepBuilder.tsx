"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ClipboardList, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { Cite } from "@/components/ui";

type Option = { id: string; text: string; good: boolean; why: string };
type Step = { id: string; title: string; question: string; multi: boolean; options: Option[]; cite: string[] };

const steps: Step[] = [
  {
    id: "ekip",
    title: "Ekip",
    question: "Elif’in BEP geliştirme biriminde kimler olmalı? Uygun olanların hepsini seç.",
    multi: true,
    cite: ["oehy2018"],
    options: [
      { id: "mudur", text: "Okul müdürü ya da görevlendirdiği müdür yardımcısı (başkan)", good: true, why: "Yönetmeliğe göre birime müdür ya da müdür yardımcısı başkanlık eder." },
      { id: "sinif", text: "Elif’in sınıf öğretmeni", good: true, why: "Elif’i her gün gören ve öğretimi yürüten kişi." },
      { id: "ozel", text: "Özel eğitim öğretmeni", good: true, why: "Uyarlamaları ve öğretim yöntemlerini planlar." },
      { id: "rehber", text: "Rehber öğretmen (psikolojik danışman)", good: true, why: "Birimin doğal üyesidir; aile ve RAM ile iletişimi destekler." },
      { id: "veli", text: "Elif’in velisi", good: true, why: "Aile ekibin vazgeçilmez üyesidir; evdeki bilgiyi ve önceliklerini getirir." },
      { id: "ogrenci", text: "Elif’in kendisi (uygun olduğunda)", good: true, why: "Yönetmelik öğrencinin de katılabileceğini belirtir; kendi tercihleri dinlenmelidir." },
      { id: "diger", text: "Sınıftaki diğer öğrencilerin velileri", good: false, why: "BEP gizli bir belgedir; başka velilerin bu toplantıda yeri yoktur." },
    ],
  },
  {
    id: "hedef",
    title: "Hedefler",
    question: "Elif için hangi hedefler uygundur? Hepsini değerlendir, uygun olanları seç.",
    multi: true,
    cite: ["meb2024", "knight2010"],
    options: [
      { id: "kantin", text: "Elif, kantinde resimli menüyü kullanarak 5 denemenin 4’ünde istediği ürünü gösterip sipariş verir.", good: true, why: "İşlevsel, gerçek ortamda ve ölçülebilir (5’te 4)." },
      { id: "sayi", text: "Elif, 1–10 arası nesneleri sayıp 10 denemenin 8’inde doğru sayı kartını gösterir.", good: true, why: "Akademik hedefler de yazılır; ölçüt açık ve gözlenebilir." },
      { id: "isaret", text: "Elif, sınıfta kullanılan 10 temel işareti 3 gün üst üste doğru kullanır.", good: true, why: "İletişim hedefi; işitme yetersizliğine yanıt verir ve ölçülebilir." },
      { id: "uslu", text: "Elif daha uslu olur.", good: false, why: "Ölçülemez ve gözlenemez. Ne zaman başarıldığını kimse bilemez." },
      { id: "ayni", text: "Elif sınıftaki herkesle aynı hedefleri tamamlar.", good: false, why: "BEP bireyseldir; Elif’in performans düzeyinden yola çıkmalıdır." },
      { id: "cihazsiz", text: "Elif işitme cihazı olmadan konuşmaları anlar.", good: false, why: "Gerçekçi değil; amaç desteği kaldırmak değil, destekle katılımı artırmaktır." },
    ],
  },
  {
    id: "destek",
    title: "Destekler",
    question: "Sınıfta hangi destekler sağlanmalı?",
    multi: true,
    cite: ["meb2025d", "meb2024"],
    options: [
      { id: "yuz", text: "Öğretmen konuşurken yüzünü Elif’e dönük tutar.", good: true, why: "Dudak okuma ve yüz ifadesi işitme yetersizliğinde önemli ipuçlarıdır." },
      { id: "gorsel", text: "Yönergeler resimli kartlar ve görsel programla desteklenir.", good: true, why: "Hem işitme hem zihinsel yetersizliğe aynı anda yanıt veren bir uyarlama." },
      { id: "yer", text: "Elif öğretmene yakın, gürültü kaynaklarından uzak oturur.", good: true, why: "Gürültü işitme cihazıyla anlamayı zorlaştırır." },
      { id: "sure", text: "Etkinliklerde ek süre ve bol tekrar verilir.", good: true, why: "Yeni beceriler için daha fazla zaman ve tekrar gerekir." },
      { id: "bagir", text: "Yönergeler daha yüksek sesle, bağırarak verilir.", good: false, why: "Bağırmak sesi bozar, dudak okumayı zorlaştırır ve kaygı yaratır." },
      { id: "muaf", text: "Elif grup çalışmalarından muaf tutulur.", good: false, why: "Akranlarla birlikte öğrenme kaynaştırmanın amacıdır; uyarlama yapılmalı, dışlanmamalıdır." },
    ],
  },
  {
    id: "degerlendirme",
    title: "Değerlendirme",
    question: "Elif’in ilerlemesi nasıl izlenmeli? En uygun seçeneği seç.",
    multi: false,
    cite: ["meb2025b", "isitan2023"],
    options: [
      { id: "sik", text: "Öğretim sırasında sık ve kısa veri toplama (doğru/yanlış kaydı) ve portfolyo", good: true, why: "Sık ve öğretim sırasında yapılan değerlendirme ilerlemeyi net gösterir." },
      { id: "test", text: "Dönem sonunda bir kez standart test", good: false, why: "Standart testlerin norm gruplarında bu öğrenciler yer almaz; sonuçlar doğru yorumlanamaz." },
      { id: "yok", text: "Değerlendirmeye gerek yok, nasılsa yavaş ilerliyor", good: false, why: "Değerlendirme yapılmazsa programın işe yarayıp yaramadığı bilinemez." },
    ],
  },
];

export function IepBuilder() {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const finished = idx >= steps.length;

  const step = steps[Math.min(idx, steps.length - 1)];
  const picked = answers[step.id] ?? [];
  const isRevealed = revealed[step.id];

  const pick = (id: string) => {
    if (isRevealed) return;
    setAnswers((a) => {
      const cur = a[step.id] ?? [];
      const next = step.multi ? (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) : [id];
      return { ...a, [step.id]: next };
    });
  };

  const stepScore = (s: Step) => {
    const p = answers[s.id] ?? [];
    const correct = s.options.filter((o) => (o.good ? p.includes(o.id) : !p.includes(o.id))).length;
    return Math.round((correct / s.options.length) * 100);
  };
  const total = Math.round(steps.reduce((sum, s) => sum + stepScore(s), 0) / steps.length);

  const reset = () => {
    setIdx(0);
    setAnswers({});
    setRevealed({});
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
      {/* Adımlar */}
      <aside>
        <div className="card p-5">
          <p className="flex items-center gap-2 font-extrabold text-navy-900">
            <ClipboardList className="size-5 text-blue-600" aria-hidden /> Elif’in dosyası
          </p>
          <ul className="mt-3 space-y-1.5 text-sm leading-relaxed">
            <li>10 yaşında, 4. sınıf</li>
            <li>Hafif düzeyde zihinsel yetersizlik</li>
            <li>İşitme yetersizliği, işitme cihazı kullanıyor</li>
            <li>Resimlere ve görsel ipuçlarına iyi yanıt veriyor</li>
            <li>Kantinde sipariş vermekte zorlanıyor</li>
          </ul>
        </div>
        <ol className="mt-4 space-y-2" aria-label="BEP adımları">
          {steps.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === idx ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold ${
                i === idx ? "bg-navy-900 text-white" : revealed[s.id] ? "bg-success-soft text-success" : "bg-white text-muted ring-1 ring-line"
              }`}
            >
              <span className="grid size-6 place-items-center rounded-full bg-white/20 text-xs">{revealed[s.id] ? "✓" : i + 1}</span>
              {s.title}
            </li>
          ))}
        </ol>
      </aside>

      <div>
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div key={step.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <p className="font-mono text-sm text-blue-600">
                Adım {idx + 1} / {steps.length}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-navy-900">{step.question}</h2>
              <ul className="mt-6 space-y-2" role={step.multi ? "group" : "radiogroup"} aria-label={step.title}>
                {step.options.map((o) => {
                  const on = picked.includes(o.id);
                  const right = o.good === on;
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        role={step.multi ? "checkbox" : "radio"}
                        aria-checked={on}
                        onClick={() => pick(o.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                          isRevealed
                            ? right
                              ? "border-success bg-success-soft"
                              : "border-accent bg-accent-soft"
                            : on
                              ? "border-blue-600 bg-blue-50"
                              : "border-line bg-white hover:border-blue-300"
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid size-5 shrink-0 place-items-center border-2 ${step.multi ? "rounded" : "rounded-full"} ${
                            on ? "border-blue-600 bg-blue-600 text-white" : "border-line"
                          }`}
                        >
                          {on && <Check className="size-3.5" aria-hidden />}
                        </span>
                        <span className="flex-1">
                          <span className="font-semibold">{o.text}</span>
                          {isRevealed && (
                            <span className="mt-1 flex items-start gap-1.5 text-sm">
                              {right ? <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> : <X className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />}
                              <span>
                                <strong>{o.good ? "Uygun." : "Uygun değil."}</strong> {o.why}
                              </span>
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {isRevealed && (
                <p className="mt-3 text-sm">
                  Kaynak: <Cite ids={step.cite} />
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {idx > 0 && (
                  <button type="button" onClick={() => setIdx(idx - 1)} className="rounded-full border border-line px-5 py-3 font-bold text-navy-900 hover:bg-blue-50">
                    ← Geri
                  </button>
                )}
                {!isRevealed ? (
                  <button
                    type="button"
                    disabled={picked.length === 0}
                    onClick={() => setRevealed((r) => ({ ...r, [step.id]: true }))}
                    className="rounded-full bg-navy-900 px-6 py-3 font-bold text-white hover:bg-navy-800 disabled:opacity-40"
                  >
                    Kontrol et
                  </button>
                ) : (
                  <button type="button" onClick={() => setIdx(idx + 1)} className="rounded-full bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-500">
                    {idx === steps.length - 1 ? "BEP’i tamamla" : "Sonraki adım →"}
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div key="sonuc" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} aria-live="polite">
              <div className="card overflow-hidden">
                <div className="surface-dark flex flex-wrap items-end justify-between gap-4 p-7">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-300">Bireyselleştirilmiş Eğitim Programı</p>
                    <p className="mt-1 text-2xl font-extrabold">Elif · 4. sınıf</p>
                  </div>
                  <p className="font-display text-5xl font-extrabold">
                    {total}
                    <span className="text-xl text-blue-300">/100</span>
                  </p>
                </div>
                <div className="grid gap-0 md:grid-cols-2">
                  {steps.map((s) => (
                    <div key={s.id} className="border-b border-line p-5 md:odd:border-r">
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-navy-900">{s.title}</p>
                        <span className={`chip ${stepScore(s) >= 80 ? "bg-success-soft text-success" : "bg-accent-soft text-accent"}`}>{stepScore(s)}</span>
                      </div>
                      <ul className="mt-2 space-y-1 text-sm">
                        {s.options
                          .filter((o) => o.good)
                          .map((o) => (
                            <li key={o.id} className="flex gap-2">
                              <span aria-hidden className={(answers[s.id] ?? []).includes(o.id) ? "text-success" : "text-muted"}>
                                {(answers[s.id] ?? []).includes(o.id) ? "✓" : "○"}
                              </span>
                              {o.text}
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="p-5 text-sm leading-relaxed">
                  <strong>Hatırla:</strong> Çoklu yetersizlikte BEP, iki yetersizliği ayrı ayrı değil birlikte ele alır. Elif’in görsel
                  desteklerle iyi öğrenmesi, hem işitme hem zihinsel yetersizliğe tek bir uyarlamayla yanıt vermeyi sağladı. MEB’in destek
                  eğitim programları da ek yetersizlik alanlarından hedef eklenmesini öngörür <Cite ids={["meb2021"]} />.
                </div>
              </div>
              <button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 font-bold text-navy-900 hover:bg-blue-50">
                <RotateCcw className="size-4" aria-hidden /> Yeniden oyna
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
