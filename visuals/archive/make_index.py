"""Index every asset, layer set and puppet so the film page can preload by reference."""
import json, pathlib
A = pathlib.Path(__file__).parent; idx = {"files": {}, "layers": {}, "puppets": {}}
for vid in ("gold", "bubbles", "bitcoin", "inflation", "canada"):
    for f in sorted((A / "assets" / vid).glob("*")):
        if f.suffix in (".jpg", ".png") and not f.name.startswith("_"): idx["files"][f"{vid}/{f.stem}"] = f"assets/{vid}/{f.name}"
for f in sorted((A / "layers").glob("*_fg.png")): idx["layers"][f.name[:-7]] = True
for f in sorted((A / "puppets").glob("*.json")): idx["puppets"][f.stem] = json.loads(f.read_text())
(A / "index.json").write_text(json.dumps(idx, indent=0))
print(len(idx["files"]), "files,", len(idx["layers"]), "layer sets,", len(idx["puppets"]), "puppets")
