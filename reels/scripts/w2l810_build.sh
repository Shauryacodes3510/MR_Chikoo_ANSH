#!/usr/bin/env bash
# World 4 · Lessons 8, 9, 10: new 3D rooms patched into the finished videos, on the ORIGINAL voice (originals untouched).
#  8: orig 0-21.233 | rooftop humour break (orig voice 21.233-41.9) | orig 41.9-end
#  9: orig 0-21.35 (last MG frame held to 22.7 under the voice) | gaming-room humour break (orig voice, "RUKKK!" dropped, silent "NO!" ending) | orig 35.63-end
# 10: riverside hook (orig 0-14.0) | orig MG 14.3-36.47 upscaled 540x960 -> 1080x1920 | riverside sunset CTA (orig 36.47-end)
set -e
cd "$(dirname "$0")/.."
B=out/l810bundle; T=out/l810; mkdir -p $T
npx remotion bundle src/fix-index.ts --out-dir $B --log=error
for c in w2l8-mid w2l9-mid w2l10-hook w2l10-cta; do [ -f $T/$c.mp4 ] || npx remotion render $B $c $T/$c.mp4 --log=error --concurrency=4; done
A="aresample=48000,aformat=channel_layouts=stereo"; V="scale=1080:1920:flags=lanczos,setsar=1,fps=30,format=yuv420p"
seg() { echo "[0:v]trim=$1:$2,setpts=PTS-STARTPTS,$V[$3v];[0:a]atrim=$1:$2,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=$(python -c "print(round($2-$1-0.03,3))"):d=0.03,$A[$3a];"; }
enc="-c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k"
D8=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/8.mp4"); D9=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/9.mp4"); D10=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/10.mp4")
ffmpeg -v error -y -i "lessons/world 4/8.mp4" -i $T/w2l8-mid.mp4 -filter_complex "$(seg 0 21.233 a)[1:v]$V[mv];[1:a]$A[ma];$(seg 41.9 $D8 b)[av][aa][mv][ma][bv][ba]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" $enc "lessons/world 4/8 - fixed.mp4"
ffmpeg -v error -y -i "lessons/world 4/9.mp4" -i $T/w2l9-mid.mp4 -filter_complex "[0:v]trim=0:21.35,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.35,$V[av];[0:a]atrim=0:22.7,asetpts=PTS-STARTPTS,afade=t=out:st=22.67:d=0.03,$A[aa];[1:v]$V[mv];[1:a]$A[ma];$(seg 35.63 $D9 b)[av][aa][mv][ma][bv][ba]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" $enc "lessons/world 4/9 - fixed.mp4"
ffmpeg -v error -y -i "lessons/world 4/10.mp4" -i $T/w2l10-hook.mp4 -i $T/w2l10-cta.mp4 -filter_complex "[1:v]$V[hv];[1:a]$A[ha];$(seg 14.3 36.47 m)[2:v]$V[cv];[2:a]$A[ca];[hv][ha][mv][ma][cv][ca]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" $enc "lessons/world 4/10 - fixed.mp4"
for n in 8 9 10; do ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/$n - fixed.mp4"; done
