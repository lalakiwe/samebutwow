# SameButWow local previews

Run the following command from the repository root with Node.js 20+.

```bash
node website/preview.mjs
```

Open the [English product page](http://127.0.0.1:4173/) or [Traditional Chinese product page](http://127.0.0.1:4173/?lang=zh). The root defaults to English. The language switch preserves the illustration slider, moon phase, demo selection, settings, playhead and calculator inputs.

The server only listens on loopback. It supports MP4 byte ranges and WebVTT. The site itself uses the static files in `public`. The existing Wrangler configuration points to that directory. No build step or hosted backend is required.

## Product walkthrough

1. The rocket slider reveals two palettes of a single vector illustration. The hero links to the [savings calculator](http://127.0.0.1:4173/#savings), which counts only fees for paid video generations avoided.
2. The [lunar feature](http://127.0.0.1:4173/#moon) pairs a starter prompt with the original MP4. The frame slider compares four matched moments from the original square MP4 and the verified vertical export. The vertical preview opens the chosen moment in the editable scene. “Play original at this point” starts the square MP4 at the current preview time.
3. The [interactive gallery](http://127.0.0.1:4173/#interactive) shows silent previews. The moon example assumes an existing project. Coffee and spring prompts render the supplied demo projects. The example text follows the chosen language, aspect ratio and style.
4. The [Focus comparison](http://127.0.0.1:4173/#demo) has two prompts to send in sequence. The ads share playback and seeking controls.

The prompts are short examples adapted from the original requests. Copying sends only the prompt to the clipboard. Visitors run the prompts in their own agents after setup. Browser controls update local scenes without invoking agents or generation services.

## Media

The [30-second product film](http://127.0.0.1:4173/#launch) selects English or Traditional Chinese narration and captions with the page language. Both 1080p versions were rendered with SameButWow Motion Graphics, based on the supplied t3-1b-launch demo. They use the supplied background music and the real Focus cut examples. The cost example assumes five additional cuts and one paid generation per cut in either cloud workflow. It uses illustrative per-generation rates and distinguishes plan credits from editing costs. The zero refers to LLM and video generation service fees during local export and checks of the existing project.

The three sandboxed HTML scenes are adapted from the supplied fix-loop iteration 8 examples. Moon phases comes from `t9-1c-square-en`, pour-over coffee from `t2-1c-pourover` and spring and damping from `t4-1c-threejs`. The product page supplies bilingual playback controls. The 3D example uses WebGL and includes the [Three.js license](public/demos/spring/THREE-LICENSE.txt). The original English moon MP4 has separate English and Traditional Chinese timed text tracks. The two Focus MP4s come from `demo_modes`. Their poster frames show both closing calls to action at 7.42 seconds.

The Solstice section pairs the original Eevee render from `demo_modes/mug.mp4` with the silent Cycles film that Codex created from the Traditional Chinese prompt. Both are eight-second local 1080p renders. The original project is available in `examples/mug`. The main prompt describes the product and three shots for a fresh scene. “Recreate this exact demo” gives the source project and reproduction prompt. Both paths use an installed copy of SameButWow, Blender and Python 3. The English reproduction prompt was tested against the bundled project. The Traditional Chinese plain-language prompt was tested in a fresh Codex workspace without the bundled scene. Codex rendered the three requested shots in Blender Cycles at 1920 × 1080, 24 fps and exactly eight seconds. The silent MP4 passed the local check.

The rocket in `artwork.js` is an illustration for the site. The product films and example MP4s are actual video exports.

## UX review of the combined page

An independent review in desktop and mobile Chrome found that visitors who went directly to the demo could miss the first prompt. Both moon prompts are now available together, and the page explains where to paste them. The hero links to the real before-and-after MP4s. Small displays can enlarge the player. The calculator also accommodates its maximum allowed value.

Follow-up checks exercised English and Traditional Chinese at 390px and 1440px in Chrome. They covered prompt text with an isolated clipboard substitute, manual-copy fallback, playback, aspect ratio and style changes, language switching, and cost calculations. Layout checks spanned 320px to 1440px. The checks did not run the prompts through external services.

## Reproducing the demos with Codex

Download [the editable demo projects](http://127.0.0.1:4173/samebutwow-demo-projects.zip), extract them into an installed SameButWow checkout, then paste a prompt into Codex. The package contains the source scenes, their original briefs, the existing audio and the local rendering script. Focus uses the engine's bundled example. Coffee and spring prompts render silent video to match the web previews.

Codex rendered both languages of the six prompts using those inputs. The three original iteration 8 briefs were also tested using their source projects. The first Traditional Chinese Focus run translated the English text, so both Focus prompts now explicitly preserve it. Coffee defaults to the original 4:5. Moon reuses the mastered audio from the original film and keeps that audio in the vertical edits.
