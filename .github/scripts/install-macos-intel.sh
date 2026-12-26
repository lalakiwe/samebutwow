#!/usr/bin/env bash
# Homebrew lacks Intel bottles for these tools. Verify pinned release assets
# before unpacking them into the job's temporary directory.
set -euo pipefail
bin=$(mktemp -d "$RUNNER_TEMP/shotflow-tools.XXXXXX")
cd "$bin"
download() {
  curl -fsSL --connect-timeout 10 --max-time 45 --retry 1 -o "$1" "$2"
}
for tool in ffmpeg ffprobe; do
  download "$tool.tgz" "https://registry.npmjs.org/@seankit/$tool-darwin-x64/-/$tool-darwin-x64-9.0.2.tgz"
done
shasum -a 256 -c - <<'CHECKSUMS'
5a725a07553bed84e9bdc96ccefd2874499f78d243a7e722cf3278ac36cd6448  ffmpeg.tgz
d8b524bd80e0fadf258873df5b91ae2f258112eb8d214066f41a66364f90afd0  ffprobe.tgz
CHECKSUMS
for tool in ffmpeg ffprobe; do
  tar -xzf "$tool.tgz" --strip-components=2 "package/bin/$tool"
done
chmod +x ffmpeg ffprobe

if [[ ${1:-} == --shellcheck ]]; then
  download shellcheck.tar.gz https://github.com/koalaman/shellcheck/releases/download/v0.12.0/shellcheck-v0.12.0.darwin.x86_64.tar.gz
  echo '5d7d970bb3b1f4bbc085bb832931732628969873df9e13678cd0204ab540fc65  shellcheck.tar.gz' | shasum -a 256 -c -
  tar -xzf shellcheck.tar.gz --strip-components=1 shellcheck-v0.12.0/shellcheck
fi
echo "$bin" >> "$GITHUB_PATH"
