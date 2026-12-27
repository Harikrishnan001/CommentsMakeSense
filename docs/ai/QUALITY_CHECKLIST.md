# Quality checklist

Run through this list before saying a video or component change is done. Answer every line. If you cannot verify an item, say so in your report instead of ticking it.

## A. Content

- [ ] The content brief is complete and the facts are correct (code compiles in principle, Big-O is right).
- [ ] 4 to 7 scenes. Total length 30 to 60 seconds (900 to 1800 frames).
- [ ] The first scene is a `TitleCard`, the last scene is the `Comments Make Sense` outro.
- [ ] One idea per scene.
- [ ] A recap scene with exactly four lines (title + three bullets).

## B. Words

- [ ] Every takeaway comment starts with `// ` and a lowercase letter.
- [ ] Every takeaway comment is 50 characters or fewer.
- [ ] Chapter labels follow `// 01  short phrase` (two digits, two spaces, lowercase).
- [ ] Title is 1 to 3 words in Title Case. Subtitle starts with `// ` and is 40 characters or fewer.
- [ ] No emojis, no exclamation marks.

## C. Visuals

- [ ] Only `C.<key>` colours. No raw hex values in the video file.
- [ ] Colours are used by meaning (red = cost/error, yellow = current focus, green = comments).
- [ ] Code is in the left zone, diagram in the right zone, takeaway at the bottom.
- [ ] No text overflows the screen or overlaps the diagram.
- [ ] Highlighted code line (`active`) matches the highlighted diagram part.
- [ ] No blur, zoom, drift, vignette, glow or other effects were added.
- [ ] Every image of a rendered still was opened and looked at.

## D. Timing

- [ ] Code typing starts at frame 8 with `cps = 0.6` (comments 0.8, recap 0.7).
- [ ] Diagram events start after the code finishes typing (`codeEnd + 5`).
- [ ] The comment starts 10 frames after the last visual animation ends (never less than 5).
- [ ] `duration >= commentEnd + 30` for every scene (and a multiple of 5).
- [ ] No scene has long silent or static stretches (more than 1.5 seconds with no change).
- [ ] No important action happens in the first or last 8 frames of a scene.

## E. Code quality

- [ ] JavaScript only. No `.ts` or `.tsx` files.
- [ ] No CSS animation, `transition`, `setTimeout`, `setInterval`, `Math.random()` or `Date.now()`.
- [ ] Diagram components are inside `<Diagram>`; HTML components are outside it.
- [ ] Reused components from `src/lib/`; no duplicated components in the video file.
- [ ] The composition is registered in `src/Root.jsx` and has a `render:<name>` script.
- [ ] No new npm dependency was added.
- [ ] If a component in `src/lib/` changed: `docs/COMPONENTS.md`, `src/docs/stills.jsx` and the screenshots (`npm run docs:images`) were updated.
- [ ] The editor shows no errors in changed files.

## F. Final

- [ ] `npm run render:<name>` finished without errors and `out/<name>.mp4` exists.
- [ ] The report to the user lists: the scenes with their durations, the total length in seconds, the render command, and anything that was not checked.

## Rejection examples (fix these before finishing)

1. Colour `#ff0000` written in a scene file: replace with `C.error`.
2. Takeaway `// This is how linked lists work!` : rewrite to a short lowercase statement.
3. Comment starts at frame 270 in a 300-frame scene: lengthen the scene or start the comment earlier.
4. Node appears at frame 30 while the code is typing until frame 60: move the node to frame 65 or later.
5. A new video file that does not import from `src/lib/`: rebuild it from `Template.jsx`.
