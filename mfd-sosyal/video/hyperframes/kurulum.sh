#!/usr/bin/env bash
# Yeni bir oturumda HyperFrames'i eksiksiz kurar. Tekrar çalıştırmak zararsızdır.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
npm install --no-audit --no-fund
./hf.sh telemetry disable
# Claude Code / ajan skill'leri (~/.claude/skills altına)
./hf.sh skills < /dev/null || echo "Uyarı: skill kurulumu tamamlanamadı"
./hf.sh skills check --json > /dev/null && echo "Skill'ler güncel"
./hf.sh doctor || true
echo
echo "Not: whisper-cpp ilk 'transcribe' komutunda otomatik derlenir."
echo "Türkçe model (small) huggingface.co'dan iner; ortamın ağ ayarında bu host açık olmalı."
