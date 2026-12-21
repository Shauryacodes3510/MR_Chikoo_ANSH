#!/usr/bin/env bash
# World 4 · Lessons 4 + 5: corrected scripts patched into the finished videos (originals untouched).
#  4: new opener | orig 0-4.17 | freeze of 4.95 (DESIGN/BUILD cards already there, no empty navy) with orig voice 4.17-4.95 |
#     (the old "symbol." caption lingering at 10.85 is covered with a clean band for 0.35 s)
#     orig 4.95-9.08 ("Step one: logo.") | NEW "Prompt likho, aur AI drawing bana deta hai!" | orig 10.85-13.65 (avatar/DP) |
#     NEW "Prompt mein…" freeze, then orig pink 13.8-16.9 with the new voice "…ek word badlo… badal gayi!" | orig 16.9-39.07 | art-room CTA
#  5: new opener | orig 0-13.6 (+ 3rd red circle on the buttons from "alag") | NEW "Toh mockup aur app ko milao…" |
#     pizza line 13.6-17.63 cut | bedroom 3D (orig voice) | orig 33.2-end
set -e
cd "$(dirname "$0")/.."
B=out/l45bundle; T=out/l45fix; mkdir -p $T
npx remotion bundle src/fix-index.ts --out-dir $B --log=error
for c in w2l4-open w2l4-likho w2l4-badlo w2l4-cta w2l5-open w2l5-milao w2l5-mid; do
  [ -f $T/$c.mp4 ] || npx remotion render $B $c $T/$c.mp4 --log=error --concurrency=4
done
A="aresample=48000,aformat=channel_layouts=stereo"
V="setsar=1,fps=30,format=yuv420p"
seg() { echo "[0:v]trim=$1:$2,setpts=PTS-STARTPTS,$V[$3v];[0:a]atrim=$1:$2,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=$(python -c "print(round($2-$1-0.02,3))"):d=0.02,$A[$3a];"; }
D4=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/w2l4-badlo.mp4)
ffmpeg -v error -y -i "lessons/world 4/4.mp4" -i $T/w2l4-open.mp4 -i $T/w2l4-likho.mp4 -i $T/w2l4-badlo.mp4 -i $T/w2l4-cta.mp4 -i public/l4fix/badlo.wav -loop 1 -t 1 -i public/l45ins/l4_capband.png -filter_complex "\
[1:v]$V[ov];[1:a]$A[oa];\
$(seg 0 4.167 s1)\
[0:v]trim=4.95:4.9834,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.75,$V[s2v];[0:a]atrim=4.167:4.95,asetpts=PTS-STARTPTS,$A[s2a];\
$(seg 4.95 9.08 s3)\
[2:v]$V[lv];[2:a]$A[la];\
[0:v]trim=10.85:13.65,setpts=PTS-STARTPTS[s4b];[s4b][6:v]overlay=30:1258:enable='lt(t,0.35)',$V[s4v];[0:a]atrim=10.85:13.65,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,$A[s4a];\
[3:v]$V[bv];[3:a]$A[ba];\
[0:v]trim=13.8:16.9,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.25,$V[s5v];[5:a]atrim=1.4,asetpts=PTS-STARTPTS,$A,apad=whole_dur=3.35,atrim=0:3.35[s5a];\
$(seg 16.9 39.066 s6)\
[4:v]$V[cv];[4:a]$A[ca];\
[ov][oa][s1v][s1a][s2v][s2a][s3v][s3a][lv][la][s4v][s4a][bv][ba][s5v][s5a][s6v][s6a][cv][ca]concat=n=10:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k "lessons/world 4/4 - fixed.mp4"
ffmpeg -v error -y -i "lessons/world 4/5.mp4" -i $T/w2l5-open.mp4 -i $T/w2l5-milao.mp4 -i $T/w2l5-mid.mp4 -loop 1 -t 13.6 -i public/l45ins/l5_circle3.png -filter_complex "\
[1:v]$V[ov];[1:a]$A[oa];\
[0:v]trim=0:13.6,setpts=PTS-STARTPTS[b0];[4:v]format=rgba[c3];[b0][c3]overlay=0:0:enable='gte(t,12.9)',$V[s1v];[0:a]atrim=0:13.6,asetpts=PTS-STARTPTS,afade=t=out:st=13.55:d=0.05,$A[s1a];\
[2:v]$V[mv];[2:a]$A[ma];\
[3:v]$V[dv];[3:a]$A[da];\
$(seg 33.2 51.4 s2)\
[ov][oa][s1v][s1a][mv][ma][dv][da][s2v][s2a]concat=n=5:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k "lessons/world 4/5 - fixed.mp4"
for n in 4 5; do ffprobe -v error -show_entries format=duration -of csv=p=0 "lessons/world 4/$n - fixed.mp4"; done
