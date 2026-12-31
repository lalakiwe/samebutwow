# Prompt Gallery & Keep-Original Versioning

Copy-ready requests mapped to the exact workflow guides in [references/](../references/) and real example outputs in [demo_modes/](../demo_modes/).

> **Cost note**: Local rendering (`--offline` or silent) uses **0 API keys and US$0 video-generation fees**. Your AI agent uses its own LLM tokens to edit project files and run CLI commands.

## Copy-ready prompt gallery

| Workflow | Copy-ready prompt | Workflow guide | Example output |
|---|---|---|---|
| **Slideshow** (Mode 1A) | `Use SameButWow to turn these photos into a 9:16 silent slideshow with gentle Ken Burns motion and soft dissolves. Export the MP4 and check it.` | [slideshow.md](../references/slideshow.md) | [walk.mp4](../demo_modes/walk.mp4) · [preview](../demo_modes/walk.jpg) |
| **Motion Graphics** (Mode 1B) | `Use SameButWow to make an eight-second silent promo for a focus timer. Show the benefit, three steps and a call to action. Render the MP4 now.` | [motion-graphics.md](../references/motion-graphics.md) | [focus.mp4](../demo_modes/focus.mp4) · [vertical revision](../demo_modes/focus-short.mp4) |
| **Creative Animation** (Mode 1C) | `Draw a short 4:5 watercolor explainer about how pour-over coffee blooms. Export the MP4 and check it.` | [creative-animation.md](../references/creative-animation.md) | [coffee.mp4](../demo_modes/coffee.mp4) · [preview](../demo_modes/coffee.jpg) |
| **Blender 3D** (Mode 1D) | `Make an eight-second product video for an orange ceramic coffee cup. Start close on the gold rim, show the latte art from above, then pull back to reveal the whole cup and saucer. Make it widescreen.` | [blender-3d.md](../references/blender-3d.md) | [mug.mp4](../demo_modes/mug.mp4) · [preview](../demo_modes/mug.jpg) |
| **Flow · Text to Video** | `Use SameButWow to write a Flow text-to-video prompt pack for a calm morning tea ritual in 9:16. Keep camera motion subtle and natural.` | [flow-prompts.md](../references/flow-prompts.md) | [preview](../demo_modes/mode_2_preview.jpg) · [HTML](../demo_modes/mode_2_showcase.html) |
| **Flow · Image to Video** | `Use SameButWow to write an image-to-video prompt that animates the attached opening frame without changing the subject or lighting.` | [flow-prompts.md](../references/flow-prompts.md) | [preview](../demo_modes/mode_3_preview.jpg) · [HTML](../demo_modes/mode_3_showcase.html) |
| **Flow · Frames to Video** | `Use SameButWow to write a paired first-frame and last-frame transition prompt for these two stills. Keep object scale and horizon locked.` | [flow-prompts.md](../references/flow-prompts.md) | [preview](../demo_modes/mode_4_preview.jpg) · [HTML](../demo_modes/mode_4_showcase.html) |
| **Flow · Storyboard Batch** | `Use SameButWow to turn this 3x3 grid into nine vertical shots. Prepare prompts for Shot_01 first and pause for review before Shot_02-Shot_09.` | [flow-prompts.md](../references/flow-prompts.md) | [preview](../demo_modes/mode_5_preview.jpg) · [HTML](../demo_modes/mode_5_showcase.html) |
| **Character Turnaround & Naming** | `Use SameButWow to write a turnaround for Pip, a red fox with white ear tips and a green scarf on a neutral background, plus p01-1/p01-2/v01 filenames.` | [turnaround-and-naming.md](../references/turnaround-and-naming.md) | Text & prompt pack (no video render) |
| **Repo Ingestion** | `Read my repo at ./my-app and use SameButWow (Motion Graphics) to draft a 16:9 product launch video grounded only in features present in the code.` | [repo-ingestion.md](../references/repo-ingestion.md) | Grounded `video.json` + MP4 |
| **Reference Timing Analysis** | `Analyze ./ref.mp4 for cut pacing and motion energy, then use SameButWow to plan a matching promo without copying its artwork or text.` | [reference-analysis.md](../references/reference-analysis.md) | Pacing notes + matched project spec |

## Keep-Original Versioning

Approved work should stay intact while you iterate. SameButWow treats the **project folder as an editable timeline** (*editable-project-as-timeline*):

1. **Keep the approved MP4 untouched** — never overwrite a version you already signed off on (for example, keep `focus.mp4` alongside `focus-short.mp4`).
2. **Edit the project spec, not the flattened video** — change one headline, button label, aspect ratio (`16:9` → `9:16`), or narration line in `video.json` / `scenes.json` / `beats.json` / `scene.js`.
3. **Reuse unchanged assets and caches** — local media and `<project>/.samebutwow_cache/tts` are reused when text, voice, and pace are unchanged.
4. **Re-render in a copied project folder and verify** — `samebutwow render <dir>` writes to `<dir>/out/final.mp4`, so copy the project folder for each revision (or keep the approved export elsewhere) and run `samebutwow check` so both cuts stay verifiable side by side.

### Example revision prompt

```text
Keep the original 8-second ad intact. Save a new vertical 9:16 revision with the same 2.5s / 3.5s / 2s timing, change the final button to "Start 25 minutes", export to a new filename, and run QC.
```

Because the project folder is plain text (`video.json`, `beats.json`, `scene.js`) plus your source files, you can version every cut in Git just like code.
