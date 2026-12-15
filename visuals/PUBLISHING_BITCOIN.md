# Publishing pack: Bitcoin (video 5)

Final file: `archive/out/final/bitcoin.mp4` (34 min, 1080p, −14 LUFS). Captions: `archive/out/final/bitcoin.srt`.
**Turn on comment moderation** (Studio → Settings → Community → "Hold potentially inappropriate comments", and block the words "DM me", "whatsapp", "telegram", "invest with", "recovery"). Crypto videos attract scam replies.
Altered or synthetic content: **No** (narration is text-to-speech of our own script; the sketches are labelled "dramatised"; no real person is shown saying anything they didn't say).

## 1. Title and thumbnail

| | Title | Thumbnail | File |
|---|---|---|---|
| **A (recommended)** | The ENTIRE History of BITCOIN (and Every Crypto Crash) | **$477M PIZZA**: the 2010 pizza plaque | `archive/out/thumbs/bitcoin_A.jpg` |
| B (A/B test) | Every Bitcoin Crash Since 2010, Explained in 34 Minutes | **AGAIN?** with the −93 / −85 / −84 / −77% bars | `archive/out/thumbs/bitcoin_B.jpg` |

- **Upload day:** the pizza figure is 10,000 × bitcoin's price that day. Re-make the thumbnail with that day's price:
  `BTC_PRICE=47700 python3 -I archive/thumbs.py bitcoin_a` (replace 47700 with that day's price).
  The video itself says "$47,700 on 12 December 2026", so it stays true whatever happens later.
- No exchange logos, no coin logos used as branding, no faces of living people.

## 2. Description

Searches: *history of bitcoin*, *bitcoin crash explained*, *bitcoin pizza*

```
The entire history of bitcoin, from a message hidden in its first block to the crash of 2026.
Bitcoin crash explained: the $41 pizza, Silk Road, Mt. Gox, the 2017 mania, El Salvador, Terra/Luna, FTX, the ETFs and every fall of more than three-quarters.

This is an educational history, not financial advice. Nothing here predicts what bitcoin will do, and nothing here is a recommendation to buy or sell anything.
Nobody from this channel will ever message you about investing. Anyone who does is a scammer.

CHAPTERS
0:00 The $477 Million Pizza
1:47 A Message in the First Block
6:01 The Pizza
9:13 The Dark Market
12:49 The Card-Game Exchange
16:09 Everyone's Talking About It
19:26 Countries Join In
23:08 The Year It All Broke
26:43 Wall Street Moves In
29:27 The Fall of 2026
32:14 The Coins That Never Moved
33:36 What Happens Next

Sources: see the pinned comment.
Image credits: (paste archive/out/final/bitcoin_CREDITS.txt)
Music: (paste archive/out/final/bitcoin_MUSIC_CREDITS.txt)
```

**Tags:** history of bitcoin, bitcoin crash explained, bitcoin pizza day, laszlo hanyecz, satoshi nakamoto, silk road, mt gox, ftx collapse, terra luna crash, el salvador bitcoin, bitcoin etf, bitcoin halving, crypto crash 2026, money history, bitcoin documentary

**Pinned comment:** "Currency, bubble, or digital gold? One word. (Not advice, just curious.)"
Pin a second line with the main sources: the white paper, the Bitcoin Talk pizza thread, US v. Ulbricht, the Mt. Gox trustee, US v. Bankman-Fried, the SEC ETF approval of 10 January 2024, Executive Order of 6 March 2025. The full list is in `series/BITCOIN_FACT_CHECK.md`.

**End screen:** points to the Bubbles video (the narration ends on "Which stage is bitcoin in?").

## 3. Shorts (banked: the 40% rule allows about one per long video)

| # | Span in the film | New first line | On-screen text (first 2 s) | Ends on / loop |
|---|---|---|---|---|
| ★ X1 | 6:57–8:45 trimmed to ~50 s (the forum post → the trade → "Someone had to start it") | "In 2010, a man paid 10,000 bitcoin for two pizzas. Today that's about $477 million. Does he regret it?" | TWO PIZZAS · 10,000 BTC | "Someone had to start it." Answers the opening question |
| X2 | 12:52–13:30 (the Mt. Gox name and the card-game origin) | "The biggest bitcoin exchange in the world started as a website for trading fantasy cards. Really." | MAGIC: THE GATHERING? | "…until it wasn't." |
| X3 | 24:48–25:30 (FTX: Super Bowl ad → the run → "And it isn't there") | "In 2022, a crypto exchange had a Super Bowl ad and its name on an arena. Three days later, it was gone. How?" | $8 BILLION MISSING | "And it isn't there." |
| X4 | 31:18–31:54 (every fall of more than three-quarters) | "Bitcoin has lost more than three-quarters of its value four times. Here's every one." | −93% −85% −84% −77% | "Is this time different? Nobody knows." |

Each Short: the hook line, then the span, with a vertical crop of the centre. The pizza counter and kinetic text are centred, so nothing important is lost. The X1 hook figure is recalculated on upload day, like the thumbnail.

## 4. Gate

Your call: title/thumbnail A or B, and whether X1 is the one Short.
