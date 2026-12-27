---
name: samebutwow
description: Plan storyboards, character turnarounds and asset names or make videos from ideas, products, repositories and reference clips. Choose a local slideshow, motion graphics, creative animation or Blender 3D render, or prepare Google Flow text, image, endpoint and batch prompts. Use for short videos, explainers, product launches, reference analysis and MP4 rendering. Supports 1A/1B/1C/1D for local MP4 output and 2–5 for Flow prompts.
---
# SameButWow: Local Procedural Render Engine, Storyboard & AI Video Workflow

## Choose from the request

Use **input → output → style**. Tell the user what you will make in their language. Never require codes or a questionnaire. The codes below are aliases for existing prompts and technical instructions. Honor an explicit choice over any default.

### 1. What did the user provide?

Combine any inputs. **Idea** (Track A) gives the subject or script. **Product** (Track B) grounds claims in a repo, site or spec using Step 0A. **Reference** (Track C) supplies pacing and framing using Step 0B. For "launch this repo like this reel", use both steps before scripting. A reference video alone can be an analysis request. A photo alone does not imply Google Flow.

### 2. What should they get?

For a script, analysis, turnaround, file list or other partial request, return only that deliverable. Skip unrelated rendering, packaging and model setup. For a video, default to local output unless the request calls for AI generation or a Flow prompt pack.

| User intent | Output | Alias | Example |
|---|---|---|---|
| Pan or zoom over stills | Slideshow / 照片短片 | 1A | Three night-market photos → FFmpeg MP4 |
| Product launch, UI, type, simple explainer | Motion Graphics / 動態圖文 | 1B | Focus timer → editable slides and MP4 |
| Drawn animation, code-driven motion or WebGL | Creative Animation / 創意動畫 | 1C | Coffee guide → Canvas player and MP4 |
| Model geometry, studio lighting or GLB | Blender 3D / 立體展示 | 1D | Glazed mug → Blender draft |
| Flow from descriptions alone | Text to Video / 文字生影片 | 2 | Five shots → five video prompts |
| Flow with a starting image | Image to Video / 指定首幀 | 3 | Each still → matching motion prompt |
| Flow with both endpoints | Frames to Video / 指定首尾幀 | 4 | Pose A to pose B → paired frames and motion |
| Flow grid, pilot and batch | Storyboard Batch / 批次分鏡 | 5 | Nine panels → pilot then eight shots |

Accept legacy Generation Mode (`1A`, `1B`, `1C`, `1D`, `2`, `3`, `4`, `5`) when supplied. For Flow, prefer explicit batching, then paired endpoints, then a first frame, then text alone. Prepare prompts without spending credits. Preserve supplied assets. If a required file is missing or instructions conflict, ask one focused question. Do not switch an explicit deliverable because a tool is unavailable.

### 3. What should it look like?

Use the requested style, then supplied visual references or product branding, then a suitable preset (e.g. midnight for a timer, riso for illustrated steps). Match a requested ratio or reference, otherwise use 16:9 for presentations and 9:16 for shorts. Infer shot count from supplied assets, script, target length or reference cuts. Start with three beats for a short idea, six for a keynote or nine for a 3×3 grid. State consequential assumptions briefly and proceed.

**Language**: If the user names a language, use it for prompts, on-screen copy, and dialogue/voiceover. If they do not, **use the language the request is written in** (a request written in Traditional Chinese gets Traditional Chinese copy and Taiwanese Mandarin narration; a request in Japanese gets Japanese). Use English only when the request is in English or its language cannot be told. Ask only when the request mixes languages and the choice is unclear.

**Duration per Segment**: **Do NOT ask.** Automatically allocate durations per segment based on narrative pacing (or matched to Track C reference cadence). In **Modes 1A–1C**, always enforce **Zero-Overlap Audio-First Duration Sync**: generate all TTS segments first, measure each clip's exact duration via `ffprobe`, and let the measured length set each segment so segment `i+1` never starts before segment `i` ends—never hardcode fixed `adelay` intervals. **The built-in renderers do this themselves, with fixed padding you cannot change from the command line**: `render_ffmpeg.sh` (Mode 1A) makes each segment its clip length + `0.5s` with the voice on the segment's first frame; `samebutwow render` (Mode 1B) makes each scene its speech + `0.45s` with the voice on the first frame; `style-gallery --render` (Mode 1C) and `blender init` (Mode 1D) start the voice `0.2s` into the beat and leave about `0.9s` after it. Only a hand-written Mode 1C render script places clips itself: there, use a `0.25s` lead-in + `0.75s` inter-beat pause and write those exact `[start, end]` timestamps into `index.html` and FFmpeg `adelay`. In **Modes 2–5 (Google Flow)**, always use **whole-second integer durations** (e.g., `5s`, `6s`, `8s`—never decimals like `5.5s`, as Flow/Omni models require integer seconds).

