"use client";

import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Brain,
  Check,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Film,
  Gamepad2,
  GraduationCap,
  Home,
  KeyRound,
  Landmark,
  LayoutGrid,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSiteContent } from "@/components/ContentProvider";
import {
  cloneDefaultContent,
  defaultSiteContent,
  mergeSiteContent,
  type SiteContent,
} from "@/data/site-content";
import {
  buildFirestoreRulesText,
  CMS_SESSION_PW_KEY,
  DEFAULT_ADMIN_SHA256,
  fetchRemoteSiteContent,
  sha256Hex,
} from "@/lib/cms";
import { getDb } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore/lite";
import {
  BirlesikEtkiEditor,
  DestekYilaniEditor,
  EngeliKirEditor,
  MitAvcisiEditor,
  OkulKosusuEditor,
  OnunYerindeEditor,
} from "./GameEditors";
import {
  AilelerEditor,
  AnlamakEditor,
  AnaSayfaEditor,
  EgitimEditor,
  GenelEditor,
  MedyaEditor,
  OyunlarVeHakkimizdaEditor,
  SozlukEditor,
  TanimlarEditor,
  TurkiyeEditor,
} from "./PageEditors";

type TabId =
  | "genel"
  | "anaSayfa"
  | "tanimlar"
  | "sozluk"
  | "anlamak"
  | "egitim"
  | "aileler"
  | "turkiye"
  | "medya"
  | "oyunlarHakkimizda"
  | "okulKosusu"
  | "mitAvcisi"
  | "destekYilani"
  | "engeliKir"
  | "birlesikEtki"
  | "onunYerinde";

const TABS: { id: TabId; label: string; group: "Sayfa Yazıları" | "Oyun Metinleri ve Sorular"; icon: typeof Home }[] = [
  { id: "genel", label: "Menü & Alt Bilgi", group: "Sayfa Yazıları", icon: LayoutGrid },
  { id: "anaSayfa", label: "Ana Sayfa", group: "Sayfa Yazıları", icon: Home },
  { id: "tanimlar", label: "1. Tanımlar", group: "Sayfa Yazıları", icon: BookOpen },
  { id: "sozluk", label: "Terimler Sözlüğü", group: "Sayfa Yazıları", icon: BookMarked },
  { id: "anlamak", label: "2. Anlamak", group: "Sayfa Yazıları", icon: Brain },
  { id: "egitim", label: "3. Eğitim ve Destek", group: "Sayfa Yazıları", icon: GraduationCap },
  { id: "aileler", label: "4. Aileler & Tepkiler", group: "Sayfa Yazıları", icon: Users },
  { id: "turkiye", label: "5. Türkiye’de Durum", group: "Sayfa Yazıları", icon: Landmark },
  { id: "medya", label: "Film, Kitap ve Video", group: "Sayfa Yazıları", icon: Film },
  { id: "oyunlarHakkimizda", label: "Oyun Vitrini & Ekip", group: "Sayfa Yazıları", icon: Users },
  { id: "okulKosusu", label: "Okul Koşusu (Sorular)", group: "Oyun Metinleri ve Sorular", icon: Gamepad2 },
  { id: "mitAvcisi", label: "Mit Avcısı (Mit/Gerçek)", group: "Oyun Metinleri ve Sorular", icon: Gamepad2 },
  { id: "destekYilani", label: "Destek Yılanı", group: "Oyun Metinleri ve Sorular", icon: Gamepad2 },
  { id: "engeliKir", label: "Engeli Kır", group: "Oyun Metinleri ve Sorular", icon: Gamepad2 },
  { id: "birlesikEtki", label: "Birleşik Etki Lab.", group: "Oyun Metinleri ve Sorular", icon: Gamepad2 },
  { id: "onunYerinde", label: "Onun Yerinde (3B)", group: "Oyun Metinleri ve Sorular", icon: Gamepad2 },
];

