# America vs CANADA: scene-by-scene visual plan and clear-audio spec

For the Claude Code session that writes `visuals/archive/canada/shots.js`. Shot types are the ones already in `shotlib.js` (`map`, `photo`, `painting`, `doc`, `quote`, `number`, `big`, `list`, `split`, `timeline`, `sketch`, `question`, `card`, `title`, `montage`, `object`, `meter`, `ticker`, `subscribe`, `endscreen`, `verdict`, `real`). Times are estimates at 146 words a minute; anchor every shot to the spoken phrase, never to the time. Image candidates with Commons file names and licences: `research_images.md` (check every licence tag at fetch time).

## Retention rules for this film (same as Cuba, stricter than the style bible)

1. **A new visual every 4 to 8 seconds**, and a **pattern interrupt every 20 to 40 seconds** (★ in the table): a map fly-in, a question card, a sketch, a big number, a document zoom or a chapter card. Fill the gaps with camera moves, stamps and counters.
2. **Every number spoken appears on screen** and counts up on its word.
3. **The line** (the recurring object): a top-down shot of a dark green forest with a 20-foot cleared strip running through it and one small white obelisk. Build it in code (no photo needed): forest texture in `#2E5E3E`, the strip in parchment, the obelisk white with a thin shadow. It appears on every "Remember the line": cold open, end of ch. 3, ch. 8, close. In the close it carries the timeline.
4. **Three open-loop icons** (pig, SECRET folder, passport) sit small in the top-right corner from ~1:50. Each gets a red tick and a "ding" when it pays off: pig in ch. 3, folder in ch. 6, passport in ch. 8.
5. **Question cards** (five in the script, plus one poll and one closing question): big type, 3-second countdown ring, soft tick, answer slams in with a stamp.
6. **Maps every 2 to 4 minutes**, always on "Look at this map".
7. **Captions burned in for the sketches** (speech bubbles); full SRT uploaded.
8. **Chapter 9: no photos of living people and no news imagery.** Typed quotes with dates, charts, stamps and the equal-width split screen. The strip "Facts as of 1 January 2027. This story is still developing." stays on screen for the whole chapter.
9. **Paintings made long after the event get their year on screen** (e.g. "Treaty of Ghent, painted 1914"; "Burning of Washington, engraving 1876").

## Palette

Usual parchment base. Accent **maple red `#C8102E`**, second accent **forest green `#2E5E3E`** for the border forest and Canada-side maps. US side of maps in ink navy `#1F3A5F`. Stamps in red; "REPORTEDLY" and "A STORY" tags in grey `#7A7266`. In ch. 9 both columns use the same neutral ink; no red on either side.

## Scene table

