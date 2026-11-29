# Yüzsüz Anlatım Videoları

Yüz yok; animasyonlu grafikler, büyük rakamlar, alt yazı ve ses var. Format: dikey 1080x1920, 40-75 saniye. Aynı video X, Instagram Reels, YouTube Shorts ve TikTok'a gider.

Örnek: `ornekler/hedef-fiyat.mp4`

## Neden bu format işe yarıyor

- İnsanların çoğu sessiz izliyor. Büyük rakam ve alt yazı sesten önemli.
- Grafik hareket edince "bunu biri gerçekten hesaplamış" hissi oluşuyor. Bu senin "bu adam biliyor" hedefinle örtüşüyor.
- Bir video bir haftalık içerik: videonun kendisi, 3-4 ekran görüntüsü (tek tek post), bir thread.

## Bir videonun anatomisi

| Süre | Bölüm | Kural |
|---|---|---|
| 0-3 sn | Kanca | Büyük bir rakam ya da şaşırtıcı bir soru. Logo, giriş, "merhaba" yok. |
| 3-15 sn | Kavram | Tek bir fikir, tek bir görselle |
| 15-45 sn | Asıl an | Bir şey hareket etsin: rakam değişsin, çubuk büyüsün, çizgi kırılsın. "Vay" anı burası. |
| 45-60 sn | Ders + kapanış | Tek cümle. Ders verir gibi değil, senin bakış açın. Sonunda @Mfdyatirim. |

Kurallar:
- Bir video = bir fikir. İki fikir varsa iki video yap.
- Ekranda aynı anda en fazla bir büyük rakam.
- Her 3-5 saniyede ekranda bir şey değişsin.
- Uydurma veri yok. Ya gerçek veri (kaynağını videonun sonuna yaz), ya da açıkça "örnek şirket" diye etiketlenmiş model.

## Seslendirme

**Önerim: kendi sesin.** Yüz göstermiyorsun, ses tek insani imzan. AI sesi şu an kolayca fark ediliyor ve "AI gibi durmasın" hedefinle çelişiyor.

- Telefonla, kapalı bir odada, ağzına 15-20 cm mesafeyle kaydet. Yorgan/dolap içi bile iyi akustik verir.
- Alt yazı metnini birebir okumak zorunda değilsin. Konuşur gibi oku, takılırsan baştan al.
- Ses temizliği: CapCut "Gürültü azalt" ya da Adobe Podcast Enhance (ücretsiz, web).
- Alternatif: ElevenLabs'ta kendi sesini klonla (birkaç dk kayıtla). Gerçek sesin olur ama her seferinde kayıt yapmazsın.

Müzik: CapCut veya YouTube Audio Library'den sakin lo-fi/ambient, sesin altında %10-15.

## Üretim yolları

### Yol 1: Bu klasördeki kod altyapısı (Remotion)
`remotion/` klasörü. Videolar React koduyla tanımlı; renkler, font, alt yazı stili, marka ortak (`src/theme.tsx`). Avantajı: her video aynı kalitede ve aynı kimlikte. Rakamlar koddan hesaplandığı için hata riski düşük. Yeni videoyu bana senaryoyla ver, ben kodlayıp render ederim.

```bash
cd mfd-sosyal/video/remotion
npm install
npm run studio                                   # tarayıcıda önizleme, zaman çizelgesi
npx remotion render src/index.ts HedefFiyat out/video.mp4
```

Sonra CapCut'ta: videoyu at, sesini ekle, müzik ekle, dışa aktar.

### Yol 2: Kodsuz (kendin hızlı yapmak istersen)
| İş | Araç |
|---|---|
| Animasyonlu grafik | Flourish (bar chart race, çizgi grafik animasyonu, ücretsiz) |
| Piyasa grafiği | TradingView (ekran kaydı al, üstüne çizim yap) |
| Rakam/metin animasyonu ve kurgu | CapCut (masaüstü) veya Canva Video |
| Daha profesyonel | After Effects + şablon (öğrenme eğrisi yüksek) |

Pratikte en iyi sonuç: grafik sahnelerini Remotion ile ben üretirim, sen CapCut'ta ses ve müziği eklersin.

## Haftalık akış

1. Pazartesi: `senaryolar.md`'den veya gündemden konu seç. Bana "şu konuda video" de.
2. Senaryo ve sahne listesini onayla. Ben kodlayıp render ederim.
3. Sen alt yazı metnini okuyup sesini kaydedersin (10 dk).
4. CapCut'ta ses + müzik, dışa aktar (10 dk).
5. Paylaş: X'te yerel video olarak (link değil), metinde 1-2 satır kanca. Reels/Shorts/TikTok'a aynı dosya.
6. Videodan 2-3 kareyi ayrıca post olarak kullan.

Hedef: haftada 1 video. 3 ay sonra 12 videoluk bir arşivin olur, YouTube kanalın da canlanır.

## Paylaşım metni örnekleri

```
Raporda hedef fiyat 487,50 TL yazıyor. Kuruşuna kadar.

Tek bir varsayımı 1 puan oynatınca ne oluyor, izleyin 👇
```
```
Değerleme raporlarına neden hep biraz şüpheyle bakıyorum, 50 saniyede anlattım.
```
