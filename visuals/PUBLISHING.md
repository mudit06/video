# Publishing pack: Gold and Bubbles

Built with the youtube-agent-skill rules (yt-script, yt-package, yt-seo, yt-chapters, yt-shorts, yt-retention).
The scores come from the skill's own scorers. As the skill itself says, a score is a reason to look again, not a promise.

## 1. Hooks: already written into both scripts

| Video | New first line (cold open) | Hook score |
|---|---|---|
| Gold | "Keep your gold in 1933 America, and you risk ten years in prison. Why does every government want it?" | 70, up from 34 |
| Bubbles | "You could have lost eighty-nine percent of your savings in 1929. Every bubble since 1637 has followed the same five stages. So where is AI right now?" | 65, up from about 35 |

- Both hooks have matching opening shots:
  - Gold: a "10 YEARS IN PRISON" card with the 1907 double eagle coin, an ILLEGAL stamp and the question on screen.
  - Bubbles: a Dow chart that falls to −89%, the five-stage meter filling, and "So where is AI right now?".
- The recording sheets were regenerated to include the new lines.
- Retention: there is no channel intro or "welcome back" before the hook, and the first 30 s hold no static shot longer than about 8 s. I split two long holds: the 1933 order in Gold and the pension ticker in Bubbles.

## 2. Title and thumbnail: one unit, two options each

Thumbnail rules: at most 3 words, none of them repeated from the title, and an old image with one face or object, very large.

| | Title | Thumbnail words | Thumbnail image | Score |
|---|---|---|---|---|
| **Gold A (recommended)** | 1933: The Year America Banned Gold | HAND IT OVER | The 1907 $20 gold coin, with a red "ORDER 6102" stamp | 100 |
| Gold B (A/B test) | The ENTIRE History of GOLD in 34 Minutes | RICHEST MAN EVER? | Mansa Musa, holding his nugget, from the Catalan Atlas | 100 |
| **Bubbles A (recommended)** | 400 Years of Bubbles: Is AI Next? | STAGE FOUR? | The five-stage meter with the needle on 4, next to a flamed tulip (Marrel) | 100 |
| Bubbles B (A/B test) | Is AI a Bubble? 400 Years of Crashes Explained | NOBODY BID | Brueghel's "Satire on Tulip Mania" (monkeys trading tulips) | 98 (subject may be cut off on mobile) |

- Finished Gold thumbnails: `archive/out/thumbs/gold_A.jpg` and `gold_B.jpg` (1280×720, built by `archive/thumbs.py`). Bubbles thumbnails: `bubbles_A.jpg` and `bubbles_B.jpg` in the same folder.
- Use YouTube's built-in "Test & Compare" to try A against B.
- "34 Minutes" matches the final runtime (33 min 54 s).

## 3. Descriptions

The first two lines contain the three target searches.

**Gold.** Searches: *history of gold*, *why is gold valuable*, *gold standard explained*

```
The history of gold, from the first coins in Lydia to the 2026 crash, and why every government wants to control it.
Why is gold valuable? Gold standard explained: Croesus, Mansa Musa, Newton, Executive Order 6102 and Nixon 1971.

This is an educational history, not financial advice.

CHAPTERS
(paste gold/CHAPTERS.txt. The final timings are produced automatically after your audio is aligned.)

Image credits: (paste out/final/gold_CREDITS.txt)
Music: (paste out/final/gold_MUSIC_CREDITS.txt)
```

**Bubbles.** Searches: *is AI a bubble*, *history of stock market bubbles*, *tulip mania explained*

```
Is AI a bubble? A history of stock market bubbles in 33 minutes: tulip mania explained, John Law, the South Sea Bubble,
railway mania, 1929, the Poseidon nickel rush, Japan's 1980s bubble and the dot-com crash, and the five stages they all share.

This is an educational history, not financial advice. Nothing here predicts what any market will do.

CHAPTERS
(paste bubbles/CHAPTERS.txt)

Image credits: (paste out/final/bubbles_CREDITS.txt)
Music: (paste out/final/bubbles_MUSIC_CREDITS.txt)
```

