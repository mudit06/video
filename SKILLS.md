# Skills used to make this batch

Four skill packs were used: three were installed as Claude Code skills, and one (youtube-agent-skill) was cloned and its rules and scorers used directly. A copy of each is in `skills/` (all MIT licensed; each folder keeps its LICENSE). Every skill was read in full before installing, and none needs an API key for the way it was used here.

To install on a new machine: `mkdir -p ~/.claude/skills && cp -r skills/cinematic-film skills/ffmpeg-skill skills/watch ~/.claude/skills/`. The skills load in the next Claude Code session.

## 1. cinematic-film

- **Installed from:** https://github.com/Moh4696/cinematic-skill (folder `skills/cinematic-film`). Cloned with `git clone --depth 1` and copied to `~/.claude/skills/cinematic-film`.
- **What it is:** a method for narrated films made entirely from code. It covers the script, TTS voice split into timed lines, archive images with their licences, a beat table, one designed world, self-review stills and a memory-safe parallel render.
- **How it was used:**
  - **Timing.** Its rule that every stamp, highlight and number lands on the narrator's word is the basis of our timing system: each shot in `visuals/archive/<film>/shots.js` is anchored to a phrase, with word-level `cues`.
  - **Sound effects.** Its sound-effect cue format is what `visuals/archive/sfx_synth.py` reads (`sfxCues()` in `film.html` emits it). Its `build_sfx.py` was the starting point.
  - **Self-review.** Contact sheets and single stills (`node film.mjs <film> sheet|stills`) are reviewed frame by frame before every final render.
  - **Rendering.** A parallel render with a fixed worker count (3 workers on 4 cores), so memory stays bounded.
  - **Writing.** Its `references/story.md` and `voice.md` guided the script structure: a cold-open hook, chapters, a callback close.
- **Reuse:** follow "Make a new film" in `README.md`. The skill's `SKILL.md` and `references/` explain the reasoning behind each step.

## 2. ffmpeg-skill

- **Installed from:** https://github.com/kajisho5/ffmpeg-skill (npm package `ffmpeg-skill`, v4.40.16). Install with `npx ffmpeg-skill` (or `node bin/install.js --claude` from a clone), which writes `~/.claude/skills/ffmpeg-skill`.
- **What it is:** local FFmpeg editing and delivery checks: loudness, sync, captions, platform exports. Standard library only, no cloud.
- **How it was used:**
  - **Delivery checks.** `python3 ~/.claude/skills/ffmpeg-skill/scripts/check.py <video>.mp4 --platform youtube` checks codec, frame rate, resolution and loudness against YouTube's targets. It was first used on the Gold draft.
  - **Loudness.** It set the −14 LUFS integrated target. The final mixes are made in `produce.sh` and verified with FFmpeg's `ebur128` filter: all four films measure −14.0 LUFS, LRA 2.0 LU.
  - **Captions and muxing:** the patterns behind `srt.py` and the final mux (H.264 + AAC, 1080p, 24 fps).
- **Reuse:** run the YouTube check on every final file before upload. Use its Shorts/reframe tools to cut the vertical Shorts listed in each publishing doc.

## 3. watch

- **Installed from:** https://github.com/bradautomates/claude-video (folder `skills/watch`, v0.3.2). Cloned and copied to `~/.claude/skills/watch`, then `python3 scripts/setup.py --engine local --backend none` (local engine, no API key).
- **What it is:** "watch" a video by URL or path. It downloads with yt-dlp, extracts frames with ffmpeg, and pulls captions as a transcript.
- **How it was used:**
  - **Style-reel review.** It was run on our style reel to review pacing and frames from the outside, as a viewer would.
  - The channel research in `research/` (reference channels, transcripts, metrics) was done with `yt-dlp` and the scripts in `research/` (`get_transcripts*.py`, `metrics2.py`), not with this skill.
- **Reuse:** run it on finished drafts, or on the top videos in a new topic's niche before writing the next script. A Gemini engine exists, but it needs a `GEMINI_API_KEY`. That key would go in the environment's secret settings, never in this repository.

## 4. youtube-agent-skill (yt-* skills)

- **Source:** https://github.com/Jakeschincariol/youtube-agent-skill (MIT). It was cloned and read; its skills were followed and its scoring scripts run from the clone, not installed. The copy is in `skills/youtube-agent-skill/`.
- **What it is:** eleven YouTube skills: `yt-plan`, `yt-script`, `yt-viral`, `yt-retention`, `yt-edit`, `yt-package`, `yt-seo`, `yt-chapters`, `yt-shorts`, `yt-comment` and `yt-audit`, with templates and small scorers (for example `yt-script/hookscore.py` with `hooks.json`).
- **How it was used:**
  - **Scripts:** `yt-script`, `yt-viral` and `yt-retention` shaped the cold opens, open loops and callbacks.
  - **Packaging:** `yt-package` and `yt-seo` produced the titles, A/B thumbnail ideas, descriptions and tags in the `visuals/PUBLISHING*.md` docs.
  - **Chapters:** `yt-chapters` defined the format that `visuals/archive/chapters.py` writes.
  - **Shorts:** `yt-shorts` gave the Shorts plans (hook line, span, loop ending) in each publishing doc.
  - As `PUBLISHING.md` notes, a score is a reason to look again, not a promise.
- **Reuse:** to install as Claude Code skills, `cp -r skills/youtube-agent-skill/skills/* ~/.claude/skills/`, or read them in place.

## Skills looked at but not used

These were researched and not used, so they need no setup:
- `remotion-dev/skills`
- `heygen-com/hyperframes` (motion-graphics)
- `Moh4696/open-3d-skills`
- `kajisho5/color-grading-skill`

## Tools written for this project (not skills, but reusable)

| Tool | What it does |
|---|---|
| `visuals/tools/assets.py` | Wikimedia Commons fetcher. Its licence filter accepts PD, CC0, CC BY and CC BY-SA, rejects NC/ND, and skips anything under 600 px. It writes `CREDITS.csv` with author and source page. It uses a generic User-Agent |
| `visuals/archive/produce.sh` | The one-command pipeline, from voice to the final MP4 and credits |
| `visuals/archive/thumbs.py` | 1280×720 thumbnails in the house style |
| `visuals/voice/normalize.py` | Pronunciation respellings for TTS (Diocletian, assignat, pengő, Volcker…) |
| `visuals/archive/credits.py` + `refs.mjs` | Image credits for exactly the images a film uses |
