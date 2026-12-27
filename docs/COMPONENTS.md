# Component reference

Reusable components for building "Comments Make Sense" videos. Everything lives in `src/lib/` and is shared by every video in `src/videos/`.

- Canvas: **1920 × 1080** at **30 fps**.
- Inside a scene, frame numbers are **scene-local**: they start at 0 when the scene's `Sequence` starts.
- Look: dark VS Code editor, code typed one key at a time, and the takeaway of each scene as a green `// comment`.

The screenshots in this document are generated from real components (`src/docs/stills.jsx`) by `npm run docs:images`, so they always match the code. The same stills are in Remotion Studio (`npm run dev`) under the **docs** folder.

## Contents

1. [Quick start](#quick-start)
2. [Style guide](#style-guide): colours, layout zones, timing
3. [Component index](#component-index)
4. [`theme.js`](#themejs): `C`, `fontFamily`
5. [`anim.js`](#animjs): `clamp`, `ease`, `useFade`
6. [`CodeBlock.jsx`](#codeblockjsx): `CodeBlock`, `Cursor`, `TypingSound`
7. [`diagram.jsx`](#diagramjsx): `Diagram`, `ListNode`, `Arrow`, `Label`, `Pointer`, `Chain`
8. [`layout.jsx`](#layoutjsx): `CodePanel`, `Comment`, `SceneSeries`, `totalDuration`
9. [`Scene.jsx`](#scenejsx): `Scene`, `TitleCard`
10. [Sounds](#sounds)
11. [Adding a new video](#adding-a-new-video)
12. [Regenerating the screenshots](#regenerating-the-screenshots)
13. [Troubleshooting](#troubleshooting)

---

## Quick start

```jsx
import React from "react";
import { CodeBlock } from "../lib/CodeBlock";
import { Chain, Diagram, Pointer } from "../lib/diagram";
import { CodePanel, Comment, SceneSeries, totalDuration } from "../lib/layout";
import { Scene, TitleCard } from "../lib/Scene";
import { C } from "../lib/theme";

const Example = ({ duration }) => (
  <Scene duration={duration} chapter="// 01  example">
    <CodePanel>
      <CodeBlock
        start={8}
        lines={[[["int ", C.type], ["x", C.variable], [" = 5;", C.text]]]}
      />
    </CodePanel>
    <Diagram>
      <Chain xs={[1100, 1300]} values={[1, 2]} />
      <Pointer x={1175} labelY={235} tailY={252} tipY={322} text="head" />
    </Diagram>
    <Comment text="// one idea per scene" start={60} left={600} />
  </Scene>
);

const SCENES = [
  [150, (d) => <TitleCard title="Example" duration={d} />],
  [200, (d) => <Example duration={d} />],
];

export const EXAMPLE_DURATION = totalDuration(SCENES);
export const ExampleVideo = () => <SceneSeries scenes={SCENES} />;
```

A full working video that uses all of this is `src/videos/LinkedList.jsx`.

---

## Style guide

### Colours

Each colour has one meaning. Pick colours by meaning, never by looks.

![Colour palette](images/palette.png)

Use `C.error` (red) for bugs and costly operations, `C.focus` (yellow) for whatever the viewer should look at right now, `C.comment` (green) for explanations, and `C.data` (cyan) for values.

### Layout zones

A scene has four zones. Keeping to them makes every video feel the same.

![Layout zones](images/layout.png)

| Zone | Where | Notes |
|---|---|---|
| Chapter label | top-left, `left 90`, `top 60` | Set with the `chapter` prop of `Scene`. |
| Code | left side, `x 80`, `y 330` | At 44 px, about 22–24 characters fit before `x 900`. |
| Diagram | right side, from `x 900`; the node row is at `y 330` | Use canvas pixel coordinates. |
| Takeaway comment | bottom, `y 760` | The last thing to appear in a scene. |

### Timing conventions

- Start typing about **8 frames** into a scene, after the fade-in.
- Scenes fade in and out over **8 frames**, so avoid action in the first and last 8 frames.
- Typing speed is **0.6–0.8 characters per frame** (about 18–24 characters per second).
- One idea per scene. The green comment appears last.

---

## Component index

| Component | File | Visual | Purpose |
|---|---|---|---|
| [`C`, `fontFamily`](#themejs) | `theme.js` | palette | Colours and font |
| [`clamp`, `ease`, `useFade`](#animjs) | `anim.js` | no | Animation helpers |
| [`CodeBlock`](#codeblock) | `CodeBlock.jsx` | yes | Typed, coloured code with a focus line |
| [`Cursor`](#cursor) | `CodeBlock.jsx` | yes | The text cursor |
| [`TypingSound`](#typingsound) | `CodeBlock.jsx` | no (audio) | Keystroke sounds at chosen frames |
| [`Diagram`](#diagram) | `diagram.jsx` | container | Canvas-sized SVG for diagrams |
| [`ListNode`](#listnode) | `diagram.jsx` | yes | One linked-list node |
| [`Arrow`](#arrow) | `diagram.jsx` | yes | Arrow that can draw itself |
| [`Label`](#label) | `diagram.jsx` | yes | Centred text in a diagram |
| [`Pointer`](#pointer) | `diagram.jsx` | yes | Named pointer (`head`, `curr`) |
| [`Chain`](#chain) | `diagram.jsx` | yes | Row of nodes ending in `NULL` |
| [`CodePanel`](#codepanel) | `layout.jsx` | position only | Places code in the code zone |
| [`Comment`](#comment) | `layout.jsx` | yes | Typed green takeaway line |
| [`SceneSeries`, `totalDuration`](#sceneseries-and-totalduration) | `layout.jsx` | no | Plays scenes one after another |
| [`Scene`](#scene) | `Scene.jsx` | fade and label | Scene wrapper |
| [`TitleCard`](#titlecard) | `Scene.jsx` | yes | Title typed, then commented out |

---

## `theme.js`

```js
import { C, fontFamily } from "../lib/theme";
```

| Export | Type | Description |
|---|---|---|
| `C` | object of hex strings | The palette shown above. Keys: `bg`, `text`, `comment`, `kw`, `type`, `struct`, `fn`, `num`, `str`, `variable`, `data`, `error`, `focus`, `dim`, `box`, `line`. |
| `fontFamily` | string | JetBrains Mono (loaded with `@remotion/google-fonts`). `Scene` and `SceneSeries` apply it for you. Only use it directly for custom wrappers. |

Use `C.<key>` for token colours in `CodeBlock` lines and for diagram colours.

---

## `anim.js`

Not visual. Small helpers for Remotion's `interpolate`.

```js
import { clamp, ease, useFade } from "../lib/anim";
```

| Export | Description |
|---|---|
| `clamp` | `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }`. Spread it into the options of `interpolate` so values stop at the ends of the range. |
| `ease` | `clamp` plus a cubic ease-in-out. Use it for movement, so things accelerate and slow down. |
| `useFade()` | Hook. Returns `fade(from, len = 15)`, a function that gives an opacity going `0 → 1` between scene-local frames `from` and `from + len`. |

```jsx
const frame = useCurrentFrame();
const fade = useFade();

const x = interpolate(frame, [90, 110], [0, 170], ease);      // smooth move, frames 90 to 110
const arrow = interpolate(frame, [110, 140], [0, 1], clamp);  // draw progress
const opacity = fade(40);                                     // fades in over frames 40 to 55
```

---

## `CodeBlock.jsx`

### `CodeBlock`

Syntax-coloured code that types in one key at a time, with a cursor and keystroke sounds. One line can be focused while the rest dims.

**Typing in progress** (`start=0`, `cps=0.6`, frame 12):

![CodeBlock while typing](images/codeblock-typing.png)

**Finished**, all lines normal:

![CodeBlock finished](images/codeblock-done.png)

**Focused line** (`active={1}`): line 2 is bright and highlighted, the other lines dim:

![CodeBlock with an active line](images/codeblock-active.png)

**Options** (`fontSize={60}`, `gutter={false}`):

![CodeBlock options](images/codeblock-options.png)

#### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `lines` | array | **required** | The code. An array of lines; each line is an array of `[text, colour]` tokens, e.g. `[["int ", C.type], ["x", C.variable]]`. Put indentation inside the token text (`"    int "`). An empty line is `[]`. |
| `start` | number (frames) | `0` | Scene-local frame at which typing begins. The block renders nothing before this frame. |
| `cps` | number | `0.6` | Characters (keystrokes) revealed per frame. `0.6` is about 18 characters per second; `1` is 30 per second. A line break counts as one keystroke. |
| `fontSize` | number (px) | `44` | Font size. Line height is `1.5 × fontSize` and character width is `0.6 × fontSize`. |
| `active` | number or `null` | `null` | Zero-based index of the line to focus. That line stays bright with a light background; all other lines dim to 28 % opacity. `null` shows every line normally. |
| `gutter` | boolean | `true` | Show line numbers on the left. Turn off for titles and comments. |
| `sound` | boolean | `true` | Play a keystroke sound for every typed character. Set `false` for silent typing. |
| `soundFiles` | array of strings | `["key1.wav", "key2.wav", "key3.wav", "key4.wav"]` | Sound files from `public/`. Keystroke `i` plays `soundFiles[i % soundFiles.length]`, so one file gives the same sound every time and several files give variety. |
| `soundVolume` | number | `1` | Multiplier for the volume (capped at full volume). `0.5` is quieter, and values above `1` make the quieter variations louder. |
| `cursor` | object | `{}` | Options passed to [`Cursor`](#cursor): `color`, `variant`, `width`, `height`. For example `{{ color: C.focus, variant: "block" }}`. The size always follows `fontSize`. |

#### Behaviour

- Typing is a pure function of the frame: `floor((frame − start) × cps)` characters are visible, so scrubbing in the studio always shows the right state.
- While typing, the cursor is solid. After the last character it blinks every 15 frames at the end of the last line.
- `active` changes take effect immediately. Drive it from the current frame to step through the code.
- Roughly one audio element is created per character. See [Troubleshooting](#troubleshooting) for very long blocks.

#### Example: step through code

```jsx
const frame = useCurrentFrame();
const active = frame < 105 ? null : frame < 150 ? 1 : 2;   // nothing, then line 2, then line 3

<CodeBlock
  start={8}
  cps={0.6}
  active={active}
  lines={[
    [["struct ", C.type], ["Node", C.struct], [" {", C.text]],
    [["    int ", C.type], ["data", C.variable], [";", C.text]],
    [["    struct ", C.type], ["Node ", C.struct], ["*", C.text], ["next", C.variable], [";", C.text]],
    [["};", C.text]],
  ]}
/>
```

#### Example: change or disable the sound

```jsx
<CodeBlock lines={lines} sound={false} />                        {/* silent */}
<CodeBlock lines={lines} soundVolume={0.5} />                    {/* quieter */}
<CodeBlock lines={lines} soundFiles={["mechanical.wav"]} />      {/* your own file from public/ */}
<CodeBlock lines={lines} soundFiles={["soft1.wav", "soft2.wav"]} soundVolume={0.8} />
```

#### Example: change the cursor

```jsx
<CodeBlock lines={lines} cursor={{ color: C.focus }} />                    {/* yellow bar */}
<CodeBlock lines={lines} cursor={{ variant: "block" }} />                  {/* block cursor */}
<CodeBlock lines={lines} cursor={{ variant: "underline", color: C.data }} />
<CodeBlock lines={lines} cursor={{ width: 0.2 }} />                        {/* thick bar */}
```

---

### `Cursor`

The text cursor used by `CodeBlock` and `TitleCard`. Use it for custom typed text. Its colour, shape, width and height are configurable.

![Cursor variants and options](images/cursor.png)

Top row: the three `variant`s. Bottom row: `color`, `width`, `height` and `on={false}`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | number (px) | **required** | The font size of the text next to it. `width` and `height` are multiples of this. |
| `on` | boolean | `true` | Visibility. Pass `false` for the "off" half of a blink. |
| `color` | colour | `"#aeafad"` | Fill colour, e.g. `C.focus`. |
| `variant` | `"line"`, `"block"` or `"underline"` | `"line"` | Shape. `line` is a thin vertical bar (width `0.08`, height `1.1`), `block` is a character-sized box (width `0.6`, height `1.1`, drawn at 55 % opacity so text stays readable) and `underline` is a bar under the next character (width `0.6`, height `0.08`). |
| `width` | number | from `variant` | Width as a multiple of `size`. Overrides the variant's width. `0.2` is a thick bar. |
| `height` | number | from `variant` | Height as a multiple of `size`. Overrides the variant's height. Values above about `1.3` make the line taller than the text. |

```jsx
const blink = Math.floor(frame / 15) % 2 === 0;
<span>{text}<Cursor size={60} on={blink} color={C.focus} variant="block" /></span>
```

---

### `TypingSound`

Not visual. Plays one keystroke sound at each listed frame. `CodeBlock` and `TitleCard` use it internally; use it directly for custom typing.

| Prop | Type | Description |
|---|---|---|
| `frames` | array of numbers | Scene-local frames at which to play a sound. |
| `files` | array of strings, default `["key1.wav", "key2.wav", "key3.wav", "key4.wav"]` | Sound files from `public/`, cycled in order per keystroke. |
| `volume` | number, default `1` | Volume multiplier (capped at full volume). |

Every sound has slight random-looking pitch and volume variation, so repeated keystrokes of one file still sound natural.

```jsx
<TypingSound frames={[10, 13, 15, 19, 22]} />
<TypingSound frames={[10, 13, 15]} files={["mechanical.wav"]} volume={0.6} />
```

---

## `diagram.jsx`

All diagram pieces are SVG elements and **must be placed inside `<Diagram>`**. Coordinates are canvas pixels, so the point `(x, y)` is at the same place on screen.

### `Diagram`

A 1920 × 1080 SVG layer placed at the top-left of its parent. It takes only `children` (SVG elements). Put `CodeBlock`, `Comment` and `CodePanel` outside it.

```jsx
<Diagram>
  <ListNode x={1100} y={330} value={10} />
</Diagram>
```

### `ListNode`

One linked-list node: a data cell (100 px wide) and a pointer cell (50 px wide) with a dot. The node is `150 × 90` (`NODE_W`, `DATA_W` and `NODE_H` are exported).

![ListNode variants](images/listnode.png)

| Prop | Type | Default | Description |
|---|---|---|---|
| `x`, `y` | number | **required** | Top-left corner, in canvas pixels. |
| `value` | string or number | **required** | Text shown in the data cell. |
| `opacity` | number 0–1 | `1` | Opacity of the whole node. Combine with `useFade` for appear animations. |
| `glow` | colour or `null` | `null` | Draws an outline of this colour around the **data cell**. Use `C.focus` for "this is the value we are talking about". |
| `ptrGlow` | colour or `null` | `null` | Draws an outline of this colour around the **pointer cell**. Use it when explaining the `next` pointer. |

```jsx
<ListNode x={1100} y={330} value={20} glow={active === 1 ? C.focus : null} />
```

### `Arrow`

A straight arrow with an arrowhead. It can draw itself from tail to tip.

![Arrow variants](images/arrow.png)

| Prop | Type | Default | Description |
|---|---|---|---|
| `x1`, `y1` | number | **required** | Tail (start). |
| `x2`, `y2` | number | **required** | Tip (end). The arrowhead points along the line from tail to tip, so diagonal arrows work. |
| `color` | colour | `C.dim` | Line and arrowhead colour. |
| `progress` | number 0–1 | `1` | How much of the arrow is drawn. The head travels with the end of the line. Nothing is drawn at `0`. |
| `width` | number | `4` | Line width in px. |
| `opacity` | number 0–1 | `1` | Opacity. |

```jsx
// Draw the arrow between frames 110 and 140.
<Arrow
  x1={1025} y1={525} x2={1100} y2={375}
  color={C.focus}
  progress={interpolate(frame, [110, 140], [0, 1], clamp)}
/>
```

### `Label`

Centred text inside a diagram.

![Label variants](images/label.png)

| Prop | Type | Default | Description |
|---|---|---|---|
| `x` | number | **required** | Horizontal **centre** of the text. |
| `y` | number | **required** | **Baseline** of the text (the line the letters sit on), not the top. |
| `text` | string or number | **required** | The text. |
| `color` | colour | `C.text` | Text colour. |
| `size` | number (px) | `36` | Font size. |
| `opacity` | number 0–1 | `1` | Opacity. |

### `Pointer`

A named pointer, such as `head` or `curr`: a coloured label with an arrow pointing at a node. The arrow runs vertically from `tailY` to `tipY`.

![Pointer above and below a node](images/pointer.png)

| Prop | Type | Default | Description |
|---|---|---|---|
| `x` | number | **required** | Horizontal centre of the label and the arrow. For a node at `nodeX`, use `nodeX + 75` to centre on it. |
| `labelY` | number | **required** | Baseline of the label text. |
| `tailY` | number | **required** | Where the arrow starts (next to the label). |
| `tipY` | number | **required** | Where the arrowhead ends (next to the node). `tipY > tailY` points down; `tipY < tailY` points up. |
| `text` | string | **required** | The pointer's name. |
| `color` | colour | `C.focus` | Colour of the label and arrow. |
| `opacity` | number 0–1 | `1` | Opacity. |

```jsx
// Above a node whose row is at y = 330 (ROW_Y), pointing down:
<Pointer x={1175} labelY={235} tailY={252} tipY={322} text="head" />

// Below the node, pointing up:
<Pointer x={cx} labelY={535} tailY={490} tipY={432} text="curr" />
```

Animate a pointer by changing `x` over time with `interpolate(..., ease)`.

### `Chain`

A row of linked-list nodes joined by arrows, ending in `NULL`. The row is placed at `y = ROW_Y` (330); `NODE_MID` (375) is the vertical middle of the nodes, handy for custom arrows that start or end at a node.

![Chain with glow and ptrGlow](images/chain.png)

In the screenshot node 2's data cell has `glow` (yellow) and node 3's pointer cell has `ptrGlow` (red).

| Prop | Type | Default | Description |
|---|---|---|---|
| `xs` | array of numbers | **required** | Left x of each node. Nodes are 150 px wide, so a 200 px step leaves a 50 px gap for the arrow. |
| `values` | array | **required** | The value for each node. Must be the same length as `xs`. |
| `nodeOpacity` | `(i) => number` | `() => 1` | Opacity of node `i` and of the arrow leaving it (and of the `NULL` label for the last node). Use it to make nodes appear one by one. |
| `arrowProgress` | `(i) => number` | `() => 1` | Draw progress 0–1 of the arrow leaving node `i`. The last node's arrow points to `NULL`. |
| `glow` | `(i) => colour or null` | none | Return a colour to outline the data cell of node `i`, or `null` for no outline. |
| `ptrGlow` | `(i) => colour or null` | none | Return a colour to outline the pointer cell of node `i`, or `null`. |

Details: arrows start at the pointer dot (`x + 125`); the `NULL` label is centred at `xs[last] + 235`, so keep the last node's `x` at or below about 1550 on a 1920 canvas.

```jsx
// Nodes appear one by one; each arrow draws after its node appears.
const starts = [100, 130, 160];
<Chain
  xs={[1100, 1300, 1500]}
  values={[10, 20, 30]}
  nodeOpacity={(i) => fade(starts[i])}
  arrowProgress={(i) => interpolate(frame, [starts[i] + 15, starts[i] + 30], [0, 1], clamp)}
  glow={() => (active === 1 ? C.focus : null)}
/>
```

For a non-linear layout (for example a node sliding into the row), draw that node with `ListNode` and `Arrow` yourself and use `Chain` for the rest. See `InsertScene` in `src/videos/LinkedList.jsx`.

---

## `layout.jsx`

### `CodePanel`

Positions its children absolutely in the code zone. It has no visuals of its own; wrap a `CodeBlock` in it (see the layout screenshot above).

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | node | | Usually a `CodeBlock`. |
| `left` | number (px) | `80` | Left offset. |
| `top` | number (px) | `330` | Top offset. This lines the first code line up with the node row at `y = 330`. |

### `Comment`

The typed green takeaway line near the bottom of a scene. The typing speed (0.8 characters per frame) and style (no gutter) are fixed so every video matches.

![Comment](images/comment.png)

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` | string | **required** | The full text, including the leading `// `. |
| `start` | number (frames) | **required** | Scene-local frame at which typing begins. |
| `left` | number (px) | **required** | Left x. To centre horizontally: `(1920 − text.length × 0.6 × fontSize) / 2`. |
| `top` | number (px) | `760` | Top y. |
| `fontSize` | number (px) | `56` | Font size. Each character is `0.6 × fontSize` wide (33.6 px at 56). |

Typing takes `text.length / 0.8` frames. Make sure `start + text.length / 0.8` is before the scene's fade-out (`duration − 8`). The text is 35 characters here, so it needs about 44 frames.

```jsx
<Comment text="// O(1): just rewire two pointers" start={235} left={405} />
```

### `SceneSeries` and `totalDuration`

Not visual. They run your scenes one after another on the dark background.

`scenes` is an array of `[durationInFrames, renderFunction]`. The render function receives that scene's duration, which you pass to `Scene` or `TitleCard`.

| Export | Signature | Description |
|---|---|---|
| `SceneSeries` | `<SceneSeries scenes={SCENES} />` | Plays each scene in its own `Sequence`, starting each where the previous one ends. Also sets the background and font. |
| `totalDuration` | `totalDuration(scenes) => number` | Sum of the durations. Use it as the composition's `durationInFrames`. |

```jsx
const SCENES = [
  [150, (d) => <TitleCard title="Stacks" duration={d} />],
  [240, (d) => <PushScene duration={d} />],
];
export const STACKS_DURATION = totalDuration(SCENES);
export const Stacks = () => <SceneSeries scenes={SCENES} />;
```

---

## `Scene.jsx`

### `Scene`

Wrapper for every scene. It fades the scene in and out, sets the font, turns off font ligatures (like a default VS Code), and shows an optional chapter label. See the layout screenshot above for the chapter label (top-left).

| Prop | Type | Default | Description |
|---|---|---|---|
| `duration` | number (frames) | **required** | The scene's length. Must equal the real `Sequence` length, because the fade-out starts at `duration − 8`. Pass the value `SceneSeries` gives you. |
| `chapter` | string | none | Small green label at the top-left (`left 90`, `top 60`), such as `"// 02  the idea"`. |
| `children` | nodes | | The scene's content. |

The scene is invisible at frame 0, fully visible from frame 8, and fades out over its last 8 frames.

### `TitleCard`

The signature title. The text is typed, then commented out with Ctrl+/ (with a double key sound), then an optional subtitle is typed in green.

**Typing** (frame 40):

![TitleCard while typing](images/titlecard-typing.png)

**Finished** (frame 140), title commented out and subtitle typed:

![TitleCard finished](images/titlecard-done.png)

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | string | **required** | The title. It is typed at 3 frames per character and ends up as `// title`. |
| `subtitle` | string | none | A second line typed in green after the title is commented out. Include the leading `// ` yourself. |
| `duration` | number (frames) | **required** | The card's length, used for the fade-out. |
| `fontSize` | number (px) | `110` | Title font size. The commented title is `(title.length + 3) × 0.6 × fontSize` wide; keep that under about 1700 px. The subtitle is `0.4 × fontSize`. |
| `cursor` | object | `{}` | Options passed to [`Cursor`](#cursor): `color`, `variant`, `width`, `height`. |

**Timeline** (frames from the start of the card):

| Event | Frame |
|---|---|
| Typing starts | 20 |
| Typing ends | `20 + 3 × title.length` |
| Ctrl+/ toggle (title turns green and gets `// `) | typing end + 24 |
| Subtitle starts | toggle + 14 (types at 0.8 characters per frame) |

Example: `"Linked List"` (11 characters) toggles at frame 77 and starts the subtitle at frame 91, so a 150-frame card fits a subtitle of about 40 characters.

```jsx
<TitleCard
  title="Linked List"
  subtitle="// pointers, nodes, O(1) inserts"
  duration={150}
  fontSize={130}
/>
```

Use `TitleCard` without a subtitle for the closing `Comments Make Sense` outro.

---

## Sounds

`CodeBlock`, `TypingSound` and `TitleCard` read sound files from `public/`:

| File | Used by |
|---|---|
| `key1.wav` to `key4.wav` | Every typed character (cycled, with slight random pitch and volume) |
| `ctrl.wav` | The comment toggle in `TitleCard` |
| `space.wav` | The channel intro (`src/Intro.jsx`) |

The files are synthesised by `npm run sounds` (`scripts/make_sounds.py`). To use real keyboard recordings, replace the files with the same names.

---

## Adding a new video

1. Create `src/videos/MyTopic.jsx`. Build scenes from the components above, list them in a `SCENES` array, and export the component and its duration:
   ```jsx
   export const MY_TOPIC_DURATION = totalDuration(SCENES);
   export const MyTopic = () => <SceneSeries scenes={SCENES} />;
   ```
2. Register it in `src/Root.jsx`:
   ```jsx
   <Composition
     id="MyTopic"
     component={MyTopic}
     durationInFrames={MY_TOPIC_DURATION}
     fps={FPS}
     width={1920}
     height={1080}
   />
   ```
3. Add a render script in `package.json`:
   ```json
   "render:mytopic": "remotion render src/index.js MyTopic out/my-topic.mp4"
   ```
4. Preview with `npm run dev`; render with `npm run render:mytopic`.

---

## Regenerating the screenshots

The screenshots come from small isolated compositions in `src/docs/stills.jsx` (registered in `src/Root.jsx` under the **docs** folder). The list of images and the frame used for each is in `scripts/render_doc_images.mjs`.

```bash
npm run docs:images
```

This writes the PNG files to `docs/images/`. When you add a component or change its look, add a still for it in `stills.jsx`, add a line to the list in the script, and run the command again.

---

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| A diagram piece (`ListNode`, `Arrow`, `Label`, `Pointer`, `Chain`) does not show | It is outside `<Diagram>`. These are SVG elements and only work inside it. `CodeBlock`, `Comment`, `CodePanel` and `Scene` are normal HTML and go outside. |
| Something happens at the wrong time | Frames are scene-local. Inside a scene `useCurrentFrame()` starts at 0, so time everything relative to the scene. |
| Scene fades out at the wrong moment | The `duration` passed to `Scene` or `TitleCard` differs from the real sequence length. Use the `d` that `SceneSeries` passes to your render function. |
| Text runs off the screen or into the diagram | Characters are `0.6 × fontSize` wide. At 44 px about 22–24 characters fit in the code zone; at 56 px a comment can hold about 50 characters from `left 170`. Shorten the text or reduce `fontSize`. |
| Rendering is slow with long code | Each typed character creates an audio element. For long blocks, split them across scenes or set `sound={false}`. |
| A `Comment` is cut off when the scene ends | Typing needs `text.length / 0.8` frames. Start it earlier or lengthen the scene. |
| Colours look inconsistent between videos | Use `C.<name>` by meaning (see the style guide), never raw hex values. |