For silent work skip speech setup, use fixed durations, omit music and effects and check with `--silent-ok`. For a preview request stop at the preview. For direct local MP4 requests proceed through QC without waiting for preview approval. Otherwise follow the preview steps below. Cloud generation always retains its own confirmation checks.

## Read only the relevant instructions

Resolve paths relative to this skill folder. Set `SAMEBUTWOW_CLI` to the absolute path of `bin/samebutwow.mjs` in this skill. Run commands with `node "$SAMEBUTWOW_CLI"` and keep project files in the user’s workspace.

For an edit, identify the existing project format and open only its workflow. Preserve approved assets, revise the requested parts and check the result. For example, a Focus timer headline edit needs only this file and the Motion Graphics guide. A three-photo slideshow needs only this file and the Slideshow guide.

| Request | Read |
|---|---|
| Photos, pan and zoom (1A) | [Slideshow](references/slideshow.md) |
| Layouts, product UI, Focus timer (1B) | [Motion Graphics](references/motion-graphics.md) |
| Canvas, SVG, WebGL (1C) | [Creative Animation](references/creative-animation.md) |
| Blender scene or GLB (1D) | [Blender 3D](references/blender-3d.md) |
| Flow prompts (2–5) | [Flow prompts](references/flow-prompts.md) |
| Turnaround or file list only | [Turnaround and naming](references/turnaround-and-naming.md) |
| Layers or camera moves from a plate | [Parallax](references/parallax.md) |

Open extra guides only for the requested tasks. Start with [series planning](references/series.md) for multiple videos, [product research](references/repo-ingestion.md) for a repo or brief (Track B), or [reference analysis](references/reference-analysis.md) for a reference clip (Track C). For a recurring character use [Turnaround and naming](references/turnaround-and-naming.md). Consult [tools and setup](references/tools.md) for dependency issues, standalone scripts or additional commands.

Before local work, run `node bin/samebutwow.mjs doctor` from the skill folder. For a missing prerequisite, consult the setup guide.

## Narration Voice Policy (All Local Modes: 1A, 1B, 1C, 1D)

1. **Narrate with the `edge-tts` neural voice of the narration's language.** It is the default of `samebutwow render`, `samebutwow style-gallery --render`, `samebutwow blender init`, `samebutwow narrate` and `samebutwow tts` (English `en-US-AndrewNeural`, Chinese `zh-TW-HsiaoChenNeural`, Japanese `ja-JP-NanamiNeural`, Korean `ko-KR-SunHiNeural`). `edge-tts` is an online service: the narration text is sent to it, SameButWow prints a `Note:` saying so, and you tell the user. Do not ask the user which TTS engine to use, and do not change `"voice"` in `video.json` (`samebutwow init` writes the default there) or pass `--voice` unless the user asked for a particular voice.
2. **The piper "high" voice is the local voice** (English `en_US-lessac-high`, installed by `./scripts/setup.sh`). Use it when the user wants the narration kept on the machine (`--offline`, or `--voice en_US-lessac-high`; another piper voice from `samebutwow voices` also stays local); SameButWow also falls back to it by itself when `edge-tts` cannot be reached. It sounds duller than the neural voice (its recording has no content above 8 kHz), so say so when you deliver a video narrated by it.
3. **Never call `edge-tts`, `piper` or `say` directly, and never write your own TTS wrapper.** Every narration clip comes from `samebutwow render` or from `node bin/samebutwow.mjs tts "<text>" --out <file.mp3>`, which apply this policy, retry, and fall back (edge-tts → piper → macOS `say`) with a printed `Note:` when the first choice was unavailable. If a `Note:` says `edge-tts` is missing or failed, run `./scripts/setup.sh --mode <mode>` or check the network and synthesize again rather than delivering the fallback voice without saying so.
4. The render log and `render.json` say how each scene was timed (`cue timing: word | sentence | pauses`). edge-tts returns a time for every word (`word`), in English and in Chinese; when its words do not match the text (for example number words written with a hyphen) SameButWow uses its sentence times instead (`sentence`). With piper, SameButWow places each sentence (and each comma clause, when it can) on the pauses it finds in the recording and spreads the words in between; end sentences with a full stop and keep one idea per sentence so captions and reveals stay close to the voice.

