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
 *   - "turkce": Türkçe baskı bilgisi (yayınevi, yıl, çevirmen); Türkçesi yoksa "".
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
  /** Türkçe baskı varsa "Yayınevi, yıl · çeviri"; yoksa boş bırak */
  turkce: string;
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
    turkce: "Yakamoz Kitap, 2022 · Çeviri: Şafak Tahmaz",
    kunye: [
      ["Özgün ad", "Haben: The Deafblind Woman Who Conquered Harvard Law"],
      ["Yazar", "Haben Girma"],
      ["Yayınevi", "Twelve (Hachette Book Group)"],
      ["Yayın tarihi", "6 Ağustos 2019"],
      ["Sayfa", "288"],
      ["Özgün dil", "İngilizce"],
      ["Türkçe baskı", "Var: Yakamoz Kitap (İstanbul, 2022), çeviren Şafak Tahmaz"],
      ["Tür", "Anı / otobiyografi"],
      ["Konu", "Görme-işitme yetersizliği (sağır-körlük)"],
      ["ISBN", "978-1-5387-2872-7"],
    ],
    ozet: [
      "Haben Girma 1988’de Kaliforniya’nın Oakland kentinde doğar. Annesi Eritre’deki bağımsızlık savaşından kaçarak Sudan’a sığınmış, oradan Amerika’ya göç etmiş; babası ise Etiyopyalıdır. Haben hem görme hem işitme yetersizliğiyle büyür. Kitabın ilk bölümleri, ailesinin savaş ve göçle örülü geçmişini Haben’in kendi çocukluğuyla iç içe anlatır: bir yanda yeni bir ülkede tutunmaya çalışan ebeveynler, öte yanda dünyayı dokunarak, artık görme ve işitmesini kullanarak ve sürekli yeni yollar deneyerek tanıyan bir çocuk.",
      "Okul yılları, kitabın en öğretici kısımlarından biridir. Haben Braille öğrenir, genel eğitim sınıflarında okur ve kendisine yapılacak uyarlamaları istemeyi, gerektiğinde bunlar için ısrar etmeyi erken yaşta keşfeder. Yazar, “yapamaz” diye düşünülen her etkinliğin aslında doğru düzenlemeyle mümkün olduğunu küçük sahnelerle gösterir. Ailesi onu korumak ile özgür bırakmak arasında gidip gelirken Haben, bağımsızlığın risk almayı da içerdiğini öğrenir.",
      "Gençlik yıllarında Mali’de bir okulun inşasına gönüllü olarak katılması, ufkunu genişleten bir dönüm noktasıdır. Ardından Lewis & Clark Üniversitesi’nde öğrenciyken yemekhane menülerinin kendisi için erişilebilir olmadığını fark eder ve okul yönetimiyle bu konuda mücadele eder. Küçük gibi görünen bu talep, ona erişilebilirliğin bir hak olduğunu ve kurumların değişebileceğini gösterir. Bu dönemde rehber köpeği Maxine ile birlikte eğitim alır; Maxine kitabın en sevimli karakterlerinden biridir.",
      "Haben’in maceraları sınıfla sınırlı kalmaz: Alaska’da bir buzula tırmanır, salsa dansı öğrenir, yeni şehirlerde tek başına yolunu bulur. Kitap boyunca konuşmalar, Haben’in kullandığı iletişim yöntemine uygun biçimde aktarılır: karşısındaki kişi bir klavyeye yazar, Haben yazılanı Braille ekranından okur ve sesli yanıt verir. Bu anlatım, okura görme-işitme yetersizliği olan biriyle iletişimin nasıl kurulabileceğini doğrudan deneyimletir.",
      "Harvard Hukuk Fakültesi’ne kabul edilmesiyle hikâye doruğa ulaşır. Haben, 2013’te bu okuldan mezun olan ilk görme-işitme yetersizliği olan kişi olur ve engelli hakları avukatı olarak çalışmaya başlar; dijital erişilebilirlik davalarında görev alır, Beyaz Saray’da onurlandırılır. Kitap, mizahi ve sıcak bir dille yazılmış olsa da güçlü bir mesaj taşır: engeli yaratan çoğu zaman kişinin bedeni değil, onu hesaba katmayan çevredir. Çoklu yetersizliği olan bireylerle çalışan öğretmenler ve aileler için iletişim, uyarlama ve öz savunuculuk üzerine somut örneklerle dolu bir kaynaktır.",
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
    turkce: "",
    kunye: [
      ["Özgün ad", "Raising a Rare Girl: A Memoir"],
      ["Yazar", "Heather Lanier"],
      ["Yayınevi", "Penguin Press"],
      ["Yayın tarihi", "7 Temmuz 2020"],
      ["Sayfa", "320"],
      ["Özgün dil", "İngilizce"],
      ["Türkçe baskı", "Yok; yalnızca İngilizce okunabilir"],
      ["Tür", "Anı"],
      ["Konu", "Wolf-Hirschhorn sendromu (4. kromozomda nadir delesyon)"],
      ["ISBN", "978-0-525-55963-4"],
    ],
    ozet: [
      "Şair ve deneme yazarı Heather Lanier, hamileliği boyunca “her şeyi doğru yapmaya” çalışır: sağlıklı beslenir, ebeveynlik kitaplarını okur ve çocuğuna en iyi başlangıcı vermek ister. Kitabın açılışı, pek çok ebeveynin tanıdığı bir beklentiyi dürüstçe ortaya koyar: çocuğun sağlıklı, hızlı gelişen ve “başarılı” olması. Kızı Fiona doğduğunda ise beklenenden çok küçüktür ve büyümesi de yavaştır.",
      "Uzun tetkiklerin ardından Fiona’ya, 4. kromozomun bir bölümünün eksik olmasından kaynaklanan Wolf-Hirschhorn sendromu tanısı konur. Bu çok nadir sendrom büyüme geriliği, gelişimsel gecikmeler, beslenme güçlükleri ve nöbetler gibi pek çok zorlukla ilişkilidir. Hekimlerin olasılıklar üzerine konuşması, çizilen kasvetli tablolar ve aileye sunulan istatistikler, Lanier için hem korkutucu hem de yabancılaştırıcıdır. Kitap, tanı anının bir ailenin hayatında yarattığı sarsıntıyı içtenlikle anlatır.",
      "Sonraki bölümler hastane randevuları, terapiler, beslenme planları ve sürekli ölçülen gelişim basamaklarıyla doludur. Lanier, kızının her gün bir tabloya, bir yüzdelik dilime ya da “henüz yapamadığı” bir beceriye indirgenmesinden rahatsız olmaya başlar. Fiona’yı “düzeltilmesi gereken bir sorun” olarak gören bakış ile onu olduğu gibi tanımak isteyen annelik arasında sıkışır. Bu gerilim kitabın düşünsel omurgasını oluşturur.",
      "Zamanla Fiona kendi kişiliğiyle öne çıkar: neşelidir, kahkahası bulaşıcıdır, insanlarla kendine özgü yollarla bağ kurar ve kendi hızında yeni şeyler öğrenir. Lanier, kızını izledikçe “normal” kavramının ne kadar dar, “başarı” ölçütlerinin ne kadar keyfi olduğunu fark eder. Kendi mükemmeliyetçiliğiyle, korkularıyla ve önyargılarıyla yüzleşir; annelik onun için bir tür ruhsal pratiğe dönüşür.",
      "Kitap, Lanier’nin geniş kitlelere ulaşan konuşmasında da dile getirdiği fikre varır: “iyi” ve “kötü” gibi etiketler bir insanın hikâyesini anlatmakta hep eksik kalır. Raising a Rare Girl, okuru farklı bedenleri ve zihinleri acıma ya da korkuyla değil, merak ve kabulle karşılamaya davet eder. Tanı sonrasında ailelerin yaşadığı duygusal süreci anlamak isteyen öğretmenler, terapistler ve sağlık çalışanları için de güçlü ve düşündürücü bir kaynaktır.",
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
    turkce: "",
    kunye: [
      ["Özgün ad", "The Boy in the Moon: A Father’s Search for His Disabled Son"],
      ["Yazar", "Ian Brown"],
      ["Yayınevi", "Random House Canada"],
      ["Yayın yılı", "2009"],
      ["Sayfa", "304"],
      ["Özgün dil", "İngilizce"],
      ["Türkçe baskı", "Yok; yalnızca İngilizce okunabilir"],
      ["Tür", "Anı / edebi kurgu dışı"],
      ["Konu", "Kardiyo-fasiyo-kütanöz (CFC) sendromu"],
      ["Ödüller", "Charles Taylor Ödülü, B.C. National Award, Trillium Ödülü (2010)"],
      ["ISBN", "978-0-307-35710-6"],
    ],
    ozet: [
      "Kanadalı gazeteci Ian Brown’ın oğlu Walker, 1996’da dünyada yalnızca birkaç yüz kişide tanımlanmış kardiyo-fasiyo-kütanöz (CFC) sendromuyla doğar. Walker konuşamaz, tüple beslenir, ağır zihinsel yetersizliği vardır ve kendine vurma gibi davranışlar gösterir. Brown, eşi gazeteci Johanna Schneller ve kızları Hayley ile birlikte yıllar boyunca Walker’ın yoğun bakım ihtiyacını karşılamaya çalışır.",
      "Kitabın ilk bölümleri bu bakımın gündelik gerçekliğini hiçbir şeyi güzellemeden anlatır: geceleri nöbetleşe uyanmalar, ağlamaları dindirmeye çalışmak, beslenme tüpünü değiştirmek, bitmeyen hekim randevuları ve tükenmişlik. Brown, sevgiyle yorgunluğun, öfkeyle şefkatin aynı anda var olabildiğini cesurca kabul eder. Bu dürüstlük, bakım veren pek çok ailenin kendini kitapta bulmasını sağlar.",
      "Anlatı önce The Globe and Mail gazetesinde yayımlanan bir yazı dizisi olarak doğar ve bir babanın sorusu etrafında genişler: Walker’ın zihninde neler oluyor, ne düşünüyor, ne hissediyor ve onun gibi bir hayatın anlamı nedir? Brown bu soruların peşinde CFC sendromlu çocukları ve yetişkinleri olan aileleri ziyaret eder, sendromun genetik kökenini araştıran bilim insanlarıyla ve hekimlerle görüşür.",
      "Yolculuk onu Fransa’ya, zihinsel yetersizliği olan kişilerle yardımcılarının birlikte yaşadığı L’Arche topluluklarına ve kurucusu Jean Vanier’e götürür. Burada Brown, değeri verimlilik ve başarıyla ölçmeyen bir yaşam biçimiyle karşılaşır. Walker’ın konuşmadan da bir bağ kurabildiğini, insanların hayatına anlam katabildiğini görmeye başlar.",
      "Kitap aynı zamanda ailenin vermek zorunda kaldığı en zor kararın, Walker’ın bir bakım evinde yaşamaya başlamasının ve bunun getirdiği suçluluk ile rahatlamanın da hikâyesidir. Brown, ağır yetersizliği olan bireylerin değerini sorgulayan bakışlara karşı çıkarken bakım veren ailelerin yalnız bırakılmaması gerektiğini güçlü biçimde savunur. Kitap 2010’da Charles Taylor Edebi Kurgu Dışı Ödülü, B.C. National Award ve Trillium Ödülü’nü kazanmıştır.",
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
