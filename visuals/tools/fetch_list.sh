#!/bin/bash
# usage: fetch_list.sh <list> <outdir>   (skips files already present)
while IFS='|' read -r slug title; do
  [ -z "$slug" ] && continue
  ls "$2/$slug".* >/dev/null 2>&1 && { echo "have $slug"; continue; }
  python3 /home/user/visuals/tools/commons.py get "$title" "$2" "$slug" 1920 2>&1 | tail -1
  sleep ${PAUSE:-12}
done < "$1"
