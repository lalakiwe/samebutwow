# Packaging, Cover, Outro & BGM Setup

Load this guide for new full productions and prompt packs. Skip it for revision-only edits, partial deliverables (script, turnaround, file list), or silent tests.

## Required Deliverables (New Productions & Prompt Packs)

Always output **all four items below** for Mode 1A/1B/1C/1D/3/4/5 prompt packs and new full productions (for Modes 1B, 1C and 1D, which make their own cover and music, the cover and outro image prompts are optional extras: say so instead of inventing them):

- **Catchy Title Ideas**: 3–5 engaging title suggestions in the target language.
- **Cover (`cover`)**: A 100+ word image prompt matching the visual bible with **clean negative space for post-production title overlay** and **strictly zero AI-generated text** *(or native `out/cover.png` in Mode 1B/1C)*.
- **Outro (`outro`)**: A 100+ word thematic closing-frame prompt with **clean negative space and zero AI-generated text**, plus 1–2 closing taglines/CTAs for post-production overlay.
- **BGM Prompt**: A complete music-generation prompt specifying exact total duration, genre, BPM, musical key, instrumentation, and emotional arc *(for Mode 1A/1B/1C, place the generated file at `bgm.mp3` / `assets/bgm.mp3` for automatic ducking)*, plus **Assembly / QC Summary**.

## Generated `cover` / `outro` Image Rule

When generating `cover` and `outro` images directly for the user, inspect `p01`–`p[N]` first so linework, facial proportions, and palette match identically, then run a follow-up edit pass (`image_references`) to place crisp, legible title/brand typography in the reserved negative space.
