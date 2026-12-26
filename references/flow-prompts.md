# Google Flow prompt packs (Modes 2–5)

- **Structured Long-Form Prompt Standard (100 to 200+ words)** *(Mode 1A and Modes 2–5 image/video prompts)*: `[Subject & Action]`, `[Shot & Camera Movement]`, `[Environment & Lighting]`, `[Style & Texture]` (**no on-screen text, titles, or subtitles**), and `[Dialogue / Voiceover & Delivery]` *(Modes 2–5 video prompts only)*.

- **Mode 2 (Google Flow — Text-to-Video)**: `v01`–`v[N]` direct video prompts.
- **Mode 3 (Google Flow — First Frame + Video)**: `p01`–`p[N]` + `v01`–`v[N]`.
- **Mode 4 (Google Flow — First & Last Frame + Video)**: `p01-1`/`p01-2`–`p[N]-1`/`p[N]-2` (cross-segment continuity) + `v01`–`v[N]`.
- **Mode 5 (Google Flow — Gemini Agent Batch)**: `storyboard_grid` + `Shot_01`–`Shot_[N]` + 5-step **Gemini Agent Command Pack** (Analyze & Lock [0 credits], Pilot `Shot_01`, Batch `Shot_02`–`Shot_[N]`, Targeted QC Fix `_V02`/`_V03`, 5-Collection Organization).

- **Credit & Confirmation Guardrail (Modes 2–5)**: Keep Google Flow Agent confirmation on **Always**; test `Shot_01` before batching. When presenting Mode 2–5 HTML showcases, never clip prompt boxes with `max-height` scrollbars, use `object-fit: contain` on `9:16` thumbnails, and burn `01`–`09` panel badges onto `storyboard_grid.jpg`.
