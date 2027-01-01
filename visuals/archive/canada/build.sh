#!/usr/bin/env bash
# canada/shots.js = drawings + shot list, in one file (the renderer, refs.mjs and credits.py read only shots.js)
cd "$(dirname "$0")" && cat lib.js lib2.js shots_list.js > shots.js && node --check shots.js && echo "canada/shots.js built"
