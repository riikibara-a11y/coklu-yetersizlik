/*
 * ENGELİ KIR – düzenlenebilir veri
 * ---------------------------------------------------------------
 * Her bölümde 5 engel taşı vardır. "engel" taşın üstünde yazar
 * (kısa tut, en fazla ~18 karakter), "cozum" taş kırılınca ekranda
 * belirir. Bölüm adını ve açıklamasını da değiştirebilirsin.
 */

export type Engel = { engel: string; cozum: string };
export type Bolum = { ad: string; aciklama: string; engeller: Engel[] };

export const bolumler: Bolum[] = [
  {
    ad: "Bölüm 1 · Fiziksel ortam",
    aciklama: "Okul binasındaki fiziksel engelleri kır.",
    engeller: [
      { engel: "Basamaklı giriş", cozum: "Girişe rampa yapıldı" },
      { engel: "Dar kapı", cozum: "Kapı genişletildi" },
      { engel: "Yüksek lavabo", cozum: "Lavabo alçaltıldı" },
      { engel: "Asansör yok", cozum: "Asansör eklendi" },
      { engel: "Kaygan zemin", cozum: "Zemin kaymaz yapıldı" },
    ],
  },
  {
    ad: "Bölüm 2 · İletişim ve materyal",
    aciklama: "Öğrenmeyi zorlaştıran iletişim engellerini kır.",
    engeller: [
      { engel: "Küçük punto", cozum: "Büyük puntolu materyal" },
      { engel: "Yalnız sözel ders", cozum: "Görsel destekli anlatım" },
      { engel: "Gürültülü sınıf", cozum: "Sessiz köşe ve FM sistemi" },
      { engel: "İletişim aracı yok", cozum: "AAC panosu verildi" },
      { engel: "Karışık pano", cozum: "Sade, düzenli pano" },
    ],
  },
  {
    ad: "Bölüm 3 · Tutum ve sistem",
    aciklama: "En sert engeller: önyargılar ve eksik hizmetler.",
    engeller: [
      { engel: "Önyargı", cozum: "Farkındalık eğitimi" },
      { engel: "Ekip yok", cozum: "Çok disiplinli ekip kuruldu" },
      { engel: "Aile dışarıda", cozum: "Aile ile iş birliği" },
      { engel: "Plan yok", cozum: "BEP hazırlandı" },
      { engel: "Dışlanma", cozum: "Ortak etkinlikler" },
    ],
  },
];
