#!/usr/bin/env bash
# Join rendered segments, mix voice + score, loudness-normalise to -14 LUFS for YouTube.
set -euo pipefail
cd "$(dirname "$0")"
printf "file '%s'\n" p1.mp4 p2.mp4 p3a.mp4 p3b.mp4 p4.mp4 > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/picture.mp4
ffmpeg -v error -y -i out/picture.mp4 -i ../vo/vo_proc.wav -i ../vo/score.wav \
  -filter_complex "[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=1.0[v];[2:a]volume=0.85[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart ../gold_draft1_part1.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 ../gold_draft1_part1.mp4
