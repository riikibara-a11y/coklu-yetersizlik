import defaultJson from "./default-content.json";
import { beklentiler, tepkiler, type Tepki } from "./aile-tepkileri";
import { glossary, type GlossaryTerm } from "./glossary";
import { books, films, videos, type Book, type Film, type Video } from "./media";
import { games, navItems } from "./nav";
import {
  kartlar as birlesikKartlar,
  metinler as birlesikMetinler,
  senaryolar as birlesikSenaryolar,
  ucluNot as birlesikUcluNot,
  type KartKodu,
  type Senaryo,
} from "./oyunlar/birlesik-etki";
import { ogrenciler as yilanOgrenciler, type Ogrenci as YilanOgrenci } from "./oyunlar/destek-yilani";
import {
  engeller as empatiEngeller,
  genel as empatiGenel,
  iletisimPanosu as empatiPano,
  ogrenciler as empatiOgrenciler,
  type OgrenciKodu,
} from "./oyunlar/empati";
import { bolumler as kirBolumler, type Bolum } from "./oyunlar/engeli-kir";
import { sorular as kosuSorular, type Soru } from "./oyunlar/kosu-sorulari";
import { gercekler as mitGercekler, mitler as mitMitler, type Ifade } from "./oyunlar/mitler";

function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

export type HeroContent = {
  eyebrow: string;
  title: string;
  lead: string;
};

export type GameMetaItem = {
  slug: string;
  title: string;
  genre: string;
  short: string;
  color: string;
};

