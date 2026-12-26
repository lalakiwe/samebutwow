# Character turnarounds and asset naming

  - *Recurring characters (Track A)*: Front/back/side turnaround prompts (100–200+ words each) + **Fixed Appearance Anchor**.

Keep a single identity across views. For Pip, repeat “red fox, white ear tips, green scarf” in all three prompts. Label the outputs `pip_front.png`, `pip_side.png` and `pip_back.png`. If the request is for prompts, stop before image generation.

For a file list, preserve supplied names and number new shots from 01. Keep the same number for each shot’s inputs and output. A name describes the intended file, not proof that it exists.

| Use | First shot | Second shot |
|---|---|---|
| Slideshow still and optional narration | `p01.png`, `a01.mp3` | `p02.png`, `a02.mp3` |
| Text to Video | `v01.mp4` | `v02.mp4` |
| Image to Video | `p01.png`, `v01.mp4` | `p02.png`, `v02.mp4` |
| Frames to Video | `p01-1.png`, `p01-2.png`, `v01.mp4` | `p02-1.png`, `p02-2.png`, `v02.mp4` |
| Storyboard Batch | `Shot_01` | `Shot_02` |

For revisions keep the shot number and add a version suffix, for example `Shot_01_V02`.
