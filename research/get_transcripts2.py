import pathlib, time
src = pathlib.Path("get_transcripts.py").read_text(encoding="utf-8")
exec(src.split("out = pathlib.Path")[0])

VIDEOS = {
    "HIT_ethos_dutch_539k":            "II3GGCL4VMU",
    "HIT_ethos_vikings_300k":          "6uefVelF9sI",
    "FLOP_ethos_ottoman_4.6k":         "4DoM4tFF3ko",
    "FLOP_ethos_britain_america_2k":   "C1fzQCHOolY",
    "FLOP_ethos_mussolini_5.4k":       "Y06rv1jKKSk",
    "HIT_ziro_french_rev_356k":        "1lRrX2j6qzU",
    "HIT_ziro_japan_274k":             "XFAucIsuvCY",
    "FLOP_ziro_mossad_3.9k":           "27jiq9-SByk",
    "FLOP_ziro_indonesia_3.7k":        "3TgVKrcuSS0",
    "FLOP_ziro_russia_design_3.7k":    "zhQ40w5Kql8",
    "FLOP_ziro_singapore_13k":         "OwvHEXjmJ8g",
    "FLOP_ziro_haiti_5.7k":            "HKJM_cyzXpY",
    "HIT_entirewar_korea_367k":        "Kl6j9ECLSEQ",
    "FLOP_entirewar_stalingrad_2.2k":  "x4JpljQfLYk",
    "FLOP_entirewar_italy_4.1k":       "PwdA5pWGyuQ",
    "HIT_depth_leopardseal_1.7M":      "UhsSo7V4an0",
    "FLOP_depth_walrus_41k":           "qhwVlylmcrQ",
    "FLOP_suitcase_nato_1.5k":         "HaRE80_925o",
}
out = pathlib.Path("transcripts2"); out.mkdir(exist_ok=True)
for name, vid in VIDEOS.items():
    try:
        lang, lines = fetch(vid)
        (out / f"{name}.txt").write_text(f"https://youtu.be/{vid}  [{lang}]\n" + "\n".join(lines), encoding="utf-8")
        print(f"OK   {name}  ({len(lines)} lines)")
    except Exception as e:
        print(f"FAIL {name}: {type(e).__name__}: {str(e)[:150]}")
    time.sleep(2)
print(f"\nDone. Upload the files in: {out.resolve()}")
