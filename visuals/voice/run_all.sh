#!/usr/bin/env bash
# Generate every voice file for both videos (skips unchanged ones).
set -euo pipefail
cd "$(dirname "$0")"
for v in gold bubbles; do python3 -I generate.py ../archive/$v/RECORDING_SHEET.md out/$v; done
