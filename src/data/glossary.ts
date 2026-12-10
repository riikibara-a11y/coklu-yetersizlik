export type GlossaryTerm = {
  term: string;
  aka?: string;
  category: "Temel kavram" | "Mevzuat ve hizmet" | "İletişim ve teknoloji" | "Öğretim" | "Sağlık";
  definition: string;
  cite?: string[];
};

export const glossary: GlossaryTerm[] = [
  {
    term: "Çoklu yetersizlik",
    aka: "Multiple disabilities",
    category: "Temel kavram",
    definition:
      "Birden fazla yetersizlik türünün bireyde eş zamanlı olarak görülmesi. Belirleyici olan, yetersizliklerin birleşik etkisinin tek bir yetersizliğe yönelik hizmetlerle karşılanamayacak eğitsel ihtiyaçlar doğurmasıdır.",
    cite: ["meb2024", "cfr300"],
  },
  {
    term: "Ağır ve çoklu yetersizlik (AÇY)",
    aka: "PIMD / PMLD",
    category: "Temel kavram",
    definition:
      "İleri düzeyde zihinsel yetersizliğe ileri düzeyde motor yetersizliğin ve çoğu zaman başka yetersizlik ve sağlık sorunlarının eşlik ettiği durum. Uluslararası alanyazında tanım ve terimler konusunda tam bir birlik yoktur.",
    cite: ["zandbelt2025", "kizir2018"],
  },
  {
    term: "Birleşik etki",
    category: "Temel kavram",
    definition:
      "Yetersizliklerin toplanmayıp etkileşmesi. Örneğin görme yetersizliğinde kullanılan Braille, ince motor güçlüğü olan bir çocuk için tek başına çözüm olmaz; bu yüzden yeni ve birleşik destekler gerekir.",
    cite: ["cfr300", "cpir"],
  },
  {
    term: "İşitme-görme yetersizliği",
    aka: "Deaf-blindness",
    category: "Temel kavram",
    definition:
      "Görme ve işitme yetersizliğinin birlikte görülmesi. ABD’deki IDEA düzenlemesi bu durumu çoklu yetersizlik kategorisinin dışında, ayrı bir kategori olarak tanımlar.",
    cite: ["cfr300"],
  },
  {
    term: "Başat yetersizlik",
    category: "Temel kavram",
    definition:
      "Bireyde en belirgin olan yetersizlik. Evrensel bir tanı ölçütü olmadığı için çoklu yetersizliği olan bireyler çoğu zaman başat yetersizlikleriyle tanılanır; bu da yaygınlığın tahminini zorlaştırır.",
    cite: ["meb2024"],
  },
  {
    term: "IDEA",
    aka: "Individuals with Disabilities Education Act",
    category: "Mevzuat ve hizmet",
    definition:
      "ABD’nin Engelli Bireyler Eğitim Yasası. Uygulama yönetmeliğinin 34 C.F.R. § 300.8(c)(7) bendi çoklu yetersizliği tanımlar.",
    cite: ["cfr300"],
  },
  {
    term: "Özel Eğitim Hizmetleri Yönetmeliği",
    category: "Mevzuat ve hizmet",
    definition:
      "Türkiye’de özel eğitim hizmetlerini düzenleyen yönetmelik. 2006 metni “birden fazla yetersizliği olan birey” tanımını içeriyordu; yürürlükteki 2018 metninde bu tanım tanımlar maddesinde yer almaz, konu Madde 13’te düzenlenir.",
    cite: ["oehy2006", "oehy2018"],
  },
  {
    term: "BEP",
    aka: "Bireyselleştirilmiş Eğitim Programı",
    category: "Mevzuat ve hizmet",
    definition:
      "Özel eğitim ihtiyacı olan bireyin gelişim özellikleri, eğitim ihtiyaçları ve performansı doğrultusunda hazırlanan, destek eğitim hizmetlerini de içeren özel eğitim programı.",
    cite: ["oehy2018"],
  },
  {
    term: "RAM",
    aka: "Rehberlik ve Araştırma Merkezi",
    category: "Mevzuat ve hizmet",
    definition:
      "Türkiye’de özel gereksinimli bireylerin eğitsel değerlendirme ve tanılama sürecini yürüten MEB birimi.",
    cite: ["yurekli2022"],
  },
  {
    term: "Eğitsel değerlendirme ve tanılama",
    category: "Mevzuat ve hizmet",
    definition:
      "Bireyin eğitim ihtiyaçlarını belirlemek için yapılan çok yönlü değerlendirme. Ağır ve çoklu yetersizlikte standart testler çoğu zaman uygun değildir; gözlem, aile görüşmesi ve portfolyo gibi yöntemler öne çıkar.",
    cite: ["meb2025b", "isitan2023"],
  },
  {
    term: "Kaynaştırma / bütünleştirme",
    category: "Mevzuat ve hizmet",
    definition:
      "Özel eğitim ihtiyacı olan bireylerin destek eğitim hizmetleri de sunularak akranlarıyla birlikte tam zamanlı ya da özel eğitim sınıflarında yarı zamanlı eğitim alması.",
    cite: ["oehy2018"],
  },
  {
    term: "Destek eğitim odası",
    category: "Mevzuat ve hizmet",
    definition:
      "Tam zamanlı kaynaştırma/bütünleştirme yoluyla eğitim alan öğrencilere ihtiyaç duydukları alanlarda destek eğitim verilen ortam.",
    cite: ["oehy2018"],
  },
  {
    term: "Evde eğitim",
    category: "Mevzuat ve hizmet",
    definition:
      "Sağlık sorunu nedeniyle en az on iki hafta örgün eğitime devam edemeyeceği uzman hekimlerce belgelenen öğrencilere sunulan eğitim hizmeti.",
    cite: ["oehy2018"],
  },
  {
    term: "AAC",
    aka: "Alternatif ve destekleyici iletişim",
    category: "İletişim ve teknoloji",
    definition:
      "Konuşmayı destekleyen ya da onun yerini alan iletişim yolları: jestler, işaretler, nesneler, resim kartları, iletişim panoları ve sesli çıktı veren cihazlar.",
    cite: ["meb2024", "harding2011"],
  },
  {
    term: "Nesne referansı",
    aka: "Objects of reference",
    category: "İletişim ve teknoloji",
    definition:
      "Bir etkinliği ya da kavramı temsil eden somut nesne. Örneğin kaşık “yemek zamanı”nı anlatır. Sembolik iletişime henüz geçmemiş çocuklar için kullanılır.",
    cite: ["harding2011"],
  },
  {
    term: "Sembolik olmayan iletişim",
    category: "İletişim ve teknoloji",
    definition:
      "Bakış, nefes alıp verme, gülümseme, beden hareketi gibi kişiye özgü iletişim davranışları. Çevredekilerin bu sinyalleri tanıması iletişimin ilk adımıdır.",
    cite: ["meb2024"],
  },
  {
    term: "Yardımcı teknoloji",
    category: "İletişim ve teknoloji",
    definition:
      "Bireyin işlevselliğini ve bağımsızlığını artıran araç ve cihazlar: bilgisayar araçları, uyarlanmış klavyeler, anahtarlar (switch), tekerlekli sandalyeler.",
    cite: ["meb2024"],
  },
  {
    term: "Anahtar (switch) ve tarama",
    category: "İletişim ve teknoloji",
    definition:
      "Elini ya da parmaklarını kullanmakta güçlük çeken bireyler için tek bir büyük düğme. Seçenekler sırayla vurgulanır (tarama), birey istediği seçenek vurgulandığında düğmeye basar.",
  },
  {
    term: "İşlevsel beceri",
    category: "Öğretim",
    definition:
      "Bireyin günlük yaşamda doğrudan kullanacağı beceri. Örneğin kaşıkla yemek yemek, resim kartıyla alışveriş yapmak.",
    cite: ["meb2024"],
  },
  {
    term: "Toplum temelli öğretim",
    category: "Öğretim",
    definition:
      "Becerinin, kullanılacağı gerçek ortamda öğretilmesi. Örneğin para hesaplamanın markette öğretilmesi. Genellemeyi kolaylaştırır.",
    cite: ["meb2024"],
  },
  {
    term: "Görev analizi",
    category: "Öğretim",
    definition: "Bir beceriyi küçük, öğretilebilir adımlara bölme. Ağır yetersizliği olan öğrencilerin akademik öğretiminde de etkili bulunmuştur.",
    cite: ["knight2010"],
  },
  {
    term: "Sistematik ipucu",
    aka: "Sabit bekleme süreli / eş zamanlı ipucuyla öğretim",
    category: "Öğretim",
    definition:
      "Öğretmenin ipuçlarını planlı biçimde sunup giderek geri çektiği kanıta dayalı öğretim yöntemleri.",
    cite: ["knight2010", "altindag2023"],
  },
  {
    term: "Çok disiplinli ekip",
    category: "Öğretim",
    definition:
      "Aile, öğretmenler, hekim, fizyoterapist, dil ve konuşma terapisti, odyolog gibi farklı uzmanların birlikte çalışması. Çoklu yetersizliğin tanılanması ve eğitimi bu yaklaşımı gerektirir.",
    cite: ["meb2024"],
  },
  {
    term: "Problem davranış",
    category: "Öğretim",
    definition:
      "Kendine ya da çevreye zarar veren davranışlar. Çoğu zaman yetersiz iletişim becerilerinden ya da görevi tamamlayacak becerinin eksikliğinden kaynaklanır; yani bir şey anlatma çabası olabilir.",
    cite: ["meb2024"],
  },
  {
    term: "Serebral palsi (SP)",
    category: "Sağlık",
    definition:
      "Gelişmekte olan beyindeki hasara bağlı hareket ve duruş bozukluğu. Beslenme, epilepsi, görme ve dil-konuşma sorunları eşlik edebilir; her SP’li çocukta zihinsel yetersizlik yoktur.",
    cite: ["meb2025a"],
  },
  {
    term: "Epilepsi",
    category: "Sağlık",
    definition:
      "Beyindeki düzensiz elektriksel etkinliğe bağlı tekrarlayan nöbetler. Çoklu yetersizliği olan bireylerde sık görülür; serebral palsili çocukların %22–40’ında eşlik eder.",
    cite: ["meb2025a", "zandbelt2025"],
  },
  {
    term: "GMFCS",
    aka: "Kaba Motor Fonksiyon Sınıflama Sistemi",
    category: "Sağlık",
    definition:
      "Hareket becerilerini beş düzeyde sınıflayan sistem. IV ve V. düzeyler ileri motor yetersizliği ifade eder ve ağır ve çoklu yetersizlik tanımlarında kullanılır.",
    cite: ["zandbelt2025"],
  },
  {
    term: "Serebral (kortikal) görme bozukluğu",
    aka: "CVI",
    category: "Sağlık",
    definition:
      "Göz sağlıklı olduğu hâlde beynin görsel bilgiyi işlemesindeki sorundan kaynaklanan görme güçlüğü. Çoklu yetersizliği olan bireylerde görülebilen sağlık durumlarındandır.",
    cite: ["meb2024"],
  },
];