## Model-Agnostic Capability Routing (Works with Any LLM / Agent)

Never hardcode instructions to a single AI vendor or model. Route automatically based on available **environment**, **multimodal perception**, and **execution loop**:
- **Environment Routing**: Check `samebutwow doctor`. If `blender` is installed → **Mode 1D (`samebutwow blender`)** is available for cinema-grade 3D & reusable `.glb` assets. If missing, offer setup for requested Blender work. Use another renderer only when it meets the request.
- **Multimodal Review Routing**:
  - *Native audio+video models* (e.g., Gemini 4, GPT-6.3 Astra): Inspect `draft.mp4` (and Track C reference videos) directly for motion smoothness, ghosting, pacing, and audio-visual sync.
  - *Image-only models*: Automatically fall back to `samebutwow check --contact-sheet sheet.jpg --triplets triplets.jpg --cuts <t1,t2,...>` (`[t-0.15s | t+0.05s | t+0.25s]` triplets catch crossfade ghosting and jump cuts) plus `scripts/analyze_ref_video.py` for Track C.
- **Execution Loop Routing**:
  - *Autonomous long-running modes* (e.g., Persistent Mode, `/goal`): Run a bounded **Draft → QC (`*_qc.json` `actionableIssues`) → Fix** loop (max **3 rounds** before escalating) and only trigger `--final` once all errors are cleared.
  - *Interactive chat*: For local animation work without a direct render request, follow the **Preview-First gate** (deliver `index.html` / `preview.html` / `draft.mp4`, wait for explicit user approval, then render final).
- **Mandatory Caption & Compositing Craft Rules (All Modes)**:
  - **Shot-Level Split Captions (`shotCaptions`)**: Never keep one multi-sentence paragraph pinned across two or more distinct shots; split each beat into per-shot lines matching what is visibly on screen, and enforce CJK non-leading punctuation guards (`。，！？、`).

- **Stage in a Connected User Folder**: Always create project folders and scripts inside a user-accessible connected folder (e.g., `~/Development/samebutwow/<project>`), never only in an internal agent scratch directory, and always share clickable `file://` links to scripts and outputs (`final.mp4`, `sheet.jpg`).

## Steps

For an existing project, go directly to the requested edit. Use the planning and packaging steps for new productions.

### 1. Script, Unified Visual Bible & Anchor Foundation

- **A set of videos**: if the request asks for more than one video, write `series.md` first (see [Requests for More Than One Video](references/series.md)); the script and visual bible of each video start from it.
- **Storyboard Script & Pacing Check**: Exact timestamps, **one primary action/concept per shot**, and **speech pacing guardrail** (~2.5–3 words/sec English; ~3.5–4.5 chars/sec Mandarin; 0.5–1s buffer). For viral/social shorts, enforce a **0–2s high-impact visual hook**, 3 clear mid-video visual pivots, and a crisp branded freeze-frame ending.
- **Self-Referential Visual Thread ("One-Take" Continuity Motif)**: Design one unifying visual thread that persists or morphs across cuts (e.g., a recurring shape or colour that carries from scene to scene, a scene counter, a morphing geometric core, or continuous camera dolly) so segments feel cohesive rather than like isolated slides.
- **Fact Verification & `[PENDING]` Guardrail**: Whenever on-screen copy, charts, or narration cite statistics, historical dates, scientific facts, or product benchmarks, verify them via web search (or primary source repo/PRD) first and log sources in the Beat Table. Tag any unverified product claim or price as `[PENDING]`—never guess numbers.

- **Character Turnaround OR Brand & Design System Anchor**:
  - *Recurring characters (Track A)*: Front/back/side turnaround prompts (100–200+ words each) + **Fixed Appearance Anchor**.
  - *Product / repo / PRD presentations (Track B)*: **Brand & Design System Anchor** (palette, look preset `midnight`/`studio`/`editorial`/`blueprint`, typography, terminal/UI style).

