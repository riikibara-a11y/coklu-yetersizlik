export type Film = {
  title: string;
  original?: string;
  year: number;
  country: string;
  youtubeId: string;
  trailerLabel: string;
  summary: string;
  why: string;
  note?: string;
  watch: { label: string; url: string }[];
};

export const films: Film[] = [
  {
    title: "Out of My Mind",
    year: 2024,
    country: "ABD",
    youtubeId: "AvVxyoQQzFs",
    trailerLabel: "Resmî fragman · Disney+",
    summary:
      "Altıncı sınıftaki Melody serebral palsilidir, konuşamaz ve tekerlekli sandalye kullanır. Zekâsı keskindir ama okulda kimse bunu görmez; ta ki bir iletişim cihazıyla kendini ifade etmeye başlayana dek.",
    why: "AAC’yi (alternatif ve destekleyici iletişim) ve “görünenin ardındaki zekâ” fikrini en iyi anlatan yapım. Başrol oyuncusu da serebral palsili.",
    watch: [
      { label: "Disney+’ta izle", url: "https://www.disneyplus.com/movies/out-of-my-mind/5U9QeQMDIDaj" },
      { label: "Basın bülteni", url: "https://press.disneyplus.com/news/disney-plus-out-of-my-mind-trailer-and-key-art-world-cerebral-palsy-day" },
    ],
  },
  {
    title: "Benim Dünyam",
    year: 2013,
    country: "Türkiye",
    youtubeId: "wNqX4XWmUX4",
    trailerLabel: "Fragman",
    summary:
      "Ela iki yaşında geçirdiği hastalıkla hem görme hem işitme yetisini kaybeder. Hayatı, kendini ona adayan Mahir Hoca’yla tanışınca değişir. Başrollerde Beren Saat ve Uğur Yücel.",
    why: "Türkçe olduğu için sınıfa en kolay ulaşacak film. İletişim öğretiminin sabır ve tutarlılık gerektirdiğini gösterir.",
    note: "Ela’da görme ve işitme yetersizliği birlikte vardır. IDEA bu durumu çoklu yetersizlikten ayrı bir kategori olarak tanımlar.",
    watch: [{ label: "Beyazperde sayfası", url: "https://www.beyazperde.com/filmler/film-222761/" }],
  },
  {
    title: "Marie’nin Hikâyesi",
    original: "Marie Heurtin",
    year: 2014,
    country: "Fransa",
    youtubeId: "Ci0ijeiTOxA",
    trailerLabel: "Fragman · İngilizce altyazılı",
    summary:
      "19. yüzyıl Fransası’nda görme ve işitme yetersizliği olan Marie, bir rahibenin sabırlı çabasıyla dokunsal işaretlerle iletişim kurmayı öğrenir. Gerçek bir hikâyeye dayanır.",
    why: "Dokunsal iletişimin ve nesneler aracılığıyla anlam kurmanın adım adım nasıl ilerlediğini gösterir.",
    note: "Marie’de de görme ve işitme yetersizliği birlikte vardır; IDEA’da ayrı kategori.",
    watch: [{ label: "Unifrance sayfası", url: "https://en.unifrance.org/movie/36665/marie-heurtin" }],
  },
];

export type Book = {
  title: string;
  author: string;
  publisher: string;
  summary: string;
  url: string;
};

export const books: Book[] = [
  {
    title: "İçimdeki Müzik",
    author: "Sharon M. Draper",
    publisher: "Timaş Genç",
    summary:
      "Out of My Mind filminin uyarlandığı roman. Melody’nin iletişim cihazıyla sesini bulması. Yazarın kızı da serebral palsili. Seri “İçimdeki Melodi” ve “İçimdeki Hayal” ile devam eder.",
    url: "https://www.kitapyurdu.com/kitap/icimdeki-muzik/389502.html",
  },
  {
    title: "Hayalet Çocuk",
    author: "Martin Pistorius ve Megan Lloyd-Davies",
    publisher: "Pena Yayınları",
    summary:
      "Gerçek yaşam öyküsü. Yıllarca hareket edemeyen ve konuşamayan, ama her şeyi algılayan bir gencin iletişim teknolojisiyle “bedeninden kaçışı”.",
    url: "https://www.kitapyurdu.com/kitap/hayalet-cocuk/374873.html",
  },
  {
    title: "Stuck in Neutral",
    author: "Terry Trueman",
    publisher: "HarperTeen (İngilizce)",
    summary:
      "Ağır serebral palsili 14 yaşındaki Shawn’ın iç sesi. Çevresi onu bitkisel hayatta sanır, oysa zihni keskin ve esprilidir.",
    url: "https://www.ala.org/winner/stuck-neutral-1",
  },
];

export type Video = {
  title: string;
  channel: string;
  youtubeId: string;
  summary: string;
};

export const videos: Video[] = [
  {
    title: "What is AAC?",
    channel: "Cincinnati Children’s",
    youtubeId: "r3m8_YmTDDM",
    summary: "Alternatif ve destekleyici iletişimin ne olduğunu kısa ve anlaşılır biçimde anlatıyor.",
  },
  {
    title: "Communicating with Partner Assisted Scanning",
    channel: "Cincinnati Children’s",
    youtubeId: "nGpSXQKrmR4",
    summary: "İletişim partnerinin seçenekleri sırayla sunduğu “partner destekli tarama” yöntemi.",
  },
  {
    title: "Helping Your Child with Multiple Disabilities Engage with the World Around Them",
    channel: "Perkins School for the Blind",
    youtubeId: "qkfhsr3gX90",
    summary: "Çoklu yetersizliği olan çocukların çevreyle etkileşimini destekleme üzerine ailelere yönelik sunum.",
  },
  {
    title: "Assistive Technology in Minutes for Students Who Are Blind with Multiple Disabilities",
    channel: "Perkins School for the Blind",
    youtubeId: "ywyTLCQCiQc",
    summary: "Görme ve ek yetersizliği olan öğrenciler için yardımcı teknolojilere kısa örnekler.",
  },
  {
    title: "Strategies for Assessing and Teaching Students with Visual and Multiple Disabilities",
    channel: "Perkins School for the Blind",
    youtubeId: "X34jC73JihY",
    summary: "Görme ve çoklu yetersizliği olan öğrencilerde değerlendirme ve öğretim stratejileri.",
  },
];
