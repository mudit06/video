#!/usr/bin/env bash
# One command from voiceover files to finished video.
#   ./produce.sh gold    <audio folder> [music file]
#   ./produce.sh bubbles <audio folder> [music file]
#   ./produce.sh gold kokoro [music file or folder]     <- generate the voice locally with Kokoro (only changed lines are re-made)
# Steps: align the real voice -> chapters + captions (SRT) -> shot check -> sound effects synthesised from the shot cues
#        -> full 1080p render with voice + effects (+ ducked music), two-pass loudness to -14 LUFS.
set -euo pipefail
cd "$(dirname "$0")"
VID=$1; AUD=$2; MUS=${3:-}
MUSVOL=0.32; [ "$VID" = canada ] && MUSVOL=0.24   # the canada plan asks for a quieter bed under the voice
ENC=""; [ "$VID" = canada ] && ENC="--crf 21 --tp -2 --sfxvol 0.6"
case $VID in
  gold) MD=/home/user/gold-video/06_VOICEOVER_GOLD_v2.md ;;
  bubbles) MD=/home/user/series/04_VOICEOVER_BUBBLES.md ;;
  bitcoin) MD=/home/user/series/05_VOICEOVER_BITCOIN.md ;;
  inflation) MD=/home/user/series/06_VOICEOVER_INFLATION.md ;;
  canada) MD=/home/user/series/08_VOICEOVER_CANADA.md ;;
  *) echo "video must be gold, bubbles, bitcoin, inflation or canada"; exit 1 ;;
esac
if [ "$AUD" = kokoro ]; then
  python3 -I ../voice/generate.py "$VID/RECORDING_SHEET.md" "../voice/out/$VID"
  AUD=../voice/out/$VID
fi
python3 -I align.py build "$VID" "$MD" "$AUD"
if [ "$VID" = canada ]; then "${VENV_PY:-/home/user/venv/bin/python}" -I deess.py "$VID/voice.wav"; fi   # soften harsh s sounds
python3 -I chapters.py "$VID"
if [ -n "$MUS" ] && [ -d "$MUS" ]; then python3 -I music.py "$VID" "$MUS"; MUS=out/$VID/audio/music.wav; fi   # folder: chapter-aware bed
python3 -I srt.py "$VID"
python3 -I make_index.py
node film.mjs "$VID" check
node film.mjs "$VID" cues
python3 -I sfx_synth.py --project "out/$VID"
mkdir -p out/final
node film.mjs "$VID" video "out/final/${VID}.mp4" --fps 24 --workers 3 $ENC --audio "$VID/voice.wav" --sfx "out/$VID/audio/sfx.wav" ${MUS:+--music "$MUS" --musvol "$MUSVOL"}
python3 -I credits.py "$VID"
cp "$VID/CHAPTERS.txt" "out/final/${VID}_CHAPTERS.txt"
cp "$VID/$VID.srt" "out/final/${VID}.srt"
echo "done: out/final/${VID}.mp4"
