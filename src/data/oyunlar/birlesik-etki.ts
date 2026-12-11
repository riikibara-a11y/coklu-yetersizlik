/*
 * BİRLEŞİK ETKİ LABORATUVARI – düzenlenebilir senaryolar
 * ---------------------------------------------------------------
 * kartlar   : seçilebilen yetersizlikler (ad, renk, tek başına işe yarayan destek)
 * senaryolar: iki kartın birleşimi için gerçek hayattan kısa bir sahne
 *   anahtar  : iki kartın kodu, ALFABETİK sırayla, "+" ile (ör. "gorme+zihinsel")
 *   cocuk    : sahnedeki çocuğun adı
 *   an       : sahnenin geçtiği an
 *   sahne    : ne oldu? (gündelik dille)
 *   neden    : neden tek başına destek yetmedi?
 *   cozum    : ne işe yaradı?
 */

export type KartKodu = "zihinsel" | "gorme" | "isitme" | "bedensel" | "osb" | "saglik";

export const kartlar: Record<KartKodu, { ad: string; renk: string; tekBasina: string }> = {
  zihinsel: { ad: "Zihinsel", renk: "#6d84e3", tekBasina: "Somut materyal, bol tekrar, küçük adımlar" },
  gorme: { ad: "Görme", renk: "#2b8a6c", tekBasina: "Braille, kabartma materyal, büyütme" },
  isitme: { ad: "İşitme", renk: "#d9a531", tekBasina: "İşaret dili, dudak okuma, görsel ipucu" },
  bedensel: { ad: "Bedensel", renk: "#e0566a", tekBasina: "Erişilebilir ortam, uyarlanmış araçlar" },
  osb: { ad: "Otizm", renk: "#8b74d6", tekBasina: "Görsel program, düzenli ve öngörülebilir ortam" },
  saglik: { ad: "Sağlık", renk: "#4a5486", tekBasina: "Sağlık planı, ilaç ve nöbet takibi" },
};

export type Senaryo = { cocuk: string; an: string; sahne: string; neden: string; cozum: string };