function sliceForTab(c: SiteContent, tab: TabId): unknown {
  switch (tab) {
    case "genel":
      return c.genel;
    case "anaSayfa":
      return c.anaSayfa;
    case "tanimlar":
      return c.tanimlar;
    case "sozluk":
      return c.sozluk;
    case "anlamak":
      return c.anlamak;
    case "egitim":
      return c.egitim;
    case "aileler":
      return c.aileler;
    case "turkiye":
      return c.turkiye;
    case "medya":
      return c.medya;
    case "oyunlarHakkimizda":
      return { o: c.oyunlarSayfasi, l: c.oyunListesi, h: c.hakkimizda };
    case "okulKosusu":
      return c.oyunVerileri.okulKosusu;
    case "mitAvcisi":
      return c.oyunVerileri.mitAvcisi;
    case "destekYilani":
      return c.oyunVerileri.destekYilani;
    case "engeliKir":
      return c.oyunVerileri.engeliKir;
    case "birlesikEtki":
      return c.oyunVerileri.birlesikEtki;
    case "onunYerinde":
      return c.oyunVerileri.onunYerinde;
  }
}

function resetSlice(curr: SiteContent, tab: TabId): SiteContent {
  const def = cloneDefaultContent();
  switch (tab) {
    case "genel":
      return { ...curr, genel: def.genel };
    case "anaSayfa":
      return { ...curr, anaSayfa: def.anaSayfa };
    case "tanimlar":
      return { ...curr, tanimlar: def.tanimlar };
    case "sozluk":
      return { ...curr, sozluk: def.sozluk };
    case "anlamak":
      return { ...curr, anlamak: def.anlamak };
    case "egitim":
      return { ...curr, egitim: def.egitim };
    case "aileler":
      return { ...curr, aileler: def.aileler };
    case "turkiye":
      return { ...curr, turkiye: def.turkiye };
    case "medya":
      return { ...curr, medya: def.medya };
    case "oyunlarHakkimizda":
      return { ...curr, oyunlarSayfasi: def.oyunlarSayfasi, oyunListesi: def.oyunListesi, hakkimizda: def.hakkimizda };
    case "okulKosusu":
      return { ...curr, oyunVerileri: { ...curr.oyunVerileri, okulKosusu: def.oyunVerileri.okulKosusu } };
    case "mitAvcisi":
      return { ...curr, oyunVerileri: { ...curr.oyunVerileri, mitAvcisi: def.oyunVerileri.mitAvcisi } };
    case "destekYilani":
      return { ...curr, oyunVerileri: { ...curr.oyunVerileri, destekYilani: def.oyunVerileri.destekYilani } };
    case "engeliKir":
      return { ...curr, oyunVerileri: { ...curr.oyunVerileri, engeliKir: def.oyunVerileri.engeliKir } };
    case "birlesikEtki":
      return { ...curr, oyunVerileri: { ...curr.oyunVerileri, birlesikEtki: def.oyunVerileri.birlesikEtki } };
    case "onunYerinde":
      return { ...curr, oyunVerileri: { ...curr.oyunVerileri, onunYerinde: def.oyunVerileri.onunYerinde } };
  }
}

function applyTabSlice(target: SiteContent, source: SiteContent, tab: TabId): SiteContent {
  switch (tab) {
    case "genel":
      return { ...target, genel: source.genel };
    case "anaSayfa":
      return { ...target, anaSayfa: source.anaSayfa };
    case "tanimlar":
      return { ...target, tanimlar: source.tanimlar };
    case "sozluk":
      return { ...target, sozluk: source.sozluk };
    case "anlamak":
      return { ...target, anlamak: source.anlamak };
    case "egitim":
      return { ...target, egitim: source.egitim };
    case "aileler":
      return { ...target, aileler: source.aileler };
    case "turkiye":
      return { ...target, turkiye: source.turkiye };
    case "medya":
      return { ...target, medya: source.medya };
    case "oyunlarHakkimizda":
      return {
        ...target,
        oyunlarSayfasi: source.oyunlarSayfasi,
        oyunListesi: source.oyunListesi,
        hakkimizda: source.hakkimizda,
      };
    case "okulKosusu":
      return { ...target, oyunVerileri: { ...target.oyunVerileri, okulKosusu: source.oyunVerileri.okulKosusu } };
    case "mitAvcisi":
      return { ...target, oyunVerileri: { ...target.oyunVerileri, mitAvcisi: source.oyunVerileri.mitAvcisi } };
    case "destekYilani":
      return { ...target, oyunVerileri: { ...target.oyunVerileri, destekYilani: source.oyunVerileri.destekYilani } };
    case "engeliKir":
      return { ...target, oyunVerileri: { ...target.oyunVerileri, engeliKir: source.oyunVerileri.engeliKir } };
    case "birlesikEtki":
      return { ...target, oyunVerileri: { ...target.oyunVerileri, birlesikEtki: source.oyunVerileri.birlesikEtki } };
    case "onunYerinde":
      return { ...target, oyunVerileri: { ...target.oyunVerileri, onunYerinde: source.oyunVerileri.onunYerinde } };
  }
}

