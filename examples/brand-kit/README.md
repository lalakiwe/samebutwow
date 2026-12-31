# Brand Kit Input Example (`examples/brand-kit`)

Demonstrates using a first-class **`brand.json`** file to supply a brand's **logo**, **color palette**, **typography**, and **default narration voice** directly to SameButWow's local renderer.

## Committed files

- `brand.json` — brand name, `logo` path, `colors`, `fonts`, and `voice`
- `assets/logo.svg` — vector logo mark rendered in the safe-zone header
- `video.json` — points to `"brandKit": "brand.json"`
- `scenes.json` — 3-scene, 8-second promo timeline

## Reproduce locally (0 LLM tokens, 0 video API calls)

```bash
node bin/samebutwow.mjs render examples/brand-kit --no-tts
node bin/samebutwow.mjs check examples/brand-kit/out/final.mp4 --silent-ok
```

Swap `brand.json` (or `assets/logo.svg`) and re-render to restyle the entire cut without touching `scenes.json`.
