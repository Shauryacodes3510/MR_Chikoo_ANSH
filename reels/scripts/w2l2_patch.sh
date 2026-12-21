#!/usr/bin/env bash
# World 4 · Lesson 2 "Hack the Code": patch the finished video instead of rebuilding it.
# Adds the missing opener, "H1 matlab, page ka title!", "Yeh JS hai, page ka dimaag!", cuts the "maths copy" joke,
# then speeds the whole thing up a little so it stays under 60 s.
#
#   cd reels
#   python scripts/chikoo_voice.py gen w2l2_fix          # 3 new Chikoo lines (cached after the first run)
#   for c in w2l2-opener w2l2-ins-h1 w2l2-ins-js; do npx remotion render src/fix-index.ts $c out/l2fix/$c.mp4 --muted; done
#   bash scripts/w2l2_patch.sh                           # -> "lessons/world 4/2 - fixed.mp4"
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="lessons/world 4/2.mp4"
OUT="lessons/world 4/2 - fixed.mp4"
W=out/l2fix
SPEED=${SPEED:-1.0}   # 1.14 sounded much too fast (Ansh, 20 Dec 2026)
ENC=(-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -ac 2)

# new voice: trim the silence, match the old voice's loudness (about -17 LUFS), add a short lead-in, pad to the clip length
voice() { # in, trim_start, trim_end, gain_dB, lead_s, total_s, out
  ffmpeg -y -loglevel error -i "$1" -af "atrim=$2:$3,asetpts=PTS-STARTPTS,volume=$4dB,adelay=$(python -c "print(int($5*1000))")|$(python -c "print(int($5*1000))"),apad,atrim=0:$6,aformat=sample_rates=48000:channel_layouts=stereo" "$7"
}
voice audio/w2l2_fix/00.wav 0.21 6.35 0.8 0.20 6.4 $W/a_opener.wav
voice audio/w2l2_fix/01.wav 0.17 2.55 -1.3 0.10 2.5 $W/a_h1.wav
voice audio/w2l2_fix/02.wav 0.16 3.25 -1.4 0.10 3.2 $W/a_js.wav

clip() { # video, audio, length, out
  ffmpeg -y -loglevel error -i "$1" -i "$2" -map 0:v -map 1:a -t "$3" "${ENC[@]}" "$4"
}
clip $W/w2l2-opener.mp4 $W/a_opener.wav 6.4 $W/s1_opener.mp4
clip $W/w2l2-ins-h1.mp4 $W/a_h1.wav     2.5 $W/s3_h1.mp4
clip $W/w2l2-ins-js.mp4 $W/a_js.wav     3.2 $W/s5_js.mp4

orig() { # from, to, out  (trim in a filter so the timestamps restart at 0, then 15 ms fades so the cuts don't click)
  # NB: don't use "-ss/-to + afade" here: afade then sees the source timestamps and silences the whole later segment.
  local d; d=$(python -c "print(round($2-$1,3))")
  ffmpeg -y -loglevel error -i "$SRC" -filter_complex \
    "[0:v]trim=$1:$2,setpts=PTS-STARTPTS[v];[0:a]atrim=$1:$2,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=$(python -c "print($d-0.015)"):d=0.015[a]" \
    -map "[v]" -map "[a]" "${ENC[@]}" "$3"
}
orig 0     8.9   $W/s2_orig.mp4   # line 1 + line 2, up to the H1 section
# H1 ... "Hit dabaya, score minus mein?!"  The maths-copy joke (39.4-41.7) is cut. Its caption shows up ~0.5 s before
# the voice, at 38.9, so the picture stops at 38.72 and holds that frame while "mein?!" finishes (audio to 39.35).
ffmpeg -y -loglevel error -i "$SRC" -filter_complex \
  "[0:v]trim=8.9:38.72,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.63[v];[0:a]atrim=8.9:39.35,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=30.4:d=0.05[a]" \
  -map "[v]" -map "[a]" "${ENC[@]}" $W/s4_orig.mp4
orig 41.7  58.2  $W/s6_orig.mp4   # "Minus ghatata hai…" to the end

ffmpeg -y -loglevel error -i $W/s1_opener.mp4 -i $W/s2_orig.mp4 -i $W/s3_h1.mp4 -i $W/s4_orig.mp4 -i $W/s5_js.mp4 -i $W/s6_orig.mp4 \
  -filter_complex "[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a][4:v][4:a][5:v][5:a]concat=n=6:v=1:a=1[v][a];[v]setpts=PTS/$SPEED,fps=30[vo];[a]atempo=$SPEED,apad[ao]" \
  -map "[vo]" -map "[ao]" -shortest "${ENC[@]}" -movflags +faststart "$OUT"

ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT" | xargs printf 'done: %s s  -> %s\n' "$OUT"
