# SameButWow

> **Language**: **English** | [繁體中文 (Traditional Chinese)](README.zh-TW.md)

[![CI](https://github.com/lalakiwe/samebutwow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/lalakiwe/samebutwow/actions/workflows/ci.yml) [![Apache 2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE) [![GitHub Release](https://img.shields.io/github/v/release/lalakiwe/samebutwow)](https://github.com/lalakiwe/samebutwow/releases/latest) · [Changelog](CHANGELOG.md)

**Render and check videos locally with zero LLM tokens.**

Tell your AI agent what to change, from a new headline to a vertical cut. The agent uses tokens to update your SameButWow project. SameButWow then renders the MP4 and runs automated checks on your computer. Reuse your existing assets and you can export more versions without spending video generation credits.

[Visit the official website](https://samebutwow-site.samebutwow.workers.dev/) for interactive demos and prompts you can try with your agent.

**Need to generate new assets?** Studio Pro on Agensi lets you review the cost estimate and keyframes before generating clips, voiceover, and music. Tool fees are separate. Assemble the final MP4 in your editor. [Watch the 18-second demo](https://samebutwow-site.samebutwow.workers.dev/#studio-pro-demo) · [View Studio Pro on Agensi](https://www.agensi.io/skills/samebutwow-studio-pro)

[![Focus timer demo with three animated slides](demo_modes/focus.gif)](demo_modes/focus.mp4?raw=true)

[Download the 8-second MP4](demo_modes/focus.mp4?raw=true) · [Eight examples](#examples) · [Install](#install) · [Advanced guide and old names](docs/advanced.md)

## One follow-up request, two versions

> Keep the original 8-second ad. Make a vertical version for Shorts with the same timing. Change the last button from “Pick one task” to “Start 25 minutes”. Export the MP4 and check it.

Compare the [landscape original](demo_modes/focus.mp4?raw=true) and the [vertical revision](demo_modes/focus-short.mp4?raw=true). The layout adapts to the taller frame. The three scenes still last 2.5, 3.5 and 2 seconds. [Review 12 frames](demo_modes/focus-short-sheet.jpg) · [Try this with your agent](#motion-graphics)

**What costs money?** The agent uses LLM tokens to understand the request, edit the project and run tools. SameButWow’s local rendering and automated checks for this ad used **0 LLM tokens and 0 video generation API calls**.

### What if you need six versions?

Suppose you want three button labels in two formats each. You already have one version, leaving **3 × 2 − 1 = 5 more**. Assume your usual workflow requires one paid generation per new version at US$2 each.

| How you finish the other five versions | Additional paid generations | Additional video generation fees |
|---|---:|---:|
| Regenerate each version | 5 | US$10 |
| Reuse the SameButWow project and render locally | 0 | US$0 |

**You save US$10 in this example.** US$2 is an illustrative rate. Multiply the paid generations you can skip by your own rate. If you already revise for free, the savings here are zero.

This compares video generation fees only. Local compute, AI agent use, voice services and new assets may still cost money. For new footage, SameButWow can prepare prompts and frame pairs. Generating clips in [Google Flow](https://flow.google.com/) may still use credits.

## What else do you keep?

| Production need | What SameButWow provides |
|---|---|
| Ground product claims | The agent checks features against source code, a README or a spec. It can take cut timing from a separate reference clip. |
| Keep-Original Versioning | Your project folder (`video.json`, `scenes.json`, `beats.json`, `scene.js`) acts as an editable timeline. Save revisions separately so approved MP4s stay untouched. [Versioning & prompt gallery](docs/prompt-gallery.md) |
| Check the export | `samebutwow check` flags black frames, freezes and audio/video duration mismatches. A contact sheet helps you review framing and text. |

## Zero-key capability ladder

What works immediately with **zero API keys** vs. optional online or paid services:

| Tier | What you need | What works | Cost |
|---|---|---|---|
| **0 · Fully offline** | Local Node.js 20+, FFmpeg, Chrome (`--offline` or `--no-tts`) | Slideshow, Motion Graphics, Creative Animation, silent/local renders, QC checks, repo reading, local reference analysis | **US$0** (no API keys, no network) |
| **1 · Zero-key online voice** | Default `render` / `tts` (no key needed) | Adds `edge-tts` neural narration (sends narration text to Microsoft's online endpoint) and optional Google Fonts | **US$0** (no API key; online) |
| **2 · Optional local extras** | One-time model/app install | Local `piper` voices (~110 MB), Blender 3D (`Mode 1D`), macOS Vision segmentation | **US$0** (runs locally) |
| **3 · Optional paid / hosted** | Your own Flow credits or Agensi account | Third-party video/image/voice/music generation ([Studio Pro](https://www.agensi.io/skills/samebutwow-studio-pro) orchestrates 4 hosted tools) | **Paid** (billed by the provider) |

## Start with one sentence

> Use SameButWow to make an eight-second silent promo for a focus timer. Show the benefit, three steps and a call to action. Render the MP4 now.

After [setup](#agent), send this to your agent. Keep the project alongside the MP4 so you can ask for revisions later.

1. **Input** — Give an idea, a product repo or a reference clip. Combine them freely.
2. **Output** — Describe what you want to watch or ask for Flow prompts. SameButWow chooses a workflow.
3. **Style** — Add a look such as watercolor, blueprint or minimal. Leave it open to use the reference, brand or a preset.

For example, “Read this repo and use the pacing of my attached reel to make a 30-second minimalist launch video” uses the repo for facts and the reel for timing. SameButWow builds motion graphics from both.

<a id="examples"></a>

## Examples by use case

Pick the job you need done, or browse the eight underlying workflows below:

| What you want to make | Example & source | Workflow |
|---|---|---|
| **Product launch & brand promo** | [Brand kit promo](examples/brand-kit/) · [Focus timer](#motion-graphics) | Motion Graphics + `brand.json` |
| **Format recut & timing revision** | [Focus 16:9 → 9:16](#motion-graphics) · [Night Mail 8s revision](examples/night-mail/) | Keep-Original Versioning |
| **Explainer & visual essay** | [Sunrise pour-over](#creative-animation) · [Moon phases](website/public/demos/moon/) | Creative Animation |
| **3D product showcase** | [Solstice coffee set](#blender-3d) | Blender 3D |
| **Style range (anti-template proof)** | [One brief in 3 styles](examples/anti-template/) (`riso`, `cyanotype-blueprint`, `pencil-watercolour`) | Creative Animation (`style-gallery`) |
| **Photo reel & character story** | [Night-market walk](#slideshow) · [Flow prompt packs](#text-to-video) | Slideshow & Flow Prompts |

### Eight workflows

| Make an MP4 locally | Prepare prompts for Google Flow |
|---|---|
| [Slideshow](#slideshow) · pan across stills | [Text to Video](#text-to-video) · write the action |
| [Motion Graphics](#motion-graphics) · animate text and icons | [Image to Video](#image-to-video) · fix the opening |
| [Creative Animation](#creative-animation) · draw each frame | [Frames to Video](#frames-to-video) · fix both ends |
| [Blender 3D](#blender-3d) · move around a model | [Storyboard Batch](#storyboard-batch) · pilot then batch |

<a id="install"></a>

## Set up SameButWow

[Windows setup](docs/advanced.md#windows) · [Requirements by mode](docs/advanced.md#requirements-by-mode)

**Migrating from the previous package (v1.1.0)?** SameButWow starts at v1.0.0. [Update your CLI, agent installation and custom scenes](CHANGELOG.md#samebutwow-migration) before rendering. The commands below target the current source tree.

### Quick start (one command)

With Node.js 20+, detect installed agents (`claude`, `codex`, `cursor`, `windsurf`, `gemini`), preview destinations first, install the skill + CLI, and run `doctor` across macOS, Linux, and Windows (no silent overwrites; pass `--force` to update):

```bash
npx --yes github:lalakiwe/samebutwow setup --dry-run
npx --yes github:lalakiwe/samebutwow setup
```

### Manual clone (macOS and Linux)

Install Git, Node.js 20+ with npm, FFmpeg (including ffprobe and libx264) and Google Chrome. This example needs no API key, voice service or source footage.

```bash
git clone https://github.com/lalakiwe/samebutwow.git
cd samebutwow
npm ci
node bin/samebutwow.mjs --version
node bin/samebutwow.mjs doctor
```

<a id="agent"></a>

### Connect your agent

From the clone, choose one or more agents (`claude`, `codex`, `cursor`, `windsurf`, `gemini`). Preview the destination first. Installation replaces files in the target skill directory and runs npm there.

```bash
bash scripts/install_agents.sh --agents codex --dry-run
bash scripts/install_agents.sh --agents codex
node ~/.codex/skills/samebutwow/bin/samebutwow.mjs --version
```

Check that both commands print `1.0.0` for `--version`. If the versions differ, rerun the installer from the updated clone.

Once installed, open the repository in your agent and [try the timer example](#motion-graphics).

<details>
<summary>Optional: verify the sample from the terminal</summary>

```bash
node bin/samebutwow.mjs render examples/focus --no-tts
node bin/samebutwow.mjs check examples/focus/out/final.mp4 --silent-ok
open examples/focus/out/final.mp4      # macOS
# xdg-open examples/focus/out/final.mp4  # Linux
```

Expect a silent 1080p video at 24 fps and a QC result of `PASS`.

</details>

## Local videos

Send the quoted requests to your agent. The optional commands reproduce the examples from the repository root. Use fresh output folders to preserve previous renders.

<a id="slideshow"></a>

### Slideshow · A night-market walk

[![A night-market walk](demo_modes/walk.jpg)](demo_modes/walk.mp4?raw=true)

> Use SameButWow to turn the first three night-market illustrations from the slideshow example into a silent vertical video. Give each image two seconds and a slow camera move.

<details>
<summary>Optional local render command</summary>

```bash
mkdir walk
cp demo_modes/cloud_assets/plates/plate_01a_hd.jpg walk/p01.jpg
cp demo_modes/cloud_assets/plates/plate_02a_hd.jpg walk/p02.jpg
cp demo_modes/cloud_assets/plates/plate_03a_hd.jpg walk/p03.jpg
bash scripts/render_ffmpeg.sh walk 9:16 2
```

</details>

[Download MP4](demo_modes/walk.mp4?raw=true) · Six seconds in `walk/final.mp4`. The download is a smaller 540p-wide copy. Replace the three JPGs to tell your own story.

<a id="motion-graphics"></a>

### Motion Graphics · Focus timer

[![Focus timer](demo_modes/focus.jpg)](demo_modes/focus.mp4?raw=true)

**1 · Starts a new project** *(a fresh run can differ visually from the published clip)*

> Make an 8-second silent widescreen video for a focus timer app. Keep the English button text “Pick one task”.

**2 · Revises an existing project** *(send in the same chat after step 1)*

> Keep the original and make a vertical cut with the same timing. Change the button to “Start 25 minutes” and leave the other English text the same.

[Original MP4](demo_modes/focus.mp4?raw=true) · [Revised MP4](demo_modes/focus-short.mp4?raw=true) · [Reproduce the exact bundled project](examples/focus/) · [Terminal revision guide](docs/advanced.md#focus-revision)

<details>
<summary>Reproduce the exact published Focus clip locally</summary>

```bash
node bin/samebutwow.mjs render examples/focus --no-tts
```

</details>

<a id="creative-animation"></a>

### Creative Animation · Sunrise pour-over

[![Sunrise pour-over](demo_modes/coffee.jpg)](demo_modes/coffee.mp4?raw=true)

> Use SameButWow to animate a sunrise pour-over in a vintage print style. Drop beans into a hand mill, pour from a gooseneck kettle and end on a steaming cup that blinks. Render a vertical MP4 with English captions and music, no narration.

<details>
<summary>Optional local render command</summary>

```bash
node bin/samebutwow.mjs style-gallery --render --from-spec examples/coffee.json --scene examples/coffee.js --style riso --aspect 9:16 --out coffee --no-tts
```

</details>

[Download MP4](demo_modes/coffee.mp4?raw=true) · [Scene source](examples/coffee.js) · Open `coffee/index.html` to scrub the animation or play `coffee/out/final.mp4`.

<a id="blender-3d"></a>

### Blender 3D · Solstice coffee set

[![Solstice coffee set](demo_modes/mug.jpg)](demo_modes/mug.mp4?raw=true)

**Starts a new project** *(a fresh run can differ visually from the published clip)*

> Make an eight-second product video for an orange ceramic coffee cup. Start close on the gold rim, show the latte art from above, then pull back to reveal the whole cup and saucer. Make it widescreen.

<details>
<summary>Reproduce the exact Solstice sample project (requires Blender and Python 3)</summary>

```bash
node bin/samebutwow.mjs blender init mug --from-spec examples/mug/beats.json --size 16:9 --fps 24 --no-tts
python3 examples/mug/customize.py mug
node bin/samebutwow.mjs blender render mug --draft --no-captions
node bin/samebutwow.mjs blender render mug --final --eevee --samples 32 --no-captions
```

</details>

[Download MP4](demo_modes/mug.mp4?raw=true) · [Separate Solstice sample project](examples/mug/) · Prerequisites: Blender and Python 3. The [model script](examples/mug/solstice.py) replaces the starter sphere. Inspect `mug/out/final.mp4` and `mug/out/final_qc.json`.

## Google Flow prompt packs

Compare the same watercolor Shiba Inu story four ways. Each link shows a prepared prompt pack, not generated footage. Open the HTML locally to copy prompts. Use the [included stills](demo_modes/cloud_assets/plates/) for the image examples. Generating clips in [Flow](https://flow.google.com/) may cost credits.

<a id="text-to-video"></a>

### Text to Video · Start with words

> Use SameButWow to write five vertical Flow prompts for Haru, a red Shiba in a sage bandana exploring a Taiwanese night market. Use a watercolor look without on-screen text. Write prompts only.

Paste `v01` into Flow to test a slow push toward Haru under the lanterns. Continue through `v05`.

[Preview](demo_modes/mode_2_preview.jpg) · [HTML prompts](demo_modes/mode_2_showcase.html)

<a id="image-to-video"></a>

### Image to Video · Keep the opening pose

> Use SameButWow to pair five watercolor stills of Haru at the night market with vertical Flow prompts. Start on the supplied alley image and have Haru raise one paw.

Attach [the alley still](demo_modes/cloud_assets/plates/plate_01a_hd.jpg) as `p01` and paste `v01`. Repeat for the other four pairs.

[Preview](demo_modes/mode_3_preview.jpg) · [HTML prompts](demo_modes/mode_3_showcase.html)

<a id="frames-to-video"></a>

### Frames to Video · Set the opening and closing frames

> Use SameButWow to plan five vertical Flow shots of Haru at the market. For each shot lock both endpoints and describe the camera move between them.

Set [start](demo_modes/cloud_assets/plates/plate_01a_hd.jpg) and [end](demo_modes/cloud_assets/plates/plate_01b_hd.jpg) as `p01-1` and `p01-2`, then paste `v01`. Five pairs use ten stills.

[Preview](demo_modes/mode_4_preview.jpg) · [HTML prompts](demo_modes/mode_4_showcase.html)

<a id="storyboard-batch"></a>

### Storyboard Batch · Review a pilot

> Use SameButWow to turn this 3×3 grid into nine vertical shots of Haru. Prepare Gemini Agent commands and pause after the first test.

Attach the [grid](demo_modes/cloud_assets/storyboard_grid.jpg). Review `Shot_01` for scarf color and framing before approving `Shot_02`–`Shot_09`.

[Preview](demo_modes/mode_5_preview.jpg) · [HTML prompts](demo_modes/mode_5_showcase.html)

## Need just the assets?

| Goal | Request | Result |
|---|---|---|
| Character | Use SameButWow to write a turnaround for Pip, a red fox with white ear tips and a green scarf. Use a neutral background. | Front, side and back prompts repeating the same colors and scarf. |
| File names | Use SameButWow to name the first frame, last frame and video for two paired-frame shots. List files only. | `p01-1.png`, `p01-2.png`, `v01.mp4`, then the same pattern for `02`. |

## Network use

Local rendering can still use online services. By default, `edge-tts` sends narration text to Microsoft. Projects that specify Google Fonts can download them during rendering. Ask your agent to use `samebutwow render --offline` to skip both, with a local voice or `--no-tts` for silence.

Setup and voice installation download packages and models. The `capture` and `record` commands visit the requested website. Reference URLs use `yt-dlp` to download video and captions. Use a local reference file to avoid that download. [Full network details](docs/advanced.md#network-use) · [Privacy](PRIVACY.md) · [Security](SECURITY.md)

[Advanced setup, platform requirements, CLI recipes and legacy names](docs/advanced.md) · [SKILL.md](SKILL.md)

## Project resources

[Privacy](PRIVACY.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [All demo files](demo_modes/) · [Repository structure and CLI](docs/advanced.md#repository-structure)

[SKILL.md](SKILL.md) routes your request to a [workflow guide](references/). A Focus timer copy edit adds only [Motion Graphics](references/motion-graphics.md) to the shared instructions. A photo slideshow adds only [Slideshow](references/slideshow.md).
