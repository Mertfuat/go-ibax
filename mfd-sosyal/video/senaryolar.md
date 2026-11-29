# Video Senaryoları

Her senaryoda: seslendirme metni (alt yazı aynı) + ekranda ne olacağı. Veri gereken yerlerde kaynağı belirttim; render öncesi güncel veriyle kontrol edilecek.

---

## 1. Hedef fiyat kuruşuna kadar kesin mi? ✅ (render edildi)
`ornekler/hedef-fiyat.mp4` · 53 sn · Kaynak: örnek DCF modeli (kodda)

---

## 2. Fed faiz indirince borsa yükselir mi?
~60 sn · Veri: FRED (Fed faizi), S&P 500 tarihsel kapanışlar

| Süre | Seslendirme | Ekran |
|---|---|---|
| 0-4 | "Fed faiz indiriyor, borsa uçar. Herkes böyle diyor." | Büyük "FED ↓ = BORSA ↑ ?" yazısı, soru işareti yanıp söner |
| 4-12 | "Tarihe bakalım. Son 30 yılda dört büyük indirim dönemi var." | Zaman çizelgesi: 1995, 2001, 2007, 2019 noktaları sırayla belirir |
| 12-28 | "1995 ve 2019'da ekonomi iyiydi, indirim önlem amaçlıydı. Borsa yükselmeye devam etti." | İki yeşil çizgi grafik: ilk indirimden itibaren S&P 12 ay, yukarı çizilir |
| 28-44 | "2001 ve 2007'de ise bir şeyler kırılmıştı. Fed indirdikçe borsa düştü." | İki kırmızı çizgi aynı eksende aşağı çizilir. Altta Fed faizi basamak basamak iner |
| 44-54 | "Yani soru Fed'in indirip indirmediği değil. Neden indirdiği." | Dört çizgi yan yana, "NEDEN?" kelimesi büyür |
| 54-60 | "Şu anki indirim sizce hangisine benziyor?" | Kapanış + @Mfdyatirim |

---

## 3. Bir günde %12: Yen carry trade
~55 sn · Veri: Nikkei 225 (Temmuz-Ağustos 2024), USD/JPY, BOJ faizi

| Süre | Seslendirme | Ekran |
|---|---|---|
| 0-4 | "5 Ağustos 2024. Japon borsası bir günde yüzde 12 düştü." | Nikkei grafiği, son mum ekranı yırtarcasına aşağı. "-%12,4" kırmızı |
| 4-18 | "Sebep bir kriz değildi. Yıllarca sıfır faizle yen borçlanıp dünyanın her yerine yatırım yapılmıştı." | Animasyon: ¥ sembolleri Japonya'dan çıkıp ABD hisse, tahvil, kripto ikonlarına akar |
| 18-32 | "Japonya faiz artırınca yen değer kazandı. Borç büyüdü. Herkes aynı anda pozisyon kapattı." | USD/JPY çizgisi sert düşer, oklar ters yöne akar, ekran sarsılır |
| 32-46 | "Aynı mantık TL'de de var. Yabancı yüksek faiz için TL tutuyor. Güven sarsılınca çıkış hızlı oluyor." | Ok Türkiye'ye döner, TL ikonu |
| 46-55 | "Carry trade sessizce kazandırır, gürültüyle kaybettirir." | Kapanış cümlesi büyük, @Mfdyatirim |

---

## 4. Kâr bir görüştür, nakit bir gerçektir
~50 sn · Veri: örnek şirket (kodda) ya da gerçek bir vaka (ör. bir muhasebe skandalı şirketinin net kâr vs FCF grafiği)

| Süre | Seslendirme | Ekran |
|---|---|---|
| 0-4 | "Bu şirketin kârı 5 yılda 3'e katlandı." | Yeşil çubuk grafik yükselir, "×3" |
| 4-10 | "Harika değil mi? Bir de kasaya giren paraya bakalım." | İkinci seri (nakit akışı) yanında belirir, düz kalıyor |
| 10-28 | "Kâr artıyor ama nakit yerinde sayıyor. Arada fark nereye gidiyor? Çoğu zaman tahsil edilemeyen alacaklara." | Aradaki boşluk taranır, "Alacaklar" etiketiyle dolar, alacak çizgisi tırmanır |
| 28-42 | "Kâr muhasebe tercihleriyle şekillenebilir. Kasaya giren para şekillenmez." | İki kelime: KÂR (bulanıklaşır), NAKİT (netleşir) |
| 42-50 | "Bilanço okurken ilk baktığım şey bu fark." | Kapanış |

