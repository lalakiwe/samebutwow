# Planning a set

## Requests for More Than One Video

When a request asks for several videos (a series, one video per platform, or "one video per mode"), plan the set before making any video, so the videos belong together instead of looking like unrelated jobs.

1. **Write the plan first** as `series.md` in the working folder, before you make the first video. Every video in the set follows it, and so does any other assistant working on the same request. It fixes:
   - **Frame size and frame rate**: one aspect ratio, one frame size and one fps for the whole set, unless the user asks for different ones.
   - **Look**: palette (hex values), typefaces, and the overall visual style, chosen so that every mode in the set can reproduce it.
   - **Narration**: language and voice (see **Narration Voice Policy**); the same voice in every video.
   - **Opening and closing**: the wording and layout of the opening title card and of the closing card, the same in every video apart from the video's own name.
   - **Order and content**: the order of the videos and one line for each video saying what it covers and what it leaves to the others.
2. **Make each video to the plan.** Where a mode cannot follow a point of the plan (for example a frame size it cannot render in the time available), do the closest thing and say so in the delivery; do not change the plan silently.
3. **"One video per mode" / "every mode"**: the set covers all the modes, not only the ones that render here. Modes 1A, 1B, 1C and 1D are rendered locally (1D needs Blender). Modes 2 to 5 produce prompt packs for Google Flow and cannot be rendered on this machine: explain them in the set (in the last video, or in a short closing section of each) and write the prompt pack of each of those modes as part of the set (one file per mode, for example `mode2/prompts.md`, on the same subject, look and narration as the rendered videos). A pack is that mode's deliverable; say in the delivery that it is ready to run in Google Flow and has not been rendered. Each video says where it sits among the modes: which mode it shows, and what the other modes are for.
4. **Deliver the set together**: list every video with its size, duration and voice, and state every point where a video departs from `series.md`.

What each local mode can produce, for choosing values every video of a set can share:

| | Frame size | Frame rate | Colours and type | Music and effects | Captions |
|---|---|---|---|---|---|
| Mode 1A | the aspect given to `render_ffmpeg.sh` at 1080 on the short side | always 30 fps | whatever the stills show | `bgm.wav`/`bgm.mp3` in the folder, if you add one | burned-in subtitles |
| Mode 1B | `--size`, 1080 on the short side | 30 by default (`--fps`) | one of four fixed looks: `midnight` (#07090f background, #f8fafc text, #38bdf8 accent), `studio` (#f8fafc, #0f172a, #2563eb), `editorial` (#f5f1e8, #1c1917, #c2410c), `blueprint` (#0a192f, #e6f1ff, #64ffda); system sans-serif unless `googleFonts` names an online font | a music file if you add one; `sfx` and `transition` wipes exist only here | `captions`: subtle, bold or large |
| Mode 1C | `--aspect`; 720 on the short side unless `--res 1080` | 24 unless `--fps 30` | the style kit's own paper and line; your `scene.js` can draw any colours | always a generated bed (`--music <style>`, `lofi` by default) | the player's caption card |
| Mode 1D | `--size`, 1080 on the short side | 30 by default (`--fps`) | whatever your scene's materials are; text through `add_text()` | always a generated bed (`--music <style>`, `lofi` by default) | burned in after the render: bold |

Voice pace can be set in every mode (`--pace`). A set that must match everywhere therefore uses 30 fps, 1080 on the short side, one of the Mode 1B looks as the palette, no `sfx` or wipes, and the same music style.
