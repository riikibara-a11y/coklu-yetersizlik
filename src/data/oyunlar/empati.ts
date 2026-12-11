/*
 * ONUN YERİNDE – 3B EMPATİ SİMÜLASYONU (düzenlenebilir metinler)
 * ---------------------------------------------------------------
 * Her öğrenci okul girişinden sınıfına ulaşmaya çalışır. Öğrencinin
 * yetersizlikleri oyunun kurallarını değiştirir (bkz. "kurallar").
 *
 *   ad, durum   : seçim ekranında görünen ad ve kısa durum
 *   mekan       : öğrencinin oynandığı mekanın adı (her öğrencinin mekanı farklıdır)
 *   tanitim     : oyuna başlamadan önce okunan kısa giriş
 *   kurallar    : bu öğrenciyle oynarken neyin farklı olduğu (madde madde)
 *   cozumler    : oyun sonunda gösterilen "bu engelleri ne kaldırırdı?" listesi
 *
 * "engeller" bölümü, oyunda bir engele takılınca çıkan mesajlardır.
 * "genel" bölümü ekrandaki diğer yazılardır.
 */

export type OgrenciKodu = "ali" | "elif" | "can" | "zeynep" | "mert";

export const ogrenciler: Record<OgrenciKodu, { ad: string; durum: string; mekan: string; renk: string; tanitim: string; kurallar: string[]; cozumler: string[] }> = {
  ali: {
    ad: "Ali",
    durum: "Serebral palsi + az görme",
    mekan: "Okul bahçesi ve ana giriş",
    renk: "#6d84e3",
    tanitim: "Ali tekerlekli sandalye kullanıyor ve çevresini bulanık görüyor. Bugün sınıfına kendi başına ulaşmak istiyor.",
    kurallar: ["Tekerlekli sandalyedesin: merdivenden ve dar kapıdan geçemezsin.", "Görüşün bulanık; uzağı seçemezsin.", "Rampayı bulmalısın."],
    cozumler: ["Her kata rampa ya da asansör", "En az 90 cm genişliğinde kapılar", "Büyük ve yüksek kontrastlı yön tabelaları", "Koridorlarda engelsiz geniş geçiş"],
  },
  elif: {
    ad: "Elif",
    durum: "İşitme + zihinsel yetersizlik",
    mekan: "Koridor ve müzik odası",
    renk: "#d9a531",
    tanitim: "Elif duymuyor ve uzun sözlü açıklamaları anlamakta zorlanıyor. Okul hoparlöründen bir anons yapılıyor...",
    kurallar: ["Anonsları duyamazsın; ekranda anlamsız işaretler görürsün.", "Ne yapacağını anlamak için resimli panoyu bulmalısın.", "Pano sana nereye gideceğini resimle gösterir."],
    cozumler: ["Anonsların ekranda yazılı ve resimli gösterilmesi", "Resimli yön panoları ve sınıf kapılarında semboller", "Kısa, somut ve görsel yönergeler", "Işıklı uyarı sistemleri (zil yerine ışık)"],
  },
  can: {
    ad: "Can",
    durum: "Otizm + zihinsel yetersizlik",
    mekan: "Kantin ve alt koridor",
    renk: "#8b74d6",
    tanitim: "Can için gürültü ve kalabalık çok yorucu. Kaygı çubuğu dolarsa durup sakinleşmesi gerekiyor.",
    kurallar: ["Yemekhane gürültülü; içinden geçmek kaygıyı hızla artırır.", "Kalabalığa yaklaşmak da kaygıyı artırır.", "Mavi sessiz köşede kaygın hızla azalır.", "Kaygı çubuğu dolarsa bir süre hareket edemezsin."],
    cozumler: ["Sınıfta ve okulda sessiz mola köşeleri", "Kalabalık saatlerden önce sınıfa geçiş izni", "Görsel günlük program ve önceden haber verme", "Gürültü önleyici kulaklık"],
  },
  zeynep: {
    ad: "Zeynep",
    durum: "Görme + işitme yetersizliği",
    mekan: "Okul bahçesi",
    renk: "#2b8a6c",
    tanitim: "Zeynep görmüyor ve duymuyor. Yolunu ayaklarının altındaki kabartmalı yolu hissederek buluyor.",
    kurallar: ["Etrafını neredeyse hiç göremezsin; harita yok.", "Kabartmalı sarı yolun üstündeyken 'hissediyorsun' göstergesi yanar.", "Telefonda kabartmalı yolda titreşim hissedersin.", "Yolu takip edersen sınıfa ulaşırsın."],
    cozumler: ["Okulun her yerinde kesintisiz kabartmalı yol", "Kapılarda ve köşelerde dokunsal işaretler", "Hep aynı iletişim eşi (refakatçi)", "Dokunsal günlük program ve nesne ipuçları"],
  },
  mert: {
    ad: "Mert",
    durum: "Bedensel yetersizlik + konuşamıyor",
    mekan: "Kütüphane ve idare katı",
    renk: "#e0566a",
    tanitim: "Mert tekerlekli sandalye kullanıyor ve konuşamıyor. Sınıfın önündeki görevli ona bir soru soracak.",
    kurallar: ["Merdivenden ve dar kapıdan geçemezsin.", "Görevliye konuşarak cevap veremezsin; iletişim panonu kullanmalısın.", "Yanlış sembol seçersen anlaşılmazsın ve zaman kaybedersin."],
    cozumler: ["Herkesin tanıdığı bir iletişim panosu ya da AAC cihazı", "Personelin AAC kullanımı konusunda eğitilmesi", "Rampa, asansör ve geniş kapılar", "Soruları evet/hayır ile cevaplanabilecek şekilde sorma"],
  },
};

