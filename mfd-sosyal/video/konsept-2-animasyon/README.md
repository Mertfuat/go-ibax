# Konsept 2: Animasyonlu, seslendirmeli videolar (yüz yok)

Görseller, grafikler ve karakterler kodla üretiliyor; seslendirme ElevenLabs ile yapılıyor.

## Akış

1. Metin: Claude yazar, Mert onaylar. Kısa cümleler, ilk 3 saniyede kanca, sonda yorum/paylaşım çağrısı.
2. Ses: Mert ElevenLabs'te seslendirip mp3'ü gönderir.
3. Senkron: sessizlik ve hece hızı analiziyle her cümlenin zamanı bulunur, animasyonlar cümlelere bağlanır.
4. Video: sahneler, kelime kelime alt yazı, efekt sesleri, render, -14 LUFS normalizasyon.
5. Paylaşım metinleri: her video teslim edilirken X metni + ilk yanıt ve Instagram metni (hashtag'li) birlikte verilir, `ornekler/<video>.md` dosyasına kaydedilir.

## Stil

- **Tercih edilen stil (Aralık 2026'dan itibaren): görsel ağırlıklı, sinematik.** Pop-up etiket ve yazı kartı yerine illüstrasyon ve grafik; film greni, vinyet, ışık sızıntısı; bulanıklaşarak geçiş; ilerleme çubuğu yok; sade alt yazı (kutusuz, tek renk vurgu). "Yapay zekâ yapımı" görünen şablon hissinden kaçın. Referans: `remotion/src/videos/KuantumBitcoin.tsx`.

- Metin tonu: çarpıcı, merak uyandıran kancalar kullan ("Bitcoin sıfır dolar mı olacak?", "Dolar alan da kaybetti"). Soru formunda sert kanca serbest; video içinde soru dürüstçe cevaplanır, rakamlar doğru kalır, kesin yanlış iddia yok.

- Dikey 1080x1920, 30-55 sn.
- Koyu arka plan, hareketli ızgara; yeşil (#3ddc84), kırmızı (#ff5a5f), altın (#f5c451), mavi (#4da3ff) vurgular; Inter font.
- Tekrar eden karakterler: Ayşe (yeşil) ve Mehmet (mavi).
- Alt yazı: 3-4 kelimelik parçalar, konuşulan kelime sarı ve büyük, içerik alt kenara taşmaz.
- Üstte ilerleme çubuğu, ortada üstte @Mfdyatirim.
- Her 2-3 saniyede ekranda bir değişim; vurucu anlarda sarsıntı veya damga.
- Temsili veri her zaman ekranda "temsili" diye etiketlenir.
- Efektler (`remotion/public/sfx`): pop, swoosh, whoosh, click, click2, notify, riser, typing (Mert) + shock (sentez, `sfx/synth.py shock`).
- Kredi kartı görseli: `remotion/src/CreditCard.tsx` (markasız).

## Yapılan videolar

| Video | Kaynak kod | Çıktı |
|---|---|---|
| Ayşe vs Mehmet (bileşik getiri) | `remotion/src/videos/BilesikReels.tsx` | `ornekler/bilesik-reels-efektli.mp4` |
| Kaybetmenin matematiği | `remotion/src/videos/KayipMatematigi.tsx` | `ornekler/kayip-matematigi.mp4` |
| Nasdaq 23/5 | `remotion/src/videos/Nasdaq23.tsx` | `ornekler/nasdaq-23-saat.mp4` |
| BİST yukarı yönlü devre kesici | `remotion/src/videos/DevreKesici.tsx` | `ornekler/devre-kesici.mp4` |
| Kredi kartı asgari ödeme (%72) | `remotion/src/videos/KrediKarti.tsx` | `ornekler/kredi-karti.mp4` |
| 2020de 100 bin TL karşılaştırma | `remotion/src/videos/Karsilastirma.tsx` | `ornekler/2020-karsilastirma.mp4` |
| Warren Buffett anma (sakin ton) | `remotion/src/videos/Buffett.tsx` | `ornekler/buffett.mp4` |
| Fon krizi ve likidite | `remotion/src/videos/FonKrizi.tsx` | `ornekler/fon-krizi.mp4` |
| Asgari ücret TL/dolar/altın | `remotion/src/videos/AsgariUcret.tsx` | `ornekler/asgari-ucret.mp4` |
| Bitcoin 50 bin altı ve döngüler | `remotion/src/videos/BitcoinDongu.tsx` | `ornekler/bitcoin-dongu.mp4` |
| Bitcoin sıfır mı? Kuantum (görsel stil) | `remotion/src/videos/KuantumBitcoin.tsx` | `ornekler/kuantum-bitcoin.mp4` |

Araçlar: Remotion (`remotion/`), HyperFrames (`hyperframes/`).