| ~Time | Anchor phrase | Shot type | On screen | Interrupt? |
|---|---|---|---|---|
| 0:00 | "Look at the car in your driveway." | object | A car silhouette; a piston icon ping-pongs across a dotted border, counter 1 → 8 | ★ hook |
| 0:10 | "the longest between any two countries" | map/object | The line from above; obelisk; "5,525 MI · 8,891 KM" stamps | ★ |
| 0:22 | "three hundred and twenty-eight thousand" | number | 328,000 counts up; tiny figures streaming both ways | |
| 0:28 | "the American president signed an order" | big | "31 DEC 2026" typed; 25% → 35% flips; "CARS · KEY PARTS" | ★ |
| 0:39 | "entirely unjustified" | quote | Typed quote, PM's name as text, pm.gc.ca tag | |
| 0:45 | "the biggest trade fight" | list | Three stamps: SECTION 338 · BOYCOTTS · "51ST STATE" | |
| 0:57 | "None of this is new." | title | 0.5 s silence; verbs drop: INVITE · INVADE · INVADE · BURN | ★ |
| 1:10 | "secret plans to invade each other" | doc | Two folders slide in from left and right, both stamped SECRET | ★ |
| 1:23 | "the friendliest border on the planet?" | question | Question in big type over the line | ★ |
| 1:36 | "stay to the end" | object | Three corner icons slide in: pig, folder, passport | |
| 1:53 | — | title | TITLE STING: THE ENTIRE HISTORY OF AMERICA VS CANADA | ★ |
| 2:01 | "there weren't thirteen" | card + map | Chapter card I; 1775 map of British North America, the colonies light up, then Quebec | ★ |
| 2:24 | "Articles of Confederation" | doc | Article XI typed; "Canada" underlined red | |
| 2:37 | "Canada could just walk in." | split | "OTHER COLONIES: 9 STATES MUST AGREE" vs "CANADA: AUTOMATIC" | ★ |
| 2:46 | "Look at this map." | map | Two arrows: Champlain → Montreal; Kennebec → Quebec City (Le Rouge 1777 map as base, PD) | ★ |
| 3:03 | "eating shoe leather" | sketch | Invented soldiers round a fire, a boot in a pot; DRAMATISED | ★ |
| 3:16 | "in a blizzard" | painting | Trumbull, Death of General Montgomery (painted 1786) with snow particles, slow push | ★ |
| 3:29 | "four hundred Americans" | number | US ~50 killed · 431 captured or missing vs British 5 killed | |
| 3:38 | "Benjamin Franklin" | painting | Franklin portrait (PD); "MONTREAL · 1776 · ACHIEVED LITTLE" | |
| 3:51 | "Loyalists" | map | Arrows north to the Maritimes and Ontario; "40,000–50,000" counter | ★ |
| 4:04 | "Thirty-seven years later" | card | Chapter card II | ★ |
| 4:26 | "forcing American sailors" | sketch | Invented sailor being hauled aboard; DRAMATISED | |
| 4:43 | "a mere matter of marching" | quote | Jefferson letter typed; "mere matter of marching" underlined | ★ |
| 4:56 | "It wasn't." | big | Hard cut, 0.4 s silence, "IT WASN'T." | ★ |
| 5:01 | "surrendered his whole army" | map + number | Detroit on the map; 2,188 · SURRENDERED stamp | |
| 5:18 | "Queenston Heights" | painting | Queenston Heights print (PD); 955 captured | |
| 5:31 | "Who burned the White House" | question | A / B / C with countdown; answer held | ★ |
| 5:44 | "York" | map | 1813 York harbour; flames animated on parliament | ★ |
| 6:02 | "the bill came due" | painting | 1814 print "The Taking of the City of Washington" (PD) | ★ |
| 6:11 | "So the answer is B." | photo | Answer B stamps; Munger's drawing of the burned Capitol (PD) | ★ |
| 6:24 | "a just retribution" | quote | Prevost quote typed | |
| 6:32 | "Treaty of Ghent" | painting | Forestier, Treaty of Ghent ("painted 1914") | |
| 6:41 | "Battle of New Orleans" | painting | Laclotte 1815 (PD); "2 WEEKS AFTER THE PEACE" | |
| 6:50 | "So who won?" | question | Poll card: USA · CANADA/BRITAIN · NOBODY; "comment below" arrow | ★ |
| 7:16 | "Laura Secord" | painting | Lorne Kidd Smith c.1920 painting (check US tag); ~30 KM walk line on a map | ★ |
| 7:38 | "started to disarm" | card + map | Chapter card III; Great Lakes, warship icons sink to 1 · 1 · 2 · 2 | ★ |
| 8:00 | "forty-ninth parallel" | map | Line draws itself west, "1818"; a ruler appears on "with a ruler" | ★ |
| 8:17 | "Aroostook War" | map | Maine/New Brunswick; "NO BATTLE DEATHS" stamp | |
| 8:30 | "Fifty-four forty or fight" | map | Oregon Country map (CC BY-SA, Kmusser); 54°40' line flashes, settles to 49° | ★ |
| 8:48 | "And then there was the pig." | sketch | Invented farmer, potato patch, pig; speech bubble; DRAMATISED | ★ |
| 9:05 | "four hundred and sixty-one" | number | 461 soldiers · 14 cannon vs ~70 guns, counters facing across a strait | ★ |
| 9:27 | "the only casualty was a pig" | quote | NPS quote; corner pig icon ticks | ★ |
| 9:36 | "Remember the line." | object | The line, 2 s hold | ★ |
| 9:40 | "partly exists because of the United States" | card | Chapter card IV | ★ |
| 9:53 | "Reciprocity Treaty" | list | TIMBER · GRAIN · FISH, each crossing the line; "1854–1866" | |
| 10:10 | "Fenian Brotherhood" | painting | 1870 Ridgeway lithograph (LoC, PD); map of the Niagara crossing | ★ |
| 10:28 | "Nine Canadians were killed" | number | 9 | |
| 10:41 | "first of July, 1867" | photo | Fathers of Confederation (1885 photo of the Harris painting, PD); "ORIGINAL LOST IN 1916 FIRE" tag | ★ |
| 10:54 | "Alaska" | map | Alaska turns navy; Canada squeezed; "$7.2 MILLION" | ★ |
| 11:07 | "two billion dollars" | split | "$2,000,000,000 OR CANADA" vs "AWARDED: $15.5 MILLION (1872)" | |
| 11:25 | "It was about tariffs." | card | Chapter card V | ★ |
| 11:38 | "THE OLD FLAG" | doc | Poster text typeset in 1891 style | ★ |
| 11:55 | "parting of the ways" | quote | Taft message typed; then letter with "only an adjunct" underlined | |
| 12:12 | "I hope to see the day" | quote | Champ Clark line typed, "AS COMMONLY QUOTED" grey tag; a flag icon climbs a map to the Pole | ★ |
| 12:30 | "threw out the prime minister" | number | Seat bars 132 vs 85; "RECIPROCITY: REJECTED" stamp | |
| 12:43 | "Alaska's border" | map | Panhandle line snaps in; "4–2" | ★ |
| 13:00 | "Subscribing is free" | subscribe | Subscribe card; the line flickers | ★ |
| 13:09 | "sounds like fiction" | card | Chapter card VI | ★ |
| 13:18 | "plan to invade the other first?" | question | USA · CANADA with countdown; CANADA stamps | ★ |
| 13:31 | "Buster" | map | Six red arrows into Seattle, Spokane, Portland, Great Falls, Minneapolis, Albany | ★ |
| 13:53 | "War Plan Red" | doc | Folder opens, "WAR PLAN RED · 1930 · DECLASSIFIED 1974"; Halifax circled on a map | ★ |
| 14:10 | "reportedly allowed the use of poison gas" | big | "REPORTEDLY" in grey; corner folder icon ticks | |
| 14:23 | "routine contingency planning" | object | Both folders go into one drawer, drawer shuts | |
| 14:32 | "America banned alcohol" | sketch | Night river, rowboat, crates marked FISH; DRAMATISED | ★ |
| 14:54 | "three quarters" | map | Detroit–Windsor; "~75%" by-one-estimate tag | |
| 15:03 | "Smoot–Hawley" | doc | 1930 tariff act title page (US government, PD) | |
| 15:11 | "Who hit back first?" | question | Countdown; "CANADA · MAY 1930 · 16 PRODUCTS" | ★ |
| 15:24 | "$1.5 billion" | meter/chart | Bar chart 1929 → 1931 → 1933 falling; "−71%" | ★ |
| 15:42 | "Remember that chart." | object | Chart shrinks into a corner thumbnail (it returns in ch. 9) | |
| 15:58 | "France had fallen" | card + map | Chapter card VII; Ogdensburg on the St. Lawrence; railway car icon | ★ |
| 16:21 | "built a highway" | photo | US Army Alaska Highway photos (PD); line racing north-west, day counter to ~8 months | ★ |
| 16:43 | "Devil's Brigade" | photo/big | US Army photo of the 1st Special Service Force (PD if found) or text card; "A CAPTURED GERMAN DIARY" tag | |
| 17:00 | "over the North Pole" | map | Polar projection; bomber arrows; NORAD rings | ★ |
| 17:22 | "tracks Santa" | object | Tiny sleigh blip on the radar; soft bell | ★ |
| 17:31 | "Avro Arrow" | big | Text card (no confirmed PD photo); "14,000+ JOBS · 1 DAY"; encyclopedia quote | |
| 17:53 | "Bomarc" | object | Missile silhouette, empty warhead slot, "1963: GOVERNMENT FALLS" | ★ |
| 18:10 | "Now, a story." | sketch | Rug with a muddy footprint, shaking coffee cup; DRAMATISED + "A WIDELY TOLD STORY" | ★ |
| 18:36 | "the Auto Pact" | map | Detroit–Windsor; a car skeleton crossing the Ambassador Bridge (CC BY-SA, Ken Lund) gaining parts | ★ |
| 19:02 | "a refuge from militarism" | quote | Typed quote; "50,000–125,000" counter | |
| 19:20 | "ten percent surcharge" | big | "+10%" stamp; "EXEMPTION? NO." | ★ |
| 19:33 | "White House tape" | object | Reel-to-reel; "19 MAY 1971"; bleep shown as ████ | |
| 19:46 | "revolutionaries in Iran" | map | Tehran on a world map, thin line from Ottawa | ★ |
| 19:59 | "hid in the homes" | sketch | Dinner table, six empty chairs filling, curtains drawn; DRAMATISED | ★ |
| 20:16 | "real Canadian passports" | object | Six passports fanned; "27 JAN 1980"; corner passport icon ticks | ★ |
| 20:30 | "thank-you signs" | montage | Hand-drawn thank-you banners and maple flags (illustrated, no photos) | |
| 20:43 | "an entire election about free trade" | number | Seats vs votes bar: 169/295 seats · ~52% votes against | ★ |
| 20:56 | "NAFTA" | map | Three flags join; "1989 → 1994" | |
| 21:04 | "softwood lumber" | split | US: "SUBSIDISED" vs CANADA: "NOT A SUBSIDY"; "$4 BILLION RETURNED (2006)" | ★ |
| 21:22 | "the eleventh of September" | map | Plane icons turning away from US airspace, landing across Canada; "200+ FLIGHTS · 33,000+ PEOPLE" | ★ |
| 21:39 | "Gander" | map/number | Newfoundland zoom; 38 planes; "~6,600 PEOPLE · TOWN UNDER 10,000" | |
| 21:52 | "Afghanistan" | number | "158"; then Iraq 2003 quote typed | |
| 22:10 | "Remember the line." | object | The line; a crew icon marks a monument; "8,000+ MARKERS" | ★ |
| 22:27 | "2018" | card | Chapter card IX; "Facts as of 1 January 2027" strip appears | ★ |
| 22:40 | "frankly insulting" | quote | Typed quote; "C$16.6 BILLION" | |
| 22:58 | "Governor" | quote | Typed posts with dates "(as president-elect)" | ★ |
| 23:20 | "stopped buying American" | object | Empty shelf; "−25.4% CANADIAN RETURN TRIPS FROM THE US (2025)" | ★ |
| 23:37 | "That will never… ever happen." | quote | Typed quote | |
| 23:50 | "Supreme Court" | list | Timeline of 2026: FEB court · JUL review · JUL/AUG Section 338 · SEP bans · 31 DEC order | ★ |
| 24:16 | "Section 338" | big | "1930 LAW · FIRST USE EVER"; the ch. 6 chart fades in behind | ★ |
| 24:34 | "You're at war when you get attacked." | quote | Typed quote; "C$27.6 BILLION" | |
| 24:47 | "thirty-five percent" | big | 25% → 35%, "WITHIN A WEEK OF NOTICE" | |
| 24:55 | "Here are both cases" | split | Equal width: THE US CASE · CANADA'S CASE; points added on cue, same count (5 each), same font | ★ |
| 25:48 | "the size of what's at stake" | number | $872.3B · 27 STATES · 62% OF US CRUDE IMPORTS | ★ |
| 26:01 | "back to the line" | timeline | The line carries 1775 → 2026, each date lighting up | ★ |
| 26:36 | "No." | big | One word, 1 s silence | ★ |
| 26:58 | "Will America and Canada make a deal" | question | YES · NO · NOT THIS YEAR; "comment below" | ★ |
| 27:11 | "Remember the line." | object | The line, 2 s hold | |
| 27:19 | "our film on the entire history of America and Cuba" | endscreen | Cuba film left, subscribe centre, Gold film right | |

