# Konsept 1: Konuşmalı videolar (yüz kamerada)

Mert kameraya konuşuyor, kurgu, alt yazı ve görsel katmanlar sonradan ekleniyor.

## Akış

1. Mert ham çekimi gönderir (telefon, dikey 1080x1920 tercih).
2. Ses ve görüntü analizi: konuşma bölümleri, duraklamalar, hatalı tekrarlar.
3. Kurgu: boşlukları ve tekrarları kesme, kesme anlarında yakınlaştırma (punch-in).
4. Üst katmanlar: kelime kelime alt yazı, rakam/grafik kartları, ara görüntüler (b-roll), efektler.
5. Render ve ses normalizasyonu (-14 LUFS), sesli mp4 teslim.

Araçlar: HyperFrames (`--video` ile proje, `measure`, `audio`), Remotion, FFmpeg.

## Edit stili

> Örnek videolar analiz edildikten sonra doldurulacak.

- Kesme temposu (ortalama çekim süresi):
- Yakınlaştırma / kamera hareketi:
- Alt yazı stili (font, renk, konum, kelime vurgusu):
- Grafik / kart kullanımı:
- Ara görüntüler (b-roll):
- Geçişler ve efekt sesleri:
- Müzik:
- Kanca ve kapanış kalıbı:

## Örnekler

`ornekler/` klasöründe. Her örnek için kaynağı (kendi videosu / başka hesap) ve beğenilen yönü not edilir.