export function AdminPanel() {
  const { content, remoteStatus, lastUpdatedAt, saveContent, applyLocalPreview, refreshRemote } = useSiteContent();
  const [adminPw, setAdminPw] = useState<string | null>(null);
  const [pwInput, setPwInput] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [verifying, setVerifying] = useState(false);

  const [draft, setDraft] = useState<SiteContent>(() => JSON.parse(JSON.stringify(content)) as SiteContent);
  const [dirty, setDirty] = useState(false);
  const [dirtyTabs, setDirtyTabs] = useState<Set<TabId>>(() => new Set());
  const [activeTab, setActiveTab] = useState<TabId>("anaSayfa");
  const [globalSearch, setGlobalSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Sunucudan gelen yeni içerikleri yalnızca kullanıcının dokunmadığı sekmelere uygula
  useEffect(() => {
    setDraft((prev) => {
      const fresh = JSON.parse(JSON.stringify(content)) as SiteContent;
      if (dirtyTabs.size === 0) return fresh;
      let merged = fresh;
      for (const tab of dirtyTabs) {
        merged = applyTabSlice(merged, prev, tab);
      }
      return merged;
    });
  }, [content, dirtyTabs]);

  // Sekmeye geri dönüldüğünde sunucudaki son durumu çek
  useEffect(() => {
    const onFocus = () => {
      void refreshRemote();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshRemote]);

  // Oturum şifresini hatırla
  useEffect(() => {
    const saved = sessionStorage.getItem(CMS_SESSION_PW_KEY);
    if (saved) setAdminPw(saved);
  }, []);

  const updateDraft = (fn: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => fn(prev));
    setDirty(true);
    setDirtyTabs((prev) => {
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
    setToast(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const pw = pwInput.trim();
    if (!pw) return;
    setVerifying(true);
    setLoginErr("");

    const hex = await sha256Hex(pw);
    if (hex === DEFAULT_ADMIN_SHA256) {
      sessionStorage.setItem(CMS_SESSION_PW_KEY, pw);
      setAdminPw(pw);
      setVerifying(false);
      return;
    }

    // Kullanıcı Firebase konsolunda kendi özel şifresini tanımladıysa Firestore üzerinden doğrula
    const db = getDb();
    if (db) {
      try {
        await setDoc(doc(db, "cms_auth", "verify"), { key: pw, nonce: Date.now() });
        sessionStorage.setItem(CMS_SESSION_PW_KEY, pw);
        setAdminPw(pw);
        setVerifying(false);
        return;
      } catch {
        /* şifre eşleşmedi */
      }
    }

    setVerifying(false);
    setLoginErr("Yönetici şifresi hatalı. Lütfen kontrol edip tekrar deneyin.");
  };

  const handleSave = async () => {
    if (!adminPw || saving) return;
    setSaving(true);
    let toSave = draft;
    if (dirtyTabs.size > 0) {
      const latest = await fetchRemoteSiteContent();
      if (latest.content) {
        let merged = latest.content;
        for (const tab of dirtyTabs) {
          merged = applyTabSlice(merged, draft, tab);
        }
        toSave = merged;
        setDraft(merged);
      }
    }
    const res = await saveContent(toSave, adminPw);
    setSaving(false);
    setDirty(false);
    setDirtyTabs(new Set());
    setToast({
      tone: res.ok ? "ok" : "warn",
      text: res.message,
    });
    if (res.status === "rules-needed") {
      setRulesOpen(true);
    }
  };

  // Klavye kısayolu: Ctrl+S / Cmd+S ile hızlı kaydet
  useEffect(() => {
    if (!adminPw) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Tüm bölümlerde canlı arama eşleşme sayısı
  const searchCounts = useMemo(() => {
    const q = globalSearch.trim().toLocaleLowerCase("tr-TR");
    if (!q) return null;
    const map: Partial<Record<TabId, number>> = {};
    for (const t of TABS) {
      const hay = JSON.stringify(sliceForTab(draft, t.id)).toLocaleLowerCase("tr-TR");
      let count = 0;
      let pos = 0;
      while ((pos = hay.indexOf(q, pos)) !== -1) {
        count++;
        pos += q.length;
      }
      if (count > 0) map[t.id] = count;
    }
    return map;
  }, [draft, globalSearch]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coklu-yetersizlik-icerik-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const merged = mergeSiteContent(defaultSiteContent, parsed);
        setDraft(merged);
        applyLocalPreview(merged);
        setDirty(true);
        setDirtyTabs(new Set(TABS.map((t) => t.id)));
        setToast({ tone: "ok", text: "Yedek dosyası yüklendi. Yayınlamak için 'Kaydet ve Yayınla' düğmesine basın." });
      } catch {
        setToast({ tone: "warn", text: "Geçersiz JSON yedek dosyası." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  if (!adminPw) {
    return (
      <div className="container-page py-16 sm:py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-surface p-8 shadow-lg">
          <div className="grid size-12 place-items-center rounded-2xl bg-navy-900 text-white">
            <Lock className="size-6" aria-hidden />
          </div>
          <h1 className="mt-5 text-2xl font-semibold text-heading">Site Yönetim Paneli</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sitedeki tüm başlıkları, paragrafları, sözlük terimlerini, medya içeriklerini ve oyun sorularını kod yazmadan düzenlemek için yönetici şifrenizi girin.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label className="block">
              <span className="block text-sm font-semibold text-heading">Yönetici Şifresi</span>
              <input
                type="password"
                autoFocus
                value={pwInput}
                onChange={(e) => setPwInput(e.target.value)}
                placeholder="Şifrenizi girin…"
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-500/15"
              />
            </label>
            {loginErr && <p className="rounded-xl bg-accent-soft px-3.5 py-2.5 text-sm font-medium text-accent">{loginErr}</p>}
            <button
              type="submit"
              disabled={verifying || !pwInput.trim()}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
            >
              {verifying ? "Doğrulanıyor…" : "Panele Giriş Yap"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentTabInfo = TABS.find((t) => t.id === activeTab)!;

  return (
    <div className="min-h-screen bg-tint/40 pb-20">
      {/* Üst Sabit Yönetim Çubuğu */}
      <div className="sticky top-16 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white">
              <ShieldCheck className="size-4 text-mint" aria-hidden /> Yönetim Paneli
            </span>

            {remoteStatus === "online" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-success-soft px-3 py-1.5 text-xs font-semibold text-success">
                <Cloud className="size-3.5" aria-hidden /> Firebase Canlı Bağlantı Aktif
              </span>
            ) : remoteStatus === "rules-needed" ? (
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition hover:opacity-85"
              >
                <AlertTriangle className="size-3.5" aria-hidden /> Firebase Kuralını Aktif Et (10 sn)
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-tint px-3 py-1.5 text-xs font-semibold text-muted">
                Bağlantı kontrol ediliyor…
              </span>
            )}

            {dirty && (
              <span className="rounded-lg bg-butter/40 px-2.5 py-1 text-xs font-semibold text-heading">
                Kaydedilmemiş değişiklik var
              </span>
            )}
            {lastUpdatedAt && !dirty && (
              <span className="hidden text-xs text-muted xl:inline">
                Son kayıt: {new Date(lastUpdatedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-heading transition hover:bg-tint"
            >
              <KeyRound className="size-3.5" aria-hidden /> Şifre & Firebase Kuralı
            </button>

            <button
              type="button"
              onClick={exportJson}
              title="Tüm içeriklerin yedeğini bilgisayarınıza indirir"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-heading transition hover:bg-tint"
            >
              <Download className="size-3.5" aria-hidden /> Yedek İndir
            </button>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              title="İndirdiğiniz JSON yedeğini geri yükler"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-heading transition hover:bg-tint"
            >
              <Upload className="size-3.5" aria-hidden /> Yedek Yükle
            </button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={importJson} />

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 disabled:opacity-50"
            >
              <Save className="size-4" aria-hidden />
              {saving ? "Kaydediliyor…" : "Kaydet ve Yayınla"}
            </button>

            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(CMS_SESSION_PW_KEY);
                setAdminPw(null);
                setPwInput("");
              }}
              title="Panelden çıkış yap"
              className="rounded-xl border border-line bg-surface p-2 text-muted transition hover:bg-tint hover:text-heading"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>

        {toast && (
          <div
            className={`border-t px-4 py-2.5 text-center text-sm font-medium ${
              toast.tone === "ok" ? "border-success/20 bg-success-soft text-success" : "border-accent/20 bg-accent-soft text-accent"
            }`}
          >
            {toast.text}
          </div>
        )}
      </div>

      {/* Ana Gövde: Sol Bölüm Menüsü + Sağ Düzenleyici */}
      <div className="container-page mt-6 grid gap-6 lg:grid-cols-[17.5rem_1fr] lg:items-start">
        <aside className="card sticky top-36 p-4 space-y-4">
          <label className="relative block">
            <span className="sr-only">Sitedeki metinlerde ara</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Tüm sitede metin ara…"
              className="w-full rounded-xl border border-line bg-tint/50 py-2 pl-9 pr-3 text-xs text-ink outline-none focus:border-blue-500"
            />
          </label>

          {(["Sayfa Yazıları", "Oyun Metinleri ve Sorular"] as const).map((grp) => (
            <div key={grp}>
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted">{grp}</p>
              <ul className="mt-1.5 space-y-0.5">
                {TABS.filter((t) => t.group === grp).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  const hits = searchCounts?.[tab.id];
                  return (
                    <li key={tab.id}>
                      <button
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                          active ? "bg-navy-900 text-white" : "text-heading hover:bg-tint"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                          <span className="truncate">{tab.label}</span>
                        </span>
                        {hits ? (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              active ? "bg-white text-navy-900" : "bg-blue-100 text-brand"
                            }`}
                          >
                            {hits}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand">{currentTabInfo.group}</p>
              <h2 className="mt-0.5 text-2xl font-semibold text-heading">{currentTabInfo.label}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={
                  activeTab === "anaSayfa" || activeTab === "genel"
                    ? "/"
                    : activeTab === "sozluk"
                      ? "/tanimlar#sozluk"
                      : activeTab === "oyunlarHakkimizda"
                        ? "/oyunlar"
                        : activeTab === "okulKosusu"
                          ? "/oyunlar/okul-kosusu"
                          : activeTab === "mitAvcisi"
                            ? "/oyunlar/mit-avcisi"
                            : activeTab === "destekYilani"
                              ? "/oyunlar/destek-yilani"
                              : activeTab === "engeliKir"
                                ? "/oyunlar/engeli-kir"
                                : activeTab === "birlesikEtki"
                                  ? "/oyunlar/birlesik-etki"
                                  : activeTab === "onunYerinde"
                                    ? "/oyunlar/onun-yerinde"
                                    : `/${activeTab}`
                }
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-heading transition hover:bg-tint"
              >
                Sayfayı Gör <ExternalLink className="size-3.5" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`"${currentTabInfo.label}" bölümündeki tüm metinler fabrika varsayılanına döndürülsün mü?`)) {
                    updateDraft((prev) => resetSlice(prev, activeTab));
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-muted transition hover:bg-accent-soft hover:text-accent"
              >
                <RotateCcw className="size-3.5" aria-hidden /> Bu Bölümü Sıfırla
              </button>
            </div>
          </div>

          {activeTab === "genel" && <GenelEditor data={draft} update={updateDraft} />}
          {activeTab === "anaSayfa" && <AnaSayfaEditor data={draft} update={updateDraft} />}
          {activeTab === "tanimlar" && <TanimlarEditor data={draft} update={updateDraft} />}
          {activeTab === "sozluk" && <SozlukEditor data={draft} update={updateDraft} />}
          {activeTab === "anlamak" && <AnlamakEditor data={draft} update={updateDraft} />}
          {activeTab === "egitim" && <EgitimEditor data={draft} update={updateDraft} />}
          {activeTab === "aileler" && <AilelerEditor data={draft} update={updateDraft} />}
          {activeTab === "turkiye" && <TurkiyeEditor data={draft} update={updateDraft} />}
          {activeTab === "medya" && <MedyaEditor data={draft} update={updateDraft} />}
          {activeTab === "oyunlarHakkimizda" && <OyunlarVeHakkimizdaEditor data={draft} update={updateDraft} />}
          {activeTab === "okulKosusu" && <OkulKosusuEditor data={draft} update={updateDraft} />}
          {activeTab === "mitAvcisi" && <MitAvcisiEditor data={draft} update={updateDraft} />}
          {activeTab === "destekYilani" && <DestekYilaniEditor data={draft} update={updateDraft} />}
          {activeTab === "engeliKir" && <EngeliKirEditor data={draft} update={updateDraft} />}
          {activeTab === "birlesikEtki" && <BirlesikEtkiEditor data={draft} update={updateDraft} />}
          {activeTab === "onunYerinde" && <OnunYerindeEditor data={draft} update={updateDraft} />}
        </div>
      </div>

      {rulesOpen && (
        <FirebaseRulesModal
          currentPw={adminPw}
          onClose={() => {
            setRulesOpen(false);
            void refreshRemote();
          }}
        />
      )}
    </div>
  );
}

function FirebaseRulesModal({ currentPw, onClose }: { currentPw: string; onClose: () => void }) {
  const [customPw, setCustomPw] = useState(currentPw);
  const [hash, setHash] = useState(DEFAULT_ADMIN_SHA256);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const pw = customPw.trim();
    if (!pw) return;
    sha256Hex(pw).then((h) => {
      if (active) setHash(h);
    });
    return () => {
      active = false;
    };
  }, [customPw]);

  const rulesCode = buildFirestoreRulesText(hash);

  const copyRules = async () => {
    await navigator.clipboard.writeText(rulesCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-navy-950/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-heading">Firebase Canlı Yayın & Şifre Kurulumu</h3>
            <p className="text-xs text-muted">Değişikliklerin tüm ziyaretçilerde anında görünmesi için 1 kez yapılır.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-tint" aria-label="Kapat">
            <X className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5 text-sm">
          <ol className="space-y-2 rounded-2xl bg-tint p-4 text-ink">
            <li>
              <strong>1. Adım:</strong> İsterseniz aşağıdan kendi yönetici şifrenizi belirleyin (şifreniz kodun içine açık yazılmaz, yalnızca kriptografik SHA-256 özeti üretilir).
            </li>
            <li>
              <strong>2. Adım:</strong> Aşağıdaki <strong>“Kural Kodunu Kopyala”</strong> düğmesine basın.
            </li>
            <li>
              <strong>3. Adım:</strong>{" "}
              <a
                href="https://console.firebase.google.com/project/veri-9a03e/firestore/rules"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-brand underline"
              >
                Firebase Firestore Kuralları (veri-9a03e)
              </a>{" "}
              sayfasını açıp mevcut kodu silin, kopyaladığınız kodu yapıştırın ve <strong>Publish (Yayınla)</strong> düğmesine basın.
            </li>
          </ol>

          <label className="block">
            <span className="block text-sm font-semibold text-heading">Yönetici Şifreniz (İstediğiniz zaman değiştirebilirsiniz)</span>
            <input
              type="text"
              value={customPw}
              onChange={(e) => setCustomPw(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-mono text-ink outline-none focus:border-blue-500"
            />
          </label>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">firestore.rules</span>
              <button
                type="button"
                onClick={copyRules}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Kopyalandı!" : "Kural Kodunu Kopyala"}
              </button>
            </div>
            <pre className="mt-2 max-h-60 overflow-auto rounded-2xl bg-navy-950 p-4 font-mono text-xs leading-relaxed text-blue-100">
              {rulesCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
