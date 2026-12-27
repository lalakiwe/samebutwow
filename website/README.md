# SameButWow local previews

Run the following command from the repository root with Node.js 20+.

```bash
node website/preview.mjs
```

Open the [English product page](http://127.0.0.1:4173/) or [Traditional Chinese product page](http://127.0.0.1:4173/?lang=zh). The root defaults to English. The language switch preserves the illustration slider, moon phase, demo selection, settings, playhead and calculator inputs.

The server only listens on loopback. It supports MP4 byte ranges and WebVTT. The site uses the static files in `public`.

To check the Cloudflare deployment locally, run `npx wrangler dev --config website/wrangler.jsonc`. The Worker handles MP4 byte ranges for playback and seeking. Cloudflare serves the other assets directly.

## Product walkthrough

1. The rocket slider reveals two palettes of a single vector illustration. The hero links directly to the real [Focus comparison](http://127.0.0.1:4173/#demo).
2. The [product overview](http://127.0.0.1:4173/#launch) explains local rendering fees. Focus follows it with synchronized playback and seeking for the two cuts, two prompts to send in sequence, and a link to the bundled project.
3. The [demo gallery](http://127.0.0.1:4173/#demos) lets visitors compare Moon layouts, try the live editor, or see the Solstice film. The [Moon frame slider](http://127.0.0.1:4173/#moon) compares four matched moments from the square MP4 and the verified vertical export. The vertical preview opens the chosen moment in the editor. “Play original at this point” starts the square MP4 at the current preview time.
4. The [interactive previews](http://127.0.0.1:4173/#interactive) show silent versions and provide prompts with the selected language, aspect ratio and style. Copy the prompt into Codex to export an MP4 after setup. The Moon revision assumes an existing project. Coffee and spring use the downloadable demo projects.
5. The [savings calculator](http://127.0.0.1:4173/#savings) counts fees for paid video generations avoided. The setup links follow it.

The prompts are short examples adapted from the original requests. Copying sends only the prompt to the clipboard. Visitors run the prompts in their own agents after setup. Browser controls update local scenes without invoking agents or generation services.

## Media

The [30-second product film](http://127.0.0.1:4173/#launch) selects English or Traditional Chinese narration and captions with the page language. Both 1080p versions were rendered with SameButWow Motion Graphics, based on the supplied t3-1b-launch demo. They use the supplied background music, Edge TTS narration and the real Focus cut examples. The cost example assumes five additional cuts and one paid generation per cut via the video API or AI video app. Both rates are illustrative. US$0 refers to LLM and video generation fees during local export and checks of the existing project.

The three sandboxed HTML scenes are adapted from the supplied fix-loop iteration 8 examples. Moon phases comes from `t9-1c-square-en`, pour-over coffee from `t2-1c-pourover` and spring and damping from `t4-1c-threejs`. The product page supplies bilingual playback controls. The 3D example uses WebGL and includes the [Three.js license](public/demos/spring/THREE-LICENSE.txt). The original English Moon MP4 includes embedded English captions. The separate Traditional Chinese subtitle track displays near the top of the player so the two languages remain readable together. The two Focus MP4s come from `demo_modes`. Their poster frames show both closing calls to action at 7.42 seconds.

The [Solstice section](http://127.0.0.1:4173/#blender) shows the silent local render and the prompt for its three shots. Codex used the Traditional Chinese prompt in a fresh workspace to build the scene. It rendered all three shots in Blender Cycles at 1920 × 1080, 24 fps and exactly eight seconds. The silent MP4 passed the local check. The English page shows a translation of the tested prompt. Reproducing the workflow requires SameButWow, Blender and Python 3. The repository's separate Eevee example remains available in [examples/mug](../examples/mug).

The rocket in `artwork.js` is an illustration for the site. The product films and example MP4s are actual video exports.

## UX review of the combined page

An independent review in desktop and mobile Chrome found that visitors who went directly to the demo could miss the first prompt. Both moon prompts are now available together, and the page explains where to paste them. The hero links to the real before-and-after MP4s. Small displays can enlarge the player. The calculator also accommodates its maximum allowed value.

A follow-up review compared the chapter layout with and without scroll snapping. The site uses natural scrolling through the product overview, Focus comparison, demo gallery, and savings. The chapter bar follows the page position. Each labeled segment jumps to a chapter, while the Focus players have their own shared timeline. On short landscape screens, Film jumps directly to the player.

Follow-up checks exercised English and Traditional Chinese at 390px and 1440px in Chrome. They covered prompt text with an isolated clipboard substitute, manual-copy fallback, playback, aspect ratio and style changes, language switching, and cost calculations. Layout checks spanned 320px to 1440px. The checks did not run the prompts through external services.

## Reproducing the demos with Codex

Download [the editable demo projects](http://127.0.0.1:4173/samebutwow-demo-projects.zip), extract them into an installed SameButWow checkout, then paste a prompt into Codex. The package contains the source scenes, their original briefs, the existing audio and the local rendering script. Focus uses the engine's bundled example. Coffee and spring prompts render silent video to match the web previews.

Codex rendered both languages of the six prompts using those inputs. The three original iteration 8 briefs were also tested using their source projects. The first Traditional Chinese Focus run translated the English text, so both Focus prompts now explicitly preserve it. Coffee defaults to the original 4:5. Moon reuses the mastered audio from the original film and keeps that audio in the vertical edits.
