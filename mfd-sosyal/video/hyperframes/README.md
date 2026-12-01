# HyperFrames

HeyGen'in açık kaynak video aracı: HTML + GSAP ile video yazılır, MP4 olarak render edilir.
Sürüm: 0.10.4 (bu klasöre yerel kurulu, `package.json`).

## Yeni oturumda kurulum

```bash
cd mfd-sosyal/video/hyperframes
./kurulum.sh
```

Yaptıkları: npm paketleri, telemetri kapatma, 9 Claude Code skill'i (`~/.claude/skills`), `doctor` kontrolü.

## Kullanım

Her zaman `./hf.sh` ile çalıştır. Playwright'ın chrome-headless-shell'ini kullanarak hızlı
"beginframe" modunda render eder (2 sn'lik deneme: 9,7 sn yerine 3,5 sn).

```bash
./hf.sh init devre-kesici --example blank --resolution portrait --non-interactive --skip-transcribe
cd devre-kesici
../hf.sh check
../hf.sh render -o video.mp4
```

Ses zamanlama ve dökümü:

```bash
../hf.sh audio ses.mp3                                         # sessizlik, vurgu, ses seviyesi
../hf.sh transcribe ses.mp3 --engine whisper --model small --language tr   # kelime düzeyinde zaman damgası
```

## Durum

| Bileşen | Durum |
|---|---|
| CLI, Node 22.23, FFmpeg, Chrome headless shell | ✓ |
| 9 skill (hyperframes, hyperframes-cli, hyperframes-registry, media-use, style-sampling, remotion-to-hyperframes, reverse-any-video, slideshow, figma) | ✓ |
| whisper-cpp runtime | ✓ (ilk transcribe'da derlenir) |
| Türkçe whisper modeli | ✗ huggingface.co ortamın ağ ayarında kapalı |
| Kokoro TTS, MusicGen | Kurulmadı (isteğe bağlı, ElevenLabs ve kendi efektlerimiz kullanılıyor) |
| Docker render | Kullanılmıyor |

Ağ için açılması gereken hostlar: `huggingface.co`, `cdn-lfs.huggingface.co`, `cdn-lfs.hf.co`,
`cdn-lfs-us-1.hf.co`, `cas-bridge.xethub.hf.co`.
