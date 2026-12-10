"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Cite } from "@/components/ui";

type Key = "zihinsel" | "gorme" | "isitme" | "bedensel" | "osb" | "saglik";

const cards: Record<Key, { label: string; color: string; alone: string; tool: string }> = {
  zihinsel: { label: "Zihinsel", color: "#2f7de1", alone: "Somut materyal, bol tekrar, küçük adımlar", tool: "Görev analizi" },
  gorme: { label: "Görme", color: "#13795b", alone: "Braille, dokunsal materyal, büyütme", tool: "Braille" },
  isitme: { label: "İşitme", color: "#e0a400", alone: "İşaret dili, dudak okuma, görsel ipucu", tool: "İşaret dili" },
  bedensel: { label: "Bedensel", color: "#d7263d", alone: "Erişilebilir ortam, uyarlanmış araçlar", tool: "Fizyoterapi" },
  osb: { label: "Otizm", color: "#7b4fd6", alone: "Görsel program, yapılandırılmış ortam", tool: "Görsel takvim" },
  saglik: { label: "Sağlık", color: "#4a5a70", alone: "Sağlık planı, ilaç ve nöbet takibi", tool: "Sağlık planı" },
};

type Pair = { problem: string; need: string; cite?: string[] };

const pairs: Record<string, Pair> = {
  "gorme+zihinsel": {
    problem: "Braille soyut bir semboller sistemidir; zihinsel yetersizlikte soyut sembolleri öğrenmek çok zaman alabilir.",
    need: "Nesne referansları ve dokunsal semboller: “kaşık” = yemek zamanı. Somut, dokunulabilir iletişim.",
    cite: ["harding2011", "meb2024"],
  },
  "isitme+zihinsel": {
    problem: "İşaret dili de bir dildir; kelime dağarcığı ve dilbilgisi ister. Görsel ipuçlarını yorumlamak da güç olabilir.",
    need: "Basitleştirilmiş işaretler, jestler, resimli kartlar ve tutarlı rutinler. Bütün ekip aynı işaretleri kullanmalı.",
    cite: ["harding2011", "meb2025d"],
  },
  "bedensel+zihinsel": {
    problem: "Somut materyal ve “yaparak öğrenme” önerilir ama ellerini kullanmakta zorlanan çocuk materyali kavrayamayabilir.",
    need: "Uyarlanmış, büyük tutamaklı materyaller; seçim için bakış ya da switch; işlevsel beceri odaklı BEP.",
    cite: ["meb2024", "meb2021"],
  },
  "osb+zihinsel": {
    problem: "Hem iletişim hem öğrenme hızı etkilenir; sözel yönergeler çoğu zaman yetmez.",
    need: "Görsel program, kısa ve somut adımlar, sistematik ipucu ve problem davranışı iletişim olarak okumak.",
    cite: ["meb2024", "knight2010"],
  },
  "saglik+zihinsel": {
    problem: "İlaçlar yorgunluk ve dikkat güçlüğü yapabilir; sık hastane yatışları öğrenmeyi böler.",
    need: "Esnek program, kısa çalışma süreleri, evde eğitim seçeneği ve okul-hastane-aile iletişimi.",
    cite: ["meb2024", "oehy2018"],
  },
  "gorme+isitme": {
    problem: "Dünyayı tanımanın iki ana kanalı birlikte etkilenir; ne görsel ipucu ne de sesli anlatım tek başına çalışır.",
    need: "Dokunsal işaret dili, dokunsal semboller, birebir iletişim partneri. Not: IDEA bu durumu ayrı bir kategori (işitme-görme yetersizliği) olarak tanımlar.",
    cite: ["cfr300"],
  },
  "bedensel+gorme": {
    problem: "Görme yetersizliğinde önerilen Braille ve dokunsal materyaller ince motor beceri ister.",
    need: "Sesli kitaplar, ekran okuyucular, switch ile çalışan cihazlar, büyük ve kabartmalı materyaller.",
    cite: ["meb2025c", "meb2021"],
  },
  "gorme+osb": {
    problem: "Otizmde önerilen görsel programlar ve resimli kartlar görme yetersizliğinde kullanılamaz.",
    need: "Dokunsal program: her etkinlik için bir nesne kutusu. Yapılandırılmış, öngörülebilir rutinler.",
    cite: ["harding2011"],
  },
  "gorme+saglik": {
    problem: "Serebral görme bozukluğu (CVI) gibi beyin kaynaklı görme sorunları gün içinde dalgalanabilir; nöbetler bunu artırabilir.",
    need: "Gün içinde değişen performansı izleyen sık değerlendirme, yorgunlukta kısa ve sade materyal.",
    cite: ["meb2024", "meb2025b"],
  },
  "bedensel+isitme": {
    problem: "İşaret dili eller ve kollarla yapılır; bedensel yetersizlikte işaret üretmek zorlaşabilir.",
    need: "Uyarlanmış işaretler, resimli iletişim panosu, sesli çıktı veren AAC cihazı.",
    cite: ["meb2024"],
  },
  "isitme+osb": {
    problem: "İkisi de iletişimi ve sosyal etkileşimi etkiler; hangi güçlüğün hangisinden kaynaklandığını ayırmak zorlaşır.",
    need: "İki alanı da bilen ekip, görsel destekli iletişim, dikkatli ve çok kaynaklı değerlendirme.",
    cite: ["meb2025d", "meb2025b"],
  },
  "isitme+saglik": {
    problem: "Sık enfeksiyonlar ve hastane yatışları cihaz kullanımını ve dil gelişimini aksatabilir.",
    need: "Cihaz bakımı ve takibinin sağlık planına eklenmesi; aileyle sürekli iletişim.",
    cite: ["meb2024"],
  },
  "bedensel+osb": {
    problem: "Görsel program kartlarını kendi başına alıp yerleştirmek, ortamda bağımsız dolaşmak zorlaşır.",
    need: "Masaya sabitlenmiş görsel program, erişilebilir yerleşim, switch ile seçim.",
    cite: ["meb2024"],
  },
  "bedensel+saglik": {
    problem: "Serebral palsiye epilepsi, beslenme ve solunum sorunları eşlik edebilir. Serebral palsili çocukların %22–40’ında epilepsi görülür.",
    need: "Nöbet planı, beslenme ve pozisyonlama planı, fizyoterapist ile sağlık ekibinin sınıfla iş birliği.",
    cite: ["meb2025a", "zandbelt2025"],
  },
  "osb+saglik": {
    problem: "Ağrı ya da rahatsızlık sözel olarak anlatılamayınca problem davranış olarak ortaya çıkabilir.",
    need: "Davranışın işlevini anlamak: “Bu davranışla bana ne söylüyor?” Sağlık nedenlerini her zaman kontrol etmek.",
    cite: ["meb2024"],
  },
};

