#!/usr/bin/env bash
# World 4 Â· Lessons 8, 9, 10 v2 â€” all new Chikoo voice (Puck), corrected scripts (originals untouched):
#  8: new opener | MG 1-5 | rooftop 3D (orig Shaurya + new Chikoo "phone, email, address, school") | MG 6-8
#  9: new opener | MG 1-4 (team, chat AI, agent writes code, you approve) | gaming-room 3D (Kumbhkaran) |
#     MG 5-10 for beginners (terminal = cmd, connect folder to GitHub once, git push, Vercel link, improve loop, API key, CTA)
# 10: new opener | riverside 3D hook (new Chikoo voice) | MG boss level | riverside CTA (new Chikoo voice + next-unit tease)
set -e
cd "$(dirname "$0")/.."
T=out/l810v2; B=out/b810v2; mkdir -p $T
npx remotion bundle src/fix-index.ts --out-dir $B --log=error
for c in ${COMPS:-w2l8-open w2l8-mga w2l8-mid w2l8-mgb w2l9-open w2l9-mga w2l9-mid w2l9-mgb w2l10-open w2l10-hook w2l10-mg w2l10-cta w2l10-end}; do
  npx remotion render $B $c $T/$c.mp4 --concurrency=4 --log=error; echo "rendered $c"; done
A="aresample=48000,aformat=channel_layouts=stereo"; V="setsar=1,fps=30,format=yuv420p"
join() { out="$1"; shift; n=$#; in=""; fc=""; i=0; for f in "$@"; do in="$in -i $f"; fc="$fc[$i:v]$V[v$i];[$i:a]$A[a$i];"; i=$((i+1)); done
  cc=""; for j in $(seq 0 $((n-1))); do cc="$cc[v$j][a$j]"; done
  ffmpeg -v error -y $in -filter_complex "$fc${cc}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k "$out"; }
[ -z "$ONLY10" ] && join "lessons/world 4/8 - fixed.mp4" $T/w2l8-open.mp4 $T/w2l8-mga.mp4 $T/w2l8-mid.mp4 $T/w2l8-mgb.mp4
[ -z "$ONLY10" ] && join "lessons/world 4/9 - fixed.mp4" $T/w2l9-open.mp4 $T/w2l9-mga.mp4 $T/w2l9-mid.mp4 $T/w2l9-mgb.mp4
join "lessons/world 4/10 - fixed.mp4" $T/w2l10-open.mp4 $T/w2l10-hook.mp4 $T/w2l10-mg.mp4 $T/w2l10-cta.mp4 $T/w2l10-end.mp4
for n in 8 9 10; do ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/$n - fixed.mp4"; done
