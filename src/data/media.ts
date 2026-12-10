/*
 * FİLM, KİTAP VE VİDEO LİSTESİ
 * ---------------------------------------------------------------
 * Bu dosyayı GitHub'da kalem simgesiyle düzenleyebilirsin.
 *
 * FİLM KAYNAKLARI (oynatıcıdaki 3 büyük düğme):
 *   - src alanına bir bağlantı yapıştır. Şunların hepsi çalışır:
 *       • YouTube bağlantısı:  "https://www.youtube.com/watch?v=XXXXXXXXXXX"
 *       • Video dosyası:       "https://.../film.mp4"  (.mp4 / .webm)
 *       • Gömme (embed) adresi: bir sitenin "Paylaş > Yerleştir" menüsündeki
 *         <iframe src="..."> içindeki adres
 *   - Boş bırakılan ("") kaynak düğmesi soluk görünür ve tıklanamaz.
 *   - "ad" düğmenin üzerinde yazan metindir.
 *
 * KİTAPLAR:
 *   - "kapak": public/kitaplar klasöründeki görselin adı.
 *   - "oku": kitabı sitede açmak için gömme adresi (ör. Scribd'de
 *     "Embed" menüsündeki adres: "https://www.scribd.com/embeds/123456789/content").
 *     Boş bırakılırsa "Sitede oku" düğmesi görünmez.
 */

export type MediaSource = { ad: string; src: string };

export type Film = {
  title: string;
  original?: string;
  year: number;
  country: string;
  summary: string;
  kaynaklar: [MediaSource, MediaSource, MediaSource];
};

export const films: Film[] = [
  {
    title: "Out of My Mind",
    year: 2024,
    country: "ABD",
    summary:
      "Altıncı sınıftaki Melody serebral palsilidir, konuşamaz ve tekerlekli sandalye kullanır. Zekâsı keskindir ama okulda kimse bunu görmez; ta ki bir iletişim cihazıyla kendini ifade etmeye başlayana dek. Başrol oyuncusu da serebral palsili.",
    kaynaklar: [
      { ad: "Fragman", src: "https://www.youtube.com/watch?v=AvVxyoQQzFs" },
      { ad: "Kaynak 2", src: "" },
      { ad: "Kaynak 3", src: "" },
    ],
  },
  {
    title: "Benim Dünyam",
    year: 2013,
    country: "Türkiye",
    summary:
      "Ela iki yaşında geçirdiği hastalıkla hem görme hem işitme yetisini kaybeder. Hayatı, kendini ona adayan Mahir Hoca’yla tanışınca değişir. Başrollerde Beren Saat ve Uğur Yücel.",
    kaynaklar: [
      { ad: "Fragman", src: "https://www.youtube.com/watch?v=wNqX4XWmUX4" },
      { ad: "Kaynak 2", src: "" },
      { ad: "Kaynak 3", src: "" },
    ],
  },
  {
    title: "Marie’nin Hikâyesi",
    original: "Marie Heurtin",
    year: 2014,
    country: "Fransa",
    summary:
      "19. yüzyıl Fransası’nda görme ve işitme yetersizliği olan Marie, bir rahibenin sabırlı çabasıyla dokunsal işaretlerle iletişim kurmayı öğrenir. Gerçek bir hikâyeye dayanır.",
    kaynaklar: [
      { ad: "Fragman", src: "https://www.youtube.com/watch?v=Ci0ijeiTOxA" },
      { ad: "Kaynak 2", src: "" },
      { ad: "Kaynak 3", src: "" },
    ],
  },
];

export type Book = {
  title: string;
  author: string;
  publisher: string;
  summary: string;
  kapak: string;
  oku: string;
};

export const books: Book[] = [
  {
    title: "İçimdeki Müzik",
    author: "Sharon M. Draper",
    publisher: "Timaş Genç",
    summary:
      "Out of My Mind filminin uyarlandığı roman. Melody’nin iletişim cihazıyla sesini bulması. Yazarın kızı da serebral palsili.",
    kapak: "icimdeki-muzik.jpg",
    oku: "",
  },
  {
    title: "Hayalet Çocuk",
    author: "Martin Pistorius ve Megan Lloyd-Davies",
    publisher: "Pena Yayınları",
    summary:
      "Gerçek yaşam öyküsü. Yıllarca hareket edemeyen ve konuşamayan, ama her şeyi algılayan bir gencin iletişim teknolojisiyle “bedeninden kaçışı”.",
    kapak: "hayalet-cocuk.jpg",
    oku: "",
  },
  {
    title: "Stuck in Neutral",
    author: "Terry Trueman",
    publisher: "HarperTeen",
    summary: "Ağır serebral palsili 14 yaşındaki Shawn’ın iç sesi. Çevresi onu bitkisel hayatta sanır, oysa zihni keskin ve esprilidir.",
    kapak: "stuck-in-neutral.jpg",
    oku: "",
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
    title: "Ağır ve Çoklu Yetersizliği Olan Çocukların Eğitiminde Kullanılan Stratejiler",
    channel: "Sanal Üniversite Özel Eğitim · Doç. Dr. Pınar Şafak",
    youtubeId: "sVXTT3ddmHM",
    summary: "Ağır ve çoklu yetersizliği olan çocukların eğitiminde kullanılan öğretim stratejileri üzerine Türkçe seminer.",
  },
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
