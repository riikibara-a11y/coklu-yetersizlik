"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { GlossaryTerm } from "@/data/glossary";
import type { SiteContent } from "@/data/site-content";
import { AddButton, Field, HeroEditor, PanelCard, RemoveButton, StringListEditor, TextArea } from "./AdminWidgets";

type Updater = (fn: (prev: SiteContent) => SiteContent) => void;

const glossaryCategories: GlossaryTerm["category"][] = [
  "Temel kavram",
  "Mevzuat ve hizmet",
  "İletişim ve teknoloji",
  "Öğretim",
  "Sağlık",
];

function extractYoutubeId(raw: string): string {
  const v = raw.trim();
  const m = v.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : v;
}

export function GenelEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const g = data.genel;
  const set = (patch: Partial<SiteContent["genel"]>) => update((p) => ({ ...p, genel: { ...p.genel, ...patch } }));

  return (
    <div className="space-y-6">
      <PanelCard title="Site Kimliği ve Üst Menü" desc="Tüm sayfalarda görünen logo yanındaki başlık ve menü isimleri.">
        <Field label="Site Adı" value={g.siteAdi} onChange={(siteAdi) => set({ siteAdi })} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {g.nav.map((item, idx) => (
            <Field
              key={item.href}
              label={`Menü (${item.href})`}
              value={item.label}
              onChange={(label) => {
                const nav = [...g.nav];
                nav[idx] = { ...nav[idx], label };
                set({ nav });
              }}
            />
          ))}
          <Field label="Alt Menü Hakkımızda" value={g.hakkimizdaEtiketi} onChange={(hakkimizdaEtiketi) => set({ hakkimizdaEtiketi })} />
        </div>
      </PanelCard>

      <PanelCard title="Alt Bilgi (Footer)" desc="Sayfaların en altındaki açıklama, iletişim adresi ve üçlü daire etiketleri.">
        <TextArea label="Alt Bilgi Açıklaması" value={g.footerAciklama} rows={3} onChange={(footerAciklama) => set({ footerAciklama })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bölümler Başlığı" value={g.footerBolumlerBaslik} onChange={(footerBolumlerBaslik) => set({ footerBolumlerBaslik })} />
          <Field label="İletişim E-posta Adresi" value={g.iletisimEposta} onChange={(iletisimEposta) => set({ iletisimEposta })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {([0, 1, 2] as const).map((i) => (
            <Field
              key={i}
              label={`Kesişen Daire ${i + 1}`}
              value={g.footerDaireler[i]}
              onChange={(val) => {
                const next: [string, string, string] = [...g.footerDaireler] as [string, string, string];
                next[i] = val;
                set({ footerDaireler: next });
              }}
            />
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function AnaSayfaEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.anaSayfa;
  const set = (patch: Partial<SiteContent["anaSayfa"]>) => update((p) => ({ ...p, anaSayfa: { ...p.anaSayfa, ...patch } }));

  return (
    <div className="space-y-6">
      <PanelCard title="Ana Sayfa Üst Alan (Hero)" desc="Tren sahnesinin solundaki karşılama başlığı ve butonlar.">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Başlık Başlangıcı" value={c.heroBaslikOn} onChange={(heroBaslikOn) => set({ heroBaslikOn })} />
          <Field label="Mavi Vurgulu Kısım" value={c.heroBaslikVurgu} onChange={(heroBaslikVurgu) => set({ heroBaslikVurgu })} />
          <Field label="Başlık Sonu" value={c.heroBaslikSon} onChange={(heroBaslikSon) => set({ heroBaslikSon })} />
        </div>
        <TextArea label="Giriş Paragrafı" value={c.heroAciklama} rows={3} onChange={(heroAciklama) => set({ heroAciklama })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Kalın Vurgulanacak İfade" value={c.heroKalinIfade} onChange={(heroKalinIfade) => set({ heroKalinIfade })} />
          <Field label="1. Buton Yazısı" value={c.butonBir} onChange={(butonBir) => set({ butonBir })} />
          <Field label="2. Buton Yazısı" value={c.butonIki} onChange={(butonIki) => set({ butonIki })} />
        </div>
      </PanelCard>

      <PanelCard title="Sayılarla Çoklu Yetersizlik (4 Kart)">
        <div className="grid gap-4 sm:grid-cols-2">
          {c.istatistikler.map((st, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-4 space-y-2">
              <Field
                label={`Kart ${idx + 1} · Sayı / Oran`}
                value={st.value}
                onChange={(value) => {
                  const istatistikler = [...c.istatistikler];
                  istatistikler[idx] = { ...st, value };
                  set({ istatistikler });
                }}
              />
              <Field
                label="Açıklama"
                value={st.label}
                onChange={(label) => {
                  const istatistikler = [...c.istatistikler];
                  istatistikler[idx] = { ...st, label };
                  set({ istatistikler });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>

      <PanelCard title="1 + 1 ≠ 2 Bölümü ve Kesişim Şeması">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.anaFikirKicker} onChange={(anaFikirKicker) => set({ anaFikirKicker })} />
          <Field label="Bölüm Başlığı" value={c.anaFikirBaslik} onChange={(anaFikirBaslik) => set({ anaFikirBaslik })} />
        </div>
        <TextArea label="Açıklama Metni" value={c.anaFikirMetin} rows={4} onChange={(anaFikirMetin) => set({ anaFikirMetin })} />
        <div className="grid gap-3 sm:grid-cols-5">
          <Field label="Sol Daire" value={c.vennSol} onChange={(vennSol) => set({ vennSol })} />
          <Field label="Sağ Daire" value={c.vennSag} onChange={(vennSag) => set({ vennSag })} />
          <Field label="Kesişim Üst" value={c.vennOrtaUst} onChange={(vennOrtaUst) => set({ vennOrtaUst })} />
          <Field label="Kesişim Alt" value={c.vennOrtaAlt} onChange={(vennOrtaAlt) => set({ vennOrtaAlt })} />
          <Field label="Kesişim Örnek" value={c.vennOrtaNot} onChange={(vennOrtaNot) => set({ vennOrtaNot })} />
        </div>
        <Field label="Alt Bağlantı Yazısı" value={c.vennBaglanti} onChange={(vennBaglanti) => set({ vennBaglanti })} />
      </PanelCard>

      <PanelCard title="Sitede Neler Var? (Bölüm Kartları)">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.bolumlerKicker} onChange={(bolumlerKicker) => set({ bolumlerKicker })} />
          <Field label="Başlık" value={c.bolumlerBaslik} onChange={(bolumlerBaslik) => set({ bolumlerBaslik })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {c.bolumKartlari.map((bk, idx) => (
            <div key={bk.href} className="rounded-xl border border-line p-4 space-y-2">
              <Field
                label={`Kart Başlığı (${bk.href})`}
                value={bk.title}
                onChange={(title) => {
                  const bolumKartlari = [...c.bolumKartlari];
                  bolumKartlari[idx] = { ...bk, title };
                  set({ bolumKartlari });
                }}
              />
              <TextArea
                label="Kart Açıklaması"
                rows={2}
                value={bk.desc}
                onChange={(desc) => {
                  const bolumKartlari = [...c.bolumKartlari];
                  bolumKartlari[idx] = { ...bk, desc };
                  set({ bolumKartlari });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>

      <PanelCard title="Oyunlar Başlığı ve Kapanış Alıntısı">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Oyunlar Üst Etiket" value={c.oyunlarUst} onChange={(oyunlarUst) => set({ oyunlarUst })} />
          <Field label="Oyunlar Başlığı" value={c.oyunlarBaslik} onChange={(oyunlarBaslik) => set({ oyunlarBaslik })} />
          <Field label="Oyna Bağlantı Metni" value={c.oyunOynaEtiketi} onChange={(oyunOynaEtiketi) => set({ oyunOynaEtiketi })} />
        </div>
        <TextArea label="Sayfa Sonu Alıntısı" rows={3} value={c.alinti} onChange={(alinti) => set({ alinti })} />
      </PanelCard>
    </div>
  );
}

export function TanimlarEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.tanimlar;
  const set = (patch: Partial<SiteContent["tanimlar"]>) => update((p) => ({ ...p, tanimlar: { ...p.tanimlar, ...patch } }));

  return (
    <div className="space-y-6">
      <HeroEditor hero={c.hero} onChange={(hero) => set({ hero })} />

      <PanelCard title="IDEA Tanımı">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.idea.kicker} onChange={(kicker) => set({ idea: { ...c.idea, kicker } })} />
          <Field label="Başlık" value={c.idea.title} onChange={(title) => set({ idea: { ...c.idea, title } })} />
        </div>
        <Field label="İngilizce Kutu Başlığı" value={c.idea.enLabel} onChange={(enLabel) => set({ idea: { ...c.idea, enLabel } })} />
        <TextArea label="İngilizce Alıntı" rows={3} value={c.idea.enQuote} onChange={(enQuote) => set({ idea: { ...c.idea, enQuote } })} />
        <Field label="Türkçe Kutu Başlığı" value={c.idea.trLabel} onChange={(trLabel) => set({ idea: { ...c.idea, trLabel } })} />
        <TextArea label="Türkçe Açıklama" rows={3} value={c.idea.trText} onChange={(trText) => set({ idea: { ...c.idea, trText } })} />
        <div className="grid gap-3 md:grid-cols-3">
          {c.idea.kartlar.map((k, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label={`Kart ${idx + 1} Başlık`}
                value={k.t}
                onChange={(t) => {
                  const kartlar = [...c.idea.kartlar];
                  kartlar[idx] = { ...k, t };
                  set({ idea: { ...c.idea, kartlar } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={2}
                value={k.d}
                onChange={(d) => {
                  const kartlar = [...c.idea.kartlar];
                  kartlar[idx] = { ...k, d };
                  set({ idea: { ...c.idea, kartlar } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="Bilgi Kutusu Başlığı" value={c.idea.calloutTitle} onChange={(calloutTitle) => set({ idea: { ...c.idea, calloutTitle } })} />
        <TextArea label="Bilgi Kutusu Metni" rows={2} value={c.idea.calloutBody} onChange={(calloutBody) => set({ idea: { ...c.idea, calloutBody } })} />
      </PanelCard>

      <PanelCard title="MEB Tanımı ve Örnek Kombinasyonlar">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.meb.kicker} onChange={(kicker) => set({ meb: { ...c.meb, kicker } })} />
          <Field label="Başlık" value={c.meb.title} onChange={(title) => set({ meb: { ...c.meb, title } })} />
        </div>
        <TextArea label="Giriş Cümlesi" rows={2} value={c.meb.lead} onChange={(lead) => set({ meb: { ...c.meb, lead } })} />
        <TextArea label="Kart Açıklaması" rows={3} value={c.meb.kartMetin} onChange={(kartMetin) => set({ meb: { ...c.meb, kartMetin } })} />
        <Field label="Kombinasyonlar Başlığı" value={c.meb.ornekBaslik} onChange={(ornekBaslik) => set({ meb: { ...c.meb, ornekBaslik } })} />
        <StringListEditor
          label="Örnek Kombinasyon Etiketleri"
          items={c.meb.kombinasyonlar}
          addLabel="Kombinasyon ekle"
          onChange={(kombinasyonlar) => set({ meb: { ...c.meb, kombinasyonlar } })}
        />
        <Field label="Alt Kısa Not" value={c.meb.altNot} onChange={(altNot) => set({ meb: { ...c.meb, altNot } })} />
      </PanelCard>

      <PanelCard title="Türk Mevzuatı (2006 & 2018)">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.mevzuat.kicker} onChange={(kicker) => set({ mevzuat: { ...c.mevzuat, kicker } })} />
          <Field label="Başlık" value={c.mevzuat.title} onChange={(title) => set({ mevzuat: { ...c.mevzuat, title } })} />
        </div>
        <TextArea label="Giriş" rows={2} value={c.mevzuat.lead} onChange={(lead) => set({ mevzuat: { ...c.mevzuat, lead } })} />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line p-4 space-y-2">
            <Field label="Sol Kart Etiketi" value={c.mevzuat.kart2006Etiket} onChange={(kart2006Etiket) => set({ mevzuat: { ...c.mevzuat, kart2006Etiket } })} />
            <TextArea label="Sol Kart Metni" rows={3} value={c.mevzuat.kart2006Metin} onChange={(kart2006Metin) => set({ mevzuat: { ...c.mevzuat, kart2006Metin } })} />
          </div>
          <div className="rounded-xl border border-line p-4 space-y-2">
            <Field label="Sağ Kart Etiketi" value={c.mevzuat.kart2018Etiket} onChange={(kart2018Etiket) => set({ mevzuat: { ...c.mevzuat, kart2018Etiket } })} />
            <TextArea label="Sağ Kart Metni" rows={3} value={c.mevzuat.kart2018Metin} onChange={(kart2018Metin) => set({ mevzuat: { ...c.mevzuat, kart2018Metin } })} />
          </div>
        </div>
        <Field label="Uyarı Kutusu Başlığı" value={c.mevzuat.calloutTitle} onChange={(calloutTitle) => set({ mevzuat: { ...c.mevzuat, calloutTitle } })} />
        <TextArea label="Uyarı Kutusu Metni" rows={2} value={c.mevzuat.calloutBody} onChange={(calloutBody) => set({ mevzuat: { ...c.mevzuat, calloutBody } })} />
        <Field label="Alt Kutu Başlığı" value={c.mevzuat.yakinTanimBaslik} onChange={(yakinTanimBaslik) => set({ mevzuat: { ...c.mevzuat, yakinTanimBaslik } })} />
        <TextArea label="Alt Kutu Metni" rows={3} value={c.mevzuat.yakinTanimMetin} onChange={(yakinTanimMetin) => set({ mevzuat: { ...c.mevzuat, yakinTanimMetin } })} />
      </PanelCard>

      <PanelCard title="Ağır ve Çoklu Yetersizlik (PIMD) & Ortak Noktalar">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="PIMD Üst Etiket" value={c.acy.kicker} onChange={(kicker) => set({ acy: { ...c.acy, kicker } })} />
          <Field label="PIMD Başlık" value={c.acy.title} onChange={(title) => set({ acy: { ...c.acy, title } })} />
        </div>
        <TextArea label="PIMD Giriş" rows={2} value={c.acy.lead} onChange={(lead) => set({ acy: { ...c.acy, lead } })} />
        <div className="grid gap-4 sm:grid-cols-2">
          {c.acy.kartlar.map((k, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-4 space-y-2">
              <Field
                label="Ölçüt Başlığı"
                value={k.deger}
                onChange={(deger) => {
                  const kartlar = [...c.acy.kartlar];
                  kartlar[idx] = { ...k, deger };
                  set({ acy: { ...c.acy, kartlar } });
                }}
              />
              <Field
                label="Açıklama"
                value={k.aciklama}
                onChange={(aciklama) => {
                  const kartlar = [...c.acy.kartlar];
                  kartlar[idx] = { ...k, aciklama };
                  set({ acy: { ...c.acy, kartlar } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="PIMD Alt Not" value={c.acy.altNot} onChange={(altNot) => set({ acy: { ...c.acy, altNot } })} />

        <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Ortak Nokta Etiket" value={c.ortak.kicker} onChange={(kicker) => set({ ortak: { ...c.ortak, kicker } })} />
          <Field label="Ortak Nokta Başlık" value={c.ortak.title} onChange={(title) => set({ ortak: { ...c.ortak, title } })} />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {c.ortak.maddeler.map((m, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label={`${idx + 1}. Madde Başlığı`}
                value={m.t}
                onChange={(t) => {
                  const maddeler = [...c.ortak.maddeler];
                  maddeler[idx] = { ...m, t };
                  set({ ortak: { ...c.ortak, maddeler } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={2}
                value={m.d}
                onChange={(d) => {
                  const maddeler = [...c.ortak.maddeler];
                  maddeler[idx] = { ...m, d };
                  set({ ortak: { ...c.ortak, maddeler } });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function SozlukEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const [filter, setFilter] = useState("");
  const terms = data.sozluk;
  const setTerms = (sozluk: GlossaryTerm[]) => update((p) => ({ ...p, sozluk }));
  const sb = data.tanimlar.sozlukBolumu;

  const q = filter.trim().toLocaleLowerCase("tr-TR");

  return (
    <div className="space-y-6">
      <PanelCard title="Sözlük Bölümü Başlığı">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field
            label="Üst Etiket"
            value={sb.kicker}
            onChange={(kicker) => update((p) => ({ ...p, tanimlar: { ...p.tanimlar, sozlukBolumu: { ...sb, kicker } } }))}
          />
          <Field
            label="Başlık"
            value={sb.title}
            onChange={(title) => update((p) => ({ ...p, tanimlar: { ...p.tanimlar, sozlukBolumu: { ...sb, title } } }))}
          />
        </div>
        <Field
          label="Açıklama"
          value={sb.lead}
          onChange={(lead) => update((p) => ({ ...p, tanimlar: { ...p.tanimlar, sozlukBolumu: { ...sb, lead } } }))}
        />
      </PanelCard>

      <PanelCard
        title={`Terimler Sözlüğü (${terms.length} Terim)`}
        desc="Yeni terim ekleyebilir, mevcut tanımları veya kategorilerini değiştirebilirsiniz."
        action={
          <AddButton
            label="Yeni Terim Ekle"
            onClick={() =>
              setTerms([
                { term: "Yeni Terim", aka: "", category: "Temel kavram", definition: "Terim açıklamasını buraya yazın." },
                ...terms,
              ])
            }
          />
        }
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Sözlük terimlerinde ara…"
            className="w-full rounded-xl border border-line bg-tint/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-4">
          {terms.map((t, idx) => {
            if (q && !`${t.term} ${t.aka ?? ""} ${t.definition}`.toLocaleLowerCase("tr-TR").includes(q)) return null;
            return (
              <div key={idx} className="rounded-2xl border border-line p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand">Terim #{idx + 1}</span>
                  <RemoveButton onClick={() => setTerms(terms.filter((_, i) => i !== idx))} />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field
                    label="Terim Adı"
                    value={t.term}
                    onChange={(term) => {
                      const next = [...terms];
                      next[idx] = { ...t, term };
                      setTerms(next);
                    }}
                  />
                  <Field
                    label="Alternatif / İngilizce Ad (İsteğe bağlı)"
                    value={t.aka ?? ""}
                    onChange={(aka) => {
                      const next = [...terms];
                      next[idx] = { ...t, aka: aka || undefined };
                      setTerms(next);
                    }}
                  />
                  <label className="block">
                    <span className="block text-sm font-semibold text-heading">Kategori</span>
                    <select
                      value={t.category}
                      onChange={(e) => {
                        const next = [...terms];
                        next[idx] = { ...t, category: e.target.value as GlossaryTerm["category"] };
                        setTerms(next);
                      }}
                      className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-blue-500"
                    >
                      {glossaryCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <TextArea
                  label="Tanım / Açıklama"
                  rows={2}
                  value={t.definition}
                  onChange={(definition) => {
                    const next = [...terms];
                    next[idx] = { ...t, definition };
                    setTerms(next);
                  }}
                />
              </div>
            );
          })}
        </div>
      </PanelCard>
    </div>
  );
}

export function AnlamakEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.anlamak;
  const set = (patch: Partial<SiteContent["anlamak"]>) => update((p) => ({ ...p, anlamak: { ...p.anlamak, ...patch } }));

  return (
    <div className="space-y-6">
      <HeroEditor hero={c.hero} onChange={(hero) => set({ hero })} />

      <PanelCard title="Yaygınlık ve Sayılar">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.yayginlik.kicker} onChange={(kicker) => set({ yayginlik: { ...c.yayginlik, kicker } })} />
          <Field label="Başlık" value={c.yayginlik.title} onChange={(title) => set({ yayginlik: { ...c.yayginlik, title } })} />
        </div>
        <TextArea label="Giriş" rows={2} value={c.yayginlik.lead} onChange={(lead) => set({ yayginlik: { ...c.yayginlik, lead } })} />
        <div className="grid gap-3 md:grid-cols-3">
          {c.yayginlik.kartlar.map((k, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label="Büyük Değer"
                value={k.deger}
                onChange={(deger) => {
                  const kartlar = [...c.yayginlik.kartlar];
                  kartlar[idx] = { ...k, deger };
                  set({ yayginlik: { ...c.yayginlik, kartlar } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={2}
                value={k.aciklama}
                onChange={(aciklama) => {
                  const kartlar = [...c.yayginlik.kartlar];
                  kartlar[idx] = { ...k, aciklama };
                  set({ yayginlik: { ...c.yayginlik, kartlar } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="1. Kutu Başlığı" value={c.yayginlik.callout1Title} onChange={(callout1Title) => set({ yayginlik: { ...c.yayginlik, callout1Title } })} />
        <TextArea label="1. Kutu Metni" rows={2} value={c.yayginlik.callout1Body} onChange={(callout1Body) => set({ yayginlik: { ...c.yayginlik, callout1Body } })} />
        <Field label="2. Kutu Başlığı" value={c.yayginlik.callout2Title} onChange={(callout2Title) => set({ yayginlik: { ...c.yayginlik, callout2Title } })} />
        <TextArea label="2. Kutu Metni" rows={2} value={c.yayginlik.callout2Body} onChange={(callout2Body) => set({ yayginlik: { ...c.yayginlik, callout2Body } })} />
      </PanelCard>

      <PanelCard title="Nedenler (Etiyoloji · 3 Dönem)">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.nedenler.kicker} onChange={(kicker) => set({ nedenler: { ...c.nedenler, kicker } })} />
          <Field label="Başlık" value={c.nedenler.title} onChange={(title) => set({ nedenler: { ...c.nedenler, title } })} />
        </div>
        <Field label="Giriş" value={c.nedenler.lead} onChange={(lead) => set({ nedenler: { ...c.nedenler, lead } })} />
        {c.nedenler.donemler.map((d, idx) => (
          <div key={idx} className="rounded-xl border border-line p-4 space-y-3">
            <Field
              label={`${idx + 1}. Dönem Başlığı`}
              value={d.t}
              onChange={(t) => {
                const donemler = [...c.nedenler.donemler];
                donemler[idx] = { ...d, t };
                set({ nedenler: { ...c.nedenler, donemler } });
              }}
            />
            <StringListEditor
              label="Etmenler"
              items={d.items}
              onChange={(items) => {
                const donemler = [...c.nedenler.donemler];
                donemler[idx] = { ...d, items };
                set({ nedenler: { ...c.nedenler, donemler } });
              }}
            />
          </div>
        ))}
        <TextArea label="Kapanış Paragrafı" rows={2} value={c.nedenler.altMetin} onChange={(altMetin) => set({ nedenler: { ...c.nedenler, altMetin } })} />
      </PanelCard>

      <PanelCard title="Beş Gelişim Alanında Özellikler (Sekmeler)">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.ozellikler.kicker} onChange={(kicker) => set({ ozellikler: { ...c.ozellikler, kicker } })} />
          <Field label="Başlık" value={c.ozellikler.title} onChange={(title) => set({ ozellikler: { ...c.ozellikler, title } })} />
        </div>
        <TextArea label="Giriş" rows={2} value={c.ozellikler.lead} onChange={(lead) => set({ ozellikler: { ...c.ozellikler, lead } })} />
        {c.ozellikler.alanlar.map((a, idx) => (
          <div key={a.id} className="rounded-xl border border-line p-4 space-y-3">
            <Field
              label={`Sekme ${idx + 1} Başlığı`}
              value={a.label}
              onChange={(label) => {
                const alanlar = [...c.ozellikler.alanlar];
                alanlar[idx] = { ...a, label };
                set({ ozellikler: { ...c.ozellikler, alanlar } });
              }}
            />
            <StringListEditor
              label={`${a.label} Özellik Maddeleri`}
              items={a.items}
              onChange={(items) => {
                const alanlar = [...c.ozellikler.alanlar];
                alanlar[idx] = { ...a, items };
                set({ ozellikler: { ...c.ozellikler, alanlar } });
              }}
            />
          </div>
        ))}
      </PanelCard>

      <PanelCard title="Sağlık Boyutu">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.saglik.kicker} onChange={(kicker) => set({ saglik: { ...c.saglik, kicker } })} />
          <Field label="Başlık" value={c.saglik.title} onChange={(title) => set({ saglik: { ...c.saglik, title } })} />
        </div>
        <Field label="Giriş" value={c.saglik.lead} onChange={(lead) => set({ saglik: { ...c.saglik, lead } })} />
        <StringListEditor
          label="Sık Görülen Sağlık Sorunları"
          items={c.saglik.sorunlar}
          onChange={(sorunlar) => set({ saglik: { ...c.saglik, sorunlar } })}
        />
        <Field label="Örnek Kutu Başlığı" value={c.saglik.calloutTitle} onChange={(calloutTitle) => set({ saglik: { ...c.saglik, calloutTitle } })} />
        <TextArea label="Örnek Kutu Metni" rows={2} value={c.saglik.calloutBody} onChange={(calloutBody) => set({ saglik: { ...c.saglik, calloutBody } })} />
      </PanelCard>
    </div>
  );
}

export function EgitimEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.egitim;
  const set = (patch: Partial<SiteContent["egitim"]>) => update((p) => ({ ...p, egitim: { ...p.egitim, ...patch } }));

  return (
    <div className="space-y-6">
      <HeroEditor hero={c.hero} onChange={(hero) => set({ hero })} />

      <PanelCard title="Tanılama ve Değerlendirme">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.tanilama.kicker} onChange={(kicker) => set({ tanilama: { ...c.tanilama, kicker } })} />
          <Field label="Başlık" value={c.tanilama.title} onChange={(title) => set({ tanilama: { ...c.tanilama, title } })} />
        </div>
        <TextArea label="Giriş" rows={2} value={c.tanilama.lead} onChange={(lead) => set({ tanilama: { ...c.tanilama, lead } })} />
        <div className="grid gap-3 sm:grid-cols-2">
          {c.tanilama.adimlar.map((s, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label={`Adım ${idx + 1} Başlığı`}
                value={s.t}
                onChange={(t) => {
                  const adimlar = [...c.tanilama.adimlar];
                  adimlar[idx] = { ...s, t };
                  set({ tanilama: { ...c.tanilama, adimlar } });
                }}
              />
              <Field
                label="Açıklama"
                value={s.d}
                onChange={(d) => {
                  const adimlar = [...c.tanilama.adimlar];
                  adimlar[idx] = { ...s, d };
                  set({ tanilama: { ...c.tanilama, adimlar } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="1. Kutu Başlığı" value={c.tanilama.callout1Title} onChange={(callout1Title) => set({ tanilama: { ...c.tanilama, callout1Title } })} />
        <TextArea label="1. Kutu Metni" rows={2} value={c.tanilama.callout1Body} onChange={(callout1Body) => set({ tanilama: { ...c.tanilama, callout1Body } })} />
        <Field label="2. Kutu Başlığı" value={c.tanilama.callout2Title} onChange={(callout2Title) => set({ tanilama: { ...c.tanilama, callout2Title } })} />
        <TextArea label="2. Kutu Metni" rows={2} value={c.tanilama.callout2Body} onChange={(callout2Body) => set({ tanilama: { ...c.tanilama, callout2Body } })} />
        <Field label="Sınıf Değerlendirme Başlığı" value={c.tanilama.sinifBaslik} onChange={(sinifBaslik) => set({ tanilama: { ...c.tanilama, sinifBaslik } })} />
        <StringListEditor
          label="Sınıf Değerlendirme Yöntemleri"
          items={c.tanilama.sinifYontemler}
          onChange={(sinifYontemler) => set({ tanilama: { ...c.tanilama, sinifYontemler } })}
        />
        <TextArea label="Sınıf Değerlendirme Açıklaması" rows={2} value={c.tanilama.sinifAciklama} onChange={(sinifAciklama) => set({ tanilama: { ...c.tanilama, sinifAciklama } })} />
      </PanelCard>

      <PanelCard title="Eğitim Ortamları ve Kaynaştırma">
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.ortamlar.kicker} onChange={(kicker) => set({ ortamlar: { ...c.ortamlar, kicker } })} />
          <Field label="Başlık" value={c.ortamlar.title} onChange={(title) => set({ ortamlar: { ...c.ortamlar, title } })} />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {c.ortamlar.kartlar.map((k, idx) => (
            <div key={idx} className="rounded-xl border border-line p-3.5 space-y-2">
              <Field
                label="Madde Etiketi"
                value={k.c}
                onChange={(mc) => {
                  const kartlar = [...c.ortamlar.kartlar];
                  kartlar[idx] = { ...k, c: mc };
                  set({ ortamlar: { ...c.ortamlar, kartlar } });
                }}
              />
              <Field
                label="Başlık"
                value={k.t}
                onChange={(t) => {
                  const kartlar = [...c.ortamlar.kartlar];
                  kartlar[idx] = { ...k, t };
                  set({ ortamlar: { ...c.ortamlar, kartlar } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={3}
                value={k.d}
                onChange={(d) => {
                  const kartlar = [...c.ortamlar.kartlar];
                  kartlar[idx] = { ...k, d };
                  set({ ortamlar: { ...c.ortamlar, kartlar } });
                }}
              />
            </div>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {c.ortamlar.istatistikler.map((st, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label="Oran"
                value={st.v}
                onChange={(v) => {
                  const istatistikler = [...c.ortamlar.istatistikler];
                  istatistikler[idx] = { ...st, v };
                  set({ ortamlar: { ...c.ortamlar, istatistikler } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={2}
                value={st.l}
                onChange={(l) => {
                  const istatistikler = [...c.ortamlar.istatistikler];
                  istatistikler[idx] = { ...st, l };
                  set({ ortamlar: { ...c.ortamlar, istatistikler } });
                }}
              />
            </div>
          ))}
        </div>
        <TextArea label="Alt Paragraf" rows={2} value={c.ortamlar.altMetin} onChange={(altMetin) => set({ ortamlar: { ...c.ortamlar, altMetin } })} />
      </PanelCard>

      <PanelCard title="BEP, Öğretim Yöntemleri, AAC ve Destek Hizmetleri">
        <Field label="BEP Başlık" value={c.bep.title} onChange={(title) => set({ bep: { ...c.bep, title } })} />
        <TextArea label="BEP Giriş" rows={2} value={c.bep.lead} onChange={(lead) => set({ bep: { ...c.bep, lead } })} />
        <Field label="BEP Koyu Kutu Üst Etiket" value={c.bep.kutuUst} onChange={(kutuUst) => set({ bep: { ...c.bep, kutuUst } })} />
        <TextArea label="BEP Koyu Kutu Kural Metni" rows={2} value={c.bep.kutuMetin} onChange={(kutuMetin) => set({ bep: { ...c.bep, kutuMetin } })} />
        <TextArea label="BEP Alt Açıklama" rows={2} value={c.bep.altMetin} onChange={(altMetin) => set({ bep: { ...c.bep, altMetin } })} />

        <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
          {c.yontemler.kartlar.map((yk, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label={`Yöntem ${idx + 1} Başlığı`}
                value={yk.t}
                onChange={(t) => {
                  const kartlar = [...c.yontemler.kartlar];
                  kartlar[idx] = { ...yk, t };
                  set({ yontemler: { ...c.yontemler, kartlar } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={2}
                value={yk.d}
                onChange={(d) => {
                  const kartlar = [...c.yontemler.kartlar];
                  kartlar[idx] = { ...yk, d };
                  set({ yontemler: { ...c.yontemler, kartlar } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="Matematik Kutusu Başlığı" value={c.yontemler.calloutTitle} onChange={(calloutTitle) => set({ yontemler: { ...c.yontemler, calloutTitle } })} />
        <TextArea label="Matematik Kutusu Metni" rows={2} value={c.yontemler.calloutBody} onChange={(calloutBody) => set({ yontemler: { ...c.yontemler, calloutBody } })} />

        <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
          {c.aac.duzeyler.map((lv, idx) => (
            <div key={idx} className="rounded-xl border border-line p-3.5 space-y-2">
              <Field
                label={`AAC Düzey 0${idx + 1}`}
                value={lv.t}
                onChange={(t) => {
                  const duzeyler = [...c.aac.duzeyler];
                  duzeyler[idx] = { ...lv, t };
                  set({ aac: { ...c.aac, duzeyler } });
                }}
              />
              <Field
                label="Örnekler"
                value={lv.ex}
                onChange={(ex) => {
                  const duzeyler = [...c.aac.duzeyler];
                  duzeyler[idx] = { ...lv, ex };
                  set({ aac: { ...c.aac, duzeyler } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="AAC Araştırma Örneği Başlığı" value={c.aac.ornekBaslik} onChange={(ornekBaslik) => set({ aac: { ...c.aac, ornekBaslik } })} />
        <TextArea label="AAC Araştırma Örneği Metni" rows={2} value={c.aac.ornekMetin} onChange={(ornekMetin) => set({ aac: { ...c.aac, ornekMetin } })} />

        <div className="grid gap-3 border-t border-line pt-4 md:grid-cols-3">
          {c.destek.kartlar.map((dk, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label={`Destek Kartı ${idx + 1}`}
                value={dk.t}
                onChange={(t) => {
                  const kartlar = [...c.destek.kartlar];
                  kartlar[idx] = { ...dk, t };
                  set({ destek: { ...c.destek, kartlar } });
                }}
              />
              <TextArea
                label="Açıklama"
                rows={3}
                value={dk.d}
                onChange={(d) => {
                  const kartlar = [...c.destek.kartlar];
                  kartlar[idx] = { ...dk, d };
                  set({ destek: { ...c.destek, kartlar } });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function AilelerEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.aileler;
  const set = (patch: Partial<SiteContent["aileler"]>) => update((p) => ({ ...p, aileler: { ...p.aileler, ...patch } }));
  const tb = c.tepkilerBolumu;

  return (
    <div className="space-y-6">
      <HeroEditor hero={c.hero} onChange={(hero) => set({ hero })} />

      <PanelCard title="Ailelerin Deneyimi ve Güçlükler">
        <TextArea label="Bölüm Açıklaması" rows={3} value={c.deneyim.lead} onChange={(lead) => set({ deneyim: { ...c.deneyim, lead } })} />
        <div className="grid gap-3 sm:grid-cols-2">
          {c.deneyim.guclukler.map((g, idx) => (
            <div key={idx} className="rounded-xl bg-tint/60 p-3.5 space-y-2">
              <Field
                label={`Güçlük ${idx + 1} Başlığı`}
                value={g.t}
                onChange={(t) => {
                  const guclukler = [...c.deneyim.guclukler];
                  guclukler[idx] = { ...g, t };
                  set({ deneyim: { ...c.deneyim, guclukler } });
                }}
              />
              <Field
                label="Açıklama"
                value={g.d}
                onChange={(d) => {
                  const guclukler = [...c.deneyim.guclukler];
                  guclukler[idx] = { ...g, d };
                  set({ deneyim: { ...c.deneyim, guclukler } });
                }}
              />
            </div>
          ))}
        </div>
        <Field label="Uyarı Kutusu Başlığı" value={c.deneyim.calloutTitle} onChange={(calloutTitle) => set({ deneyim: { ...c.deneyim, calloutTitle } })} />
        <TextArea label="Uyarı Kutusu Metni" rows={2} value={c.deneyim.calloutBody} onChange={(calloutBody) => set({ deneyim: { ...c.deneyim, calloutBody } })} />
      </PanelCard>

      <PanelCard title="Okul-Aile İş Birliği ve Evde Yapılabilecekler">
        <TextArea label="İş Birliği Giriş Metni" rows={2} value={c.isbirligi.lead} onChange={(lead) => set({ isbirligi: { ...c.isbirligi, lead } })} />
        <div className="grid gap-3 sm:grid-cols-2">
          {c.isbirligi.adimlar.map((a, idx) => (
            <div key={idx} className="rounded-xl border border-line p-3.5 space-y-2">
              <Field
                label={`0${idx + 1} Başlık`}
                value={a.t}
                onChange={(t) => {
                  const adimlar = [...c.isbirligi.adimlar];
                  adimlar[idx] = { ...a, t };
                  set({ isbirligi: { ...c.isbirligi, adimlar } });
                }}
              />
              <Field
                label="Açıklama"
                value={a.d}
                onChange={(d) => {
                  const adimlar = [...c.isbirligi.adimlar];
                  adimlar[idx] = { ...a, d };
                  set({ isbirligi: { ...c.isbirligi, adimlar } });
                }}
              />
            </div>
          ))}
        </div>
        <StringListEditor
          label="Evde Yapılabilecekler (Pratik Öneriler)"
          items={c.evde.oneriler}
          addLabel="Öneri ekle"
          onChange={(oneriler) => set({ evde: { ...c.evde, oneriler } })}
        />
      </PanelCard>

      <PanelCard
        title={`Annelerin Kendi Sözleriyle Tepkileri (${tb.tepkiler.length} Kart)`}
        action={
          <AddButton
            label="Yeni Tepki Kartı Ekle"
            onClick={() =>
              set({
                tepkilerBolumu: {
                  ...tb,
                  tepkiler: [{ tema: "Yeni Tema", soz: "Annenin sözü…", ozet: "Kısa açıklama…" }, ...tb.tepkiler],
                },
              })
            }
          />
        }
      >
        <TextArea
          label="Bölüm Giriş Açıklaması"
          rows={2}
          value={tb.lead}
          onChange={(lead) => set({ tepkilerBolumu: { ...tb, lead } })}
        />
        <div className="grid gap-4 md:grid-cols-2">
          {tb.tepkiler.map((tp, idx) => (
            <div key={idx} className="rounded-2xl border border-line p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand">Kart #{idx + 1}</span>
                <RemoveButton
                  onClick={() =>
                    set({ tepkilerBolumu: { ...tb, tepkiler: tb.tepkiler.filter((_, i) => i !== idx) } })
                  }
                />
              </div>
              <Field
                label="Tema Başlığı"
                value={tp.tema}
                onChange={(tema) => {
                  const next = [...tb.tepkiler];
                  next[idx] = { ...tp, tema };
                  set({ tepkilerBolumu: { ...tb, tepkiler: next } });
                }}
              />
              <Field
                label="Annenin Sözü (Tırnak içi)"
                value={tp.soz}
                onChange={(soz) => {
                  const next = [...tb.tepkiler];
                  next[idx] = { ...tp, soz };
                  set({ tepkilerBolumu: { ...tb, tepkiler: next } });
                }}
              />
              <TextArea
                label="Özet Açıklama"
                rows={2}
                value={tp.ozet}
                onChange={(ozet) => {
                  const next = [...tb.tepkiler];
                  next[idx] = { ...tp, ozet };
                  set({ tepkilerBolumu: { ...tb, tepkiler: next } });
                }}
              />
            </div>
          ))}
        </div>

        <div className="grid gap-6 border-t border-line pt-4 md:grid-cols-2">
          <div className="space-y-3">
            <Field label="Sol Kutu Başlığı" value={tb.cevreBaslik} onChange={(cevreBaslik) => set({ tepkilerBolumu: { ...tb, cevreBaslik } })} />
            <StringListEditor
              label="Çevreden Beklentiler"
              items={tb.cevreMaddeler}
              onChange={(cevreMaddeler) => set({ tepkilerBolumu: { ...tb, cevreMaddeler } })}
            />
          </div>
          <div className="space-y-3">
            <Field label="Sağ Kutu Başlığı" value={tb.devletBaslik} onChange={(devletBaslik) => set({ tepkilerBolumu: { ...tb, devletBaslik } })} />
            <StringListEditor
              label="Devletten Beklentiler"
              items={tb.devletMaddeler}
              onChange={(devletMaddeler) => set({ tepkilerBolumu: { ...tb, devletMaddeler } })}
            />
          </div>
        </div>
      </PanelCard>
    </div>
  );
}

export function TurkiyeEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.turkiye;
  const set = (patch: Partial<SiteContent["turkiye"]>) => update((p) => ({ ...p, turkiye: { ...p.turkiye, ...patch } }));

  return (
    <div className="space-y-6">
      <HeroEditor hero={c.hero} onChange={(hero) => set({ hero })} />

      <PanelCard
        title="Zaman Çizelgesi"
        action={
          <AddButton
            label="Yeni Yıl Ekle"
            onClick={() =>
              set({
                zaman: {
                  ...c.zaman,
                  olaylar: [...c.zaman.olaylar, { y: "2026", t: "Yeni Gelişme", d: "Açıklama…" }],
                },
              })
            }
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <Field label="Üst Etiket" value={c.zaman.kicker} onChange={(kicker) => set({ zaman: { ...c.zaman, kicker } })} />
          <Field label="Başlık" value={c.zaman.title} onChange={(title) => set({ zaman: { ...c.zaman, title } })} />
        </div>
        <div className="space-y-3">
          {c.zaman.olaylar.map((ev, idx) => (
            <div key={idx} className="rounded-xl border border-line p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand">Olay #{idx + 1}</span>
                <RemoveButton
                  onClick={() =>
                    set({ zaman: { ...c.zaman, olaylar: c.zaman.olaylar.filter((_, i) => i !== idx) } })
                  }
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                <Field
                  label="Yıl"
                  value={ev.y}
                  onChange={(y) => {
                    const olaylar = [...c.zaman.olaylar];
                    olaylar[idx] = { ...ev, y };
                    set({ zaman: { ...c.zaman, olaylar } });
                  }}
                />
                <Field
                  label="Başlık"
                  value={ev.t}
                  onChange={(t) => {
                    const olaylar = [...c.zaman.olaylar];
                    olaylar[idx] = { ...ev, t };
                    set({ zaman: { ...c.zaman, olaylar } });
                  }}
                />
              </div>
              <TextArea
                label="Açıklama"
                rows={2}
                value={ev.d}
                onChange={(d) => {
                  const olaylar = [...c.zaman.olaylar];
                  olaylar[idx] = { ...ev, d };
                  set({ zaman: { ...c.zaman, olaylar } });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>

      <PanelCard title="Veri ve Tanım Boşluğu Kutuları">
        <Field label="1. Kutu Başlığı" value={c.bosluk.callout1Title} onChange={(callout1Title) => set({ bosluk: { ...c.bosluk, callout1Title } })} />
        <TextArea label="1. Kutu Metni" rows={2} value={c.bosluk.callout1Body} onChange={(callout1Body) => set({ bosluk: { ...c.bosluk, callout1Body } })} />
        <Field label="2. Kutu Başlığı" value={c.bosluk.callout2Title} onChange={(callout2Title) => set({ bosluk: { ...c.bosluk, callout2Title } })} />
        <TextArea label="2. Kutu Metni" rows={2} value={c.bosluk.callout2Body} onChange={(callout2Body) => set({ bosluk: { ...c.bosluk, callout2Body } })} />
        <Field label="3. Kutu Başlığı" value={c.bosluk.callout3Title} onChange={(callout3Title) => set({ bosluk: { ...c.bosluk, callout3Title } })} />
        <TextArea label="3. Kutu Metni" rows={2} value={c.bosluk.callout3Body} onChange={(callout3Body) => set({ bosluk: { ...c.bosluk, callout3Body } })} />
      </PanelCard>

      <PanelCard title="Türkçe Araştırmalar ve Öne Çıkan İhtiyaçlar">
        <TextArea
          label="Araştırmalar Açıklaması"
          rows={2}
          value={c.arastirmalar.lead}
          onChange={(lead) => set({ arastirmalar: { ...c.arastirmalar, lead } })}
        />
        <StringListEditor
          label="Araştırma Konu Başlıkları"
          items={c.arastirmalar.basliklar}
          onChange={(basliklar) => set({ arastirmalar: { ...c.arastirmalar, basliklar } })}
        />
        <div className="border-t border-line pt-4">
          <StringListEditor
            label="Öne Çıkan İhtiyaçlar Listesi"
            items={c.ihtiyaclar.maddeler}
            onChange={(maddeler) => set({ ihtiyaclar: { ...c.ihtiyaclar, maddeler } })}
          />
        </div>
      </PanelCard>
    </div>
  );
}

export function MedyaEditor({ data, update }: { data: SiteContent; update: Updater }) {
  const c = data.medya;
  const set = (patch: Partial<SiteContent["medya"]>) => update((p) => ({ ...p, medya: { ...p.medya, ...patch } }));

  return (
    <div className="space-y-6">
      <HeroEditor hero={c.hero} onChange={(hero) => set({ hero })} />

      <PanelCard
        title={`Filmler (${c.filmler.length})`}
        action={
          <AddButton
            label="Yeni Film Ekle"
            onClick={() =>
              set({
                filmler: [
                  ...c.filmler,
                  {
                    title: "Yeni Film",
                    year: 2025,
                    country: "Türkiye",
                    summary: "Film özeti…",
                    kaynaklar: [
                      { ad: "Fragman", src: "" },
                      { ad: "Kaynak 2", src: "" },
                      { ad: "Kaynak 3", src: "" },
                    ],
                  },
                ],
              })
            }
          />
        }
      >
        {c.filmler.map((f, idx) => (
          <div key={idx} className="rounded-2xl border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand">Film #{idx + 1}</span>
              <RemoveButton onClick={() => set({ filmler: c.filmler.filter((_, i) => i !== idx) })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field
                label="Film Adı"
                value={f.title}
                onChange={(title) => {
                  const filmler = [...c.filmler];
                  filmler[idx] = { ...f, title };
                  set({ filmler });
                }}
              />
              <Field
                label="Özgün Ad (İsteğe bağlı)"
                value={f.original ?? ""}
                onChange={(original) => {
                  const filmler = [...c.filmler];
                  filmler[idx] = { ...f, original: original || undefined };
                  set({ filmler });
                }}
              />
              <Field
                label="Yıl"
                value={String(f.year)}
                onChange={(y) => {
                  const filmler = [...c.filmler];
                  filmler[idx] = { ...f, year: Number(y) || f.year };
                  set({ filmler });
                }}
              />
              <Field
                label="Ülke"
                value={f.country}
                onChange={(country) => {
                  const filmler = [...c.filmler];
                  filmler[idx] = { ...f, country };
                  set({ filmler });
                }}
              />
            </div>
            <TextArea
              label="Film Özeti"
              rows={2}
              value={f.summary}
              onChange={(summary) => {
                const filmler = [...c.filmler];
                filmler[idx] = { ...f, summary };
                set({ filmler });
              }}
            />
            <div className="grid gap-3 md:grid-cols-3">
              {f.kaynaklar.map((srcItem, sIdx) => (
                <div key={sIdx} className="rounded-xl bg-tint/60 p-3 space-y-2">
                  <Field
                    label={`Düğme ${sIdx + 1} Adı`}
                    value={srcItem.ad}
                    onChange={(ad) => {
                      const filmler = [...c.filmler];
                      const kaynaklar = [...f.kaynaklar] as typeof f.kaynaklar;
                      kaynaklar[sIdx] = { ...srcItem, ad };
                      filmler[idx] = { ...f, kaynaklar };
                      set({ filmler });
                    }}
                  />
                  <Field
                    label="Video / YouTube Adresi"
                    value={srcItem.src}
                    placeholder="https://www.youtube.com/watch?v=..."
                    onChange={(src) => {
                      const filmler = [...c.filmler];
                      const kaynaklar = [...f.kaynaklar] as typeof f.kaynaklar;
                      kaynaklar[sIdx] = { ...srcItem, src };
                      filmler[idx] = { ...f, kaynaklar };
                      set({ filmler });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </PanelCard>

      <PanelCard
        title={`Kitaplar (${c.kitaplar.length})`}
        action={
          <AddButton
            label="Yeni Kitap Ekle"
            onClick={() =>
              set({
                kitaplar: [
                  ...c.kitaplar,
                  {
                    title: "Yeni Kitap",
                    author: "Yazar Adı",
                    publisher: "Yayınevi",
                    summary: "Kısa kart özeti…",
                    kapak: "haben.jpg",
                    oku: "",
                    turkce: "",
                    kunye: [["Yazar", "Yazar Adı"]],
                    ozet: ["Uzun özet 1. paragraf…"],
                  },
                ],
              })
            }
          />
        }
      >
        {c.kitaplar.map((b, idx) => (
          <div key={idx} className="rounded-2xl border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand">Kitap #{idx + 1} · {b.title}</span>
              <RemoveButton onClick={() => set({ kitaplar: c.kitaplar.filter((_, i) => i !== idx) })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field
                label="Kitap Adı"
                value={b.title}
                onChange={(title) => {
                  const kitaplar = [...c.kitaplar];
                  kitaplar[idx] = { ...b, title };
                  set({ kitaplar });
                }}
              />
              <Field
                label="Yazar"
                value={b.author}
                onChange={(author) => {
                  const kitaplar = [...c.kitaplar];
                  kitaplar[idx] = { ...b, author };
                  set({ kitaplar });
                }}
              />
              <Field
                label="Yayınevi"
                value={b.publisher}
                onChange={(publisher) => {
                  const kitaplar = [...c.kitaplar];
                  kitaplar[idx] = { ...b, publisher };
                  set({ kitaplar });
                }}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field
                label="Kapak Dosyası veya Resim URL"
                value={b.kapak}
                hint="Ör: haben.jpg veya https://..."
                onChange={(kapak) => {
                  const kitaplar = [...c.kitaplar];
                  kitaplar[idx] = { ...b, kapak };
                  set({ kitaplar });
                }}
              />
              <Field
                label="Türkçe Baskı Bilgisi (Yoksa boş)"
                value={b.turkce}
                onChange={(turkce) => {
                  const kitaplar = [...c.kitaplar];
                  kitaplar[idx] = { ...b, turkce };
                  set({ kitaplar });
                }}
              />
              <Field
                label="Sitede Oku (Embed URL, isteğe bağlı)"
                value={b.oku}
                onChange={(oku) => {
                  const kitaplar = [...c.kitaplar];
                  kitaplar[idx] = { ...b, oku };
                  set({ kitaplar });
                }}
              />
            </div>
            <TextArea
              label="Kartta Görünen Kısa Özet"
              rows={2}
              value={b.summary}
              onChange={(summary) => {
                const kitaplar = [...c.kitaplar];
                kitaplar[idx] = { ...b, summary };
                set({ kitaplar });
              }}
            />
            <StringListEditor
              label="Detay Panelindeki Uzun Özet Paragrafları"
              items={b.ozet}
              multiline
              addLabel="Paragraf ekle"
              onChange={(ozet) => {
                const kitaplar = [...c.kitaplar];
                kitaplar[idx] = { ...b, ozet };
                set({ kitaplar });
              }}
            />
          </div>
        ))}
      </PanelCard>

      <PanelCard
        title={`Kısa Eğitim Videoları (${c.videolar.length})`}
        action={
          <AddButton
            label="Yeni Video Ekle"
            onClick={() =>
              set({
                videolar: [...c.videolar, { title: "Yeni Video", channel: "Kanal Adı", youtubeId: "T2F7fauENSo", summary: "Kısa açıklama…" }],
              })
            }
          />
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {c.videolar.map((v, idx) => (
            <div key={idx} className="rounded-2xl border border-line p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand">Video #{idx + 1}</span>
                <RemoveButton onClick={() => set({ videolar: c.videolar.filter((_, i) => i !== idx) })} />
              </div>
              <Field
                label="Video Başlığı"
                value={v.title}
                onChange={(title) => {
                  const videolar = [...c.videolar];
                  videolar[idx] = { ...v, title };
                  set({ videolar });
                }}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Kanal"
                  value={v.channel}
                  onChange={(channel) => {
                    const videolar = [...c.videolar];
                    videolar[idx] = { ...v, channel };
                    set({ videolar });
                  }}
                />
                <Field
                  label="YouTube Linki veya ID"
                  value={v.youtubeId}
                  onChange={(val) => {
                    const videolar = [...c.videolar];
                    videolar[idx] = { ...v, youtubeId: extractYoutubeId(val) };
                    set({ videolar });
                  }}
                />
              </div>
              <TextArea
                label="Kısa Açıklama"
                rows={2}
                value={v.summary}
                onChange={(summary) => {
                  const videolar = [...c.videolar];
                  videolar[idx] = { ...v, summary };
                  set({ videolar });
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function OyunlarVeHakkimizdaEditor({ data, update }: { data: SiteContent; update: Updater }) {
  return (
    <div className="space-y-6">
      <HeroEditor
        title="Oyunlar Sayfası Üst Başlığı"
        hero={data.oyunlarSayfasi.hero}
        onChange={(hero) => update((p) => ({ ...p, oyunlarSayfasi: { ...p.oyunlarSayfasi, hero } }))}
      />

      <PanelCard title="6 Oyunun Vitrin Kartları (Ana Sayfa, Oyunlar Sayfası ve Oyun Üst Barı)">
        <div className="grid gap-4 md:grid-cols-2">
          {data.oyunListesi.map((g, idx) => (
            <div key={g.slug} className="rounded-xl border border-line p-4 space-y-2.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label={`Oyun 0${idx + 1} Adı`}
                  value={g.title}
                  onChange={(title) => {
                    const oyunListesi = [...data.oyunListesi];
                    oyunListesi[idx] = { ...g, title };
                    update((p) => ({ ...p, oyunListesi }));
                  }}
                />
                <Field
                  label="Oyun Türü"
                  value={g.genre}
                  onChange={(genre) => {
                    const oyunListesi = [...data.oyunListesi];
                    oyunListesi[idx] = { ...g, genre };
                    update((p) => ({ ...p, oyunListesi }));
                  }}
                />
              </div>
              <TextArea
                label="Kısa Tanıtım"
                rows={2}
                value={g.short}
                onChange={(short) => {
                  const oyunListesi = [...data.oyunListesi];
                  oyunListesi[idx] = { ...g, short };
                  update((p) => ({ ...p, oyunListesi }));
                }}
              />
            </div>
          ))}
        </div>
      </PanelCard>

      <HeroEditor
        title="Hakkımızda Sayfası Üst Başlığı"
        hero={data.hakkimizda.hero}
        onChange={(hero) => update((p) => ({ ...p, hakkimizda: { ...p.hakkimizda, hero } }))}
      />

      <PanelCard title="Hakkımızda · Ekip Üyeleri">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Grup Etiketi"
            value={data.hakkimizda.ekipKicker}
            onChange={(ekipKicker) => update((p) => ({ ...p, hakkimizda: { ...p.hakkimizda, ekipKicker } }))}
          />
          <Field
            label="Bölüm Başlığı"
            value={data.hakkimizda.ekipBaslik}
            onChange={(ekipBaslik) => update((p) => ({ ...p, hakkimizda: { ...p.hakkimizda, ekipBaslik } }))}
          />
        </div>
        <StringListEditor
          label="Ekip İsimleri"
          items={data.hakkimizda.ekip}
          addLabel="Kişi ekle"
          onChange={(ekip) => update((p) => ({ ...p, hakkimizda: { ...p.hakkimizda, ekip } }))}
        />
        <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
          {data.hakkimizda.ekip.map((member, idx) => (
            <Field
              key={`${member}-${idx}`}
              label={`${member || `Üye ${idx + 1}`} · Profil Görseli / GIF (İsteğe bağlı)`}
              value={data.hakkimizda.ekipGorselleri?.[member] ?? ""}
              placeholder="Resim veya GIF linki (https://...)"
              onChange={(url) =>
                update((p) => ({
                  ...p,
                  hakkimizda: {
                    ...p.hakkimizda,
                    ekipGorselleri: { ...(p.hakkimizda.ekipGorselleri ?? {}), [member]: url },
                  },
                }))
              }
            />
          ))}
        </div>
      </PanelCard>
    </div>
  );
}
