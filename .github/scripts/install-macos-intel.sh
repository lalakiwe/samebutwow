#!/usr/bin/env bash
# Homebrew lacks Intel bottles for these tools. Verify pinned release assets
# before unpacking them into the job's temporary directory.
set -euo pipefail
bin=$(mktemp -d "$RUNNER_TEMP/samebutwow-tools.XXXXXX")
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
  # The Intel wheel contains the standalone ShellCheck 0.12.0 executable.
  download shellcheck.whl https://files.pythonhosted.org/packages/b6/33/75943c04acf30992ac4625504c1b418298b10fbcf8db2a96ac8156b00403/shellcheck_py-0.12.0.1-py2.py3-none-macosx_10_13_x86_64.whl
  echo 'ba81508debf530849fbfdf0abb97490ca42a5a88b4bb46372dd38f1079096be5  shellcheck.whl' | shasum -a 256 -c -
  unzip -p shellcheck.whl '*/scripts/shellcheck' > shellcheck
  chmod +x shellcheck
fi
echo "$bin" >> "$GITHUB_PATH"
