# Anti-Template Proof (`examples/anti-template`)

Proves that SameButWow is not locked to one house template: the **exact same** `beats.json` and `scene.js` render into **three visibly different visual styles** locally with zero API keys.

## Committed source

- `beats.json` — 3-beat, 8-second shared script
- `scene.js` — shared drawing script driven by the active style kit's palette (`s.pal`)

## Render the same input in 3 styles locally

```bash
# 1. Vintage Risograph print
node bin/samebutwow.mjs style-gallery --render --from-spec examples/anti-template/beats.json --scene examples/anti-template/scene.js --style riso --aspect 16:9 --out /tmp/sbw-anti-riso --no-tts

# 2. Cyanotype technical blueprint
node bin/samebutwow.mjs style-gallery --render --from-spec examples/anti-template/beats.json --scene examples/anti-template/scene.js --style cyanotype-blueprint --aspect 16:9 --out /tmp/sbw-anti-blueprint --no-tts

# 3. Pencil & watercolour illustration
node bin/samebutwow.mjs style-gallery --render --from-spec examples/anti-template/beats.json --scene examples/anti-template/scene.js --style pencil-watercolour --aspect 16:9 --out /tmp/sbw-anti-watercolor --no-tts
```

You can also open all three looks side-by-side in a single interactive browser gallery without rendering:

```bash
node bin/samebutwow.mjs style-gallery --from-spec examples/anti-template/beats.json --scene examples/anti-template/scene.js --styles riso,cyanotype-blueprint,pencil-watercolour --aspect 16:9 --out /tmp/sbw-anti-gallery.html
```
