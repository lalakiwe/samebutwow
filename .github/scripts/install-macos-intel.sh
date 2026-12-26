#!/usr/bin/env bash
# Homebrew lacks Intel bottles for these tools. Verify pinned release assets
# before unpacking them into the job's temporary directory.
set -euo pipefail
bin=$(mktemp -d "$RUNNER_TEMP/shotflow-tools.XXXXXX")
cd "$bin"
for tool in ffmpeg ffprobe; do
  curl -fsSL --retry 3 -o "$tool.gz" "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/$tool-darwin-x64.gz"
done
shasum -a 256 -c - <<'CHECKSUMS'
929b375c1182d956c51f7ac25e0b2b0411fb01f6f407aa15c9758efeb4242106  ffmpeg.gz
d4da574d6e2e197bd259b47d69cf262df9e312af24ad960444f6d806d3d4c186  ffprobe.gz
CHECKSUMS
gunzip ffmpeg.gz ffprobe.gz
chmod +x ffmpeg ffprobe

if [[ ${1:-} == --shellcheck ]]; then
  curl -fsSL --retry 3 -o shellcheck.tar.gz https://github.com/koalaman/shellcheck/releases/download/v0.12.0/shellcheck-v0.12.0.darwin.x86_64.tar.gz
  echo '5d7d970bb3b1f4bbc085bb832931732628969873df9e13678cd0204ab540fc65  shellcheck.tar.gz' | shasum -a 256 -c -
  tar -xzf shellcheck.tar.gz --strip-components=1 shellcheck-v0.12.0/shellcheck
fi
echo "$bin" >> "$GITHUB_PATH"