export const engeller = {
  merdiven: "Merdiven! Tekerlekli sandalyeyle çıkamazsın. Rampayı bulman gerekiyor.",
  darKapi: "Kapı çok dar; tekerlekli sandalye sığmıyor. Başka bir yol bul.",
  gurultu: "Yemekhane çok gürültülü. Kaygın hızla artıyor!",
  kalabalik: "Çok kalabalık... Kaygın artıyor.",
  kaygiDoldu: "Çok bunaldın. Biraz durup sakinleşmen gerekiyor...",
  sessizKose: "Sessiz köşe. Burada sakinleşiyorsun.",
  anons: "Anons: ~~ ~~~~ ~ ~~~~~ ~~ ~~~ (Ne söylendiğini anlayamadın.)",
  anonsHerkes: "Anons: Herkes sınıfına geçsin.",
  /** İşiten öğrencilerde hoparlörden sesli okunan anons */
  anonsSesli: "Sevgili öğrenciler, ders başlamak üzere. Herkes sınıfına geçsin.",
  sinifBos: "Sınıf boş. Herkes nereye gitti? Ne olduğunu anlamak için panoya bak.",
  duyamiyorsun: "Duyamıyorsun",
  pano: "Pano: Bugünkü dersin müzik odasında. Nota sembollü kapıyı bul.",
  gorevliSoru: "Görevli: “Nereye gidiyorsun?”",
  gorevliAnladi: "Görevli anladı ve kapıyı açtı.",
  gorevliAnlamadi: "Görevli seni anlamadı. Tekrar dene.",
  gorevliKonusan: "Görevliye “Sınıfa gidiyorum” dedin.",
  islakZemin: "Islak zemin! Yavaşladın.",
  kabartma: "Kabartmalı yolu hissediyorsun",
};

/** Mert'in iletişim panosundaki semboller. "dogru" olan sınıfa gitmek demek. */
export const iletisimPanosu: { simge: string; ad: string; dogru?: boolean }[] = [
  { simge: "🏫", ad: "Sınıf", dogru: true },
  { simge: "🚻", ad: "Tuvalet" },
  { simge: "🍽️", ad: "Yemek" },
  { simge: "🏠", ad: "Eve" },
  { simge: "⚽", ad: "Oyun" },
  { simge: "💧", ad: "Su" },
];

export const genel = {
  baslik: "Onun Yerinde",
  altBaslik: "5 öğrenci · 1 okul · bambaşka 5 yol",
  aciklama: "Bir öğrenci seç ve onun gözünden okul girişinden sınıfına ulaşmaya çalış. Her öğrencinin önündeki engeller farklı.",
  kontrolPc: "W / ↑ ileri · S / ↓ geri · A D / ← → dön",
  kontrolMobil: "Sol çubukla yürü ve dön",
  sesIpucu: "Sesini aç: okul zili, anons ve kalabalığın uğultusu duyulacak.",
  sessiz: "Bu öğrenci okulun seslerini duymuyor; sen de duymayacaksın.",
  hedefSinif: "Hedef: Yeşil ışıklı sınıf kapısına ulaş.",
  hedefBilinmiyor: "Hedef: Ne yapacağını öğrenmek için resimli panoyu bul.",
  hedefMuzik: "Hedef: Nota sembollü müzik odasına ulaş.",
  bitti: "Sınıfına ulaştın!",
  sure: "Süre",
  karsilasilan: "Karşılaştığın engeller",
  neKaldirir: "Bu engelleri ne kaldırırdı?",
  hicEngelYok: "Bu sefer hiçbir engele takılmadın. Peki bu yol ona hep açık mı?",
  baskaOgrenci: "Başka bir öğrenciyi dene",
  tekrar: "Tekrar oyna",
};
