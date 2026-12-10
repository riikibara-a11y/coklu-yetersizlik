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
    slug: "birlesik-etki",
    title: "Birleşik Etki Laboratuvarı",
    short: "Yetersizlik kartlarını birleştir, ortaya çıkan yeni ihtiyaçları keşfet.",
    color: "from-blue-500 to-navy-700",
  },
  {
    slug: "mit-mi-gercek-mi",
    title: "Mit mi, Gerçek mi?",
    short: "Çoklu yetersizlikle ilgili yaygın inançları ayırt et.",
    color: "from-blue-600 to-accent",
  },
] as const;
