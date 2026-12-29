# izacting.com

The portfolio of Issac (Zac) Ting: one clear acrylic device in live 3D, and 26 projects in it.

| View | Link | What it is |
| --- | --- | --- |
| Home | (none) | the device under the name; drag to look round it |
| Archives | `#archives` | four sections as tabs over one list in the glass, with a preview beside it |
| Works | `#works` | the core opens into the memory dial, in the glass of the device (over the whole window on a phone) |
| About me | `#about` | the core slid apart; the path runs from its outer ring (first job) to its lamp (now), with the projects of each |
| Research | `#recorder` | the second device, a field recorder with five research projects. The button under the name takes one device apart and builds the other from its pieces |
| A project | its code, such as `#cc4` | a full page. It closes back to the device: to the archives if it was opened there, otherwise to the closed device |

- Build: `npm install`, `npm run build`. That writes `dist/`, a static site that can be uploaded as it is.
- Open it: `python3 -m http.server` in this folder, then `/dist/`.
- Going live: `vercel.json` builds `dist/` and sends the old addresses (`/case-studies/...`, `/research` and so on) to the right project.
- Test: `npm test` (needs Playwright). It presses its way through every view: desktop, phone, reduced motion, and without WebGL. `node tests/press.cjs phone` runs one of them. `node tests/switch.cjs` does the same for the switch and the recorder.

Phones and tablets held upright get their own layout (`upright()` in `stage.js`, and the same rule in `site.css`); so does a phone on its side.

## Changing it

- **Projects:** `source/js/data.js`. **Case studies:** `source/js/studies.js`, by project code: facts, figures, and sections of text, pictures and video. Pictures are in `source/media/study/`, their sizes in `source/js/sizes.js`.
- **Sections:** A section can hold nine records at most (nine orbs on the dial). `SETS` in `app.js` names the six in the lenses of the closed core.
- **The page:** `source/js/app.js` has the views, links, presses and all motion. `source/site.css` has the look, `source/build.mjs` the HTML.
- **The recorder:** `source/js/research/`. Its words and numbers are in `data.js`. It has its own layer (a shadow root) and loads once the first device is at rest. `source/js/burst.js` pairs the pieces of the two devices and flies them.
- **The 3D:** `source/js/stage.js` draws the device from the numbers in `P` (camera, core open, dial, angle, and so on) and has no clock of its own. `device.js`, `kit.js` and `dial.js` are the model.

## Motion

anime.js runs everything, and moves the 3D through `P`. `go()` is the one way between views. It builds one timeline in three beats: the words leave, the mechanism moves, the new words arrive once it has nearly stopped. A new move starts from wherever the last one was. A project grows out of the picture it was opened from (`source()`), and shrinks back into it.

## Speed

While the 3D loads, a line drawing of the device traces itself where the device will stand (`source/trace.mjs`). It is part of the HTML, so it starts at once. If the camera of the closed device changes (`goal()` in `stage.js`), change `--k`, `--x` and `--y` of `#trace` in `site.css` too.

Pictures are WebP and the fonts are served from `source/fonts/`.

A frame is drawn only when a value has changed, so nothing runs at rest. Shadows are drawn again only when a shape moves, and still parts are merged by material. If a machine can't keep up, sharpness drops while things move and returns at rest.

Without WebGL, or if it stops on the way, the device is drawn in SVG instead (`source/js/flat.js`) and everything works the same. Add `?flat` to the address to see it.

three.js and anime.js are under the MIT licence.
