export const navItems = [
  { href: "/tanimlar", label: "Tanımlar" },
  { href: "/anlamak", label: "Anlamak" },
  { href: "/egitim", label: "Eğitim ve Destek" },
  { href: "/aileler", label: "Aileler" },
  { href: "/turkiye", label: "Türkiye" },
  { href: "/oyunlar", label: "Oyunlar" },
  { href: "/medya", label: "Film ve Kitap" },
  { href: "/kaynakca", label: "Kaynakça" },
] as const;

export const games = [
  {
    slug: "birlesik-etki",
    title: "Birleşik Etki Laboratuvarı",
    short: "Yetersizlik kartlarını birleştir, ortaya çıkan yeni ihtiyaçları keşfet.",
    learn: "Çoklu yetersizliğin neden “1 + 1 ≠ 2” olduğunu",
    minutes: 5,
    color: "from-blue-500 to-navy-700",
  },
  {
    slug: "denizin-sesi",
    title: "Deniz’in Sesi",
    short: "Bir iletişim panosuyla, sonra tek bir düğmeyle cümle kur.",
    learn: "AAC’nin nasıl çalıştığını ve iletişimin ne kadar emek istediğini",
    minutes: 6,
    color: "from-accent to-navy-700",
  },
  {
    slug: "sinifi-duzenle",
    title: "Sınıfı Düzenle",
    short: "Serebral palsisi ve az görmesi olan Ali için sınıfı erişilebilir hâle getir.",
    learn: "Fiziksel ortamın öğrenmeyi nasıl etkilediğini",
    minutes: 4,
    color: "from-blue-400 to-blue-600",
  },
  {
    slug: "bep-ustasi",
    title: "BEP Ustası",
    short: "Elif için ekibi, hedefleri ve destekleri seçerek bir BEP hazırla.",
    learn: "Bireyselleştirilmiş eğitim programının mantığını",
    minutes: 6,
    color: "from-navy-800 to-blue-500",
  },
  {
    slug: "mit-mi-gercek-mi",
    title: "Mit mi, Gerçek mi?",
    short: "12 ifade, 12 karar. Her cevabın arkasında bir kaynak var.",
    learn: "Yaygın yanlış inançları kaynaklarla ayırt etmeyi",
    minutes: 4,
    color: "from-blue-600 to-accent",
  },
] as const;
