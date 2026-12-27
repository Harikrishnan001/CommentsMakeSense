# Style guide

Every video must look and feel like the same channel. This file contains the exact values to use. When in doubt, copy a number from here instead of inventing one.

## 1. Look and feel

- A **dark, sharp, zoomed-in VS Code editor** fills the whole frame. Background `C.bg` (`#1e1e1e`).
- Text is large (44 to 130 px) so it is readable on a phone.
- Code is **typed key by key** with keystroke sounds. A cursor is visible while typing and blinks when idle.
- **The takeaway of each scene is a green `// comment`** typed at the bottom. It is always the last thing to appear in the scene.
- Calm and clean: one idea per scene, no clutter, no decoration.

## 2. Canvas

| Property | Value |
|---|---|
| Size | 1920 × 1080 |
| Frame rate | 30 fps |
| Font | JetBrains Mono (`fontFamily` from `src/lib/theme.js`) |
| Ligatures | Off (`fontVariantLigatures: "none"`). `Scene` and `SceneSeries` set this. |
| Character width | `0.6 × fontSize` |
| Line height (code) | `1.5 × fontSize` |

## 3. Colours (only use `C` from `src/lib/theme.js`)

| Key | Hex | Meaning (never use it for anything else) |
|---|---|---|
| `C.bg` | `#1e1e1e` | Background |
| `C.text` | `#d4d4d4` | Default text, punctuation, operators |
| `C.comment` | `#6a9955` | Comments, takeaways, chapter labels, recap |
| `C.kw` | `#c586c0` | Control-flow keywords: `while`, `if`, `return`, `for`, `import` |
| `C.type` | `#569cd6` | Types and declaration keywords: `int`, `char`, `struct`, `const`, `void` |
| `C.struct` | `#4ec9b0` | Struct and class names (`Node`) |
| `C.fn` | `#dcdcaa` | Function names (`bsearch`, `printf`) |
| `C.num` | `#b5cea8` | Numbers |
| `C.str` | `#ce9178` | Strings and header names |
| `C.variable` | `#9cdcfe` | Variables and fields (`data`, `next`, `head`) |
| `C.data` | `#4fc1ff` | Data values inside diagrams (node values, array values) |
| `C.error` | `#f14c4c` | Bugs, errors, costly operations (for example elements shifting in an array) |
| `C.focus` | `#ffd166` | The current step: highlighted cell, active pointer, arrow being explained |
| `C.dim` | `#858585` | Line numbers, `NULL`, neutral arrows, secondary text |
| `C.box` | `#2a2d2e` | Fill of nodes and cells |
| `C.line` | `#454545` | Outlines of nodes, cells and dashed placeholders |

Rules:
- Never write a raw hex colour in a scene. If a colour is missing, ask the user instead of adding one.
- At most **one** `C.focus` element at a time unless two things are being compared.
- Red means cost or error only. Do not use it for decoration.

## 4. Layout zones (canvas pixels)

```
+--------------------------------------------------------------+
| // 01  chapter label  (left 90, top 60, 34 px, C.comment)    |
|                                                              |
|  CODE zone                      DIAGRAM zone                 |
|  left 80, top 330               x >= 900, node row y = 330   |
|  44 px, max ~22-24 chars        (nodes 150 x 90)             |
|  per line                                                    |
|                                                              |
|                                                              |
|        // takeaway comment (top 760, 56 px, C.comment)       |
+--------------------------------------------------------------+
```

| Zone | Position | Rules |
|---|---|---|
| Chapter label | `left 90`, `top 60`, 34 px | Set via the `chapter` prop of `Scene` |
| Code | `CodePanel` defaults: `left 80`, `top 330` | 44 px font. Lines longer than about 24 characters cross into the diagram zone. |
| Diagram | `x >= 900`; node row at `ROW_Y = 330` (`NODE_MID = 375`) | Use `Diagram` and the diagram components |
| Takeaway | `top 760`, 56 px | Use `Comment`. Centre it with `left = (1920 - text.length * 0.6 * 56) / 2` |

Full-width diagrams (no code panel), such as the array scene, are centred horizontally and sit around `y = 400`.

Node row positions used so far:
- Three nodes: `xs = [1100, 1300, 1500]`
- Four nodes: `xs = [900, 1100, 1300, 1500]`
- Node width is 150, so the step between nodes is 200 (a 50 px gap for the arrow). `NULL` sits at `xs[last] + 235`.

## 5. Typography sizes

| Element | Size | Component |
|---|---|---|
| Code in a code panel | 44 px | `CodeBlock` (default) |
| Takeaway comment | 56 px | `Comment` (default) |
| Recap block | 60 px | `CodeBlock fontSize={60}` |
| Title | 130 px (short title), 110 px (default) | `TitleCard` |
| Title subtitle | `0.4 × fontSize` | `TitleCard` (automatic) |
| Chapter label | 34 px | `Scene` (automatic) |
| Diagram node value | 40 px | `ListNode` (automatic) |
| Diagram labels (`head`, `curr`) | 38 px | `Pointer` (automatic) |

Never go below 28 px for anything the viewer must read.

## 6. Timing rules (30 fps)

| Thing | Value |
|---|---|
| Scene fade in / out | 8 frames each. Do not put action in the first or last 8 frames. |
| Code typing starts | Frame **8** of the scene |
| Code typing speed | `cps = 0.6` characters per frame (about 18 per second). A line break counts as one character. |
| Takeaway comment typing | Fixed `cps = 0.8` (set by `Comment`) |
| Recap typing | `cps = 0.7` |
| Title typing | 3 frames per character, starts at frame 20 |
| Pause before a new visual after typing | at least 5 frames |
| Takeaway comment start | **10 frames after the last visual animation finishes** (never less than 5) |
| Hold after the comment finishes | at least **30 frames** before the scene ends (this includes the 8-frame fade) |
| Smooth movement duration | 20 to 35 frames (use `ease`) |
| Fade-in duration | 15 frames (`useFade` default) |
| Arrow draw duration | 15 frames |

