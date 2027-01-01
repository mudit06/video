# Handoff: render "The ENTIRE History of America vs CANADA" with the series pipeline

Why this note exists: this cloud can't reach Chromium's download server or Wikimedia Commons, so the house renderer can't run here (same as for Cuba). Your Default Claude Code environment reaches both and made the first five films.

## Paste this into a Claude Code session on `mudit06/video` (Default environment)

> Read `HANDOFF_CHAT_SUMMARY.md`, `README.md`, `SKILLS.md` and `visuals/STYLE_BIBLE.md`. Then check out branch `film-canada` and make film 6, id `canada`, from the files on it: `series/08_VOICEOVER_CANADA.md` (script, fact-checked v2), `series/CANADA_FACT_CHECK.md`, `visuals/PUBLISHING_CANADA.md`, `visuals/VISUAL_AND_AUDIO_PLAN_CANADA.md` and `research/canada/research_images.md` (image candidates with Commons titles and licences; check every licence tag at fetch time). Build `shots.js` from the plan's scene table: a new visual every 4–8 s, a pattern interrupt every 20–40 s, the question cards with countdowns, the poll card, the three open-loop corner icons (pig, SECRET folder, passport) and "the line" recurring object drawn in code (forest, 20-foot cleared strip, white obelisk). Apply the plan's clear-audio spec (music bed 0.24, de-esser if needed, the pronunciation list added to normalize.py) and listen to the test lines before the full voice run. Follow "Make a new film" in README.md exactly: recording sheet, Kokoro voice (am_michael narrator, bm_lewis Voice B, am_puck Voice C), image manifest and fetch, `shots.js` anchored to spoken phrases, `check` with zero anchor errors, review every contact sheet, `produce.sh`, −14 LUFS, thumbnails A and B from PUBLISHING_CANADA.md. Accent colours: maple red `#C8102E` and forest green `#2E5E3E` on the usual parchment, US side of maps ink navy `#1F3A5F`. Keep every rule in HANDOFF section 4: no photos of living people (Trump, Carney, Trudeau, officials appear as typed quotes only), sketches with invented characters only and labelled DRAMATISED, no news footage, paintings made after the event captioned with the year they were made, chapter 9 neutral with equal on-screen points for both sides and no party named, and the "Facts as of 1 January 2027. This story is still developing." strip on screen for all of chapter 9. Before recording, recheck fact-list rows A4, A5 and A61–A67 against current news (has the Federal Register notice for the 35% car tariff been published; has Canada responded; any deal) and change only the cold-open tariff lines and chapter 9 lines if something moved, updating the date on the strip. Don't add scenes beyond the script.

## Files on the branch (where each comes from in the project folder)

| Repo path | Project file |
|---|---|
| `series/08_VOICEOVER_CANADA.md` | `next-video/08_VOICEOVER_CANADA.md` |
| `series/CANADA_FACT_CHECK.md` | `next-video/CANADA_FACT_CHECK.md` |
| `visuals/PUBLISHING_CANADA.md` | `next-video/PUBLISHING_CANADA.md` |
| `visuals/VISUAL_AND_AUDIO_PLAN_CANADA.md` | `next-video/VISUAL_AND_AUDIO_PLAN_CANADA.md` |
| `research/canada/*.md` | the six `research_*.md` files and `00_SCORING_AND_PICK.md` |
| `HANDOFF_CANADA.md` | this file |

## Known gaps for the render session
- No free photos found for: Ogdensburg 1940, the Auto Pact signing, the Avro Arrow, the 9/11 Gander planes, War Plan Red pages. The plan uses maps, text cards and drawn objects for these. Don't substitute press photos.
- Laura Secord painting (Lorne Kidd Smith, c.1920): Commons flags a missing US licence tag; skip it if the fetcher's filter rejects it and use a map of her route instead.
