#!/usr/bin/env bash
# Homebrew lacks Intel bottles for these tools. Verify pinned release assets
# before unpacking them into the job's temporary directory.
set -euo pipefail
bin=$(mktemp -d "$RUNNER_TEMP/shotflow-tools.XXXXXX")
cd "$bin"
curl -fsSL --retry 3 --parallel \
  -o ffmpeg.zip https://evermeet.cx/ffmpeg/ffmpeg-9.1.zip \
  -o ffprobe.zip https://evermeet.cx/ffmpeg/ffprobe-9.1.zip
shasum -a 256 -c - <<'CHECKSUMS'
9962f7b3c01af9ac89673c91df9ef998343a280ac0857c295e2d2a301820598a  ffmpeg.zip
fe81b028c213d6387a5c6b315692b3ceddcd31eb6dae55bbcae257a862573918  ffprobe.zip
CHECKSUMS
unzip -q ffmpeg.zip ffmpeg
unzip -q ffprobe.zip ffprobe
chmod +x ffmpeg ffprobe

if [[ ${1:-} == --shellcheck ]]; then
  curl -fsSL --retry 3 -o shellcheck.tar.gz https://github.com/koalaman/shellcheck/releases/download/v0.12.0/shellcheck-v0.12.0.darwin.x86_64.tar.gz
  echo '5d7d970bb3b1f4bbc085bb832931732628969873df9e13678cd0204ab540fc65  shellcheck.tar.gz' | shasum -a 256 -c -
  tar -xzf shellcheck.tar.gz --strip-components=1 shellcheck-v0.12.0/shellcheck
fi
echo "$bin" >> "$GITHUB_PATH"