### Standard scene lengths

| Scene type | Frames | Seconds |
|---|---|---|
| Opening title card | 150 | 5 |
| Problem or concept scene | 240 to 330 | 8 to 11 |
| Recap | 210 | 7 |
| Outro title card | 150 | 5 |
| **Whole video** | 30 to 60 seconds | 900 to 1800 frames |

Compute exact durations with the formulas in [VIDEO_PLAYBOOK.md](VIDEO_PLAYBOOK.md).

## 7. Sound

- Only **keystroke sounds**, produced by `CodeBlock`, `TitleCard` and `TypingSound`. They come from `public/key1.wav` to `key4.wav`, `space.wav` and `ctrl.wav`.
- No background music, no room noise, no voiceover in the code. (Voiceover is added later in an external editor.)
- Silent typing (`sound={false}`) is allowed only for a second code block that types at the same time as another.

## 8. Writing the words

### Takeaway comments
- Start with `// ` and a **lowercase** letter.
- **At most 50 characters** (the comment must fit the 1920 px width at 56 px: `text.length * 33.6 + left <= 1900`).
- State the idea as a short sentence, often with a colon and the cost: `// insert at the front: shift everything, O(n)`.
- Include Big-O when the scene is about speed.
- No emojis, no exclamation marks, no questions that are not answered in the same line.

Good:
- `// each node points to the next one`
- `// O(1): just rewire two pointers`
- `// finding a value? walk node by node, O(n)`

Bad:
- `// This is how linked lists work!!` (uppercase, exclamation marks, says nothing)
- `// a linked list is a linear data structure in which elements are not stored at contiguous memory locations` (too long)

### Chapter labels
Format: `// 01  the problem with arrays` (two digits, **two spaces**, lowercase phrase of 2 to 5 words). Numbers go up per scene that has a label. The title and recap scenes have no label.

### Titles and subtitles
- Title: 1 to 3 words, Title Case, for example `Linked List`.
- Subtitle: starts with `// `, lowercase, at most 40 characters, lists what the viewer will learn, for example `// pointers, nodes, O(1) inserts`.
- The title is typed plain, then Ctrl+/ turns it into `// Title` (this is automatic in `TitleCard`).

### Recap
Exactly four lines, all `C.comment`:
```
// Topic Name
// - first key point
// - second key point
// - third key point
```
Each bullet is at most 35 characters.

### Outro
Always `TitleCard` with the title `Comments Make Sense`, no subtitle, 150 frames. Do not change this text.

## 9. Code samples inside videos

- Language: **C** unless the topic needs another language. Keep the same syntax colour mapping (section 3).
- 3 to 6 lines per code block. Shorter is better. Real, correct, compilable code.
- Indent with 4 spaces, written inside the token text (`"    int "`).
- Descriptive but short names (`head`, `curr`, `data`, `next`).
- Highlight with `active={lineIndex}` in the order the explanation goes. Lines are 0-based.
- No code comments inside the code (the takeaway comment is the only comment).

## 10. Diagram conventions

- Start from the components in `src/lib/diagram.jsx`. Do not draw custom SVG unless nothing fits. If you must, keep the same colours, stroke widths (3 to 5) and corner radius (10).
- Nodes and arrows **appear in reading order** (left to right, top to bottom), one at a time, 20 to 30 frames apart.
- Arrows draw themselves (`progress` 0 to 1 over 15 frames) after the node they leave appears.
- A pointer (`head`, `curr`) is a `Pointer` in `C.focus`. Moving a pointer is done by changing its `x` with `interpolate(..., ease)`.
- The highlighted element (`glow` or `ptrGlow`) matches the code line that is currently `active`.
- Show cost in `C.error` (for example values shifting in an array) and the fix in `C.focus` or default colours.
- Do not show more than 5 nodes. If more are needed, use `...` as a `Label`.

## 11. Decisions already made (do not change)

These came from the channel owner. Do not reverse them.

1. **No camera effects.** No blur, zoom, drift, vignette, glow or bloom. It must feel like a real VS Code window.
2. **No room tone and no background music.**
3. **Ligatures are off.**
4. **Background code in the intro is C** (a binary search) and is dimmed to 22 % opacity so the typed line is the focus.
5. **The intro line is typed in `// Comments Make Sense` form:** typed plain, Tab-accept for `Comments`, a typo (`Mae` fixed to `Make`), a persistent red squiggle on `Make`, a semicolon that is typed and removed after a pause, then Ctrl+/ comments the line.
6. **Explainer videos end with the outro** `// Comments Make Sense`.
7. **Colour meaning is fixed** (section 3).
8. **JavaScript, not TypeScript.**
9. **Components, not copy-paste:** shared look lives in `src/lib/`.

## 12. Things that look wrong (reject these)

- Text overflowing the right edge or running into the diagram.
- Two things highlighted in `C.focus` for no reason.
- A comment that finishes after the scene starts fading out.
- Nodes that appear before the code that defines them is typed.
- Lowercase/uppercase inconsistencies in titles and chapter labels.
- Any raw hex colour or any font other than JetBrains Mono.
- Long silent gaps (more than 1.5 seconds with nothing changing).
