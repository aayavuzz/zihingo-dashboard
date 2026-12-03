// Öğrencinin bilinmesi gereken sağlık/gelişim durumları.
// Buradaki metinler doğrudan veritabanına yazılıyor, bu yüzden mevcut bir
// maddeyi yeniden adlandırmak eski kayıtları etkiler — yeni madde eklemek güvenli.
export const HEALTH_CONDITIONS = [
  "Tip 1 diyabet",
  "Astım",
  "Şiddetli alerjiler",
  "Kronik kalp hastalıkları",
  "Anksiyete (Kaygı bozukluğu)",
  "Obsesif kompulsif bozukluk (OKB)",
  "DEHB (Dikkat Eksikliği ve Hiperaktivite Bozukluğu)",
  "OSB (Otizm Spektrum Bozukluğu)",
  "Zihinsel yetersizlik",
  "Gelişimsel gecikme",
  "Gelişimsel koordinasyon bozukluğu (Dispraksi)",
  "Dil ve konuşma bozuklukları",
  "Epilepsi (Sara hastalığı)",
  "Kas hastalıkları",
] as const;
