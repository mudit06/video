# Style bible: "Talking Archive"

The visual look for the whole money series (Gold, Bubbles, Bitcoin, Inflation), chosen to keep viewers from skipping.

## The decision in one line
**Real public-domain paintings, engravings and photos, cut into layers and brought to life.** Slow 3D-style camera moves for the story. Cut-out puppets with hinged jaws for the comedy sketches. Hand-drawn animated maps for "look at this map". Big moving numbers for every figure.

## Why this style (and not the others)

| Option | Retention | Legal and channel-safe | Looks human-made | Verdict |
|---|---|---|---|---|
| AI-generated illustrations or AI video throughout | high novelty at first, then "AI slop" fatigue; viewers and YouTube now push back (Ziro even writes **[NO AI]** in a title) | grey area for monetisation ("inauthentic content") | ✗ | ✗ |
| Stock footage plus text (most faceless channels) | low: the generic look gets skipped | Pexels is fine | ✓ | ✗ |
| Our first draft: code-drawn paper charts | good for data, but **no people** for 9 minutes | ✓ | ✓ | keep it for data only |
| **Talking Archive** | **faces on screen most of the time, comedy sketches, a map every few minutes, constant motion** | ✓ public domain, credited | ✓ hand-crafted, cut-out comedy look | **✓ chosen** |

It does what the top channels do: Ziro and Ethos rely on characters, sketches and maps; The Entire War on maps and archive material. And it uses something they don't have: **real historical faces that move and talk**. Nobody else in this niche looks like that, so the channel becomes recognisable from one thumbnail.

## The five building blocks

### 1. Living paintings (about 45% of runtime): the story
- A painting or photo is split into 3–5 layers (sky, background, figures, foreground) and the camera drifts through them: a 2.5D parallax "push in", "slide" or "tilt reveal".
- **Faces.** At an emotional line, the camera pushes slowly into the eyes. Human faces hold attention better than objects.
- **Light.** Add a soft gold light sweep, dust in the air and a slight flicker, so the still image feels like film.
- Colour: everything graded to one warm palette per video (see below), so paintings from different centuries feel like one film.

### 2. Cut-out puppets (about 10% of runtime): the sketches
- The sketch characters are **cut-outs from real paintings** with a hinged jaw that opens on each syllable (driven by the audio loudness), plus a slight body bob. It's the classic hand-made cut-out comedy look.
- Anonymous characters (the mint master, the broker, the tulip trader) come from public-domain genre paintings and old photos of ordinary people: Dutch tavern scenes, 1920s street photos.
- **The sketch line is shown on screen as a speech bubble**, so people watching muted still get the joke. The narrator's "That's real." then lands on a **stamp** across the frame.
- Sketches are under 20 seconds and come every 3–4 minutes: scheduled pattern-breaks.

### 3. Animated maps (about 15%): "look at this map"
- Aged-parchment world maps drawn in code (our engine already has the world atlas). The camera flies to the place, then a hand-drawn ink circle draws itself around it as the narrator says "look at this map".
- Routes animate as ink lines: Sardis → Persia; the Saharan caravan; the Atlantic treasure fleets; Amsterdam → Paris → London.

### 4. Kinetic numbers and the recurring object (about 20%): the money
- **Every number spoken appears on screen**, in big type that counts up or down: $20.67 → $35, +69%, $850, −89%.
- **One recurring object per video**, the visual version of the callback phrase:
  - Gold: **the brass scale**, which tips every time "Remember the scale" is said.
  - Bubbles: **the five-segment bubble meter**, which fills up in every chapter.
  - Bitcoin: **the pizza box price tag**.
  - Inflation: **the loaf's price tag**.
- Charts keep our existing hand-printed style (already built).

### 5. Chapter cards and the progress ribbon (about 3%)
- At each chapter: a full-frame title card in old-print type, the chapter number, the year, and a **progress ribbon** showing how far through the film we are ("Chapter 6 of 11"). It tells viewers how much story is left and that there's a lot still coming.

## Retention rules (every edit is checked against these)
1. **First frame = the hook image**: no logo, no title. Gold opens on a macro shot of a phone circuit board glinting gold. Bubbles opens on a single flamed tulip against black.
2. **Something changes every 3–5 seconds**: a cut, a camera move, a layer, a number, a stamp. Never a static hold longer than 6 seconds.
3. **A face on screen at least every 20 seconds.**
4. **A map at least every 4 minutes**, always with "look at this map".
5. **A sketch every 3–4 minutes**: the scheduled laugh.
6. **The callback object appears every time the phrase is said.**
7. **Sound on every visual event** (paper, coin, stamp, whoosh; our engine already synthesises these). Music changes only at chapter cards.
8. **Open loops on screen:** when the narrator says "hold on to that", a small icon of the planted item stays in the corner until the payoff.
9. **No hard cut to black** except the one planned silence per video.
10. **The last 20 seconds** show the end-screen video already playing in the frame, so viewers move on to it instead of leaving.

## Palette per video (same base, different accent)
- Base for all: parchment `#EFE4CC`, ink `#1E1A16`, shadow `#3A2E22`, paper grain 6%, film grain 4%, vignette 18%.
- Gold: accent gold `#D4A62A` / `#F2D27A`.
- Bubbles: accent tulip red `#C4362B` with a cream flame `#F3E6C8`.
- Bitcoin: accent orange `#F2A33A` on night blue `#141B2D`.
- Inflation: accent banknote green `#4E7A5A` with red stamp `#B23A2E`.

## Type
- Fraunces for headlines and chapter cards (already in the engine).
- IBM Plex Mono for numbers and dates.
- Caveat for handwriting: map circles and margin notes.

## Thumbnails (same look)
- One painted face, cut out and lit, plus one object, plus 1–3 words. For example, Gold: Croesus's face, a glowing coin, **"5,000 YEARS"**. Bubbles: one flamed tulip cracking like glass, **"EVERY BUBBLE"**.

## Rights and credits
- Only public domain, CC0, CC BY or CC BY-SA images (the fetch tool refuses anything marked NC or ND). Every file is logged in `assets/<video>/CREDITS.csv` with its source page.
- CC BY / BY-SA images are credited in the description. Public-domain images are credited too, which costs nothing and builds trust.
- No news footage, no Getty/AP, no photos of living people unless public domain (US government) or CC-licensed, and never in a sketch.
