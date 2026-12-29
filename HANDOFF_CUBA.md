# Handoff: render "The ENTIRE History of America vs CUBA" with the series pipeline

Why this note exists: the Claude Duet cloud that wrote the script cannot reach Chromium's download server or Wikimedia Commons, so the house renderer can't run there (same block as on 15 Dec). Your Default Claude Code environment reaches both and made the first four films.

## Paste this into a Claude Code session on `mudit06/video` (Default environment)

> Read `HANDOFF_CHAT_SUMMARY.md`, `README.md`, `SKILLS.md` and `visuals/STYLE_BIBLE.md`. Then check out branch `film-cuba` and make film 5, id `cuba`, from the files on it: `series/07_VOICEOVER_CUBA.md` (script, fact-checked v3), `series/CUBA_FACT_CHECK.md`, `visuals/PUBLISHING_CUBA.md` and `visuals/VISUAL_AND_AUDIO_PLAN_CUBA.md`. Build `shots.js` from the plan's scene table: a new visual every 4–8 s, a pattern interrupt every 20–40 s, the question cards with countdowns, the open-loop corner icons and the ninety-mile ruler. Apply the plan's clear-audio spec (music bed at 0.24, de-esser if needed, the pronunciation list in normalize.py) and listen to the test lines before the full voice run. Follow "Make a new film" in README.md exactly: recording sheet, Kokoro voice (am_michael narrator, bm_lewis Voice B, am_puck Voice C), image manifest and fetch, `shots.js` anchored to spoken phrases, `check` with zero anchor errors, review every contact sheet, `produce.sh`, −14 LUFS, thumbnails A and B from PUBLISHING_CUBA.md. Accent colours for this film: Cuban red `#C1272D` with sea blue `#1F4E79` on the usual parchment. Keep every rule in HANDOFF section 4: no photos of living people, sketches with invented characters only and labelled DRAMATISED, no news footage, chapter 9 neutral with equal on-screen points for both sides, and the "Facts as of 29 December 2026. This story is still developing." card on screen for all of chapter 9. Before recording, recheck fact-list rows C2, C4 and C49–C52 against current news and change only chapter 9 lines if something moved. Speed matters: I want to upload today, so don't add scenes beyond the script.

## Visual plan (for the manifest and shots.js)

Allowed sources only, as in README: Wikimedia PD / CC0 / CC BY / CC BY-SA, pre-1930 material, US government works.

| Chapter | Living paintings / photos to look for (public domain) | Maps and kinetic beats |
|---|---|---|
| Cold open | Havana harbour engravings or pre-1930 photos; Morro Castle | Ninety-mile ruler over the Florida Straits; distance comparisons as three quick map insets (Miami–Orlando, London–Manchester, Sydney–Canberra) |
| 1 Ripe Apple | J. Q. Adams portrait (PD); 19th-c. Havana and sugar-mill lithographs; Ostend Manifesto pages; Narciso López portrait | Gulf of Mexico map, New Orleans → Florida Straits; $100,000,000 → REFUSED stamp |
| 2 Maine | USS Maine before and after (US Navy, PD); 1898 newspaper front pages; "Remember the Maine" posters | Havana harbour map; MINE? / COAL FIRE? split card for the mystery |
| 3 Strings | Platt Amendment text; Guantánamo Bay 1900s photos (US Navy, PD); 1950s Havana street and casino photos only if PD/CC | $2,000 GOLD → $4,085 cheque; 16–11 vote |
| 4 Revolution | 1959 photos of Castro (only PD/CC, e.g. US government or Library of Congress copyright-free ones); Kennedy (White House, PD) | OIL · REFINERIES · SUGAR · SEIZED · EMBARGO stamp ping-pong |
| 5 Bay of Pigs | CIA/US government photos (PD); Playa Girón | South-coast map with landing arrow; 1,400 → 114 / 1,202 |
| 6 Secret War | Church Committee report pages; the Northwoods memo pages (US government, PD; National Security Archive PDF) | Typed memo lines underlined as narrated; seashell sketch with invented technicians |
| 7 Thirteen Days | U-2 reconnaissance photos with CIA labels (PD); Kennedy address still (PD); US Navy photos of the quarantine (PD) | Missile range rings; B-59 · 1 NUCLEAR TORPEDO · 1 MAN SAID NO |
| 8 Standoff | Mariel boatlift photos (US Coast Guard, PD); Obama in Havana only via White House PD photos (living person: text only is safer) | Boats across the Straits; 1928 → 2016 · 88 YEARS |
| 9 2026 | No photos of living people, no strike imagery. Use maps, text cards and the CONFIRMED / NOT CONFIRMED two-column card | Tanker routes fading; equal-width split screen for the two cases |
| Close | Callback montage of earlier images | Timeline 1823 → 2026; the ruler returns |
