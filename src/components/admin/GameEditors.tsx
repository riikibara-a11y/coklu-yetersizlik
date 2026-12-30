"use client";

import type { KartKodu } from "@/data/oyunlar/birlesik-etki";
import type { OgrenciKodu } from "@/data/oyunlar/empati";
import type { SiteContent } from "@/data/site-content";
import { AddButton, Field, PanelCard, RemoveButton, StringListEditor, TextArea } from "./AdminWidgets";

type Updater = (fn: (prev: SiteContent) => SiteContent) => void;

export function OkulKosusuEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const sorular = data.oyunVerileri.okulKosusu.sorular;
  const setSorular = (next: typeof sorular) =>
    update((p) => ({ ...p, oyunVerileri: { ...p.oyunVerileri, okulKosusu: { sorular: next } } }));

  return (
    <div className="space-y-6">
      <PanelCard
        title={`Okul Koşusu · Soru Bankası (${sorular.length} Soru)`}
        desc="Koşu sırasında soru kartı toplandığında çıkan çoktan seçmeli sorular."
        action={
          <AddButton
            label="Yeni Soru Ekle"
            onClick={() =>
              setSorular([
                {
                  soru: "Yeni soru metni?",
                  siklar: ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı"],
                  dogru: 0,
                  aciklama: "Doğru cevabın kısa açıklaması.",
                },
                ...sorular,
              ])
            }
          />
        }
      >
        <div className="space-y-4">
          {sorular.map((q, idx) => (
            <div key={idx} className="rounded-2xl border border-line p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand">Soru #{idx + 1}</span>
                <RemoveButton onClick={() => setSorular(sorular.filter((_, i) => i !== idx))} />
              </div>
              <Field
                label="Soru Cümlesi"
                value={q.soru}
                onChange={(soru) => {
                  const next = [...sorular];
                  next[idx] = { ...q, soru };
                  setSorular(next);
                }}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {q.siklar.map((sik, sIdx) => {
                  const isCorrect = q.dogru === sIdx;
                  return (
                    <div
                      key={sIdx}
                      className={`rounded-xl border p-3 transition ${
                        isCorrect ? "border-success bg-success-soft/50" : "border-line bg-tint/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-heading">{"ABCD"[sIdx] ?? sIdx + 1} Şıkkı</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...sorular];
                            next[idx] = { ...q, dogru: sIdx };
                            setSorular(next);
                          }}
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold transition ${
                            isCorrect ? "bg-success text-white" : "bg-surface text-muted hover:text-heading"
                          }`}
                        >
                          {isCorrect ? "✓ Doğru Şık" : "Doğru Yap"}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={sik}
                        aria-label={`Soru ${idx + 1} şık ${sIdx + 1}`}
                        onChange={(e) => {
                          const next = [...sorular];
                          const siklar = [...q.siklar];
                          siklar[sIdx] = e.target.value;
                          next[idx] = { ...q, siklar };
                          setSorular(next);
                        }}
                        className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-blue-500"
                      />
                    </div>
                  );
                })}
              </div>
              <Field
                label="Cevap Sonrası Açıklama"
                value={q.aciklama}
                onChange={(aciklama) => {
                  const next = [...sorular];
                  next[idx] = { ...q, aciklama };
                  setSorular(next);
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function MitAvcisiEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const ma = data.oyunVerileri.mitAvcisi;
  const setMa = (patch: Partial<typeof ma>) =>
    update((p) => ({ ...p, oyunVerileri: { ...p.oyunVerileri, mitAvcisi: { ...ma, ...patch } } }));

  return (
    <div className="space-y-6">
      <PanelCard
        title={`Mitler (${ma.mitler.length} Yanlış İnanış)`}
        desc="Oyunda dokunulmaması / avlanması gereken yanlış yargılar (kısa tutmanız önerilir)."
        action={
          <AddButton
            label="Yeni Mit Ekle"
            onClick={() => setMa({ mitler: [{ metin: "Yeni yanlış yargı…", aciklama: "Neden yanlış olduğunun açıklaması." }, ...ma.mitler] })}
          />
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          {ma.mitler.map((m, idx) => (
            <div key={idx} className="rounded-xl border border-line p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-accent">Mit #{idx + 1}</span>
                <RemoveButton onClick={() => setMa({ mitler: ma.mitler.filter((_, i) => i !== idx) })} />
              </div>
              <Field
                label="Ekrandan Geçen İfade"
                value={m.metin}
                onChange={(metin) => {
                  const mitler = [...ma.mitler];
                  mitler[idx] = { ...m, metin };
                  setMa({ mitler });
                }}
              />
              <Field
                label="Oyun Sonu Açıklaması"
                value={m.aciklama}
                onChange={(aciklama) => {
                  const mitler = [...ma.mitler];
                  mitler[idx] = { ...m, aciklama };
                  setMa({ mitler });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>

      <PanelCard
        title={`Gerçekler (${ma.gercekler.length} Doğru Bilgi)`}
        desc="Oyunda toplanması gereken doğru yargılar."
        action={
          <AddButton
            label="Yeni Gerçek Ekle"
            onClick={() => setMa({ gercekler: [{ metin: "Yeni doğru bilgi…", aciklama: "Kısa açıklama." }, ...ma.gercekler] })}
          />
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          {ma.gercekler.map((g, idx) => (
            <div key={idx} className="rounded-xl border border-line p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-success">Gerçek #{idx + 1}</span>
                <RemoveButton onClick={() => setMa({ gercekler: ma.gercekler.filter((_, i) => i !== idx) })} />
              </div>
              <Field
                label="Ekrandan Geçen İfade"
                value={g.metin}
                onChange={(metin) => {
                  const gercekler = [...ma.gercekler];
                  gercekler[idx] = { ...g, metin };
                  setMa({ gercekler });
                }}
              />
              <Field
                label="Oyun Sonu Açıklaması"
                value={g.aciklama}
                onChange={(aciklama) => {
                  const gercekler = [...ma.gercekler];
                  gercekler[idx] = { ...g, aciklama };
                  setMa({ gercekler });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function DestekYilaniEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const list = data.oyunVerileri.destekYilani.ogrenciler;
  const setList = (ogrenciler: typeof list) =>
    update((p) => ({ ...p, oyunVerileri: { ...p.oyunVerileri, destekYilani: { ogrenciler } } }));

  return (
    <div className="space-y-6">
      <PanelCard
        title={`Destek Yılanı · Öğrenciler ve Destekler (${list.length} Öğrenci)`}
        desc="Her öğrenci için toplanacak doğru destekleri ve kaçınılacak yanlış uygulamaları düzenleyin."
      >
        <div className="space-y-5">
          {list.map((st, idx) => (
            <div key={idx} className="rounded-2xl border border-line p-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label={`Öğrenci ${idx + 1} Adı`}
                  value={st.ad}
                  onChange={(ad) => {
                    const next = [...list];
                    next[idx] = { ...st, ad };
                    setList(next);
                  }}
                />
                <Field
                  label="Durum / Yetersizlik Açıklaması"
                  value={st.ihtiyac}
                  onChange={(ihtiyac) => {
                    const next = [...list];
                    next[idx] = { ...st, ihtiyac };
                    setList(next);
                  }}
                />
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <StringListEditor
                  label="Toplanacak Doğru Destekler (En az 5)"
                  items={st.dogru}
                  addLabel="Doğru destek ekle"
                  onChange={(dogru) => {
                    const next = [...list];
                    next[idx] = { ...st, dogru };
                    setList(next);
                  }}
                />
                <StringListEditor
                  label="Kaçınılacak Yanlış Çeldiriciler"
                  items={st.yanlis}
                  addLabel="Çeldirici ekle"
                  onChange={(yanlis) => {
                    const next = [...list];
                    next[idx] = { ...st, yanlis };
                    setList(next);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function EngeliKirEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const bolumler = data.oyunVerileri.engeliKir.bolumler;
  const setBolumler = (next: typeof bolumler) =>
    update((p) => ({ ...p, oyunVerileri: { ...p.oyunVerileri, engeliKir: { bolumler: next } } }));

  return (
    <div className="space-y-6">
      {bolumler.map((b, bIdx) => (
        <PanelCard key={bIdx} title={`Engeli Kır · ${b.ad}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Bölüm Başlığı"
              value={b.ad}
              onChange={(ad) => {
                const next = [...bolumler];
                next[bIdx] = { ...b, ad };
                setBolumler(next);
              }}
            />
            <Field
              label="Bölüm Kısa Açıklaması"
              value={b.aciklama}
              onChange={(aciklama) => {
                const next = [...bolumler];
                next[bIdx] = { ...b, aciklama };
                setBolumler(next);
              }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {b.engeller.map((en, eIdx) => (
              <div key={eIdx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
                <Field
                  label={`Taş #${eIdx + 1} Üstündeki Engel`}
                  value={en.engel}
                  onChange={(engel) => {
                    const next = [...bolumler];
                    const engeller = [...b.engeller];
                    engeller[eIdx] = { ...en, engel };
                    next[bIdx] = { ...b, engeller };
                    setBolumler(next);
                  }}
                />
                <Field
                  label="Kırılınca Çıkan Çözüm"
                  value={en.cozum}
                  onChange={(cozum) => {
                    const next = [...bolumler];
                    const engeller = [...b.engeller];
                    engeller[eIdx] = { ...en, cozum };
                    next[bIdx] = { ...b, engeller };
                    setBolumler(next);
                  }}
                />
              </div>
            ))}
          </div>
        </PanelCard>
      ))}
    </div>
  );
}

export function BirlesikEtkiEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const be = data.oyunVerileri.birlesikEtki;
  const setBe = (patch: Partial<typeof be>) =>
    update((p) => ({ ...p, oyunVerileri: { ...p.oyunVerileri, birlesikEtki: { ...be, ...patch } } }));

  return (
    <div className="space-y-6">
      <PanelCard title="Yetersizlik Kartları (6 Kart)">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(be.kartlar) as KartKodu[]).map((k) => {
            const c = be.kartlar[k];
            return (
              <div key={k} className="rounded-xl border border-line p-3.5 space-y-2">
                <Field
                  label={`Kart Adı (${k})`}
                  value={c.ad}
                  onChange={(ad) => setBe({ kartlar: { ...be.kartlar, [k]: { ...c, ad } } })}
                />
                <Field
                  label="Tek Başına İşe Yarayan Destek"
                  value={c.tekBasina}
                  onChange={(tekBasina) => setBe({ kartlar: { ...be.kartlar, [k]: { ...c, tekBasina } } })}
                />
              </div>
            );
          })}
        </div>
      </PanelCard>

      <PanelCard title="Sayfa Yönergeleri ve Üçlü Kesişim Notu">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Üst Açıklama"
            value={be.metinler.sayfaAciklamasi}
            onChange={(sayfaAciklamasi) => setBe({ metinler: { ...be.metinler, sayfaAciklamasi } })}
          />
          <Field
            label="Kart Seçim Başlığı"
            value={be.metinler.kartBasligi}
            onChange={(kartBasligi) => setBe({ metinler: { ...be.metinler, kartBasligi } })}
          />
          <Field
            label="Sahne Bölümü Başlığı"
            value={be.metinler.sahneBasligi}
            onChange={(sahneBasligi) => setBe({ metinler: { ...be.metinler, sahneBasligi } })}
          />
          <Field
            label="Kart Alt Notu"
            value={be.metinler.kartAltNotu}
            onChange={(kartAltNotu) => setBe({ metinler: { ...be.metinler, kartAltNotu } })}
          />
        </div>
        <TextArea label="Üç Kart Seçilince Çıkan Kapanış Notu" rows={3} value={be.ucluNot} onChange={(ucluNot) => setBe({ ucluNot })} />
      </PanelCard>

      <PanelCard title="Kesişim Senaryoları (15 Gerçek Hayat Örneği)">
        <div className="space-y-4">
          {Object.entries(be.senaryolar).map(([key, sc]) => (
            <div key={key} className="rounded-2xl border border-line p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">Kesişim: {key}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Çocuğun Adı"
                  value={sc.cocuk}
                  onChange={(cocuk) => setBe({ senaryolar: { ...be.senaryolar, [key]: { ...sc, cocuk } } })}
                />
                <Field
                  label="Geçtiği An / Ders"
                  value={sc.an}
                  onChange={(an) => setBe({ senaryolar: { ...be.senaryolar, [key]: { ...sc, an } } })}
                />
              </div>
              <TextArea
                label="Sahne (Ne oldu?)"
                rows={2}
                value={sc.sahne}
                onChange={(sahne) => setBe({ senaryolar: { ...be.senaryolar, [key]: { ...sc, sahne } } })}
              />
              <TextArea
                label="Neden tek başına destek yetmedi?"
                rows={2}
                value={sc.neden}
                onChange={(neden) => setBe({ senaryolar: { ...be.senaryolar, [key]: { ...sc, neden } } })}
              />
              <TextArea
                label="Ne işe yaradı? (Çözüm)"
                rows={2}
                value={sc.cozum}
                onChange={(cozum) => setBe({ senaryolar: { ...be.senaryolar, [key]: { ...sc, cozum } } })}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function OnunYerindeEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const oy = data.oyunVerileri.onunYerinde;
  const setOy = (patch: Partial<typeof oy>) =>
    update((p) => ({ ...p, oyunVerileri: { ...p.oyunVerileri, onunYerinde: { ...oy, ...patch } } }));

  return (
    <div className="space-y-6">
      <PanelCard title="Genel Ekran Başlıkları ve Yönergeler">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Oyun Başlığı" value={oy.genel.baslik} onChange={(baslik) => setOy({ genel: { ...oy.genel, baslik } })} />
          <Field label="Alt Başlık" value={oy.genel.altBaslik} onChange={(altBaslik) => setOy({ genel: { ...oy.genel, altBaslik } })} />
        </div>
        <TextArea label="Giriş Açıklaması" rows={2} value={oy.genel.aciklama} onChange={(aciklama) => setOy({ genel: { ...oy.genel, aciklama } })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Hedef: Sınıf" value={oy.genel.hedefSinif} onChange={(hedefSinif) => setOy({ genel: { ...oy.genel, hedefSinif } })} />
          <Field label="Hedef: Pano" value={oy.genel.hedefBilinmiyor} onChange={(hedefBilinmiyor) => setOy({ genel: { ...oy.genel, hedefBilinmiyor } })} />
          <Field label="Hedef: Müzik Odası" value={oy.genel.hedefMuzik} onChange={(hedefMuzik) => setOy({ genel: { ...oy.genel, hedefMuzik } })} />
          <Field label="Bitiş Tebrik Başlığı" value={oy.genel.bitti} onChange={(bitti) => setOy({ genel: { ...oy.genel, bitti } })} />
        </div>
      </PanelCard>

      <PanelCard title="5 Öğrenci Profili, Kurallar ve Çözümler">
        <div className="space-y-5">
          {(Object.keys(oy.ogrenciler) as OgrenciKodu[]).map((kod) => {
            const st = oy.ogrenciler[kod];
            const setSt = (patch: Partial<typeof st>) =>
              setOy({ ogrenciler: { ...oy.ogrenciler, [kod]: { ...st, ...patch } } });
            return (
              <div key={kod} className="rounded-2xl border border-line p-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Öğrenci Adı" value={st.ad} onChange={(ad) => setSt({ ad })} />
                  <Field label="Yetersizlik Durumu" value={st.durum} onChange={(durum) => setSt({ durum })} />
                  <Field label="Mekân Adı" value={st.mekan} onChange={(mekan) => setSt({ mekan })} />
                </div>
                <TextArea label="Giriş Tanıtımı" rows={2} value={st.tanitim} onChange={(tanitim) => setSt({ tanitim })} />
                <div className="grid gap-4 md:grid-cols-2">
                  <StringListEditor label="Oyun Kuralları" items={st.kurallar} onChange={(kurallar) => setSt({ kurallar })} />
                  <StringListEditor label="Bu Engelleri Ne Kaldırırdı?" items={st.cozumler} onChange={(cozumler) => setSt({ cozumler })} />
                </div>
              </div>
            );
          })}
        </div>
      </PanelCard>

      <PanelCard title="Oyun İçi Engel ve Uyarı Mesajları">
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(oy.engeller) as (keyof typeof oy.engeller)[]).map((k) => (
            <Field
              key={k}
              label={`Mesaj (${k})`}
              value={oy.engeller[k]}
              onChange={(val) => setOy({ engeller: { ...oy.engeller, [k]: val } })}
            />
          ))}
        </div>
      </PanelCard>

      <PanelCard title="Mert’in İletişim Panosu Sembolleri">
        <div className="grid gap-3 sm:grid-cols-3">
          {oy.iletisimPanosu.map((item, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3 grid grid-cols-[4.5rem_1fr] gap-2">
              <Field
                label="Simge"
                value={item.simge}
                onChange={(simge) => {
                  const iletisimPanosu = [...oy.iletisimPanosu];
                  iletisimPanosu[idx] = { ...item, simge };
                  setOy({ iletisimPanosu });
                }}
              />
              <Field
                label="Etiket"
                value={item.ad}
                onChange={(ad) => {
                  const iletisimPanosu = [...oy.iletisimPanosu];
                  iletisimPanosu[idx] = { ...item, ad };
                  setOy({ iletisimPanosu });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}