const rawDefaultContent = {
  genel: {
    siteAdi: "Çoklu Yetersizlik",
    nav: navItems.map((n) => ({ href: n.href as string, label: n.label as string })),
    hakkimizdaEtiketi: "Hakkımızda",
    footerBolumlerBaslik: "Bölümler",
    footerAciklama:
      "Bu site Özel Eğitim ve Kaynaştırma dersi kapsamında yapılmıştır. Siteye dair herhangi bir hatayı tespit ederseniz aşağıdaki iletişim adresimden bana ulaşabilirsiniz.",
    iletisimEposta: "riikibara@gmail.com",
    footerDaireler: ["Görme", "İşitme", "Hareket"] as [string, string, string],
  },

  oyunListesi: games.map((g) => ({
    slug: g.slug,
    title: g.title,
    genre: g.genre,
    short: g.short,
    color: g.color,
  })) as GameMetaItem[],

  anaSayfa: {
    heroBaslikOn: "Yetersizlikler ",
    heroBaslikVurgu: "toplanmaz,",
    heroBaslikSon: " etkileşir.",
    heroAciklama:
      "Çoklu yetersizlik, birden fazla yetersizliğin aynı bireyde birlikte görülmesidir. Asıl mesele sayıları değil, birlikte yarattıkları yeni ihtiyaçlardır.",
    heroKalinIfade: "yeni ihtiyaçlardır",
    butonBir: "Tanımlarla başla",
    butonIki: "Oyunları keşfet",
    istatistikler: [
      { value: "%0,5–1", label: "Okul çağındaki çocuklar içinde tahmini oran" },
      { value: "%20–40", label: "İşitme yetersizliği olan çocuklarda ek yetersizlik görülme oranı" },
      { value: "%16", label: "ABD’de zamanının çoğunu genel sınıfta geçiren çoklu yetersizliği olan öğrenciler" },
      { value: "?", label: "Türkiye’de kesin sayı ve oran bilinmiyor" },
    ],
    anaFikirKicker: "Ana fikir",
    anaFikirBaslik: "Neden 1 + 1 ≠ 2?",
    anaFikirMetin:
      "ABD’nin IDEA düzenlemesine göre çoklu yetersizlikte belirleyici olan, yetersizliklerin birleşik etkisinin tek bir yetersizliğe yönelik özel eğitim programıyla karşılanamayacak ihtiyaçlar doğurmasıdır. Görme yetersizliğinde kullanılan Braille, ince motor güçlüğü de olan bir çocuk için tek başına çözüm olmaz. İki ayrı çözüm yan yana konunca ortaya yeni bir ihtiyaç çıkar.",
    vennSol: "Görme",
    vennSag: "Bedensel",
    vennOrtaUst: "Yeni",
    vennOrtaAlt: "ihtiyaçlar",
    vennOrtaNot: "sesli kitap, dokunmatik tablet",
    vennBaglanti: "Birleşik Etki Laboratuvarı’nda kendin dene",
    bolumlerKicker: "Keşfet",
    bolumlerBaslik: "Sitede neler var?",
    bolumKartlari: [
      { href: "/tanimlar", title: "Tanımlar", desc: "IDEA, MEB ve Türk mevzuatına göre çoklu yetersizlik; aranabilir terimler sözlüğü." },
      { href: "/anlamak", title: "Çoklu Yetersizliği Anlamak", desc: "Yaygınlık, nedenler, beş gelişim alanında özellikler ve sağlık boyutu." },
      { href: "/egitim", title: "Eğitim ve Destek", desc: "Tanılama, eğitim ortamları, BEP, öğretim yöntemleri, AAC ve yardımcı teknoloji." },
      { href: "/aileler", title: "Aileler", desc: "Ailelerin yaşadığı güçlükler, iş birliği ve annelerin kendi sözleriyle tepkileri." },
      { href: "/turkiye", title: "Türkiye’de Durum", desc: "Mevzuattaki boşluk, MEB programları ve Türkçe araştırmalar." },
      { href: "/oyunlar", title: "Oyunlar", desc: "Konuyu oynayarak öğrenmek için kısa oyunlar." },
      { href: "/medya", title: "Film, Kitap ve Video", desc: "Filmler, kitaplar ve kısa eğitim videoları." },
    ],
    oyunlarUst: "Oynayarak öğren",
    oyunlarBaslik: "Oyunlar",
    oyunOynaEtiketi: "Oyna →",
    alinti:
      "Eğitim görmek tipik gelişen bireylerin hakkı olduğu kadar tek yetersizlikten etkilenen ve hatta çoklu yetersizlikten etkilenen bireylerin de temel hakkıdır.",
  },

  tanimlar: {
    hero: {
      eyebrow: "Bölüm 1",
      title: "Çoklu yetersizlik nedir?",
      lead: "Birden fazla yetersizliğin aynı bireyde eş zamanlı görülmesi. Farklı kurumlar bu tanımı farklı ayrıntılarla tamamlar.",
    },
    idea: {
      kicker: "ABD · IDEA",
      title: "IDEA’ya göre çoklu yetersizlik",
      enLabel: "İngilizce tanım",
      enQuote:
        "“Multiple disabilities means concomitant impairments (such as intellectual disability-blindness or intellectual disability-orthopedic impairment), the combination of which causes such severe educational needs that they cannot be accommodated in special education programs solely for one of the impairments. Multiple disabilities does not include deaf-blindness.”",
      trLabel: "Türkçe açıklama",
      trText:
        "Çoklu yetersizlik; zihinsel yetersizlik–körlük ya da zihinsel yetersizlik–ortopedik yetersizlik gibi eş zamanlı görülen yetersizliklerin, birleşik etkileri nedeniyle yalnızca bu yetersizliklerden birine yönelik özel eğitim programlarında karşılanamayacak kadar ağır eğitsel ihtiyaçlar doğurmasıdır. İşitme-görme yetersizliği bu kategoriye dâhil değildir.",
      kartlar: [
        { t: "Eş zamanlılık", d: "Yetersizlikler aynı anda vardır; biri diğerinin geçici sonucu değildir." },
        { t: "Birleşik etki", d: "Belirleyici olan, yetersizliklerin birlikte yarattığı eğitsel ihtiyaçtır." },
        { t: "Bir istisna", d: "İşitme-görme yetersizliği IDEA’da ayrı bir kategori olarak tanımlanır." },
      ],
      calloutTitle: "Terimin söylemedikleri",
      calloutBody:
        "“Çoklu yetersizlik” geniş bir terimdir: kaç yetersizlik olduğunu, hangileri olduğunu ya da her birinin ne kadar ağır olduğunu tek başına söylemez. Bu yüzden her çocuk ayrı ayrı tanınmalıdır.",
    },
    meb: {
      kicker: "Türkiye · MEB",
      title: "MEB’e göre çoklu yetersizlik",
      lead: "MEB’e göre çoklu yetersizlik, “birden fazla yetersizlik türünün bireyde eş zamanlı olarak görülmesi durumu”dur.",
      kartMetin:
        "Çoklu yetersizliği olan bireyler, tek bir yetersizlikten etkilenen bireylere sunulan özel eğitim hizmetlerinden yararlanamayan ve kendilerine özel hazırlanmış programlara ve uyarlamalara ihtiyaç duyan bireylerdir. Her birey, etkilendiği yetersizlik türü ve derecesi bakımından biriciktir.",
      ornekBaslik: "Örnek kombinasyonlar",
      kombinasyonlar: [
        "Zihin + işitme yetersizliği",
        "Zihin + görme yetersizliği",
        "Zihin + bedensel yetersizlik",
        "Zihin + otizm spektrum bozukluğu",
        "İşitme yetersizliği + otizm spektrum bozukluğu",
        "Görme + bedensel yetersizlik",
      ],
      altNot: "Kısaca: bir yetersizliğe başka bir ya da daha fazla sayıda yetersizliğin eşlik etmesi.",
    },
    mevzuat: {
      kicker: "Türk mevzuatı",
      title: "Yönetmelikte çoklu yetersizlik",
      lead: "Özel Eğitim Hizmetleri Yönetmeliği’nin iki metnini karşılaştırınca dikkat çekici bir fark görülür.",
      kart2006Etiket: "2006 · Resmî Gazete 26184",
      kart2006Metin:
        "“Birden fazla yetersizliği olan birey: Birden fazla alanda görülen yetersizlik nedeniyle özel eğitim ve destek eğitim hizmetine ihtiyacı olan bireyi”",
      kart2018Etiket: "2018 · Resmî Gazete 30471 (yürürlükte)",
      kart2018Metin:
        "Tanımlar maddesinde (Madde 4) bu ifadeye ayrı bir tanım olarak yer verilmez. Konu, Madde 13 “Birden fazla yetersizliği olan bireylerin eğitimi” başlığı altında yalnızca eğitim ortamı açısından düzenlenir.",
      calloutTitle: "Neden önemli?",
      calloutBody:
        "Mevzuatta “ağır ve çoklu yetersizlik” adı altında ayrı bir grup yoktur; ağır düzeyde yetersizlik daha çok zihinsel yetersizliğin bir alt dalı olarak ele alınır. Tanımın olmaması, hizmetlerin planlanmasını ve istatistik tutulmasını zorlaştırır.",
      yakinTanimBaslik: "MEB yayınlarında en yakın tanım",
      yakinTanimMetin:
        "MEB’in ortaöğretim kaynaştırma rehberinde çok ağır düzeyde zihinsel yetersizliği olan birey, zihinsel yetersizliğin yanı sıra diğer yetersizlikleri de taşıyan; öz bakım, günlük yaşam ve temel akademik becerileri edinemediği için ömür boyu bakım ve sürekli gözetime ihtiyaç duyan birey olarak tanımlanır.",
    },
    acy: {
      kicker: "İlişkili kavram",
      title: "Ağır ve çoklu yetersizlik (PIMD)",
      lead: "Uluslararası alanyazında, ileri düzeyde zihinsel ve motor yetersizliğin birlikte görüldüğü grup için “profound intellectual and multiple disabilities” (PIMD) terimi kullanılır.",
      kartlar: [
        { deger: "IQ / GB < 35", aciklama: "ya da gelişim yaşı 24 ayın altında: ağır veya ileri düzey zihinsel yetersizlik" },
        { deger: "GMFCS IV–V", aciklama: "desteksiz yürüyememe: ileri düzey motor yetersizlik" },
      ],
      altNot: "Bu ölçütler yaygın olarak kullanılsa da PIMD’nin tanım ve terminolojisinde henüz tam bir birlik yoktur.",
    },
    ortak: {
      kicker: "Özet",
      title: "Tanımların ortak noktası",
      maddeler: [
        { t: "Birden fazla yetersizlik", d: "Aynı bireyde, aynı anda." },
        { t: "Birleşik etki", d: "Etkiler toplanmaz, etkileşir; yeni ihtiyaçlar doğar." },
        { t: "Bireyselleştirme", d: "Tek yetersizliğe göre hazırlanmış hizmet yetmez; programlar kişiye özel olmalıdır." },
      ],
    },
    sozlukBolumu: {
      kicker: "Başvuru",
      title: "Terimler sözlüğü",
      lead: "Sitede ve kaynaklarda sık geçen terimler. Arayabilir ya da kategoriye göre süzebilirsiniz.",
    },
    sonraki: {
      label: "Çoklu Yetersizliği Anlamak",
      desc: "Ne kadar yaygın, neden olur, hangi özellikleri gösterir?",
    },
  },

  sozluk: clone(glossary) as GlossaryTerm[],

  anlamak: {
    hero: {
      eyebrow: "Bölüm 2",
      title: "Çoklu yetersizliği anlamak",
      lead: "Ne kadar yaygın? Neden ortaya çıkar? Çoklu yetersizliği olan bireyler hangi özellikleri gösterir?",
    },
    yayginlik: {
      kicker: "Sayılar",
      title: "Ne kadar yaygın?",
      lead: "Çoklu yetersizlik için evrensel bir tanı ölçütü yoktur; bireyler çoğu zaman başat yetersizlikleriyle tanılanır. Bu yüzden sayıları kesin olarak bilmek zordur.",
      kartlar: [
        { deger: "%0,5–1", aciklama: "Okul çağındaki çocuklar içinde çoklu yetersizliği olanların tahmini oranı.", vurgulu: false },
        { deger: "≤ %2", aciklama: "ABD’de IDEA kapsamında hizmet alan 3–21 yaş öğrenciler içindeki pay (2022–23).", vurgulu: false },
        { deger: "Bilinmiyor", aciklama: "Türkiye’de çoklu yetersizliği olan bireylerin genel nüfus içindeki sayısı ve oranı.", vurgulu: true },
      ],
      callout1Title: "Sayım kuralı neden önemli?",
      callout1Body:
        "ABD istatistiklerinde birden fazla yetersizliği olduğu hâlde yalnızca birinden hizmet alan çocuk o kategoride sayılır; ancak birden fazla kategoride hizmet alan çocuk “çoklu yetersizlik” olarak kaydedilir. Yani resmî rakamlar gerçek yaygınlığı olduğundan düşük gösterebilir.",
      callout2Title: "Ek yetersizlik istisna değil",
      callout2Body:
        "MEB’e göre işitme yetersizliği olan çocukların yaklaşık %20–40’ında otizm, zihinsel yetersizlik, DEHB, serebral palsi, Down sendromu ya da öğrenme güçlüğü gibi ek yetersizlikler görülebilir. Zihinsel yetersizliğe ek yetersizlik ve sağlık sorunlarının eşlik etmesi de “oldukça fazla rastlanılan” bir durumdur.",
    },
    nedenler: {
      kicker: "Etiyoloji",
      title: "Neden ortaya çıkar?",
      lead: "Nedenlerin çoğu bilinmez. Bilinenler ise üç döneme ayrılır:",
      donemler: [
        {
          t: "Doğum öncesi",
          items: [
            "Kızamıkçık (rubella) gibi viral enfeksiyonlar",
            "Annenin yetersiz beslenmesi",
            "Toksik maddelere maruz kalma",
            "Kromozom anomalileri ve genetik bozukluklar",
          ],
        },
        {
          t: "Doğum sırası",
          items: [
            "Erken doğum (prematürite)",
            "Düşük doğum ağırlığı",
            "Oksijensiz kalma (hipoksi)",
            "Göbek kordonunun dolanması gibi komplikasyonlar",
          ],
        },
        {
          t: "Doğum sonrası",
          items: [
            "Menenjit gibi enfeksiyonlar",
            "Yetersiz beslenme ve çevresel yoksunluk",
            "Yüksek ateş ya da havale",
            "Beyin hasarları ve kazalara bağlı yaralanmalar",
          ],
        },
      ],
      altMetin:
        "Bu etmenler tek başına ya da bir arada etkili olabilir. Tıptaki ilerlemeler sayesinde eskiden yaşama şansı düşük olan çocukların artık daha uzun yaşaması, çoklu yetersizliği olan çocukların sayısında artışa yol açmıştır.",
    },
    ozellikler: {
      kicker: "Gelişim alanları",
      title: "Hangi özellikleri gösterir?",
      lead: "Çoklu yetersizliği olan bireylerin farklılıkları benzerliklerinden fazladır. Yine de beş gelişim alanında sık görülen ortak özellikler vardır. Sekmeler arasında ok tuşlarıyla gezinebilirsiniz.",
      alanlar: [
        {
          id: "bilissel",
          label: "Bilişsel",
          items: [
            "Dikkati yöneltme ve odaklanmada güçlük",
            "Gözleyerek öğrenme ve bellekte sınırlılık",
            "Becerileri birleştirme ve genellemede güçlük",
            "Yeni beceriler için daha fazla zaman ve tekrar ihtiyacı",
            "Soyut bilgilerin somut öğelerle sunulması gereği",
            "Öğrenileni farklı ortam, kişi ve materyale aktarmak için ek öğretim",
          ],
        },
        {
          id: "iletisim",
          label: "Dil ve iletişim",
          items: [
            "Konuşmayı anlamlı biçimde kullanmada sınırlılık",
            "Bakış, nefes alıp verme, beden hareketi gibi sembolik olmayan iletişim",
            "Kişiye özgü sinyaller: “evet” için dil çıkarma, “hayır” için başını çevirme gibi",
            "Bu sinyaller tanınmadığında ilişki kurmada ve sürdürmede güçlük",
          ],
        },
        {
          id: "motor",
          label: "Psiko-motor",
          items: [
            "Büyük kas becerilerinde (oturma, ayakta durma, yürüme) güçlük",
            "Küçük kas becerilerinde (tutma, kavrama) güçlük",
            "Duruş bozuklukları",
            "Tekerlekli sandalye ya da uyarlanmış hareket araçları ihtiyacı",
          ],
        },
        {
          id: "sosyal",
          label: "Sosyal ve davranışsal",
          items: [
            "Sınırlı iletişime bağlı sosyal etkileşim ve oyun güçlükleri",
            "Zamanın çoğunu evde, pasif etkinliklerle geçirme riski",
            "Kendine ya da çevreye yönelik problem davranışlar",
            "Problem davranışın çoğu zaman bir iletişim çabası olması",
          ],
        },
        {
          id: "saglikalan",
          label: "Sağlık",
          items: [
            "Epilepsi nöbetleri ve kasılmalar",
            "Beslenme, solunum ve reflü sorunları",
            "Görme ve işitme problemleri, serebral görme bozukluğu",
            "Kullanılan ilaçlara bağlı yorgunluk ve konsantrasyon güçlüğü",
            "Ameliyat ya da uzun hastane yatışları",
          ],
        },
      ],
    },
    saglik: {
      kicker: "Sağlık",
      title: "Eğitim ve sağlık birlikte planlanmalı",
      lead: "Ağır ve çoklu yetersizliği olan çocuklarda en sık görülen sağlık sorunları şunlardır:",
      sorunlar: ["Epilepsi", "Solunum yolu enfeksiyonları", "Beslenme güçlükleri", "Gastroözofageal reflü", "Skolyoz", "Görme yetersizliği"],
      calloutTitle: "Örnek: serebral palsi",
      calloutBody:
        "Serebral palsiye beslenme sorunları, bilişsel sorunlar, epilepsi, dil-konuşma ve görme sorunları eşlik edebilir. Serebral palsili çocukların %22–40’ında epilepsi görülür. Ancak her serebral palsili çocukta bilişsel sorun yoktur; bazılarında zekâ ortalamanın üzerindedir.",
    },
    sonraki: {
      label: "Eğitim ve Destek",
      desc: "Tanılama, eğitim ortamları, BEP, öğretim yöntemleri ve AAC.",
    },
  },

  egitim: {
    hero: {
      eyebrow: "Bölüm 3",
      title: "Eğitim ve destek",
      lead: "Çoklu yetersizliği olan bireyler yoğun, tutarlı ve sürekli desteğe ihtiyaç duyar.",
    },
    tanilama: {
      kicker: "Adım adım",
      title: "Tanılama ve değerlendirme",
      lead: "Çoklu yetersizliğin tanılanması çok disiplinli bir yaklaşım ve uzman iş birliği gerektirir. Karar verilirken yetersizliklerin tek tek değil, birlikte öğrenmeyi nasıl etkilediğine bakılır.",
      adimlar: [
        { t: "Aile görüşmesi", d: "Ailenin gözlemleri ve gelişim öyküsü alınır." },
        { t: "Tıbbi muayene", d: "Sağlık durumu ve eşlik eden hastalıklar belirlenir." },
        { t: "Gelişimsel tarama", d: "Hangi alanlarda yetersizlik olduğu taranır." },
        { t: "Psikolojik değerlendirme", d: "Bilişsel ve duygusal gelişim değerlendirilir." },
        { t: "Fiziksel değerlendirme", d: "Fizyoterapist ya da ortopedist motor durumu inceler." },
        { t: "Eğitsel değerlendirme", d: "Okuldaki performans ve öğrenme ihtiyaçları belirlenir." },
      ],
      callout1Title: "Standart testlerin sınırı",
      callout1Body:
        "Standart testlerin norm gruplarında ağır ve çoklu yetersizliği olan bireyler yer almaz; testler belirli süre ve kurallarla uygulanır. Öğrencinin düşük performansının duyu kaybından mı yoksa fiziksel yetersizlikten mi kaynaklandığı anlaşılamadığında sonuçlar doğru yorumlanamaz.",
      callout2Title: "Türkiye’de RAM süreci",
      callout2Body:
        "Antalya’daki üç RAM’da yapılan bir çalışma, ağır ve çoklu yetersizliği olan bireylerin değerlendirme sürecinin bütün aşamalarında sorun yaşandığını gösterdi. Öneriler: RAM öğretmenlerine uygulamalı eğitim, bu gruba özgü değerlendirme prosedürü ve ölçme araçları.",
      sinifBaslik: "Sınıfta en sık kullanılan değerlendirme yöntemleri",
      sinifYontemler: ["Aile görüşmesi", "Öğrenci gözlemi", "Kaba değerlendirme araçları", "Önceki kurumdan bilgi", "Portfolyo"],
      sinifAciklama:
        "Öğretmenlerin en çok yaşadığı sorunlar: uzman ve aileyle iş birliği eksikliği, çocuğun fiziksel olarak hazır olmaması, materyal yetersizliği ve okulda uzman bulunmaması. Değerlendirmenin sık ve öğretim sırasında yapılması, bu öğrencilerde ilerlemenin daha net görülmesini sağlar.",
    },
    ortamlar: {
      kicker: "Nerede öğrenir?",
      title: "Eğitim ortamları ve kaynaştırma",
      kartlar: [
        {
          c: "Madde 13",
          t: "Özel eğitim okulu / sınıfı",
          d: "İlköğretim veya ortaöğretim programlarına devam edemeyecek öğrenciler için öncelikle özel eğitim okulları; okul yoksa diğer okullarda özel eğitim sınıfları.",
        },
        {
          c: "Madde 4",
          t: "Kaynaştırma / bütünleştirme",
          d: "Destek eğitim hizmetleri de sunularak akranlarla tam zamanlı ya da özel eğitim sınıfında yarı zamanlı eğitim.",
        },
        {
          c: "Madde 14",
          t: "Evde eğitim",
          d: "Sağlık sorunu nedeniyle en az 12 hafta örgün eğitime devam edemeyeceği uzman hekimlerce belgelenen öğrenciler için.",
        },
      ],
      istatistikler: [
        { v: "%16", l: "ABD’de çoklu yetersizliği olan öğrencilerin okul gününün %80’inden fazlasını genel sınıfta geçirenler" },
        { v: "%40", l: "standart lise diplomasıyla mezun olanlar (tüm gruplar içinde en düşük)" },
        { v: "%39", l: "alternatif belgeyle mezun olanlar (tüm gruplar içinde en yüksek)" },
      ],
      altMetin:
        "Öğrencilerin öğrendikleri becerileri akranlarıyla birlikte sergileyebilmeleri için kaynaştırma/bütünleştirme uygulamalarının sürdürülmesi gerekir. Ek yetersizliği olan çocuklar için aileye önerilen ise bütün yetersizlik alanlarında programı bulunan kurumları seçmektir; aksi hâlde bazı alanlardaki çalışmalar eksik kalır.",
    },
    bep: {
      kicker: "Kişiye özel plan",
      title: "Bireyselleştirilmiş Eğitim Programı (BEP)",
      lead: "BEP; bireyin gelişim özellikleri, eğitim ihtiyaçları ve performansı doğrultusunda hazırlanan, destek eğitim hizmetlerini de içeren özel eğitim programıdır.",
      kutuUst: "MEB destek eğitim programından bir kural",
      kutuMetin:
        "Bedensel yetersizliği olan bireyin zihinsel, görme, işitme gibi başka bir yetersizliği de varsa, o ek yetersizlik alanının programındaki modüllerden uygun hedefler seçilerek bireyin eğitim programına eklenmelidir.",
      altMetin:
        "Yani MEB’in çoklu yetersizliğe ayrılmış bir destek eğitim programı yoktur; çoklu yetersizlikte BEP, tek yetersizliğe göre hazırlanmış programlardan hedefler birleştirilerek, ekip çalışmasıyla oluşturulur. BEP işlevsel becerileri, iletişimi, öz bakımı, hareketi ve sağlık gereksinimlerini birlikte ele almalıdır.",
    },
    yontemler: {
      kicker: "Nasıl öğretilir?",
      title: "Öğretim yöntemleri",
      kartlar: [
        {
          t: "İşlevsel program",
          d: "Günlük yaşamda kullanılacak becerilere öncelik verilir. Bağımsız yemek yiyemeyen bir öğrenci için kaşıkla yemek yemek önceliklidir.",
        },
        {
          t: "Toplum temelli öğretim",
          d: "Beceriler kullanılacakları gerçek ortamlarda öğretilir: para hesaplama markette, sipariş verme restoranda.",
        },
        {
          t: "Seçim yapma ve karar verme",
          d: "Çok zaman alsa bile öğrenciye seçim fırsatı tanınmalı, onun yerine seçim yapılmamalıdır. Bu, öz saygıyı ve motivasyonu artırır.",
        },
        {
          t: "Akademik beceriler de öğretilir",
          d: "Görev analizi ve sistematik ipucu gibi kanıta dayalı yöntemlerle ağır yetersizliği olan öğrenciler de akademik içerik öğrenebilir.",
        },
      ],
      calloutTitle: "Matematik örneği",
      calloutBody:
        "2005–2017 araştırmalarını inceleyen bir sistematik derleme, somut temsiller, demirlenmiş (anchored) öğretim ve öğretim teknolojisinin umut verici olduğunu bildirdi. Türkçe bir derleme de manipülatifleri, görsel temsilleri, şema temelli strateji öğretimini, sabit bekleme süreli öğretimi ve eş zamanlı ipucuyla öğretimi etkili buldu.",
    },
    aac: {
      kicker: "İletişim",
      title: "AAC ve yardımcı teknoloji",
      lead: "Konuşarak iletişim kuramayan öğrenciler için alternatif ve destekleyici iletişim (AAC) teknikleri kullanılabilir. İletişim becerilerinin artması öz saygıyı ve sosyal kabulü artırır, problem davranışları azaltır.",
      duzeyler: [
        { t: "Teknoloji gerektirmeyen", ex: "Jestler, işaretler, bakışla seçim, nesne referansları" },
        { t: "Düşük teknoloji", ex: "Resim kartları, iletişim panoları, iletişim defteri" },
        { t: "Orta teknoloji", ex: "Kayıtlı mesaj çalan basit cihazlar, anahtarla (switch) çalışan oyuncaklar" },
        { t: "Yüksek teknoloji", ex: "Sesli çıktı veren tabletler, göz takip sistemleri, tarama yazılımları" },
      ],
      altNot: "AAC tek bir cihaz değil, bir yelpazedir. Çocuğa uygun olan çoğu zaman birkaç yöntemin birlikte kullanılmasıdır.",
      ornekBaslik: "Araştırmadan bir örnek",
      ornekMetin:
        "Ağır ve çoklu öğrenme yetersizliği olan altı yaşındaki iki çocukla yapılan bir çalışmada nesne referansları, jestler ve işaretlerden oluşan bir AAC planı uygulandı ve her iki çocuğun iletişim becerileri gelişti. Başarının anahtarları: çocuğun alıcı dil düzeyini anlamak ve ekip üyelerinin uzlaştığı tutarlı bir yaklaşım.",
    },
    destek: {
      kicker: "Ekip",
      title: "Destek hizmetleri ve öğretmenler",
      lead: "Çoklu yetersizliği olan bireyler için iyi yetiştirilmiş eğitimciler, ilişkili hizmetler (fizyoterapi, dil ve konuşma terapisi, sağlık hizmetleri) ve yoğun, tutarlı, sürekli eğitim gereklidir.",
      kartlar: [
        {
          t: "Uzaktan eğitim",
          d: "Görme ve çoklu yetersizliği olan öğrencilerle çalışan öğretmenler; yetersizlik düzeyi, internete erişim ve teknoloji kullanımında olumsuz deneyimler bildirdi, aile desteğiyle uyarlamalar yaptı.",
        },
        {
          t: "Öğretmen adayları",
          d: "Bu öğrencilerle yapılan öğretmenlik uygulaması adayların algılarını olumlu yönde değiştirdi; adaylar kuramsal derslerin uygulamayla desteklenmesi gerektiğini belirtti.",
        },
        {
          t: "Öğretmen algıları",
          d: "218 özel eğitim öğretmeninin metaforları “yoğun ilgi ve destek gereksinimi”, “bireysel farklılık” ve “eşsiz ve biriciklik” gibi kategorilerde toplandı.",
        },
      ],
    },
    sonraki: {
      label: "Aileler",
      desc: "Ailelerin yaşadığı güçlükler ve iş birliğinin önemi.",
    },
  },

  aileler: {
    hero: {
      eyebrow: "Bölüm 4",
      title: "Aileler",
      lead: "Çoklu yetersizliği olan bir çocuğun en sürekli öğretmeni ailesidir.",
    },
    deneyim: {
      kicker: "Araştırmalar ne diyor?",
      title: "Ailelerin deneyimi",
      lead: "Bakımın en büyük yükü çoğu zaman birincil bakıcı olan annelere düşer. Ağır ve çoklu yetersizliği olan çocuğu bulunan beş anneyle yapılan nitel bir çalışmada anneler aşağıdaki alanlarda sorun yaşadıklarını anlattı; kendilerini yalnız ve güçsüz hisseden annelerin baş etme yollarının oldukça sınırlı olduğu görüldü.",
      guclukler: [
        { t: "Tanı sonrası süreç", d: "Tanının ardından ne yapılacağını bilememe ve yönlendirme eksikliği." },
        { t: "Eğitim ve sağlık", d: "Uygun eğitim kurumu ve sağlık hizmetlerine erişimde güçlükler." },
        { t: "Ulaşım ve çevre", d: "Çocukla birlikte ulaşım ve çevrenin tutumlarından kaynaklanan sorunlar." },
        { t: "Aile ilişkileri", d: "Eş ve diğer aile üyeleriyle ilişkilerde yaşanan zorlanmalar." },
        { t: "Maddi güçlükler", d: "Bakım, tedavi ve ulaşım masraflarının yarattığı ekonomik yük." },
        { t: "Gelecek kaygısı", d: "“Ben olmadığımda çocuğuma kim bakacak?” sorusunun yarattığı endişe." },
      ],
      calloutTitle: "Tek yetersizliğe göre seçilen kurum yetmeyebilir",
      calloutBody:
        "MEB’in görme yetersizliği aile rehberi, ek yetersizliği olan çocuklar için bütün yetersizlik alanlarında programı bulunan kurumların seçilmesini önerir; aksi hâlde bazı alanlardaki çalışmalar eksik kalır.",
    },
    isbirligi: {
      kicker: "Ortak dil",
      title: "Okul-aile iş birliği",
      lead: "Çoklu yetersizlikte aile, ekibin vazgeçilmez üyesidir. Aile görüşmesi öğretmenlerin en sık başvurduğu değerlendirme yöntemlerinden biridir; ama aileyle iş birliği eksikliği de en sık bildirilen sorunlar arasındadır. Ailelerin eğitim ekibiyle düzenli buluşup çocuğun ilerlemesini birlikte değerlendirmesi önerilir.",
      adimlar: [
        { t: "Bilgi paylaş", d: "Ailenin gözlemleri eğitsel değerlendirmenin ilk adımıdır." },
        { t: "BEP’e katıl", d: "Aile BEP geliştirme biriminin doğal üyesidir." },
        { t: "Evde sürdür", d: "Okulda öğretilen beceriler evde de çalışılır." },
        { t: "Birlikte izle", d: "İlerleme düzenli olarak okul ve aile arasında konuşulur." },
      ],
      altNot: "BEP geliştirme biriminin üyeleri ve aile katılımı Özel Eğitim Hizmetleri Yönetmeliği’nde tanımlanır.",
    },
    evde: {
      kicker: "Pratik öneriler",
      title: "Evde yapılabilecekler",
      oneriler: [
        "Çocuğunuzun kendine özgü sinyallerini (bakış, ses, hareket) not alın ve okulla paylaşın.",
        "Gün içindeki rutinleri öğrenme fırsatına çevirin: yemek, giyinme, alışveriş.",
        "Seçim fırsatları sunun: iki tişört, iki yiyecek, iki oyuncak. Seçimi o yapsın.",
        "Okulda kullanılan iletişim kartlarını ya da panoyu evde de kullanın; tutarlılık öğrenmeyi hızlandırır.",
        "Nöbet, beslenme ve ilaç bilgilerini yazılı bir sağlık planında toplayın.",
        "Kendinize de zaman ayırın; aile danışmanlığı ve aile eğitimi programlarından yararlanın.",
      ],
    },
    tepkilerBolumu: {
      kicker: "Annelerin anlattıkları",
      title: "Ailelerin tepkileri",
      lead: "Çoklu yetersizliği olan çocukların anneleriyle yapılan görüşmelerde anneler tanıyı öğrendikleri günden bugüne neler yaşadıklarını kendi sözleriyle anlattı. Aşağıdaki kartlar bu anlatımlardan derlendi.",
      tepkiler: clone(tepkiler) as Tepki[],
      cevreBaslik: "Çevreden beklediklerimiz",
      cevreMaddeler: clone(beklentiler.cevre),
      devletBaslik: "Devletten beklediklerimiz",
      devletMaddeler: clone(beklentiler.devlet),
    },
    sonraki: {
      label: "Türkiye’de Durum",
      desc: "Mevzuat, hizmetler ve Türkçe araştırmalar.",
    },
  },

  turkiye: {
    hero: {
      eyebrow: "Bölüm 5",
      title: "Türkiye’de çoklu yetersizlik",
      lead: "Mevzuatta tanımın kaybolmasından MEB’in son yıllardaki yayınlarına, Türkiye’de çoklu yetersizliğin nerede durduğuna bakıyoruz.",
    },
    zaman: {
      kicker: "2006 → 2025",
      title: "Zaman çizelgesi",
      olaylar: [
        { y: "2006", t: "Özel Eğitim Hizmetleri Yönetmeliği", d: "“Birden fazla yetersizliği olan birey” ilk kez tanımlar maddesinde yer aldı." },
        { y: "2018", t: "Yeni yönetmelik", d: "Tanım maddesi kaldırıldı; konu Madde 13’te eğitim ortamı açısından düzenlendi." },
        { y: "2021", t: "Destek eğitim programları", d: "Bedensel yetersizlik programına ek yetersizlik alanlarından hedef ekleme kuralı yazıldı." },
        { y: "2024", t: "“Çoklu Yetersizlik” kitapçığı", d: "MEB ÖERHGM konuya özgü ilk bilgilendirme kitapçığını yayımladı." },
        { y: "2025", t: "Aile ve öğretmen rehberleri", d: "Aile kitapçıkları, eğitsel değerlendirme kitapçığı ve ortaöğretim kaynaştırma rehberi yenilendi." },
      ],
    },
    bosluk: {
      kicker: "Sorun",
      title: "Veri ve tanım boşluğu",
      callout1Title: "Sayı bilinmiyor",
      callout1Body:
        "Türkiye’de çoklu yetersizliği olan bireylerin sayısı ve oranı kesin olarak bilinmemektedir. Bireyler çoğu zaman başat yetersizlikleriyle tanılanır.",
      callout2Title: "Ayrı bir kategori yok",
      callout2Body:
        "Mevzuatta “ağır ve çoklu yetersizlik” adı altında ayrı bir grup bulunmaz; ağır düzey çoğunlukla zihinsel yetersizliğin bir alt dalı olarak ele alınır.",
      callout3Title: "RAM raporuna yazılır",
      callout3Body:
        "MEB’in zihinsel yetersizlik aile rehberine göre, çocukta zihinsel yetersizliğe ek yetersizlik ya da sağlık sorunu varsa bu durum RAM raporunda belirtilir.",
    },
    arastirmalar: {
      kicker: "Alanyazın",
      title: "Türkçe araştırmalar neye odaklanıyor?",
      lead: "Türkiye’deki araştırmaların çoğu nitel desende ve görece küçük örneklemlerle yürütülmüş; deneysel müdahale araştırmaları ise sınırlı kalmıştır.",
      basliklar: [
        "Tanılama ve değerlendirme",
        "Öğretmen ve aday algıları",
        "Görme + çoklu yetersizlik, uzaktan eğitim",
        "Matematik öğretimi",
        "Ailelerin güçlükleri",
        "Lisansüstü tezlerin haritası",
      ],
    },
    ihtiyaclar: {
      kicker: "Öneriler",
      title: "Öne çıkan ihtiyaçlar",
      maddeler: [
        "RAM’larda bu gruba özgü değerlendirme prosedürü ve ölçme araçları",
        "Öğretmenlere hizmet öncesi ve hizmet içi uygulamalı eğitim",
        "Ailelere yönelik destek hizmetlerinin güçlendirilmesi",
        "Uzaktan eğitimde öğretmen eğitimi ve öğrencilerin dijital erişimi",
        "Mevzuatta çoklu yetersizlik tanımının ve hizmetlerin açıkça düzenlenmesi",
      ],
    },
    sonraki: {
      label: "İnteraktif Oyunlar",
      desc: "Öğrendiklerini beş oyunla dene.",
    },
  },

  medya: {
    hero: {
      eyebrow: "Medya",
      title: "Film, kitap ve video",
      lead: "Çoklu yetersizliği ve iletişimi anlatan filmler, kitaplar ve eğitim videoları.",
    },
    sinemaKicker: "Sinema",
    sinemaBaslik: "Filmler",
    filmler: clone(films) as Film[],
    okumaKicker: "Okuma",
    okumaBaslik: "Kitaplar",
    kitaplar: clone(books) as Book[],
    videoKicker: "Eğitim videoları",
    videoBaslik: "Kısa videolar",
    videolar: clone(videos) as Video[],
  },

  oyunlarSayfasi: {
    hero: {
      eyebrow: "Oyunlar",
      title: "Oynayarak anla",
      lead: "Her oyun çoklu yetersizliğin farklı bir yönünü konu alıyor.",
    },
  },

  hakkimizda: {
    hero: {
      eyebrow: "",
      title: "Hakkımızda",
      lead: "Necmettin Erbakan Üniversitesi, Özel Eğitim ve Kaynaştırma dersi kapsamında, 4. sınıf A şubesi 8. Grup olarak “Çoklu Yetersizlik” konusunu çalıştık.",
    },
    ekipKicker: "",
    ekipBaslik: "Grup 8",
    ekip: ["Berat Mercan", "Semih Bayoğlu", "Zelluh Ölgün", "Fahrettin Serin"],
    ekipGorselleri: {
      "Semih Bayoğlu": "semih.gif",
    } as Record<string, string>,
  },

  oyunVerileri: {
    okulKosusu: {
      sorular: clone(kosuSorular) as Soru[],
    },
    mitAvcisi: {
      mitler: clone(mitMitler) as Ifade[],
      gercekler: clone(mitGercekler) as Ifade[],
    },
    destekYilani: {
      ogrenciler: clone(yilanOgrenciler) as YilanOgrenci[],
    },
    engeliKir: {
      bolumler: clone(kirBolumler) as Bolum[],
    },
    birlesikEtki: {
      kartlar: clone(birlesikKartlar) as Record<KartKodu, { ad: string; renk: string; tekBasina: string }>,
      senaryolar: clone(birlesikSenaryolar) as Record<string, Senaryo>,
      metinler: clone(birlesikMetinler),
      ucluNot: birlesikUcluNot,
    },
    onunYerinde: {
      ogrenciler: clone(empatiOgrenciler) as Record<
        OgrenciKodu,
        { ad: string; durum: string; mekan: string; renk: string; tanitim: string; kurallar: string[]; cozumler: string[] }
      >,
      engeller: clone(empatiEngeller),
      iletisimPanosu: clone(empatiPano),
      genel: clone(empatiGenel),
    },
  },
};

