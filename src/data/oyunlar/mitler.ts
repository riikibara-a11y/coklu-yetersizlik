/*
 * MİT AVCISI – MİTLER VE GERÇEKLER (düzenlenebilir)
 * ---------------------------------------------------------------
 * Her dalgada 2 kez, üzerinde bir yargı yazan balon ekrandan geçer (10 dalga = 20 yargı).
 *   - Yargı GERÇEK ise üstüne yürüyüp toplanır → +500 (kaçırılırsa 0)
 *   - Yargı MİT ise dokunulmaz, ekrandan çıkar → +100 (toplanırsa −300)
 * Oyun 10 mit + 10 gerçek kullanır; sayıları eşit tut.
 * Cümleleri kısa tut (en fazla ~60 karakter) ki telefonda da okunsun.
 * "aciklama" oyun sonunda gösterilir.
 */

export type Ifade = { metin: string; aciklama: string };

export const mitler: Ifade[] = [
  { metin: "Çoklu yetersizliği olan çocuk öğrenemez.", aciklama: "Uygun destekle her çocuk öğrenir; hız ve yol farklı olabilir." },
  { metin: "Konuşamayan çocuğun söyleyecek bir şeyi yoktur.", aciklama: "AAC, işaret ve nesnelerle iletişim kurulabilir." },
  { metin: "Bu çocuklar yalnızca evde eğitim almalı.", aciklama: "Öncelik en az kısıtlayıcı ortamdır; okul ve kaynaştırma mümkündür." },
  { metin: "İki yetersizlik = iki kat zorluk, o kadar.", aciklama: "Etkiler toplanmaz, etkileşir; yeni ihtiyaçlar doğar." },
  { metin: "Problem davranış sadece yaramazlıktır.", aciklama: "Davranış çoğu zaman bir ihtiyacı anlatma yoludur." },
  { metin: "Görmeyen çocuğa yalnızca sesli anlatım yeter.", aciklama: "İşitme de etkilenmişse dokunsal yollar gerekir." },
  { metin: "Aileler süreçte yalnızca izleyicidir.", aciklama: "Aile, ekibin en önemli üyesidir." },
  { metin: "Tanı konduktan sonra yapılacak bir şey kalmaz.", aciklama: "Erken müdahale ve sürekli destek büyük fark yaratır." },
  { metin: "Bu çocuklar arkadaşlık kuramaz.", aciklama: "Doğru ortam ve destekle sosyal ilişkiler kurulur." },
  { metin: "Bir uzman her şeyi tek başına çözer.", aciklama: "Çok disiplinli ekip çalışması gerekir." },
];

export const gercekler: Ifade[] = [
  { metin: "AAC, konuşmayı engellemez; destekler.", aciklama: "Araştırmalar AAC'nin konuşmayı geriletmediğini gösterir." },
  { metin: "Her çocuğun ihtiyaçları farklıdır.", aciklama: "Aynı tanı, aynı ihtiyaç demek değildir." },
  { metin: "Erken müdahale büyük fark yaratır.", aciklama: "İlk yıllar gelişim için kritik dönemdir." },
  { metin: "Davranış bir iletişim biçimi olabilir.", aciklama: "Davranışın işlevini anlamak gerekir." },
  { metin: "Aile, eğitim ekibinin bir parçasıdır.", aciklama: "Aile çocuğu en iyi tanıyan kişidir." },
  { metin: "Dokunsal ipuçları öğrenmeyi kolaylaştırır.", aciklama: "Özellikle görme-işitme yetersizliğinde temel bir yoldur." },
  { metin: "Görev analizi beceriyi küçük adımlara böler.", aciklama: "Karmaşık beceriler adım adım öğretilir." },
  { metin: "Rutinler güven ve öngörülebilirlik sağlar.", aciklama: "Ne olacağını bilmek kaygıyı azaltır." },
  { metin: "Kaynaştırma tüm öğrencilere yarar sağlar.", aciklama: "Akranlar da empati ve iş birliği öğrenir." },
  { metin: "Yardımcı teknoloji bağımsızlığı artırır.", aciklama: "Switch, tablet, uyarlanmış araçlar katılımı açar." },
];
