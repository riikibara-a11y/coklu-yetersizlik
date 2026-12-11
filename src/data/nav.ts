export const navItems = [
  { href: "/tanimlar", label: "Tanımlar" },
  { href: "/anlamak", label: "Anlamak" },
  { href: "/egitim", label: "Eğitim ve Destek" },
  { href: "/aileler", label: "Aileler" },
  { href: "/turkiye", label: "Türkiye" },
  { href: "/oyunlar", label: "Oyunlar" },
  { href: "/medya", label: "Film ve Kitap" },
] as const;

export const games = [
  {
    slug: "okul-kosusu",
    title: "Okul Koşusu",
    genre: "Sonsuz koşu",
    short: "Engellerden kaç, soru kartlarını topla, 100.000 puana ulaş.",
    color: "from-blue-500 to-navy-700",
  },
  {
    slug: "mit-avcisi",
    title: "Mit Avcısı",
    genre: "Nişancı",
    short: "Dört yönden gelen yaratıkları vur; mitleri avla, gerçeklere dokunma.",
    color: "from-accent to-navy-700",
  },
  {
    slug: "destek-yilani",
    title: "Destek Yılanı",
    genre: "Yılan",
    short: "Beş öğrenciye doğru destekleri topla, yanlışlardan kaçın.",
    color: "from-mint to-blue-600",
  },
  {
    slug: "engeli-kir",
    title: "Engeli Kır",
    genre: "Tuğla kırma",
    short: "Ortamdaki engelleri kır, güçlendirmeleri topla, üç bölümü bitir.",
    color: "from-peach to-accent",
  },
  {
    slug: "birlesik-etki",
    title: "Birleşik Etki Laboratuvarı",
    genre: "Keşif",
    short: "Yetersizlikleri birleştir, gerçek hayattan bir günün nasıl değiştiğini oku.",
    color: "from-lavender to-blue-600",
  },
  {
    slug: "onun-yerinde",
    title: "Onun Yerinde",
    genre: "3B simülasyon",
    short: "5 farklı öğrencinin gözünden okulda sınıfına ulaşmaya çalış; çevresel engelleri yaşa.",
    color: "from-mint to-blue-600",
  },
] as const;