**Tags (about 15 each)**
- Gold: history of gold, why is gold valuable, gold standard explained, executive order 6102, gold confiscation 1933, mansa musa, croesus, isaac newton royal mint, nixon shock 1971, bretton woods, california gold rush, gold price history, money history, economic history documentary, gold documentary
- Bubbles: is ai a bubble, stock market bubbles history, tulip mania explained, south sea bubble, john law mississippi bubble, railway mania, 1929 crash, poseidon bubble, japan asset bubble, dot com bubble, pets.com, five stages of a bubble, ai stocks, financial history documentary, bubble documentary

**Chapters**
- The first chapter should say what it is about, not "Intro": use "0:00 Why Governments Fear Gold" for Gold and "0:00 Is AI a Bubble?" for Bubbles.
- Every chapter is at least 10 s long; Gold has 15 chapters and Bubbles has 14.

**Pinned comment**
- Gold: "Which surprised you more: Newton running the Mint, or the 1933 gold ban?"
- Bubbles: "Which stage do you think AI is in right now? 1–5. (Not advice, just curious.)"

**End screen**: Gold points to Bubbles (the narration now ends on the 1637 tulip bulb), and Bubbles points to Gold.

## 4. Shorts: 10 written, release them slowly

Your rule is that no more than 40% of uploads are Shorts. With 2 long videos that means 1 Short now and about 1 more for each further long video. The two marked ★ should go first; the rest are banked for the Bitcoin and Inflation launches.

Each Short follows the same pattern:
- A new first spoken line, because the viewer has no context.
- Text on screen for the first 2 s, using different words from the spoken line.
- The same audio and visuals as the long video for the chosen span.
- A last line that loops back to the first.
- A vertical crop of the centre of the 16:9 frame. The puppets and kinetic text are centred, so nothing important is lost.

| # | Span in the film | New first line (score) | On-screen text (first 2 s) | Ends on / loop |
|---|---|---|---|---|
| ★ G5 | 22:05–22:56 (1933 ban, without the Roosevelt intro) | "Keep your gold coins in 1933 America, and you could face ten years in prison. Why?" (57) | EXECUTIVE ORDER 6102 | "…and ended up facing prison." Loops back to "prison" |
| G2 | 12:39–13:20 (Atahualpa's ransom room) | "Would you fill a room with gold to save your life? In 1532, one emperor tried. Did it work?" (55) | 22 FT × 17 FT | "…execute him anyway." |
| G3 | 15:01–15:46 (Newton the detective) | "You know Newton for gravity. In 1699 he sent a counterfeiter to the gallows. Why?" (56) | NEWTON, UNDERCOVER | "…hanged in 1699." |
| G4 | 17:40–18:29 (Sam Brannan's shovels) | "You don't have to dig to get rich in a gold rush. In 1848, one man proved it. How?" (55) | SELL THE SHOVELS | "…without digging at all." |
| G1 | 10:47–11:16 (Mansa Musa in Cairo) | "You could crash the price of gold just by giving it away. In 1324, one king did. How?" (54) | ONE KING. ONE TRIP. | "…twelve years on." |
| ★ B2 | 12:09–12:52 (Newton in the South Sea Bubble; ends on "Probably not his… It isn't stupidity…") | "Think you're too smart for a bubble? In 1720, Isaac Newton lost a fortune in one. How?" (68) | £20,000 GONE | "It isn't stupidity that drives a bubble…" Answers "too smart?" |
| B5 | 9:04–9:40 (John Law runs France) | "Would you hand your country's money to a convicted murderer? In 1720, France did. Why?" (58) | 1720 · FRANCE | "…fled France in disguise." |
| B4 | 18:27–19:11 (1929 margin and Irving Fisher) | "In 1929, your waiter was buying stocks with borrowed money. Then the Dow fell 89%. Why?" (58) | TAXI DRIVERS. WAITERS. | "This time is different." Add a −89% card at the end |
| B3 | 5:35–6:15 (tulip myths) | "In 1637, you could trade a house for one tulip bulb. Then nobody bid. What happened?" (57) | THE ONION MYTH | "The legend is much bigger than the crash." |
| B1 | 27:09–27:41 (Pets.com sketch) | "Would you buy shares in a company with zero profit? In 2000, millions of people did. Why?" (55) | NO PROFIT. NO PROBLEM? | "…it was shutting down." |

Each Short is the hook line plus 28–47 s of the span, so every one runs 34–53 s. All the timecodes above are estimates; they shift slightly once your real audio is aligned.

## 5. Gate

Ship it, or change it? The titles, thumbnail words and the first Short to release are your call.
