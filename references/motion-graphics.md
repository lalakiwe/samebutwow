# Motion Graphics (Mode 1B)

  - `samebutwow init <dir> --format product-launch|narrated-explainer|vertical-short --look midnight|studio|editorial|blueprint --size 16:9|9:16|4:5|1:1 --lang en|zh-TW`
  - `samebutwow capture <url> --out <dir>` (captures website hero screenshot, palette, fonts, and headings)
  - `samebutwow record <url> --out <dir> [--steps steps.json] [--duration 6]` (records browser walkthrough with animated cursor to MP4)
  - `samebutwow render <dir> [--format mp4|gif|mov] [--transparent]` (narration by the default neural voice, see **Narration Voice Policy**; + Playwright headless Chromium frame-by-frame rendering + runtime Lucide/Rough.js/KaTeX/SFX assets + DOM overflow check + FFmpeg muxing + BGM ducking → `out/final.mp4`, `out/subtitles.srt`, `out/cover.png`)

- **Mode 1B (SameButWow Native Slide Engine)**:
  1. Initialize project: `node bin/samebutwow.mjs init <dir> --format <product-launch|narrated-explainer|vertical-short> --look <midnight|studio|editorial|blueprint> --size <16:9|9:16|4:5|1:1> --lang <en|zh-TW>`.
  2. Populate `video.json` and `scenes.json` (every key the engine reads is listed in **Mode 1B Project Reference** below; do not read the engine source to find them). Put a `triggerWord` on each bullet/code line/card so elements appear when the voice reaches that word.
  3. **Interactive HTML Preview-First Gate**: Before rendering MP4, generate interactive HTML previews (`node bin/samebutwow.mjs preview-look <dir>` and `node bin/samebutwow.mjs storyboard <dir>`), share clickable `file://` links for user review, and **wait for explicit user confirmation before rendering `final.mp4`** (unless the user explicitly requested direct MP4 output).
  4. Render (after confirmation): `node bin/samebutwow.mjs render <dir>` (or `--format gif` / `--format mov --transparent`) → outputs `out/final.mp4`, `out/subtitles.srt`, `out/cover.png` (and flags any DOM layout overflow warnings).
  5. **Mandatory QC Loop**: Run `node bin/samebutwow.mjs check <dir>/out/final.mp4 --json --contact-sheet <dir>/out/sheet.jpg`, inspect any flagged black/freeze/loudness/overflow issues, fix `scenes.json`, and re-render until `passed: true`.

## Mode 1B Project Reference (`video.json` and `scenes.json`)

**`video.json`** (one object): `title`, `look` (`midnight` | `studio` | `editorial` | `blueprint`), `size` (`16:9` | `9:16` | `4:5` | `1:1`), `fps` (default 30), `voice` (see **Narration Voice Policy**), `pace` (default 1.0; lower is slower), `captions` (the narration line being spoken, burned in at the bottom of the safe area: `"subtle"` 3.8% of the frame's short side, `"bold"` 5%, `"large"` 6.6% for a request such as "big captions"; omit for none. The position is fixed), `bgm` (path to a music file; otherwise `assets/bgm.*` is used), `bgmVolume` (default 0.16), `googleFonts`.

**`scenes.json`** (a list of scenes, shown in order). Every scene:

| Key | Meaning |
|---|---|
| `id` | Unique name (letters, digits, `_`, `-`); defaults to `scene_NN`. |
| `layout` | `hero`, `feature`, `code`, `bento` or `cta` (below). |
| `headline` | The scene's title (all layouts). |
| `narration` | What the voice says. Its spoken length sets the scene's length. |
| `durationSec` | Length in seconds **only when the scene has no narration** (or with `--no-tts`); ignored otherwise. |
| `sfx` | `pop`, `chime` or `whoosh`, played at the cut into the scene. |
| `hud` | Small read-out in the top corner; leave it out unless it helps. `scene-counter` prints the scene's place ("2 / 5") and suits any subject. The other four print production read-outs and belong only in a video about how videos are made: `frame-counter` ("FRAME 0123 / 0400"), `stitch-line` ("42 stitches"), `tape-measure` ("1.2s / 4.0s"), `beat-pulse` ("LIVE BEAT"). |
| `transition` | Wipe at the end of the scene: `diagonal`, `iris`, or any other value for a left-to-right wipe. Without it the cut is hard. |
| `visualGag` | `diagonal-tilt` tilts the stage; other values are reserved. |
| `icon` | A [Lucide](https://lucide.dev/icons) icon name above the headline (`hero`, `cta`). |
| `formula` | LaTeX, drawn with KaTeX under the headline (`hero`, `feature`). |
| `sketch` | `true` adds hand-drawn Rough.js accents. |

Per layout:

| Layout | Extra keys |
|---|---|
| `hero` | `badge` (small label above the headline), `subheadline`. |
| `feature` | `bullets`: list of strings or `{ "text", "icon", "triggerWord" }`; `imagePath`: a picture beside the bullets (relative to the project folder; visible from the scene's first frame). |
| `code` | `windowTitle`; `codeLines`: list of `{ "text", "triggerWord" }` (leading spaces are kept). |
| `bento` | `cards`: list of `{ "title", "body", "icon", "triggerWord" }` (up to six fit). |
| `cta` | `subheadline`, `ctaPill` (the button text). |

`triggerWord` is a word **that the scene's narration says**: the item appears when the voice reaches it. Without one, items appear in order, spread over the scene. A render prints `[warn]` for a key it does not know, a sound effect that does not exist, a missing picture, and a trigger word the narration never says; fix those before delivering.