---

## 5. S&P 500 almak çeşitlendirme mi?
~50 sn · Veri: S&P 500 sektör/şirket ağırlıkları (slickcharts veya SPDR güncel), RSP vs SPY getirileri

| Süre | Seslendirme | Ekran |
|---|---|---|
| 0-4 | "S&P 500 aldım, 500 şirkete yatırım yaptım." | 500 küçük kare ızgara, hepsi eşit |
| 4-18 | "Aslında öyle değil. Endeks piyasa değerine göre ağırlıklı." | Kareler yeniden boyutlanır, heatmap'e dönüşür (senin paylaştığın heatmap gibi). NVDA, AAPL, MSFT dev kutular |
| 18-32 | "İlk 10 şirket endeksin üçte birinden fazlası. Çoğu da aynı temaya bağlı: AI ve teknoloji." | İlk 10 kutu parlar, geri kalanı soluklaşır, sayaç "%3X" |
| 32-44 | "Eşit ağırlıklı endeksle farka bakınca ne kadar az şirkete bağlı olduğumuz görülüyor." | SPY vs RSP çizgi grafiği, aradaki fark açılır |
| 44-50 | "Kötü değil. Ama neye yatırım yaptığını bil." | Kapanış |

---

## 6. Şirketler kur tahmini yapmaz, hedge yapar
~55 sn · Veri gerekmez (kavramsal, örnek rakamlar)

| Süre | Seslendirme | Ekran |
|---|---|---|
| 0-5 | "3 ay sonra 10 milyon euro ödeyeceksin. Kur ne olacak?" | Fatura ikonu, "€10.000.000", "3 ay sonra", yanında soru işaretli kur grafiği |
| 5-20 | "Bireysel yatırımcı burada tahmin yapar. Büyük şirketin hazine ekibi yapmaz." | Ekran ikiye bölünür: solda kristal küre, sağda kilit |
| 20-38 | "Forward ile kuru bugünden kilitler. Kur nereye giderse gitsin maliyeti belli." | Üç senaryo çizgisi (kur yukarı, yatay, aşağı) ama maliyet çizgisi düz kalıyor |
| 38-48 | "Amaç para kazanmak değil, sürprizi yok etmek." | Kur kutusu sallanıyor, maliyet kutusu sabit |
| 48-55 | "Kurumsal finansın bireysel yatırımcıya en önemli dersi bence bu." | Kapanış |

---

## 7. Bileşik getiri: 25 yaş vs 35 yaş ✅ (render edildi: `ornekler/bilesik-getiri.mp4`, 31 sn)
~45 sn · Veri gerekmez (hesaplama kodda, varsayım ekranda yazılı: ör. aylık 200$, yıllık %8)

| Süre | Seslendirme | Ekran |
|---|---|---|
| 0-4 | "İki kişi. Biri 25, diğeri 35 yaşında başlıyor." | İki karakter silüeti, yaşları |
| 4-20 | "Ayşe 25'inde başlıyor, 10 yıl yatırıp duruyor. Mehmet 35'inde başlıyor, 30 yıl hiç durmadan yatırıyor." | İki çubuk grafik zaman içinde dolar: Ayşe 10 yıl dolup duruyor |
| 20-36 | "65 yaşında kimin parası daha fazla?" | İki çizgi yarışıyor, sayaçlar canlı |
| 36-45 | "Zaman, yatırılan paradan daha güçlü." | Sonuç rakamları, kapanış |

Not: Sonucun doğru çıkması için varsayımlar kodda; farklı oranla Mehmet'in önde bittiği senaryo da olabilir, hesap öyle gösterir.