const keyOf = (a: Key, b: Key) => [a, b].sort().join("+");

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
  const [selected, setSelected] = useState<Key[]>([]);

  const toggle = (k: Key) =>
    setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : s.length >= 3 ? s : [...s, k]));

  const combos: [Key, Key][] = [];
  for (let i = 0; i < selected.length; i++) for (let j = i + 1; j < selected.length; j++) combos.push([selected[i], selected[j]]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className="text-lg font-extrabold text-navy-900">1. Kartları seç (en fazla 3)</h2>
        <div role="group" aria-label="Yetersizlik kartları" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(Object.keys(cards) as Key[]).map((k) => {
            const c = cards[k];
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
                className={`relative overflow-hidden rounded-2xl border-2 p-4 text-left transition ${
                  on ? "text-white shadow-lg" : "bg-white hover:-translate-y-0.5"
                } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                style={{ borderColor: c.color, background: on ? c.color : undefined }}
              >
                <span className="block text-lg font-extrabold">{c.label}</span>
                <span className={`mt-1 block text-xs leading-snug ${on ? "text-white/90" : "text-muted"}`}>{c.alone}</span>
                {on && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-white/25 text-sm">✓</span>}
              </motion.button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-muted">Her kartın altında, o yetersizlik tek başına olsaydı önerilen tipik destek yazıyor.</p>

        <div className="card mt-6 p-4">
          <svg viewBox="0 0 400 300" className="w-full" role="img" aria-label={selected.length ? `Seçilen: ${selected.map((k) => cards[k].label).join(", ")}` : "Henüz kart seçilmedi"}>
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
                    fill={cards[k].color}
                    style={{ mixBlendMode: "multiply" }}
                  />
                );
              })}
            </AnimatePresence>
            {selected.length === 0 && (
              <text x="200" y="155" textAnchor="middle" fill="#4a5a70" fontSize="15">
                Kart seçtikçe daireler burada kesişecek
              </text>
            )}
            {selected.map((k, i) => {
              const pos = positions[selected.length as 1 | 2 | 3][i];
              const dx = selected.length === 1 ? 0 : (pos.x - 200) * 1.1;
              const dy = selected.length === 3 ? (pos.y - 143) * 1.0 : 0;
              return (
                <text key={k} x={pos.x + dx} y={pos.y + dy + 5} textAnchor="middle" fontWeight="800" fontSize="15" fill="#0b1220">
                  {cards[k].label}
                </text>
              );
            })}
            {selected.length >= 2 && (
              <text x="200" y={selected.length === 3 ? 150 : 155} textAnchor="middle" fontWeight="900" fontSize="22" fill="#fff">
                ?
              </text>
            )}
          </svg>
        </div>
      </div>

      <div aria-live="polite">
        <h2 className="text-lg font-extrabold text-navy-900">2. Kesişimde ne oluyor?</h2>
        {selected.length < 2 ? (
          <div className="mt-4 rounded-2xl bg-blue-50 p-6">
            <p className="leading-relaxed">
              {selected.length === 0
                ? "İki ya da üç kart seç. Tek bir yetersizlik için önerilen desteğin, ikinci bir yetersizlik eklenince neden yetmediğini burada göreceksin."
                : `${cards[selected[0]].label} tek başına olsaydı: ${cards[selected[0]].alone}. Şimdi ikinci bir kart ekle.`}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {combos.map(([a, b]) => {
                const p = pairs[keyOf(a, b)];
                return (
                  <motion.article
                    key={keyOf(a, b)}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="card overflow-hidden"
                  >
                    <div className="flex items-center gap-2 border-b border-line bg-blue-50 px-5 py-3">
                      <span className="size-3 rounded-full" style={{ background: cards[a].color }} />
                      <span className="font-bold">{cards[a].label}</span>
                      <span className="text-muted">+</span>
                      <span className="size-3 rounded-full" style={{ background: cards[b].color }} />
                      <span className="font-bold">{cards[b].label}</span>
                    </div>
                    <div className="grid gap-4 p-5 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent">Çakışma</p>
                        <p className="mt-1 text-sm leading-relaxed">{p.problem}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-success">Yeni ihtiyaç</p>
                        <p className="mt-1 text-sm leading-relaxed">{p.need}</p>
                      </div>
                    </div>
                    {p.cite && (
                      <p className="px-5 pb-4 text-xs">
                        <Cite ids={p.cite} />
                      </p>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
            {selected.length === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="surface-dark rounded-2xl p-5">
                <p className="font-bold">Üç yetersizlik = üç kesişim + ortada bir tane daha</p>
                <p className="mt-1 text-sm text-blue-100/90">
                  Çakışmalar kart sayısından hızlı artar. Bu yüzden çoklu yetersizlikte tek bir uzman yetmez; çok disiplinli bir ekip ve
                  tamamen kişiye özel bir program gerekir <Cite ids={["meb2024"]} />.
                </p>
              </motion.div>
            )}
            <button
              type="button"
              onClick={() => setSelected([])}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-bold text-navy-900 hover:bg-blue-50"
            >
              <RotateCcw className="size-4" aria-hidden /> Baştan başla
            </button>
          </div>
        )}
        <div className="mt-6 rounded-2xl border-l-4 border-blue-500 bg-white p-5 ring-1 ring-line">
          <p className="font-bold text-navy-900">Neden önemli?</p>
          <p className="mt-1 text-sm leading-relaxed">
            IDEA, çoklu yetersizliği tam da bu yüzden tanımlar: yetersizliklerin birleşik etkisi, yalnızca birine yönelik programlarla
            karşılanamayacak ihtiyaçlar doğurur <Cite ids={["cfr300"]} />.
          </p>
        </div>
      </div>
    </div>
  );
}
