# Talking Archive: visual toolkit

This is how the look in `STYLE_BIBLE.md` gets made. Everything is code, so every video reuses it. Claude only writes the scene list for each new video.

| File | What it does |
|---|---|
| `../tools/commons.py` + `fetch_list.sh` | Downloads public-domain, CC0 and CC BY/BY-SA images from Wikimedia Commons in standard thumbnail sizes (Wikimedia's rule), pausing between requests. Logs every file in `assets/<video>/CREDITS.csv`. Refuses NC and ND licences. |
| `prep.py` | Splits one painting into layers: `_fg.png` (the figures, cut out by AI background removal) and `_bg.jpg` (a blurred plate behind them for parallax). Given a puppet spec, it also makes `_head.png` + `_jaw.png` for a talking puppet. |
| `ta.js` | Building blocks: living painting (parallax push, light sweep, dust, flicker, grade), puppet with hinged jaw, speech bubble, lower third, parchment map with ink route, city dots and ink circle, the brass scale, kinetic money counter, progress ribbon, paper-cut-out border, feathered edges. |
| `reel_gold.js` | The Gold style reel: six scenes plus the thumbnail concept. A real video is the same format, a scene list timed to the voiceover. |
| `frames.mjs` | Renders in headless Chromium. `node frames.mjs stills 0@6 3@7.8` (scene@second), `node frames.mjs thumb`, `node frames.mjs reel out.mp4`. |

## Making a new puppet (about 2 minutes)
1. Pick a public-domain painting with a clear face in three-quarter view.
2. Write `<name>_puppet.json`:
   - `box`: the head-and-shoulders crop.
   - `jaw`: a polygon around the chin/beard below the mouth line.
   - `pivot`: near the ear.
3. Run `python3 -I prep.py <image> <slug> <name>_puppet.json`.
4. In the scene, `puppet(outlined(head), jaw, spec, x, y, scale, open, t)`. `open` comes from the loudness of that character's audio line. The reel uses a stand-in syllable rhythm until the ElevenLabs lines exist.

## Retention checks built in
- Scenes cross-dissolve (no hard cuts).
- Every scene has motion: camera drift, typing, counting or ink drawing.
- Sketch lines are always bubbles, so muted viewers get the joke.
- Every sketch carries "DRAMATISED · source".
- Every map says "approximate route" where it is one.

## Production pipeline (films)

| step | command | what it does |
|---|---|---|
| shot lists | `gold/shots.js`, `bubbles/shots.js` | every shot anchored to a phrase of the voiceover |
| estimate timing | `python3 -I vo.py <md> <video>/align.json` | 146 wpm estimate so the film can be previewed before audio exists |
| recording sheet | `python3 -I align.py sheet <video> <md>` | `<video>/RECORDING_SHEET.md`: one row per audio file (N01… narrator, L01… sketch lines) |
| real timing | `python3 -I align.py build <video> <md> <audio dir>` | silence-matched word timings + master `voice.wav` (tested: 99% of sentence starts within 0.3 s) |
| check | `node film.mjs <video> check` | anchor errors, missing images, long holds |
| review | `node film.mjs <video> sheet [from to]` | contact sheet of shots |
| render | `node film.mjs <video> video out.mp4 [--fps 12 --cap] [--audio voice.wav --music bed.mp3]` | parallel render; music ducked under voice; -14 LUFS |
| puppets | `python3 -I puppet.py <img> <name> [--box …] [--manual fx0,fy0,fx1,fy1,mlx,mly,mrx,mry,chx,chy]` | auto face → head + hinged jaw |
| layers | `python3 -I prep.py <img> <video>__<stem>` | parallax foreground/background, object cut-outs |
| credits | `python3 -I credits.py <video>` | CSV + description text for exactly the images used |
| chapters | `python3 -I chapters.py <video>` | YouTube chapter list from the alignment |
| everything | `./produce.sh <video> <audio dir> [music]` | align → chapters → check → render → credits |