export type SiteContent = typeof rawDefaultContent;

/** Listeden çıkarılan film → yerine geçen film. Firebase'deki eski kayıt bu filmleri geri getirmesin diye. */
const RETIRED_FILMS: Record<string, string> = {
  "Out of My Mind": "The Unbreakable Boy",
  "Marie’nin Hikâyesi": "Black",
};

/** Değişmez fabrika varsayılanları (sıfırlama işlemleri için referans). */
export const defaultSiteContent: SiteContent = mergeSiteContent(
  clone(rawDefaultContent),
  defaultJson,
);

export function cloneDefaultContent(): SiteContent {
  return clone(defaultSiteContent);
}

/**
 * Firebase / yerel depodan gelen kısmi veya eski sürüm JSON verisini
 * varsayılan içerik şemasıyla güvenli biçimde birleştirir.
 */
export function mergeSiteContent(base: SiteContent, incoming: unknown): SiteContent {
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) return clone(base);
  const src = incoming as Record<string, unknown>;
  const out = clone(base) as Record<string, unknown>;
  for (const key of Object.keys(out)) {
    if (!(key in src) || src[key] === undefined || src[key] === null) continue;
    const bVal = out[key];
    const iVal = src[key];
    if (Array.isArray(bVal)) {
      if (Array.isArray(iVal)) out[key] = clone(iVal);
    } else if (typeof bVal === "object" && bVal !== null) {
      if (typeof iVal === "object" && iVal !== null && !Array.isArray(iVal)) {
        out[key] = mergePlainObject(bVal as Record<string, unknown>, iVal as Record<string, unknown>);
      }
    } else if (typeof bVal === typeof iVal) {
      out[key] = iVal;
    }
  }
  const merged = out as unknown as SiteContent;
  merged.medya.filmler = replaceRetiredFilms(merged.medya.filmler);
  return merged;
}