export const senaryolar: Record<string, Senaryo> = {
  "gorme+zihinsel": {
    cocuk: "Ayşe",
    an: "Pazartesi sabahı, okuma saati",
    sahne: "Öğretmen Ayşe'nin önüne Braille alfabesi koyuyor. Ayşe parmaklarını noktaların üzerinde gezdiriyor ama haftalardır hiçbir harfi ayırt edemiyor.",
    neden: "Braille, soyut sembollerden oluşan bir sistem. Görmeyen bir çocuk için harika ama zihinsel yetersizliği de olan Ayşe için fazla soyut.",
    cozum: "Masaya gerçek bir kaşık konuyor: “Kaşık = yemek zamanı.” Ayşe nesneye dokunarak ne olacağını anlıyor ve gülümsüyor.",
  },
  "isitme+zihinsel": {
    cocuk: "Emre",
    an: "Salı, matematik dersi",
    sahne: "Tercüman hızlıca işaret diliyle anlatıyor. Emre ellere bakıyor ama işaretlerin çoğunu tanımıyor; sıkılıp pencereye dönüyor.",
    neden: "İşaret dili de bir dil: kelime dağarcığı ve dilbilgisi ister. Emre'nin öğrenme hızı bu dili de yavaş öğrenmesine yol açıyor.",
    cozum: "Sınıf yalnızca 20 temel işaret ve resimli kartlarla anlaşmaya başlıyor. Herkes aynı işaretleri kullanıyor; Emre derse katılıyor.",
  },
  "bedensel+zihinsel": {
    cocuk: "Deniz",
    an: "Çarşamba, sayma etkinliği",
    sahne: "Arkadaşları boncukları ipe dizerek sayıyor. Deniz'in elleri boncuğu tutmaya izin vermiyor; boncuklar yere dökülüyor.",
    neden: "Zihinsel yetersizlikte “yaparak öğrenme” önerilir ama Deniz'in bedensel yetersizliği bu somut materyali kullanmasını engelliyor.",
    cozum: "İri, tutma yeri olan sayma blokları ve büyük bir tuşla (switch) çalışan sayma oyunu getiriliyor. Deniz tuşa basarak sayıyor.",
  },
  "osb+zihinsel": {
    cocuk: "Kerem",
    an: "Perşembe, beden eğitimi saati değişti",
    sahne: "Ders son anda değişince Kerem ağlamaya ve kendine vurmaya başlıyor. Öğretmen sözlü olarak açıklıyor ama Kerem sakinleşmiyor.",
    neden: "Otizm değişikliği zorlaştırıyor, zihinsel yetersizlik de sözlü açıklamayı anlamayı. İkisi birlikte uzun cümleleri işe yaramaz kılıyor.",
    cozum: "Görsel programdaki “spor salonu” resmi kaldırılıp yerine “bahçe” resmi konuyor; değişiklik önceden gösteriliyor. Kerem kartı alıp kapıya yürüyor.",
  },
  "saglik+zihinsel": {
    cocuk: "Melis",
    an: "Bütün bir dönem",
    sahne: "Melis bu ay iki kez hastaneye yattı. Döndüğünde sınıf yeni konudaydı; Melis yorgun, ilaçlar uykusunu getiriyor.",
    neden: "Zihinsel yetersizlik tekrar gerektiriyor ama sağlık sorunları bu tekrarları sık sık bölüyor.",
    cozum: "Kısa çalışma süreleri, hastanede de sürdürülebilen bir program ve öğretmen-aile-hastane arasında haftalık kısa mesajlaşma.",
  },
  "gorme+isitme": {
    cocuk: "Zeynep",
    an: "Okulun ilk günü",
    sahne: "Öğretmen tahtaya resim asıyor, sonra sesli anlatıyor. Zeynep ikisini de algılayamıyor; kimin yanında olduğunu bile bilmiyor.",
    neden: "Dünyayı tanımanın iki ana yolu birlikte etkilenmiş. Ne görmeye ne de işitmeye dayalı bir destek tek başına işe yarıyor.",
    cozum: "Zeynep'e her gün aynı kişi eşlik ediyor; avucuna işaretler yapıyor, her etkinlik için dokunabileceği bir nesne veriyor.",
  },
  "bedensel+gorme": {
    cocuk: "Ali",
    an: "Salı, okuma saati",
    sahne: "Ali'ye kabartma harfli kitap veriliyor. Ama Ali'nin parmakları noktaları hissedecek kadar ince hareket edemiyor.",
    neden: "Görme yetersizliğinde önerilen Braille ve dokunsal materyaller, bedensel yetersizliği olan Ali'nin yapamadığı ince el becerisi istiyor.",
    cozum: "Sesli kitap ve büyük tuşla açılıp kapanan bir okuyucu. Ali başını hafifçe tuşa değdirerek sayfayı çeviriyor.",
  },
  "gorme+osb": {
    cocuk: "Yusuf",
    an: "Her sabah, güne başlarken",
    sahne: "Sınıftaki resimli günlük program Yusuf'a hiçbir şey söylemiyor; resimleri göremiyor. Sıradaki etkinliği bilmemek onu çok geriyor.",
    neden: "Otizmde en çok önerilen destek görsel program. Ama Yusuf görme yetersizliği yüzünden onu kullanamıyor.",
    cozum: "Nesne kutuları: Her etkinliğin bir nesnesi var (top = bahçe, kaşık = yemek). Yusuf sıradaki kutuya dokunuyor, rahatlıyor.",
  },
  "gorme+saglik": {
    cocuk: "Ece",
    an: "Bir nöbetin ertesi günü",
    sahne: "Dün büyük harfleri rahatça seçen Ece bugün aynı sayfaya bakıp hiçbir şey göremiyor. Öğretmen şaşırıyor.",
    neden: "Beyin kaynaklı görme sorunları gün içinde değişebilir; nöbetler ve yorgunluk bunu artırır. Dünkü değerlendirme bugüne uymuyor.",
    cozum: "Öğretmen her sabah kısa bir gözlem yapıyor; Ece'nin yorgun olduğu günlerde daha sade, daha büyük ve az renkli materyal kullanılıyor.",
  },
  "bedensel+isitme": {
    cocuk: "Burak",
    an: "Teneffüste arkadaşlarıyla",
    sahne: "Burak arkadaşına bir şey söylemek istiyor. İşaret dili biliyor ama kollarını istediği gibi hareket ettiremiyor; işaretler anlaşılmıyor.",
    neden: "İşitme yetersizliğinin en güçlü desteği işaret dili, ama işaret dili elleri ve kolları kullanmayı gerektiriyor.",
    cozum: "Tekerlekli sandalyesine takılı resimli iletişim panosu ve sesli konuşan bir tablet. Burak resme dokunuyor, tablet söylüyor.",
  },
  "isitme+osb": {
    cocuk: "Selin",
    an: "Değerlendirme toplantısında",
    sahne: "Selin adı söylendiğinde dönmüyor, göz teması kurmuyor. Biri “duymuyor”, öteki “otizmden” diyor; ekip anlaşamıyor.",
    neden: "İkisi de iletişimi ve sosyal ilişkileri etkiler. Hangi güçlüğün hangisinden geldiğini ayırmak çok zor.",
    cozum: "İki alanı da bilen bir ekip, Selin'i farklı ortamlarda uzun süre gözlemliyor; görsel destekli iletişimle başlanıyor.",
  },
  "isitme+saglik": {
    cocuk: "Mina",
    an: "Kış ayları",
    sahne: "Mina sık sık kulak enfeksiyonu geçiriyor. İşitme cihazını haftalarca takamıyor; sınıfta söylenenleri kaçırıyor.",
    neden: "İşitme cihazı işe yarıyor ama sağlık sorunları cihazın düzenli kullanımını engelliyor.",
    cozum: "Cihaz bakımı sağlık planına ekleniyor; cihazsız günlerde öğretmen yazılı ve görsel özet veriyor, aileyle her gün haberleşiliyor.",
  },
  "bedensel+osb": {
    cocuk: "Can",
    an: "Etkinlik geçişlerinde",
    sahne: "Can'ın görsel programı duvarda asılı. Ama tekerlekli sandalyesiyle oraya ulaşıp kartı alamıyor; her geçişte huzursuzlanıyor.",
    neden: "Otizm için hazırlanan görsel program, bedensel yetersizlik yüzünden Can'ın erişebileceği yerde değil.",
    cozum: "Program Can'ın masasına sabitleniyor; kartları büyük tutmaçlı yapılıyor. Can sıradaki kartı kendisi çeviriyor.",
  },
  "bedensel+saglik": {
    cocuk: "Elif",
    an: "Öğle yemeği",
    sahne: "Elif yemek yerken öksürüyor, nefesi daralıyor. Aynı gün kısa bir nöbet de geçiriyor; sınıf telaşa kapılıyor.",
    neden: "Serebral palsiye epilepsi, yutma ve solunum sorunları eşlik edebilir. Yalnızca erişilebilir sınıf yetmiyor.",
    cozum: "Yazılı bir nöbet planı, beslenme ve oturuş pozisyonu planı. Fizyoterapist ve okul hemşiresi öğretmenle birlikte çalışıyor.",
  },
  "osb+saglik": {
    cocuk: "Ömer",
    an: "Matematik dersinin ortasında",
    sahne: "Ömer birden masaya vurmaya, bağırmaya başlıyor. “Yine yaramazlık yapıyor” deniyor. Sonra kulağında iltihap olduğu anlaşılıyor.",
    neden: "Ağrısını kelimelerle anlatamayan çocuk, onu davranışla anlatır. Sağlık sorunu otizm yüzünden “davranış sorunu” sanılıyor.",
    cozum: "Ekip her ani davranış değişikliğinde önce şunu soruyor: “Bir yeri ağrıyor olabilir mi?” Ömer'e ağrı kartları öğretiliyor.",
  },
};

