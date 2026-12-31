#!/usr/bin/env bash
# Renders #20 (same beats.json + scene.js) across 4 distinct STYLE_KITS and stitches
# a 0.5s × 4 rapid flash hook + 4 × 12s style showcases into one 50-second 16:9 MP4.
set -euo pipefail

OUT_DIR="${1:-/tmp/sbw-four-styles}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
STYLES=("riso" "cyanotype-blueprint" "pencil-watercolour" "chalkboard")

mkdir -p "$OUT_DIR"
for style in "${STYLES[@]}"; do
  node "$REPO_ROOT/bin/samebutwow.mjs" style-gallery \
    --render \
    --from-spec "$SCRIPT_DIR/beats.json" \
    --scene "$SCRIPT_DIR/scene.js" \
    --style "$style" \
    --aspect 16:9 \
    --out "$OUT_DIR/$style" \
    --no-tts
done

# 0.5s × 4 flash hook + 4 × 12s full segments = 50.0s
LIST="$OUT_DIR/concat.txt"
: > "$LIST"
for style in "${STYLES[@]}"; do
  ffmpeg -y -loglevel error -ss 0.6 -t 0.5 -i "$OUT_DIR/$style/out/final.mp4" \
    -vf "scale=1280:720,fps=24" -c:v libx264 -crf 24 -pix_fmt yuv420p -an "$OUT_DIR/hook-$style.mp4"
  printf "file '%s'\n" "$OUT_DIR/hook-$style.mp4" >> "$LIST"
done
for style in "${STYLES[@]}"; do
  ffmpeg -y -loglevel error -i "$OUT_DIR/$style/out/final.mp4" \
    -vf "scale=1280:720,fps=24" -c:v libx264 -crf 24 -pix_fmt yuv420p -an "$OUT_DIR/seg-$style.mp4"
  printf "file '%s'\n" "$OUT_DIR/seg-$style.mp4" >> "$LIST"
done

ffmpeg -y -loglevel error -f concat -safe 0 -i "$LIST" -c copy -movflags +faststart "$OUT_DIR/four-styles-50s.mp4"
echo "Built: $OUT_DIR/four-styles-50s.mp4"