function replaceRetiredFilms(list: Film[]): Film[] {
  return list.flatMap((film) => {
    const nextTitle = RETIRED_FILMS[film.title];
    if (!nextTitle) return [film];
    const next = films.find((f) => f.title === nextTitle);
    return next && !list.some((f) => f.title === nextTitle) ? [clone(next)] : [];
  });
}

function mergePlainObject(base: Record<string, unknown>, inc: Record<string, unknown>): Record<string, unknown> {
  const res: Record<string, unknown> = clone(base);
  for (const k of Object.keys(inc)) {
    const iv = inc[k];
    if (iv === undefined || iv === null) continue;
    if (!(k in res)) {
      res[k] = clone(iv);
      continue;
    }
    const bv = res[k];
    if (Array.isArray(bv)) {
      if (Array.isArray(iv)) res[k] = clone(iv);
    } else if (typeof bv === "object" && bv !== null) {
      if (typeof iv === "object" && iv !== null && !Array.isArray(iv)) {
        res[k] = mergePlainObject(bv as Record<string, unknown>, iv as Record<string, unknown>);
      }
    } else if (typeof bv === typeof iv) {
      res[k] = iv;
    }
  }
  return res;
}

/**
 * Canvas ve 3B oyun motorlarındaki modül düzeyi dizileri/nesneleri
 * canlı CMS içeriğiyle yerinde (in-place) senkronize eder.
 */
