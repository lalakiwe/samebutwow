# Privacy Policy

SameButWow runs locally on your machine using FFmpeg, headless Chrome (via `playwright-core`), and optional local Python tools. This document explains what stays on your machine, what can leave it, how long files are kept, and how voice and waitlist data are handled.

## What stays local

- **Project files & media**: Scripts, storyboards, `video.json`, local images/clips, generated HTML previews, rendered MP4/GIF/MOV files, and QC reports are written only to your local project/output directories.
- **No built-in telemetry**: The CLI (`bin/samebutwow.mjs`) and rendering engine (`engine/`) do not send analytics, crash reports, or usage metrics to any SameButWow server.
- **Local TTS & offline mode**: Running `samebutwow render <dir> --offline` (or selecting a local `piper` voice or `--no-tts`) keeps narration synthesis and frame rendering on your machine.
- **Local caches**:
  - `~/.samebutwow-cache/piper` (or `$SAMEBUTWOW_PIPER_DIR`) — downloaded Piper `.onnx` / `.onnx.json` voice models.
  - `~/.samebutwow-cache/fonts` (or `$SAMEBUTWOW_FONT_CACHE`) — cached `.woff2` / `.ttf` font files used inline when rendering.
  - `~/.samebutwow-cache/bin` (or `$SAMEBUTWOW_CACHE_DIR/bin`) — compiled local Swift helpers on macOS (`render_ffmpeg.sh`).
  - `<project>/.samebutwow_cache/tts` — synthesized narration audio and metadata reused across renders when text, voice, and pace are unchanged.

## Declared external services

The table below lists every external network interaction implemented in this repository. A docs test (`test/docs-trust.test.mjs`) checks that this table stays in sync with actual source references.

| Command / Feature | External Service / Destination | Data Sent | Opt-Out / Local Alternative |
|---|---|---|---|
| `render`, `tts`, `narrate`, `style-gallery --render`, `blender init` (default voice) | `edge-tts` (Microsoft online speech service, unofficial endpoint) | Narration text, voice ID, and speaking rate | Pass `--offline`, `--voice <piper-model>`, or `--no-tts` |
| `render` with `"googleFonts"` in `video.json` | Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) | Standard HTTPS font stylesheet and font-file requests from headless Chrome | Pass `--offline` or place `.woff2`/`.ttf` files in `~/.samebutwow-cache/fonts` |
| `samebutwow capture <url>` | Requested `<url>` | Standard HTTPS request from headless Chrome (viewport `1440×900`, `deviceScaleFactor: 2`) | Only pass URLs you intend to load |
| `samebutwow record <url>` | Requested `<url>` | Standard HTTPS request plus any configured `steps` (`click`, `fill`, `scroll`) | Only pass URLs and steps you intend to run |
| `scripts/analyze_ref_video.py <url>` | Requested `<url>` via `yt-dlp` | Standard media/caption download request for the source URL | Pass a local video file path instead of a URL |
| `samebutwow voices install <name>`, `scripts/setup.sh` | Hugging Face (`piper.download_voices`) | Model download request (~110 MB) | Place `<name>.onnx` and `<name>.onnx.json` in `~/.samebutwow-cache/piper` manually |
| `scripts/setup.sh`, `npm install` | Homebrew (`brew.sh`), Linux `apt-get`, PyPI (`pip`), npm, Playwright browser/FFmpeg CDN | Package and binary installation requests | Install dependencies manually or offline |
| Website Cloud Beta waitlist (`website/public/cloud-waitlist.js`) | Google Sheets Apps Script Web App (`script.google.com`) | Optional waitlist form fields (`email`, `use_case`, optional `use_case_other`, optional `billing_pref`, `lang`, `source`, `trial_exports_offered`); `GET` fetches aggregate count only | Separate from the local CLI; only sent when you submit or view the hosted website |

> **AI agent hosts**: If you invoke SameButWow through an external AI agent platform (Claude Code, Codex, Cursor, Gemini/Antigravity, Agensi), that platform handles your prompts, attached files, and any hosted media-generation tools under its own privacy policy.

## Voice-data handling

- **Text-to-speech (`edge-tts`)**: The default online narration voice sends narration **text** to Microsoft's speech service via `edge-tts` (an unofficial endpoint; review its terms before commercial use). The CLI prints a `Note:` whenever `edge-tts` is used.
- **Local TTS (`piper` / macOS `say`)**: Narration text never leaves your machine.
- **Personal voice profiles**: This open-source repository does **not** implement personal voice enrollment, cloning, or microphone recording. Any future voice-profile feature is deferred out of this repository (`SEC-17`).

## Retention & deletion

SameButWow does not operate a backend database for local CLI runs. Delete local data at any time by removing:

- Your project output folder (including `<project>/.samebutwow_cache/tts`).
- The shared cache folder (`~/.samebutwow-cache`).

For the optional hosted website Cloud Beta waitlist (`samebutwow-site.samebutwow.workers.dev`), entries are stored in the project owner's Google Sheet (`Waitlist` tab) solely to gauge demand and send beta invites. To request deletion of your waitlist email, contact `lalakiwe@gmail.com`.
