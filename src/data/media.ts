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
 *   - "summary": kartta görünen kısa özet.
 *   - "kunye": kitaba tıklayınca açılan panelin üstündeki bilgiler (etiket, değer).
 *   - "ozet": panelin altındaki uzun özet; her satır bir paragraf.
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
      { ad: "Film", src: "https://www.youtube.com/embed/HK-DXhApYcw" },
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
  /** Kartta görünen kısa özet */
  summary: string;
  kapak: string;
  oku: string;
  /** Panelin üstündeki künye satırları: [etiket, değer] */
  kunye: [string, string][];
  /** Panelin altındaki uzun özet (paragraflar) */
  ozet: string[];
};

export const books: Book[] = [
  {
    title: "Haben",
    author: "Haben Girma",
    publisher: "Twelve (Hachette)",
    summary:
      "Harvard Hukuk Fakültesi’nden mezun olan ilk görme-işitme yetersizliği olan kişinin anısı. Erişilebilirliğin bir lütuf değil, birlikte tasarlanacak bir hak olduğunu gösteriyor.",
    kapak: "haben.jpg",
    oku: "",
    kunye: [
      ["Özgün ad", "Haben: The Deafblind Woman Who Conquered Harvard Law"],
      ["Yazar", "Haben Girma"],
      ["Yayınevi", "Twelve (Hachette Book Group)"],
      ["Yayın tarihi", "6 Ağustos 2019"],
      ["Sayfa", "288"],
      ["Dil", "İngilizce"],
      ["Tür", "Anı / otobiyografi"],
      ["Konu", "Görme-işitme yetersizliği (sağır-körlük)"],
      ["ISBN", "978-1-5387-2872-7"],
    ],
    ozet: [
      "Haben Girma, Eritreli bir anne ile Etiyopyalı bir babanın kızı olarak Kaliforniya’da büyür; hem görme hem işitme yetersizliği vardır. Kitap, onun çocukluğundan başlayarak dünyayı dokunma, artık görme ve işitme ile birlikte yaratıcı çözümlerle nasıl keşfettiğini anlatır. Ailesinin göç hikâyesi ile kendi bağımsızlık arayışı yan yana ilerler.",
      "Gençlik yıllarında Mali’de bir okul inşaatında gönüllü çalışmaktan Alaska’da buzula tırmanmaya, salsa öğrenmekten rehber köpeği Maxine ile yeni bir kampüste yolunu bulmaya kadar uzanan bölümler, engellerin çoğunun kişinin kendisinden değil çevrenin tasarımından kaynaklandığını gösterir. Haben, konuşmaları bir klavye ile kendisine aktarılan yazıyı Braille ekranında okuyarak sürdürür; okuru da bu iletişimin içine çeker.",
      "Harvard Hukuk Fakültesi’ne giden yol, kitabın doruk noktasıdır: Haben, 2013’te bu okuldan mezun olan ilk görme-işitme yetersizliği olan kişi olur ve engelli hakları avukatı olarak çalışmaya başlar. Anı, bireysel bir başarı öyküsünün ötesinde, erişilebilirliğin herkes için daha iyi bir dünya kurduğunu savunur. Çoklu yetersizliği olan bireylerle çalışanlar için iletişim ve uyarlamaya dair somut örneklerle doludur.",
    ],
  },
  {
    title: "Raising a Rare Girl",
    author: "Heather Lanier",
    publisher: "Penguin Press",
    summary:
      "Nadir görülen Wolf-Hirschhorn sendromuyla doğan kızı Fiona’yı büyüten bir annenin anısı. “Normal” ve “mükemmel” kavramlarını sorgulayan dürüst ve şiirsel bir anlatı.",
    kapak: "raising-a-rare-girl.jpg",
    oku: "",
    kunye: [
      ["Özgün ad", "Raising a Rare Girl: A Memoir"],
      ["Yazar", "Heather Lanier"],
      ["Yayınevi", "Penguin Press"],
      ["Yayın tarihi", "7 Temmuz 2020"],
      ["Sayfa", "320"],
      ["Dil", "İngilizce"],
      ["Tür", "Anı"],
      ["Konu", "Wolf-Hirschhorn sendromu (4. kromozomda nadir delesyon)"],
      ["ISBN", "978-0-525-55963-4"],
    ],
    ozet: [
      "Şair ve deneme yazarı Heather Lanier, hamileliği boyunca “her şeyi doğru yapmaya” çalışır: doğru beslenir, doğru kitapları okur, kusursuz bir bebek bekler. Kızı Fiona doğduğunda çok küçüktür; aylar sonra, 4. kromozomdaki bir eksiklikten kaynaklanan ve çok nadir görülen Wolf-Hirschhorn sendromu tanısı konur. Doktorlar Fiona’nın yürüyemeyebileceğini, konuşamayabileceğini söyler.",
      "Kitap, bu tanının ardından gelen tıbbi randevuları, terapileri, beslenme ve gelişim kaygılarını açık yüreklilikle anlatır. Ancak asıl yolculuk annenin içindedir: Lanier, çocuğunu “düzeltilmesi gereken bir sorun” olarak görmeye zorlayan bakışla yüzleşir. Fiona’nın kendi hızında öğrendiklerini, kahkahasını ve insanlarla kurduğu bağı izledikçe başarıyı ve gelişimi ölçen cetvellerin ne kadar dar olduğunu fark eder.",
      "Raising a Rare Girl, bir ebeveynlik anısından çok, değer ve sevgi üzerine bir düşünme kitabıdır. Lanier, “iyi” ve “kötü” etiketlerinin bir insanı anlatmakta yetersiz kaldığını savunur ve okuru farklı bedenleri ve zihinleri merak ve kabulle karşılamaya davet eder. Ailelerin tanı sonrasında yaşadığı duygusal süreci anlamak isteyen öğretmen ve uzmanlar için güçlü bir kaynaktır.",
    ],
  },
  {
    title: "The Boy in the Moon",
    author: "Ian Brown",
    publisher: "Random House Canada",
    summary:
      "Gazeteci Ian Brown’ın, konuşamayan ve ağır çoklu yetersizliği olan oğlu Walker’ın iç dünyasını anlama arayışı. 2010 Charles Taylor Ödülü sahibi.",
    kapak: "the-boy-in-the-moon.jpg",
    oku: "",
    kunye: [
      ["Özgün ad", "The Boy in the Moon: A Father’s Search for His Disabled Son"],
      ["Yazar", "Ian Brown"],
      ["Yayınevi", "Random House Canada"],
      ["Yayın yılı", "2009"],
      ["Sayfa", "304"],
      ["Dil", "İngilizce"],
      ["Tür", "Anı / edebi kurgu dışı"],
      ["Konu", "Kardiyo-fasiyo-kütanöz (CFC) sendromu"],
      ["Ödüller", "Charles Taylor Ödülü, B.C. National Award, Trillium Ödülü (2010)"],
      ["ISBN", "978-0-307-35710-6"],
    ],
    ozet: [
      "Kanadalı gazeteci Ian Brown’ın oğlu Walker, dünyada çok az kişide görülen kardiyo-fasiyo-kütanöz (CFC) sendromuyla doğar. Walker konuşamaz, tüple beslenir, kendine zarar verme davranışları vardır ve sürekli bakıma ihtiyaç duyar. Kitap, Brown ve eşinin yıllarca süren uykusuz gecelerini, yorgunluğu ve buna karşın oğullarına duydukları derin sevgiyi dürüstçe anlatır.",
      "Önce The Globe and Mail gazetesinde bir yazı dizisi olarak başlayan anlatı, bir babanın sorusu etrafında döner: Walker’ın zihninde neler oluyor ve onun gibi bir hayatın anlamı nedir? Brown bu soruların peşinde CFC sendromlu çocukları olan aileleri, genetik araştırmacıları ve hekimleri ziyaret eder; Fransa’da L’Arche topluluklarının kurucusu Jean Vanier ile görüşür.",
      "Kitap aynı zamanda Walker’ın bir bakım evine yerleşmesi gibi zor bir kararın ve bu kararın ardındaki suçluluk ile rahatlamanın da hikâyesidir. Brown, toplumun “verimlilik” ölçüsünün dışında kalan hayatların değerini sorgularken, bakım veren ailelerin desteklenmesi gerektiğini güçlü biçimde savunur. 2010’da Charles Taylor Edebi Kurgu Dışı Ödülü başta olmak üzere birçok ödül almıştır.",
    ],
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
    title: "Çoklu Yetersizlik – Kamu Spotu",
    channel: "Salihli RAM",
    youtubeId: "T2F7fauENSo",
    summary: "Çoklu yetersizliği tanıtan kısa kamu spotu.",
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
