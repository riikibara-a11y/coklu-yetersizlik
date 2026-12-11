/*
 * AİLELERİN TEPKİLERİ (düzenlenebilir)
 * ---------------------------------------------------------------
 * Çoklu yetersizliği olan çocukların anneleriyle yapılan nitel
 * araştırmalardaki görüşmelerden derlenmiştir.
 *
 *   tema   : kartın kısa başlığı
 *   soz    : annenin kendi sözlerinden kısa bir parça
 *   ozet   : annenin anlattığının kısa özeti
 */

export type Tepki = { tema: string; soz: string; ozet: string };

export const tepkiler: Tepki[] = [
  {
    tema: "İlk şok",
    soz: "Sanki dünyam başıma yıkıldı.",
    ozet: "Tanıyı öğrendiği gün bu sorunu yaşayan dünyadaki tek insanmış gibi hissettiğini anlatıyor.",
  },
  {
    tema: "Neden biz?",
    soz: "Niye biz dedi niye bizde.",
    ozet: "Eşi uzun süre “neden biz” diye sordu; anne bu soruların bir anlamı olmadığını, daha kötüsünün de olabileceğini söyleyerek onu yatıştırmaya çalıştı.",
  },
  {
    tema: "Kabullenmenin uzun yolu",
    soz: "Hayat bizim için durdu.",
    ozet: "Tedavisi olmadığını öğrendiklerinde bütün kapıların kapandığını hissettiler; iki yıl sonra bile tam kabullendiklerini söyleyemiyorlar.",
  },
  {
    tema: "Evdeki sessizlik",
    soz: "Evimizin içinde hep bi sessizlik vardı.",
    ozet: "Eşler konuyu uzun süre hiç konuşmadı, birbirinden gizli ağladı ve aile büyüklerine nasıl söyleyeceklerini kara kara düşündü.",
  },
  {
    tema: "İçine kapanma",
    soz: "Kendimi eve kapatmıştım.",
    ozet: "İlk yıl neredeyse kimseyle görüşmediğini, bütün gün evde kaldığını ve stresten sağlığının bozulduğunu anlatıyor.",
  },
  {
    tema: "Suçlanmak",
    soz: "Bu derdi bu sıkıntıyı sen getirdin.",
    ozet: "Eşinin ailesi “bizim ailemizde böyle bir şey yok” diyerek anneyi suçladı; anne kendini dışlanmış hissetti.",
  },
  {
    tema: "Acıma değil, yardım",
    soz: "Bana oturduğun yerden acıma.",
    ozet: "“Ah vah” denmesini istemiyor; ona göre gerçek iyilik, birkaç saat çocuğa bakıp annenin bir nefes almasını sağlamak.",
  },
  {
    tema: "Destek bulan aileler",
    soz: "Hepsi bana çok destek olarak yanaştılar.",
    ozet: "Bazı anneler ise ailelerinden destek gördü; yakınları çocukla nasıl iletişim kurulacağını birlikte araştırdı.",
  },
  {
    tema: "Yetmeyen eğitim",
    soz: "Haftada iki gün eğitim asla yeterli değil.",
    ozet: "Haftada iki gün 40 dakikalık bireysel ders ve fizik tedavinin çocuğunun ihtiyacını karşılamadığını söylüyor.",
  },
  {
    tema: "Bedenin yorgunluğu",
    soz: "Bi yarım günüm gidiyo.",
    ozet: "Kasılmaları olan çocuğunu kucağında yıkamak, giydirmek ve taramak saatler sürüyor; anne bel fıtığıyla bu yükü taşımaya çalışıyor.",
  },
  {
    tema: "Gelecek kaygısı",
    soz: "Ben öldükten sonra benim gibi bakabilirler mi?",
    ozet: "En büyük endişesi kendisi olmadığında çocuğuna kimin, nasıl bakacağı.",
  },
];

/** Annelerin çevreden ve devletten beklentileri (29 anneyle yapılan görüşmelerden). */
export const beklentiler = {
  cevre: ["Rahatsız edici şekilde bakmamaları", "Yadırgamamaları", "Sevgi ve saygı göstermeleri", "Anlayış göstermeleri", "Acımamaları"],
  devlet: ["Çoklu yetersizliğe özgü okullar açılması", "Maddi ve manevi destek", "Anne baba öldüğünde çocuğa sahip çıkılması", "Alanda uzman öğretmen yetiştirilmesi"],
};
