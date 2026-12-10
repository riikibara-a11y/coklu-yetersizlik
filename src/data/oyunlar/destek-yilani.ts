/*
 * DESTEK YILANI – düzenlenebilir veri
 * ---------------------------------------------------------------
 * Her öğrenci için:
 *   ad       : öğrencinin adı
 *   ihtiyac  : üstte yazan kısa durum açıklaması
 *   dogru    : toplanması gereken 5 doğru destek
 *   yanlis   : çeldiriciler (bu öğrenciye uymayan destekler, en az 5)
 * Yazıları kısa tut (en fazla ~24 karakter) ki sahada okunaklı olsun.
 */

export type Ogrenci = { ad: string; ihtiyac: string; dogru: string[]; yanlis: string[] };

export const ogrenciler: Ogrenci[] = [
  {
    ad: "Ali",
    ihtiyac: "Serebral palsi + az görme",
    dogru: ["Büyük puntolu kitap", "Kalın saplı kalem", "Eğimli okuma sehpası", "Geniş sıra arası", "Yüksek kontrastlı kâğıt"],
    yanlis: ["İşitme cihazı", "Küçük puntolu test", "Üst kattaki sınıf", "Parlayan beyaz tahta", "İşaret dili kartları"],
  },
  {
    ad: "Elif",
    ihtiyac: "İşitme + zihinsel yetersizlik",
    dogru: ["FM sistemi", "Resimli ders programı", "Kısa ve net yönerge", "Öğretmene yakın sıra", "Resimli kelime kartı"],
    yanlis: ["Braille alfabe", "Yalnız sesli anlatım", "Uzun yazılı yönerge", "Arka sırada oturma", "Gürültülü sınıf"],
  },
  {
    ad: "Can",
    ihtiyac: "Otizm + zihinsel yetersizlik",
    dogru: ["Görsel günlük program", "Sessiz mola köşesi", "Önceden haber verme", "Sosyal öykü", "Adım adım görev"],
    yanlis: ["Habersiz program değişimi", "Kalabalık gürültülü masa", "Soyut, uzun açıklama", "Sık sık yer değiştirme", "Ani yüksek sesli zil"],
  },
  {
    ad: "Zeynep",
    ihtiyac: "Görme + işitme yetersizliği",
    dogru: ["Dokunsal nesne ipucu", "Elle (dokunsal) işaret", "Hep aynı iletişim eşi", "Dokunsal günlük program", "Kabartma etiketler"],
    yanlis: ["Tahtaya yazılı not", "Sesli kitap", "Uzaktan işaret dili", "Renkli resim kartı", "Sözlü yönerge"],
  },
  {
    ad: "Mert",
    ihtiyac: "Bedensel yetersizlik + konuşamıyor",
    dogru: ["AAC tableti", "Tek düğmeli switch", "Evet / hayır kartları", "Uyarlanmış oturma", "Göz bakışı panosu"],
    yanlis: ["Sözlü cevap zorunluluğu", "Hızlı el yazısı sınavı", "Merdivenli laboratuvar", "Sesli okuma sırası", "Küçük tuşlu klavye"],
  },
];
