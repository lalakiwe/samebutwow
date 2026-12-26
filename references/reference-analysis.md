# Reference analysis (Track C)

- `scripts/analyze_ref_video.py`: Track C reference-video analyzer (auto-scaled frames capped at 100 frames / 2 fps, optional `--start`/`--end`, plus time-synced captions).

### Step 0B. Reference Video Analysis & Style DNA Extraction *(Track C Only)*

1. Run `python3 scripts/analyze_ref_video.py "<url-or-local-path>"` (pass `--start`/`--end` for a focus window; hard cap 100 frames / 2 fps).
2. Inspect the extracted frames alongside the time-synced transcript to extract **Style & Pacing DNA** (hook structure, shot cadence, framing/camera motion, palette, typography, audio energy).
3. Delete the printed temp `Work dir:` after extracting Style DNA, then apply the style/pacing to Step 1 and Step 2 without copying copyrighted content.

- **Reference Video Cleanup & Cap (Track C)**: Cap at 100 frames / 2 fps; delete temp working directories after extracting Style DNA.