export function syncLiveGameData(content: SiteContent) {
  const ov = content.oyunVerileri;

  kosuSorular.splice(0, kosuSorular.length, ...clone(ov.okulKosusu.sorular));
  mitMitler.splice(0, mitMitler.length, ...clone(ov.mitAvcisi.mitler));
  mitGercekler.splice(0, mitGercekler.length, ...clone(ov.mitAvcisi.gercekler));
  yilanOgrenciler.splice(0, yilanOgrenciler.length, ...clone(ov.destekYilani.ogrenciler));
  kirBolumler.splice(0, kirBolumler.length, ...clone(ov.engeliKir.bolumler));

  Object.assign(birlesikKartlar, clone(ov.birlesikEtki.kartlar));
  for (const k of Object.keys(birlesikSenaryolar)) delete birlesikSenaryolar[k];
  Object.assign(birlesikSenaryolar, clone(ov.birlesikEtki.senaryolar));
  Object.assign(birlesikMetinler, clone(ov.birlesikEtki.metinler));

  Object.assign(empatiOgrenciler, clone(ov.onunYerinde.ogrenciler));
  Object.assign(empatiEngeller, clone(ov.onunYerinde.engeller));
  empatiPano.splice(0, empatiPano.length, ...clone(ov.onunYerinde.iletisimPanosu));
  Object.assign(empatiGenel, clone(ov.onunYerinde.genel));
}
