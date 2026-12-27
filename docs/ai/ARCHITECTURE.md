# Architecture

How the repository is organised and how a video is assembled. Read this before editing code.

## 1. Stack

- Remotion `^4.0.551`, React 19, JavaScript (JSX) only.
- `@remotion/google-fonts` for JetBrains Mono.
- Python 3 + numpy only for generating the keystroke sounds (`scripts/make_sounds.py`).
- No TypeScript, no CSS files, no UI libraries. Styling is inline `style` objects.

## 2. Repository layout

```
.
├─ AGENTS.md                       rules for AI agents (read first)
├─ package.json                    scripts (dev, render, render:*, docs:images, sounds)
├─ public/                         audio: key1-4.wav, space.wav, ctrl.wav
├─ scripts/
│  ├─ make_sounds.py               synthesises the keystroke sounds
│  └─ render_doc_images.mjs        renders docs/images/*.png from the doc stills
├─ docs/
│  ├─ COMPONENTS.md                reference for every reusable component (with screenshots)
│  ├─ REMOTION_TUTORIAL.md         Remotion tutorial and official links
│  ├─ images/                      screenshots used by COMPONENTS.md (generated)
│  └─ ai/                          documents for AI agents (this folder)
├─ src/
│  ├─ index.js                     registerRoot(Root). Do not edit.
│  ├─ Root.jsx                     registers all compositions (and Folders)
│  ├─ Intro.jsx + timing.js        the channel intro (single-purpose, not reusable)
│  ├─ lib/                         reusable components (section 4)
│  ├─ videos/
│  │  ├─ LinkedList.jsx            finished example video
│  │  └─ Template.jsx              copy this to start a new video
│  └─ docs/stills.jsx              isolated stills used to make documentation screenshots
└─ out/                            render output (git-ignored)
```

## 3. How a video is assembled

```
Root.jsx
  └─ <Composition id="MyVideo" component={MyVideo} durationInFrames={...} />
        └─ MyVideo = () => <SceneSeries scenes={SCENES} />
              └─ SCENES = [[frames, (d) => <Scene... duration={d} />], ...]
                    └─ <Scene duration chapter>        fades in/out, sets font
                          ├─ <CodePanel><CodeBlock/></CodePanel>   (HTML, left)
                          ├─ <Diagram> ListNode/Arrow/Label/Pointer/Chain </Diagram>   (SVG, right)
                          └─ <Comment/>                            (HTML, bottom)
```

1. `SceneSeries` places each scene in its own `Sequence`, back to back. Inside a scene, `useCurrentFrame()` starts at 0.
2. `Scene` fades the scene in and out (8 frames) and applies font settings.
3. HTML components (`CodePanel`, `CodeBlock`, `Comment`) and the SVG `Diagram` are stacked in the same scene. All coordinates are canvas pixels.
4. Each typed element (`CodeBlock`, `Comment`, `TitleCard`) derives what is visible purely from the frame number, so scrubbing is always correct.

## 4. `src/lib/` modules

| File | Exports | Role |
|---|---|---|
| `theme.js` | `C`, `fontFamily` | Colour palette and font. Single source of truth for colours. |
| `anim.js` | `clamp`, `ease`, `useFade` | `interpolate` option presets and a fade-in helper |
| `CodeBlock.jsx` | `CodeBlock`, `Cursor`, `TypingSound`, `DEFAULT_KEY_SOUNDS` | Typed coloured code with focus line, cursor and sounds |
| `diagram.jsx` | `Diagram`, `ListNode`, `Arrow`, `Label`, `Pointer`, `Chain`, `ROW_Y`, `NODE_MID`, `NODE_W`, `DATA_W`, `NODE_H` | SVG diagram pieces for linked-list style diagrams |
| `layout.jsx` | `CodePanel`, `Comment`, `SceneSeries`, `totalDuration` | Positioning and scene sequencing |
| `Scene.jsx` | `Scene`, `TitleCard` | Scene wrapper and the typed-then-commented title |

Dependency direction (arrows mean "imports"):
```
videos/*.jsx ──> lib/layout, lib/Scene, lib/CodeBlock, lib/diagram, lib/anim, lib/theme
lib/Scene    ──> lib/CodeBlock, lib/anim, lib/theme
lib/layout   ──> lib/CodeBlock, lib/theme
lib/diagram  ──> lib/theme
lib/CodeBlock──> lib/theme
```
`lib/` never imports from `videos/`. `videos/` never imports from another video.

## 5. Coordinate and timing conventions

- Canvas: 1920 × 1080. SVG elements inside `<Diagram>` use the same pixel coordinates as the screen.
- A `Sequence` shifts the frame: **all frames inside a scene are relative to the scene start**.
- Durations are in frames at 30 fps. 30 frames = 1 second.
- `SceneSeries` gives each scene its own `duration`. Pass it to `Scene` or `TitleCard`.

## 6. The channel intro (special case)

`src/Intro.jsx` and `src/timing.js` are a one-off composition that simulates typing in a real editor. They do **not** use `src/lib/`. Do not copy code from them into videos. Key points if you must touch them:

- `timing.js` builds a keyboard script (`SCRIPT`) into `events` (frame, kind, resulting text) and exports `CTRL_FRAME`, `SLASH_FRAME`, `ESC_FRAME`, `SQUIGGLE_FRAME`, `DURATION`.
- `Intro.jsx` reads `events` to show the text, the suggestion widget, the squiggle and the cursor, and plays one sound per event.
- The final text must equal `TEXT` ("Comments Make Sense"); `timing.js` throws if the script does not produce it.
- See the style guide section "Decisions already made" before changing behaviour.

## 7. Registering things

- Every video is a `<Composition>` in `src/Root.jsx` with `width={1920}`, `height={1080}`, `fps={FPS}` and `durationInFrames` from the video's exported duration constant.
- Group related compositions in `<Folder name="...">`. Existing folders: `templates` and `docs`.
- Every video needs a script in `package.json`: `"render:<name>": "remotion render src/index.js <CompositionId> out/<file>.mp4"`.

## 8. Documentation images pipeline

`src/docs/stills.jsx` exports `DOC_STILLS` (isolated component demos). `Root.jsx` registers each as a still composition in the `docs` folder. `scripts/render_doc_images.mjs` renders chosen frames into `docs/images/`. When a component changes look or props:
1. Update its demo in `src/docs/stills.jsx` (if needed).
2. Run `npm run docs:images`.
3. Update the props table in `docs/COMPONENTS.md`.

## 9. Extension points (where to add things)

| You want to add | Do this |
|---|---|
| A new video | Copy `src/videos/Template.jsx`, register in `Root.jsx`, add a render script |
| A new scene type used by more than one video | Add a component to `src/lib/`, document it in `COMPONENTS.md`, add a still in `src/docs/stills.jsx` |
| A new diagram shape (array cell, tree node, stack) | Add it to `src/lib/diagram.jsx` using `C` colours and the same sizes; document it and add a doc still |
| A new colour | Do not add one. Ask the channel owner. |
| A new sound | Replace or extend the files in `public/` and, if it is a new role, add a prop in `CodeBlock`/`TypingSound` |

## 10. Known limitations

- Diagram components currently cover linked-list style nodes, arrows, labels and pointers. Arrays, trees and stacks are drawn with plain SVG elements in the scene (see `ArrayScene` in `src/videos/LinkedList.jsx`) until components exist.
- Each typed character creates one audio element. Very long code blocks (hundreds of characters) render slowly. Keep code blocks short.
- Scene lengths are fixed numbers in frames, not calculated from content. Use the formulas in the playbook.
