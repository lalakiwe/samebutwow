# SameButWow local previews

Run the following command from the repository root with Node.js 20+.

```bash
node website/preview.mjs
```

Open the [English product page](http://127.0.0.1:4173/) or [Traditional Chinese product page](http://127.0.0.1:4173/?lang=zh). The root defaults to English. Every language link (the header, the footer, and the ones under the product film and the Studio Pro demo) preserves the illustration slider, moon phase, demo selection, settings, playhead, calculator inputs, an unsent Cloud Beta waitlist draft and the scroll position.

The server only listens on loopback. It supports MP4 byte ranges and WebVTT. The site uses the static files in `public`.

To check the Cloudflare deployment locally, run `npx wrangler dev --config website/wrangler.jsonc`. The Worker handles MP4 byte ranges for playback and seeking. Cloudflare serves the other assets directly.

## Product walkthrough

1. The rocket slider reveals two palettes of a single vector illustration. The hero links directly to the real [Focus comparison](http://127.0.0.1:4173/#demo).
2. The [product overview](http://127.0.0.1:4173/#launch) explains local rendering fees. Focus follows it with synchronized playback and seeking for the two cuts, two prompts to send in sequence, and a link to the bundled project.
3. The [demo gallery](http://127.0.0.1:4173/#demos) lets visitors compare Moon layouts, try the live editor, or see the Solstice film. The [Moon frame slider](http://127.0.0.1:4173/#moon) compares four matched moments from the square MP4 and the verified vertical export. The vertical preview opens the chosen moment in the editor. “Play original at this point” starts the square MP4 at the current preview time.
4. The [interactive previews](http://127.0.0.1:4173/#interactive) show silent versions and provide prompts with the selected language, aspect ratio and style. Copy the prompt into Codex to export an MP4 after setup. The Moon revision assumes an existing project. Coffee and spring use the downloadable demo projects.
5. The [savings calculator](http://127.0.0.1:4173/#savings) counts fees for paid video generations avoided. The setup links follow it.

The prompts are short examples adapted from the original requests. Copying sends only the prompt to the clipboard. Visitors run the prompts in their own agents after setup. Browser controls update local scenes without invoking agents or generation services.

## Cloud Beta waitlist

The [Cloud Beta waitlist](http://127.0.0.1:4173/#cloud-beta) sits below the Studio Pro demo in the Start chapter. It measures demand for hosted MP4 rendering before any cloud infrastructure exists. The block tells the visitor they would describe a video in a sentence, with two examples shortened from the Focus prompts higher up the page. The form asks for an email, the first thing the visitor would render and, optionally, how they would prefer to pay after the free exports. The use cases are listed in a new random order on each page load, so no option gains votes from always being first.

`public/cloud-waitlist.js` ships with `enabled: false` and an empty `endpoint`, so the public site does not show the block and no sign-up can be lost to an unwired button. Settings that cannot deliver, such as an unknown adapter or a Google Forms map without an `email` entry, also keep it hidden. The block appears on `127.0.0.1` and `localhost`, and on any host with `?cloudPreview=1`. A form without an endpoint is labelled as a preview and reports that nothing was sent.

To start collecting sign-ups, set three values in `CLOUD_WAITLIST_CONFIG` and redeploy.

| Setting | Value |
| --- | --- |
| `enabled` | `true` |
| `adapter` | `'json-cors'` for Formspree, Web3Forms or a webhook that accepts JSON. `'apps-script'` for a Google Apps Script Web App that returns `{ "ok": true }`. `'google-forms'` for a Google Form. |
| `endpoint` | The HTTPS URL that receives the POST. |

`'google-forms'` also needs `fieldMap`, which maps `email`, `use_case`, `use_case_other`, `billing_pref`, `lang`, `source` and `trial_exports_offered` to the form's `entry.<id>` names. Google Forms returns a response the page cannot read, so that adapter reports success once the request is delivered, even if Google rejects the entry. Point `endpoint` at the form's `/formResponse` URL, and make `use_case` and `billing_pref` short-answer questions, or give their options the exact ids the page sends. A wrong setup shows every visitor a success and stores nothing. `extraFields` adds fixed values to every sign-up, such as the public `access_key` Web3Forms expects. `freeTrialExports` sets the number of free exports in every sentence of the offer. `decisionDate` (`YYYY-MM-DD`) is the date the page promises a build decision by; it appears in the lead, under the button and on the confirmation. Update it, or switch the block off, once it passes.

Every sign-up carries `email`, `use_case`, `use_case_other`, `billing_pref` (empty when unanswered), `lang` (`en` or `zh-Hant`), `source` and `trial_exports_offered`. `use_case` is one of six roadmap candidates or `other`. `use_case_other` is an optional line of up to 120 characters that a visitor who chose `other` can type, and is empty otherwise. It is free text from the public: store it as plain text, so a spreadsheet does not run a value that starts with `=` as a formula. `billing_pref` is `credits`, `monthly`, `team-batch` or `unsure`. When counting demand, `unsure` is not a choice of paid model and `other` is not a vote for any of the six pipelines. A filled `_gotcha` honeypot field is dropped in the browser and shown as a success. A visitor who uses "Wrong address? Sign up again" on the confirmation sends a second entry, and the first, mistyped one stays in the list, so count unique addresses that can be reached. After activation, submit one real entry and confirm it reaches the backend.

The form makes four promises that whoever runs the list has to keep: the address is used only for Cloud Beta news and is never sold, everyone on the list is told the decision by `decisionDate` (January 31, 2027) whether or not the cloud version is built, a reply to any of those emails removes the sender from the list, and the price, which is not set yet, will be lower than the big-name AI video tools. The copy also states that the cloud version does not need Studio Pro.

`npm run test:fast` exercises the three adapters, retries and timeouts against a mock backend on loopback. `node --test test/website-waitlist-e2e.test.mjs` drives the form in Chrome from 320px to 1440px in both languages. `node --test test/website-page-e2e.test.mjs` covers the rest of the page: navigation, the language links, the chapter bar, the previews, the calculator, the start cards and the footer.

## Media

The [30-second product film](http://127.0.0.1:4173/#launch) selects English or Traditional Chinese narration and captions with the page language. Both 1080p versions were rendered with SameButWow Motion Graphics, based on the supplied t3-1b-launch demo. They use the supplied background music, Edge TTS narration and the real Focus cut examples. The cost example assumes five additional cuts and one paid generation per cut via the video API or AI video app. Both rates are illustrative. US$0 refers to LLM and video generation fees during local export and checks of the existing project.

The three sandboxed HTML scenes are adapted from the supplied fix-loop iteration 8 examples. Moon phases comes from `t9-1c-square-en`, pour-over coffee from `t2-1c-pourover` and spring and damping from `t4-1c-threejs`. The product page supplies bilingual playback controls. The 3D example uses WebGL and includes the [Three.js license](public/demos/spring/THREE-LICENSE.txt). “Watch the 18-second demo” starts the Studio Pro demo muted with captions showing, so a jump link never plays sound unasked. The Studio Pro demo's English voiceover is available as English captions and Traditional Chinese subtitles in `public/media/studio-pro-*.vtt`. The original English Moon MP4 includes embedded English captions. The separate Traditional Chinese subtitle track displays near the top of the player so the two languages remain readable together. The two Focus MP4s come from `demo_modes`. Their poster frames show both closing calls to action at 7.42 seconds.

The [Solstice section](http://127.0.0.1:4173/#blender) shows the silent local render and the prompt for its three shots. Codex used the Traditional Chinese prompt in a fresh workspace to build the scene. It rendered all three shots in Blender Cycles at 1920 × 1080, 24 fps and exactly eight seconds. The silent MP4 passed the local check. The English page shows a translation of the tested prompt. Reproducing the workflow requires SameButWow, Blender and Python 3. The repository's separate Eevee example remains available in [examples/mug](../examples/mug).

The rocket in `artwork.js` is an illustration for the site. The product films and example MP4s are actual video exports.

## UX review of the combined page

An independent review in desktop and mobile Chrome found that visitors who went directly to the demo could miss the first prompt. Both moon prompts are now available together, and the page explains where to paste them. The hero links to the real before-and-after MP4s. Small displays can enlarge the player. The calculator also accommodates its maximum allowed value.

A follow-up review compared the chapter layout with and without scroll snapping. The site uses natural scrolling through the product overview, Focus comparison, demo gallery, and savings. The chapter bar follows the page position. Each labeled segment jumps to a chapter, while the Focus players have their own shared timeline. On short landscape screens, Overview jumps directly to the player.

A whole-page review found that the chapter bar covered the control a jump had just landed on. The bar now slides away while the visitor scrolls down and returns when they scroll up, at the top of the page, at its end, and whenever keyboard focus is inside it. A slim always-visible rail was tried first; first-time visitors did not recognise it as navigation and it still covered the last line of text. Sections that receive focus from a jump no longer draw a focus frame, and the start cards keep their page order on phones, so the free renderer comes first. The footer names the maker, the licence, a contact email and LinkedIn profile, and where to report bugs. The waitlist's email hint links to it, so a visitor can ask to be removed before any email has reached them.

Follow-up checks exercised English and Traditional Chinese at 390px and 1440px in Chrome. They covered prompt text with an isolated clipboard substitute, manual-copy fallback, playback, aspect ratio and style changes, language switching, and cost calculations. Layout checks spanned 320px to 1440px. The checks did not run the prompts through external services.

## Reproducing the demos with Codex

Download [the editable demo projects](http://127.0.0.1:4173/samebutwow-demo-projects.zip), extract them into an installed SameButWow checkout, then paste a prompt into Codex. The package contains the source scenes, their original briefs, the existing audio and the local rendering script. Focus uses the engine's bundled example. Coffee and spring prompts render silent video to match the web previews.

Codex rendered both languages of the six prompts using those inputs. The three original iteration 8 briefs were also tested using their source projects. The first Traditional Chinese Focus run translated the English text, so both Focus prompts now explicitly preserve it. Coffee defaults to the original 4:5. Moon reuses the mastered audio from the original film and keeps that audio in the vertical edits.