- **Unified Visual Spec**: Compact control block for `video.json` (Mode 1B), `STYLE` tokens (Mode 1C), or Google Flow Agent Instructions (Modes 2–5).
- **Voice & Tone Synchronization (Required for All Modes)**: The voice is fixed by the **Narration Voice Policy** (the default neural voice; another voice only when the user asks). Match the mood with the **pace** and the writing, never by swapping the voice—do not leave a brisk default read on a soft or emotional visual style:
  - *Warm / Healing / Watercolor / Lifestyle*: unhurried pace (`"pace": 0.88`–`0.92` in `video.json`, or `samebutwow tts --pace 0.9`), short sentences, room between them.
  - *Keynote / Product / Technical*: steady pace (`1.0`–`1.04`).
  - *High-Energy / Hook-Driven Short*: brisk pace (`1.06`–`1.1`), punchy sentences.
  - Pace is the only delivery control (`samebutwow tts` and `samebutwow render` have no rate or pitch options). SameButWow picks the default voice for the narration's language (`en-US-AndrewNeural`, `zh-TW-HsiaoChenNeural`, `ja-JP-NanamiNeural`, `ko-KR-SunHiNeural`) and applies the same pace.

### 2. Storyboard, Prompts & Local Render Pipeline

Always prefix each prompt or file block with its exact designated filename.

Follow the selected workflow above. For a partial deliverable or a revision, skip unrelated packaging.

### 3. Packaging, Cover, Outro & BGM Setup (Mandatory for All Modes)

Always output **all four items below** even when generating a Mode 1A/1B/1C/1D/3/4/5 prompt pack (for Modes 1B, 1C and 1D, which make their own cover and music, the cover and outro image prompts are optional extras: say so instead of inventing them):
- **Catchy Title Ideas**: 3–5 engaging title suggestions in the target language.
- **Cover (`cover`)**: A 100+ word image prompt matching the visual bible with **clean negative space for post-production title overlay** and **strictly zero AI-generated text** *(or native `out/cover.png` in Mode 1B/1C)*.
- **Outro (`outro`)**: A 100+ word thematic closing-frame prompt with **clean negative space and zero AI-generated text**, plus 1–2 closing taglines/CTAs for post-production overlay.
- **BGM Prompt**: A complete music-generation prompt specifying exact total duration, genre, BPM, musical key, instrumentation, and emotional arc *(for Mode 1A/1B/1C, place the generated file at `bgm.mp3` / `assets/bgm.mp3` for automatic ducking)*, plus **Assembly / QC Summary**.
- **Generated `cover` / `outro` Image Rule**: When generating `cover` and `outro` images directly for the user, inspect `p01`–`p[N]` first so linework, facial proportions, and palette match identically, then run a follow-up edit pass (`image_references`) to place crisp, legible title/brand typography in the reserved negative space.

## Gotchas

- **Zero Hallucination, Fact Verification & `[PENDING]` Tags**: Never invent features, benchmarks, CLI flags (Track B), or unverified statistics/dates in explainers (Mode 1C)—verify first or mark `[PENDING]`.

- **Narration Voice (Modes 1A–1D)**: the `edge-tts` neural voice by default (online), the piper high voice for `--offline` or when the user asks for local narration, always through `samebutwow render` / `samebutwow tts` (see **Narration Voice Policy**). Check the render log: every scene should read `edge-tts (<voice>)` unless the user chose otherwise; `piper` there without `--offline` means the fallback spoke, which you must tell the user.

- **Audio-First Sync, Safe-Area & `-14 LUFS` Loudness (Modes 1A–1D)**: Let measured TTS duration set segment length so speech never clips; export `OfflineAudioContext` Web Audio SFX to WAV in Mode 1C so procedural chimes mix into `final.mp4`; verify text bounding boxes across `16:9`, `9:16`, and `1:1` social safe zones; normalize output loudness to `-14 LUFS`.

- **Language Default**: Use the language the request is written in; ask only when the request mixes languages.
- **Model selection**: Use supplied stills and prepare prompts without model confirmation. Confirm before initiating external generation or spending credits.
- **Zero-Text Rule (AI Diffusion Prompts)**: Forbid AI-rendered text in Mode 1A and Modes 2–5 image prompts *(Mode 1B & 1C render crisp typography natively via HTML/CSS/Canvas)*.

- **Interactive HTML Preview-First Gate (Modes 1B & 1C)**: Always deliver interactive HTML previews (`index.html` / `preview-look` + `storyboard.html`) first and wait for user confirmation before running Playwright + FFmpeg to render `final.mp4`, unless the user requests direct rendering.

- **Local Setup & QC Loop (Modes 1A, 1B, 1C, 1D & Track C)**: Always run `./scripts/setup.sh --check` (or `samebutwow doctor`) before local commands, and run `samebutwow check` after rendering MP4s.
