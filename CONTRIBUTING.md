# Contributing to SameButWow

Start with the [installation steps](README.md#install) and [platform requirements](docs/advanced.md#requirements-by-mode). Run commands from the repository root with Node.js 20 or later. Install Chrome or Chromium, FFmpeg with ffprobe and libx264, Git and Python 3. On Windows, run the Bash scripts in Git Bash or WSL2.

```sh
npm ci
npx playwright-core install ffmpeg
node bin/samebutwow.mjs doctor
npm run lint
npm run test:fast
```

The recording tests use the browser capture binary installed by the second command. The fast suite checks the CLI, installer, documentation and rendering helpers. For real media tests, run `npm run test:e2e` or select `npm run test:e2e:render` or `npm run test:e2e:media`. Run `npm test` for the combined suite. Check the skip count for features unavailable on the machine. With Blender installed, `npm run test:blender` enables the full 3D renders.

For skill changes, keep shared decisions in [SKILL.md](SKILL.md) and workflow details in [references/](references/). Test a copy in a fresh home directory so the installer leaves your own skills alone.

```bash
sandbox=$(mktemp -d)
HOME="$sandbox" bash scripts/install_agents.sh --agents codex
skill="$sandbox/.codex/skills/samebutwow"
node "$skill/bin/samebutwow.mjs" render "$skill/examples/focus" --no-tts
node "$skill/bin/samebutwow.mjs" check "$skill/examples/focus/out/final.mp4" --silent-ok
```

The expected result is an eight-second 1920×1080 video at 24 fps and a passing check. The sample stays in the temporary folder.

In a pull request, link the issue, describe the user-visible change, list the tests and any skips, and include a representative frame or contact sheet for visual changes. Keep the English and Traditional Chinese instructions in sync. Exclude generated builds, personal media and credentials.
