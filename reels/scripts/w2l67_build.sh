#!/usr/bin/env bash
# World 4 · Lessons 6 + 7, rebuilt to the corrected script (originals untouched):
#  6: new opener | garage 3D hook (orig voice, "so gaya kya" cut, "char builders chahiye. Toh sun!") | new MG lines 1-9
#  7: new opener | detective-office 3D hook (orig voice) | new MG lines 1-8 | office 3D CTA (orig Shaurya + new Chikoo line with the tease)
set -e
cd "$(dirname "$0")/.."
T=out/l67
A="aresample=48000,aformat=channel_layouts=stereo"; V="setsar=1,fps=30,format=yuv420p"
join() { out="$1"; shift; n=$#; in=""; fc=""; i=0; for f in "$@"; do in="$in -i $f"; fc="$fc[$i:v]$V[v$i];[$i:a]$A[a$i];"; i=$((i+1)); done
  cc=""; for j in $(seq 0 $((n-1))); do cc="$cc[v$j][a$j]"; done
  ffmpeg -v error -y $in -filter_complex "$fc${cc}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k "$out"; }
join "lessons/world 4/6 - fixed.mp4" $T/w2l6-open.mp4 $T/w2l6-hook.mp4 $T/w2l6-mg.mp4
join "lessons/world 4/7 - fixed.mp4" $T/w2l7-open.mp4 $T/w2l7-hook.mp4 $T/w2l7-mg.mp4 $T/w2l7-cta.mp4
for n in 6 7; do ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/$n - fixed.mp4"; done
