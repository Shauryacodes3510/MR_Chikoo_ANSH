#!/usr/bin/env bash
# World 4 · Lesson 3: rebuild from the corrected script without re-recording the whole lesson.
#   new opener (MG line 0)  ->  new kitchen 3D hook (original voice 0-14.1 s)  ->  original MG lines 1-4 (14.1-30.33 s)
#   ->  new MG lines 5-8 (What's on it / Must-have / Ek bhi part chhoda / gol-mol)  ->  original line 9 + tease (49.88 s-end)
# New voice: audio/w2l3_fix/00-04.wav (copied to public/l3fix/). Output: lessons/world 4/3 - fixed.mp4 (3.mp4 is untouched).
set -e
cd "$(dirname "$0")/.."
SRC="lessons/world 4/3.mp4"; OUT="lessons/world 4/3 - fixed.mp4"; T=out/l3fix
mkdir -p $T
npx remotion bundle src/fix-index.ts --out-dir out/l3bundle --log=error
for c in w2l3-opener w2l3-hook w2l3-mg; do
  [ -f $T/$c.mp4 ] || npx remotion render out/l3bundle $c $T/$c.mp4 --log=error --concurrency=4
done
ffmpeg -v error -y -i $T/w2l3-opener.mp4 -i $T/w2l3-hook.mp4 -i "$SRC" -i $T/w2l3-mg.mp4 -filter_complex "\
[2:v]trim=14.1:30.33,setpts=PTS-STARTPTS[o1];[2:a]atrim=14.1:30.33,asetpts=PTS-STARTPTS,afade=t=out:st=16.2:d=0.03[oa1];\
[2:v]trim=start=49.88,setpts=PTS-STARTPTS[o2];[2:a]atrim=start=49.88,asetpts=PTS-STARTPTS,afade=t=in:d=0.03[oa2];\
[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/w2l3-opener.mp4)[a0];\
[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];[oa1]aresample=48000,aformat=channel_layouts=stereo[a2];\
[3:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/w2l3-mg.mp4)[a3];[oa2]aresample=48000,aformat=channel_layouts=stereo[a4];\
[0:v]setsar=1[v0];[1:v]setsar=1[v1];[o1]setsar=1[v2];[3:v]setsar=1[v3];[o2]setsar=1[v4];\
[v0][a0][v1][a1][v2][a2][v3][a3][v4][a4]concat=n=5:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
