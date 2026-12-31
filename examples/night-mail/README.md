# Night Mail — Reproducible 8-Second Revision Demo (`examples/night-mail`)

Shows how an AI agent revises pacing while reusing the **exact same SVG illustrations** (`assets/station.svg`, `assets/tunnel.svg`, `assets/sunrise.svg`).

## What changed vs. what was reused

| Scene | Original (`original/scenes.json`) | Revision (`revised/scenes.json`) | Artwork |
|---|---:|---:|---|
| 1. Midnight platform | `3.5s` | `3.5s` (unchanged) | `assets/station.svg` (reused) |
| 2. Through the tunnel | `2.0s` | **`1.0s` (quicker)** | `assets/tunnel.svg` (reused) |
| 3. Coastal sunrise | `2.5s` | **`3.5s` (longer hold)** | `assets/sunrise.svg` (reused) |
| **Total** | **`8.0s`** | **`8.0s`** | **0 new assets generated** |

## Everyday-language revision prompts

- **English**: `Keep the train and illustrations. Make the tunnel moment quicker and hold on the sunrise a little longer.`
- **繁體中文**: `保留火車和插畫。過隧道那一幕縮短一點，日出多停留一下。`

## Reproduce locally

Local export from prepared SVG artwork uses **0 video-generation API calls and 0 LLM tokens**. (Your AI agent's own LLM tokens and creating any new assets are accounted for separately.)

```bash
node bin/samebutwow.mjs render examples/night-mail/original --no-tts
node bin/samebutwow.mjs check examples/night-mail/original/out/final.mp4 --silent-ok

node bin/samebutwow.mjs render examples/night-mail/revised --no-tts
node bin/samebutwow.mjs check examples/night-mail/revised/out/final.mp4 --silent-ok
```