Times above are estimates (runtime about 27 minutes). Re-time from `align.json`.

## YouTube interactive features

- **Chapters** in the description (from `canada_CHAPTERS.txt` after render).
- **Info cards** (YouTube Studio): at the 1930 tariff chart, link the Inflation film or Bubbles; at ch. 9's Section 338 line, a card to the Cuba film; at the close, the end-screen film.
- **Pinned comment** asks the closing question.
- **Community post** on upload day: poll "Who won the War of 1812?" (USA / Canada & Britain / Nobody).

## Clear-audio spec (same as Cuba)

1. Narrator Kokoro `am_michael` at 0.95; Voice B `bm_lewis`, Voice C `am_puck` at 0.88.
2. Voice chain in `generate.py`: high-pass 70 Hz, compressor 2.5:1, loudnorm −16 LUFS per segment; de-esser `deesser=i=0.4` if any "s" is sharp on headphones.
3. Music bed at **0.24** with sidechain ducking (ratio 8) and −4 dB at 2.4 kHz, so music sits 18 dB+ under the voice. Swell only on chapter cards and the planned silences.
4. Moods: ch. 1–2 period strings/drums (light, no battle stings), ch. 3 playful pizzicato for the pig, ch. 6 low suspense, ch. 7 warm brass, ch. 8 gentle piano, **ch. 9 calm neutral bed with no drums**, close warm and slow.
5. SFX (paper, stamp, coin, tick, whoosh, bell) at 0.8, never on a key word.
6. Final mix −14 LUFS integrated, true peak −1 dBTP, LRA ≤ 7 LU; run `ffmpeg-skill`'s YouTube check.
7. **Pronunciations for `voice/normalize.py`** (listen to these lines first):

| Word | Respelling for Kokoro |
|---|---|
| Quebec | kweh-BECK |
| Montreal | mun-tree-AWL |
| Aroostook | uh-ROO-stuk |
| Tecumseh | tuh-KUM-suh |
| Ghent | GENT (hard G) |
| Queenston | KWEENZ-tun |
| Fenian | FEE-nee-un |
| Ridgeway | RIDJ-way |
| Alverstone | AL-ver-stun |
| Ogdensburg | OG-denz-burg |
| Gander | GAN-der |
| Sheardown | SHEER-down |
| Tehran | teh-RAHN |
| Bomarc | BOH-mark |
| Avro | AV-roh |
| Laurier | LOR-ee-ay |
| Macdonald | mak-DON-uld |
| Carney | KAR-nee |
| Smoot–Hawley | SMOOT HAW-lee |
| CUSMA | KUZ-muh |
| USMCA | say as letters U-S-M-C-A |
| Kahnawake (fact list only) | gah-nah-WAH-gay |
| Détroit/Detroit | dee-TROYT |

8. **Listening check:** cold open, the pig sketch and chapter 9 on phone speakers and headphones before the full render.
