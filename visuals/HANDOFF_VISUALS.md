# Visuals: status and what I need from you

## Done

Both films are fully planned and built in the "Talking Archive" style. Every narrator sentence and every sketch line has a shot.

| | Gold | Bubbles |
|---|---|---|
| Shots | 237 | 217 |
| Runtime (estimate) | 36.5 min | 34.8 min |
| Sketches with talking puppets | 7 | 7 |
| Animated maps / charts | 30 / 14 | 6 / 17 |
| Callback device | the brass scale | the five-stage bubble meter |

- Shots are tied to **words**, not times. Each shot starts on a phrase from the script. When your audio arrives, I measure where every sentence really falls and the whole edit moves to match. You don't need to time anything.
- I tested this on a synthetic voice track: 99% of sentence starts landed within 0.3 s.
- The images come from Wikimedia Commons and are public domain, CC0 or CC BY/BY-SA only. Each video gets a `CREDITS.csv` that you paste into the description, as CC BY requires.
- There are no news clips, no Getty/AP images and no living people in sketches. Modern events (2008, 2026, Nscale, Warsh) appear only as our own typed "ticker" cards.

## What I need from you

### 1. The voiceover: one file per row of the recording sheet

- `archive/gold/RECORDING_SHEET.md` has 22 narrator files (N01–N22) and 35 sketch-line files (L01–L35).
- `archive/bubbles/RECORDING_SHEET.md` has 23 narrator files (N01–N23) and 46 sketch-line files (L01–L46).

Rules:
- **Start each file name with its ID**, for example `N07.mp3` or `L12 law.mp3`. Anything after the ID is ignored.
- Use MP3, WAV or M4A.
- Paste exactly the text on the sheet, with no edit notes.
- Use your narrator voice for N files. Use the VOICE B / VOICE C voice for L files, one line per file, as the sheet says.
- Leave the natural pauses in, and don't add music.
- Put each video's files in its own folder and send or upload them (a zip is fine).

Where the narration and the sketches split into separate files, I add the cards, title sting and sketch beats as silence, so the files don't need any padding.

### 2. Two sketch voices (VOICE B and VOICE C)

Pick any two ElevenLabs voices that differ clearly from the narrator and from each other, for example one older and gravelly, one quicker and lighter. They play Croesus, Newton, John Law, Hudson, a 1929 broker, a dot-com founder and so on. Use the same two voices in both films.

### 3. Music (optional, recommended)

Download 2–3 tracks from the **YouTube Audio Library** in Studio. It needs your login, so I can't fetch them. Good choices are one slow, low, "documentary tension" track and one lighter "curious" track; filter by "Attribution not required". I mix them under the voice and duck them automatically whenever someone speaks, at -14 LUFS for YouTube. Without music I deliver voice only, and you can add music in YouTube Studio.

### 4. One decision: Gold's end screen

The Gold script ends with "Click here for the ENTIRE history of inflation…", but that video doesn't exist yet. Choose one:

- **(a) Recommended:** record this replacement for the last Gold narrator file instead.
  > "When people stop trusting money, some run to gold, and some chase the next big thing. Click here for the ENTIRE history of stock market bubbles, from a flower that cost a house to the AI boom. And tell me in the comments: if you had to keep your savings for fifty years, gold, dollars, or something else? One word."

  I'll switch the end card to point at Bubbles.
- **(b)** Keep the line as written and point the end-screen element at Bubbles until the Inflation video is out. This works, but the words won't match the card.

### 5. Recording-day fact checks (numbers that move)

Re-check these on the day you record. If any number changes, tell me and I'll change the on-screen figure.
- **Gold:** F43–F46 (the January 2026 record, the Warsh day, the % for the year).
- **Bubbles:** B1, B2, B51, B52 (AI share of the S&P 500, the Nscale day, the Fed, Nvidia's drawdown).

The charts' historical figures are rounded and labelled "approximate".

## What happens when your files arrive (automatic)

1. `align.py build` measures your audio and rewrites each video's timing.
2. Each film renders at 1080p, 24 fps, with voice, music and loudness mixed in. Runtimes: Gold 33.9 min, Bubbles 33.0 min, Bitcoin 34.0 min, Inflation 25.7 min (each takes 25–35 min to render).
3. You get every MP4, `CREDITS.csv`, and a YouTube chapter list with the real timestamps.

Nothing else is needed from you: no images, no editing, no timing.

## Update: hooks, packaging, puppets

- Both scripts now open with a stronger hook line, and each hook has its own opening shot.
- Recording sheets were regenerated. They now also list 5 Shorts opener lines per video (S01–S05).
- The two long static shots in the openings were split.
- Gold puppets: 13 of 13 done.
  - New: mintmaster, pizarro, miner, fdr, morgenthau.
  - New `puppet.py --nocut` option: cuts a head-and-shoulders silhouette for dark photos that the background remover cannot read.
- Gold thumbnails: `archive/out/thumbs/gold_A.jpg` and `gold_B.jpg`, built by `archive/thumbs.py`.
- Titles, descriptions, tags, chapters, pinned comments and 10 Shorts: see `PUBLISHING.md`.
- Still running: Bubbles image download. After it finishes: Bubbles puppets (14), layers, thumbnails, then previews of both films.
- **Assets are complete for both films.**
  - Gold and Bubbles both report "missing assets: none" and "anchor errors: none".
  - 27 puppets: 13 Gold and 14 Bubbles.
  - 59 layer sets.
  - Credits regenerated in `archive/out/final/` (71 + 60 images). No NC or ND licences.
- All four thumbnails are done: `gold_A/B.jpg` and `bubbles_A/B.jpg`.
- Up-to-date silent previews are rendering for both films.
- Previews were sent for both films. Since then:
  - Camp David became a text card.
  - Sketch speech bubbles no longer overlap in quick exchanges (fixed in `shotlib.js` for both films).
- Remaining: the voiceover only. Then run `./produce.sh gold|bubbles <audio dir> [music]`.

## Parts taken from the cinematic-film skill (github.com/Moh4696/cinematic-skill)

- **Sound effects** (new; the films had none before).
  - `node film.mjs <video> cues` writes one cue per shot event: chapter riser and impact, title boom, stamps on their word, pencil for circles, shutter for montage cuts, pops for speech bubbles, and room tone.
  - `sfx_synth.py` (the skill's synthesiser, MIT licence) builds the effects track. No samples, nothing to license.
- **Mix.** Effects are mixed with the voice. The music gets a −4 dB dip at 2.4 kHz under the voice. Loudness is normalised in two passes to −14 LUFS (tested: −14.4).
- **Captions.** `srt.py` writes `<video>.srt` from the word timings (Gold 521 cues, Bubbles 519). Upload it to YouTube.
- **Script check.** Numbers and long lines were checked; a pronunciation guide was added to each recording sheet.
- **Not adopted:**
  - The skill's single-camera "evidence board" engine: a different look, proven only up to 5 minutes.
  - Its one-look colour grade: our style keeps paintings in colour on purpose.
- `produce.sh` now does all of the above automatically.