/**
 * Sayfadaki diğer bütün yazılar. {kart} ve {destek} işaretleri otomatik doldurulur.
 */
export const metinler = {
  sayfaAciklamasi: "İki ya da üç kart seç; kesişimde yaşayan bir çocuğun okuldaki bir anını oku.",
  kartBasligi: "1. Kartları seç (en fazla 3)",
  kartAltNotu: "Kartların altında, o yetersizlik tek başına olsaydı işe yarayacak destek yazıyor.",
  bosDiyagram: "Kart seçtikçe daireler burada kesişecek",
  sahneBasligi: "2. Kesişimde bir gün",
  hicKartYok: "İki ya da üç kart seç. Her kesişim için okuldan gerçekçi bir an göreceksin: tek başına işe yarayan destek neden yetmedi, sonunda ne işe yaradı?",
  tekKart: "{kart} tek başına olsaydı: {destek}. Şimdi ikinci bir kart ekle.",
  nedenBasligi: "Neden olmadı?",
  cozumBasligi: "Ne işe yaradı?",
  bastanBasla: "Baştan başla",
};

/** Üç kart seçilince gösterilen kapanış notu. */
export const ucluNot =
  "Üç kart seçtin: Artık üç ayrı çakışma ve ortada bir tane daha var. Gerçek hayatta çocuklar böyle: her birinin ihtiyacı başka. Bu yüzden tek bir uzman yetmez; aileyle birlikte çalışan bir ekip ve tamamen kişiye özel bir plan gerekir.";
