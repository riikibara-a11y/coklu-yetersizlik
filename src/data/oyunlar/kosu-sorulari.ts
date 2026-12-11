/*
 * OKUL KOŞUSU – SORULAR (düzenlenebilir)
 * ---------------------------------------------------------------
 * Koşu sırasında yolda 15 soru kartı çıkar. Kart toplanınca oyun durur
 * ve aşağıdaki sorulardan sıradaki sorulur (yukarıdan aşağıya).
 *
 *   soru     : soru metni
 *   siklar   : 4 seçenek (ekranda A, B, C, D olarak görünür)
 *   dogru    : doğru seçeneğin sırası — 0 = A, 1 = B, 2 = C, 3 = D
 *   aciklama : cevaptan sonra gösterilen kısa açıklama
 *
 * Doğru cevap: +1.500 puan ve kalkan. Yanlış cevap: puan yok; soru tekrar gelmez.
 * Koşu, cevaplardan bağımsız olarak zamanla hızlanır. Hedef: 150.000 puan.
 */

export type Soru = { soru: string; siklar: string[]; dogru: number; aciklama: string };

export const sorular: Soru[] = [
  {
    soru: "Çoklu yetersizlik nedir?",
    siklar: [
      "Birden fazla yetersizliğin aynı bireyde eş zamanlı görülmesi",
      "Tek bir yetersizliğin çok ağır olması",
      "Bir sınıfta birden fazla öğrencinin yetersizliği olması",
      "Yetersizliğin yıllar içinde değişmesi",
    ],
    dogru: 0,
    aciklama: "Yetersizlikler aynı kişide, aynı anda görülür.",
  },
  {
    soru: "IDEA'ya göre hangisi “çoklu yetersizlik” kategorisine girmez?",
    siklar: ["Zihinsel + bedensel yetersizlik", "Görme-işitme yetersizliği", "Zihinsel + görme yetersizliği", "Zihinsel + işitme yetersizliği"],
    dogru: 1,
    aciklama: "Görme-işitme yetersizliği IDEA'da ayrı bir kategoridir.",
  },
  {
    soru: "Çoklu yetersizlikte asıl belirleyici olan nedir?",
    siklar: ["Yetersizliklerin sayısı", "Birleşik etkinin doğurduğu yeni ihtiyaçlar", "Tanının konduğu yaş", "Ailenin gelir düzeyi"],
    dogru: 1,
    aciklama: "Etkiler toplanmaz, etkileşir; ortaya yeni ihtiyaçlar çıkar.",
  },
  {
    soru: "AAC ne anlama gelir?",
    siklar: ["Alternatif ve destekleyici iletişim", "Ağır ve çoklu yetersizlik", "Aile ağı merkezi", "Aktif algı çalışması"],
    dogru: 0,
    aciklama: "Konuşmayı destekleyen ya da yerine geçen iletişim yollarıdır.",
  },
  {
    soru: "BEP'in açılımı nedir?",
    siklar: ["Birleşik eğitim planı", "Bireyselleştirilmiş eğitim programı", "Bireysel engel puanı", "Bölgesel eğitim projesi"],
    dogru: 1,
    aciklama: "BEP, öğrencinin ihtiyacına göre hazırlanan kişiye özel programdır.",
  },
  {
    soru: "Türkiye'de eğitsel tanılama ve yerleştirmeyi hangi kurum yapar?",
    siklar: ["Belediye", "Halk eğitim merkezi", "Rehberlik ve Araştırma Merkezi (RAM)", "Aile sağlığı merkezi"],
    dogru: 2,
    aciklama: "Eğitsel değerlendirme ve yönlendirme RAM tarafından yapılır.",
  },
  {
    soru: "“Switch” nedir?",
    siklar: ["Tek bir düğmeyle cihaz kullanmayı sağlayan araç", "Bir oyun konsolu", "Sınıf değiştirme yöntemi", "Bir ölçme testi"],
    dogru: 0,
    aciklama: "Hareketi sınırlı öğrenciler switch ile bilgisayar ya da AAC cihazı kullanabilir.",
  },
  {
    soru: "İşitme yetersizliği olan çocuklarda ek yetersizlik görülme oranı yaklaşık kaçtır?",
    siklar: ["%1–2", "%5", "%20–40", "%90"],
    dogru: 2,
    aciklama: "Bu çocukların önemli bir kısmında ek bir yetersizlik de vardır.",
  },
  {
    soru: "Nesne ipuçları (gerçek nesnelerle iletişim) en çok kime yardımcı olur?",
    siklar: ["Görme ve işitme yetersizliği birlikte olanlara", "Yalnızca okuma yazma bilenlere", "Üstün yetenekli öğrencilere", "Yalnızca yetişkinlere"],
    dogru: 0,
    aciklama: "Dokunarak tanınan nesneler, sırada ne olacağını anlatır.",
  },
  {
    soru: "Çoklu yetersizliği olan bir öğrenciye en iyi kim destek olur?",
    siklar: ["Tek bir uzman", "Yalnızca aile", "Yalnızca sınıf öğretmeni", "Aileyle birlikte çalışan çok disiplinli ekip"],
    dogru: 3,
    aciklama: "Öğretmen, terapistler, sağlık ekibi ve aile birlikte çalışmalıdır.",
  },
  {
    soru: "Görev analizi nedir?",
    siklar: ["Bir beceriyi küçük, öğretilebilir adımlara bölmek", "Öğrenciyi sınamak için yapılan test", "Ödev listesi", "Öğretmenin performans değerlendirmesi"],
    dogru: 0,
    aciklama: "Örneğin el yıkama 8–10 küçük adıma bölünerek öğretilir.",
  },
  {
    soru: "Problem davranış çoğu zaman neyin işareti olabilir?",
    siklar: ["Tembelliğin", "Bir şey anlatma çabasının", "Kötü niyetin", "Şımarıklığın"],
    dogru: 1,
    aciklama: "İletişim yolu kısıtlı olan çocuk ihtiyacını davranışla anlatabilir.",
  },
  {
    soru: "Serebral palsi en çok hangi alanı etkiler?",
    siklar: ["Yalnızca görmeyi", "Hareket ve kas kontrolünü", "Yalnızca işitmeyi", "Yalnızca okuma becerisini"],
    dogru: 1,
    aciklama: "Serebral palsi hareket ve duruşu etkiler; başka yetersizlikler eşlik edebilir.",
  },
  {
    soru: "2018 Özel Eğitim Hizmetleri Yönetmeliği'nde “birden fazla yetersizliği olan birey” için ayrı bir tanım var mı?",
    siklar: ["Evet, Madde 4'te", "Hayır, ayrı bir tanım yok", "Evet, ek listede", "Evet, Madde 1'de"],
    dogru: 1,
    aciklama: "Konu yalnızca Madde 13'te eğitim ortamı açısından ele alınır.",
  },
  {
    soru: "Çoklu yetersizliği olan öğrencilerde öğretimin odağında genellikle ne olur?",
    siklar: ["Ezber", "Yalnızca akademik sınavlar", "Günlük yaşamda işe yarayan beceriler", "Yalnızca sanat etkinlikleri"],
    dogru: 2,
    aciklama: "İşlevsel beceriler öğrencinin bağımsızlığını artırır.",
  },
];
