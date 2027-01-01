# The ENTIRE History of… documentary series

An automated, English-language YouTube documentary channel about history, business, tech and money, aimed at the US, UK and Australia. The style is "Talking Archive" (see `visuals/STYLE_BIBLE.md`): archive photos, documents, maps, charts, kinetic type and dramatised sketches, all drawn by code and timed to the narrator's words.

Claude writes each script. Code does everything else: voice, timing, shots, music, sound effects, captions, chapters, credits and thumbnails.

## Where each film stands (15 Dec 2026)

| # | Film | Script | Fact check | Voice | Final render | Thumbnails | Publishing doc |
|---|---|---|---|---|---|---|---|
| 1 | The ENTIRE History of GOLD | ✅ `gold-video/06_VOICEOVER_GOLD_v2.md` | ✅ `gold-video/03_FACT_CHECK.md` | ✅ | ✅ 33.9 min, −14 LUFS | ✅ A/B | `visuals/PUBLISHING.md` |
| 2 | The ENTIRE History of Stock Market BUBBLES | ✅ `series/04_VOICEOVER_BUBBLES.md` | ✅ (fact list in the script) | ✅ | ✅ 33.0 min, −14 LUFS | ✅ A/B | `visuals/PUBLISHING.md` |
| 3 | The ENTIRE History of BITCOIN (and every crypto crash) | ✅ `series/05_VOICEOVER_BITCOIN.md` | ✅ `series/BITCOIN_FACT_CHECK.md` | ✅ | ✅ 34.0 min, −14 LUFS | ✅ A/B | `visuals/PUBLISHING_BITCOIN.md` |
| 4 | Every Time Money Died: The ENTIRE History of Inflation | ✅ `series/06_VOICEOVER_INFLATION.md` | ✅ `series/INFLATION_FACT_CHECK.md` | ✅ | ✅ 25.7 min, −14 LUFS | ✅ A/B | `visuals/PUBLISHING_INFLATION.md` |
| 6 | The ENTIRE History of America vs CANADA | ✅ `series/08_VOICEOVER_CANADA.md` | ✅ `series/CANADA_FACT_CHECK.md` | ✅ | ✅ 31.7 min, −14 LUFS | ✅ A/B | `visuals/PUBLISHING_CANADA.md` |

All of these are **upload-ready**. The rendered MP4s are **not in this repository**, because they are too large. Re-render any of them with one command (see "Rebuild a film" below), or use the copies on the machine where they were made (`visuals/archive/out/final/*.mp4`).

In the repository for each film: captions `visuals/archive/out/final/<film>.srt`, chapters `<film>_CHAPTERS.txt`, image credits `<film>_CREDITS.txt/.csv`, music credits `<film>_MUSIC_CREDITS.txt`, and thumbnails in `visuals/archive/out/thumbs/<film>_A.jpg` and `_B.jpg`.

## What's left to do

