#!/usr/bin/env bash
# Join the rendered ELI5 hook (which already contains the first IRIS frames of v5) with the rest of the v5
# motion-graphics video.  Usage: bash scripts/eli5_join.sh out/eli5/eli5-hook.mp4 out/eli5/W2L1-eli5-full.mp4
set -euo pipefail
HOOK="$1"; OUT="$2"
V5="public/eli5/w2l1_v5.mp4"
START=$(python -c "print(8 + 20/30)")   # MG_FROM (8 s) + IRIS (20 frames), keep in sync with src/eli5/Eli5Hook.tsx
ffmpeg -v error -y -i "$HOOK" -ss "$START" -i "$V5" -filter_complex \
  "[0:v]scale=1080:1920,fps=30,setsar=1[v0];[1:v]scale=1080:1920,fps=30,setsar=1[v1];\
   [0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];\
   [v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"
echo "wrote $OUT"