**Before upload (the user's decisions)**
- [ ] Choose thumbnail/title A or B for each film (options are in each publishing doc).
- [ ] Choose the first Short for each film (recommended: Bitcoin X1 "the pizza", Inflation I1 "Hungary, 15 hours").
- [ ] Upload settings: altered or synthetic content = **No** for all four. Bitcoin: **turn on comment moderation** and block the scam words listed in `PUBLISHING_BITCOIN.md`.
- [ ] Bitcoin upload day: remake thumbnail A with that day's price: `BTC_PRICE=<price> python3 -I visuals/archive/thumbs.py bitcoin_a`.

- Review a finished film for dead spots: `node film.mjs <film> timeline`, then `python3 -I static_check.py out/final/<film>.mp4 out/<film>/timeline.json` lists every stretch of 5 s or more where the picture barely changes. `deess.py` softens harsh s sounds, and `--sfxvol` ducks effects under the voice (on for canada in `produce.sh`).
- [ ] Canada upload day: recheck the live tariff facts listed at the top of `visuals/PUBLISHING_CANADA.md`. If one moved, change only the lines it affects and the date in the chapter 9 strip (`OPTS` in `visuals/archive/canada/lib2.js`), then rerun `produce.sh canada`.

**Optional checks**
- [ ] Inflation: UK CPI for November comes out on 16 Dec 2026 at 07:00. The film quotes only US 2026 figures, so nothing in the video depends on it (`series/INFLATION_FACT_CHECK.md`, last section).
- [ ] Inflation: the Fed's PCE figures quoted at the December press conference are secondary-sourced only. They are **not** used in the film.

**Next batch**
- Series plan and topic ideas: `series/00_SERIES_PLAN.md`, `research/TOPICS_TOP10.md`, `research/VIRALITY_ANALYSIS.md`.
- How to make the next film: start from a template like `series/03_INFLATION_TEMPLATE.md`, then follow "Make a new film" below.
- Keep to the 40% Shorts rule: no more than 40% of uploads may be Shorts.

## Folder map

| Folder | What's in it |
|---|---|
| `series/` | Series plan, templates, final voice-over scripts with fact lists, fact-check reports |
| `gold-video/` | The first (Gold) film's script, blueprint and fact check, plus the shared drawing core (`engine/core.js`), fonts, map data and stills. The old draft-1 renders are left out |
| `visuals/STYLE_BIBLE.md` | The look: palette, fonts, shot types, rules for sketches, maps, numbers |
| `visuals/HANDOFF_VISUALS.md` | Engineering handoff: how the renderer works, commands, runtimes |
| `visuals/PUBLISHING*.md` | Titles, descriptions, tags, pinned comments, Shorts plans |
| `visuals/archive/` | The renderer: `film.html` + `film.mjs` (Playwright canvas), `shotlib.js` (shot types), `ta.js`, per-film `shots.js`, alignment, music, sfx, captions, credits, thumbnails, `produce.sh` |
| `visuals/archive/<film>/` | Shot list (`shots.js`), recording sheet, word alignment (`align.json`), segments |
| `visuals/archive/puppets/`, `layers/` | Cut-out characters for sketches and parallax layers |
| `visuals/assets/<film>/` | Every archive image with `CREDITS.csv` (licence, author, source page) and `resolved.json` |
| `visuals/voice/` | Kokoro TTS scripts (`generate.py`, `normalize.py` with pronunciation respellings) and `out/<film>/`, the generated voice segments |
| `visuals/music/raw/` | The music beds with `MUSIC_CREDITS.json`. CC BY-SA tracks are excluded on purpose |
| `visuals/tools/` | `assets.py` (Wikimedia fetcher with licence filter), manifests |
| `research/` | Topic research, transcripts and metrics of reference channels |
| `skills/` | Copies of the four skill packs used (MIT licensed). See `SKILLS.md` |

## Set up a new machine or session

Paths in the code are absolute (`/home/user/visuals`, `/home/user/series`), so link them:

```bash
ln -s "$PWD/visuals" /home/user/visuals
ln -s "$PWD/series" /home/user/series
ln -s "$PWD/gold-video" /home/user/gold-video
```

You need:
- Node 18+ with Playwright and Chromium
- Python 3.10+ with numpy, Pillow and soundfile
- FFmpeg 6.1+
- For voice: `pip install kokoro-onnx`, then download `kokoro-v1.0.onnx` and `voices-v1.0.bin` into `visuals/voice/models/` (from the kokoro-onnx GitHub releases). They are not committed, because they are over 100 MB.

Install the skills: `mkdir -p ~/.claude/skills && cp -r skills/* ~/.claude/skills/` (details in `SKILLS.md`).

## Rebuild a film

```bash
cd visuals/archive
./produce.sh inflation ../voice/out/inflation ../music/raw    # or gold / bubbles / bitcoin
python3 -I music_credits.py inflation
```

`produce.sh` runs these steps in order:
1. alignment (`align.py build`)
2. chapters
3. the music plan
4. captions
5. the asset index
6. anchor check
7. cues
8. sound effects
9. a 3-worker render at 24 fps
10. the −14 LUFS mix
11. credits

Output goes to `out/final/`. A 34-minute film takes about 25–35 minutes on 4 cores.

## Make a new film

1. Write the script from a template (`series/0x_*_TEMPLATE.md`), with a fact list, and fact-check it.
2. `python3 -I align.py sheet <film> <script.md>` makes `RECORDING_SHEET.md`.
3. Generate the voice: `python3 -I ../voice/generate.py <film>/RECORDING_SHEET.md ../voice/out/<film>`.
4. Fetch the images: write `visuals/tools/manifest_<film>.txt` and run `python3 -I visuals/tools/assets.py <manifest> visuals/assets/<film>`. Allowed sources only: PD, CC0, CC BY, CC BY-SA images, pre-1930 material, Pexels. **Never** NC/ND, news clips, Getty or AP.
5. Write `visuals/archive/<film>/shots.js`. Every shot is anchored to a phrase of the narration, with cues for stamps and numbers.
6. Add the film to `make_index.py`, `credits.py`, `music.py` (MOODS) and `produce.sh`.
7. Check and review frames:
   - `node film.mjs <film> check` must show no anchor errors.
   - `node film.mjs <film> sheet 0 16` (and so on) makes contact sheets.
   - `node film.mjs <film> stills <sec>` renders single frames.
   - Review every sheet frame by frame.
8. Run `produce.sh`, write the thumbnails in `thumbs.py`, and write `PUBLISHING_<FILM>.md`.

## Rules that stay in force

- Educational only, never financial advice. Political topics stay neutral, with both sides given equal weight on screen.
- No photos of living people unless PD or CC, and never in a sketch. Sketches use invented characters and are labelled "dramatised". No invented words for real people.
- Anecdotes are flagged as stories ("a story told in Berlin, 1923").
- Modern banknotes are shown at reduced size or marked SPECIMEN.
- No secrets in this repository. API keys go in the environment's secret settings, never in files.
