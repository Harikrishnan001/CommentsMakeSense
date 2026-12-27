# Video playbook

Step-by-step procedure for turning a topic into a finished video. Follow the steps in order. Do not skip the verification steps.

## 0. Principles

- **One idea per scene.** A video is 4 to 7 scenes.
- **Problem, idea, operation, cost, recap.** This is the default story shape (section 2).
- **Show, then type the takeaway.** The green comment is always the last thing in a scene.
- **Consistency beats creativity.** Reuse the recipes below.

## 1. Inputs you need (the content brief)

Do not start without these. If something is missing, ask the user. Do not make up technical facts.

| Field | Example |
|---|---|
| Topic | Linked list |
| One-sentence promise | "Why inserting at the front is fast" |
| Audience level | Beginner |
| Language of code samples | C |
| Key points (3 to 5, in order) | arrays shift on insert; nodes point to the next; insert at head is O(1); search is O(n) |
| Code sample (3 to 6 lines per scene) | `struct Node { int data; struct Node *next; };` |
| Diagram type | linked list nodes / array / other |
| Target length | 45 seconds |

The brief template is in [PROMPTS.md](PROMPTS.md).

## 2. Story structure

| # | Scene | Purpose | Typical length (frames) |
|---|---|---|---|
| 1 | Title card | Name the topic | 150 |
| 2 | Problem | Show what is hard or slow (often in `C.error`) | 240 |
| 3 | Idea | Introduce the data structure or concept, code + diagram | 300 |
| 4 | Operation A | Show the main operation step by step | 330 |
| 5 | Operation B | Show a second operation or the cost | 270 |
| 6 | Recap | Three bullet takeaways | 210 |
| 7 | Outro | `Comments Make Sense` | 150 |

Shorter videos drop scene 5. Total must be 900 to 1800 frames (30 to 60 seconds).

## 3. Write the scene plan first

Before writing code, write a table like this in your reply or in a scratch note. Every row becomes one scene.

| # | Scene | Chapter label | Visuals in order (frame) | Code lines | Takeaway comment |
|---|---|---|---|---|---|
| 1 | Title | none | title typed, comment toggle, subtitle | none | none |
| 2 | Problem | `// 01  the problem with arrays` | cells (0), value drops (40), shift (90 to 155), place (160) | none | `// insert at the front: shift everything, O(n)` |

Check each row against [STYLE_GUIDE.md](STYLE_GUIDE.md): comment length, chapter label format, zones.

## 4. Timing formulas

Use these to fill in numbers. Do not guess.

```
codeChars    = sum(characters of each code line) + (number of lines - 1)
codeEnd      = 8 + ceil(codeChars / cps)             // cps = 0.6 for code
visualStart  = codeEnd + 5                           // first diagram event
...each further visual event is 15 to 30 frames after the previous one starts...
lastVisualEnd = frame when the last animation finishes
commentStart = lastVisualEnd + 10                    // never less than +5
commentEnd   = commentStart + ceil(commentLength / 0.8)
duration     = commentEnd + 30                       // 30 = hold + 8 frame fade
```

Round the duration up to the next multiple of 5.

Worked example (from `src/videos/Template.jsx`, ConceptScene):
- Code: 3 lines of 13, 13 and 2 characters: `codeChars = 13 + 13 + 2 + 2 = 30`, so `codeEnd = 8 + ceil(30 / 0.6) = 58`.
- Nodes appear at 70, 90, 110. The `head` pointer fades in at 130 and ends at 145, so `lastVisualEnd = 145`.
- Comment of 37 characters: `commentStart = 155`, `commentEnd = 155 + ceil(37 / 0.8) = 202`, `duration = 202 + 30 = 232`, rounded up to **235**.

Other formulas:
- Title card timeline: typing ends at `20 + 3 * title.length`; toggle at `typing end + 24`; subtitle starts at `toggle + 14` and types at 0.8 cps. A 150-frame card fits a title of up to 12 characters with a subtitle of up to 40 characters.
- Recap: `15 + ceil(totalChars / 0.7)` is when typing ends. 210 frames is enough for four short lines.
- Video length in seconds = `total frames / 30`.

## 5. Build steps

1. `cp src/videos/Template.jsx src/videos/<Topic>.jsx` (use PascalCase, for example `Stack.jsx`).
2. In the new file, rename the exports: `TEMPLATE_DURATION` becomes `<TOPIC>_DURATION`, `Template` becomes `<Topic>`.
3. Replace scenes with the recipes in section 6. Keep the `SCENES` array pattern.
4. Register in `src/Root.jsx` (import the component and the duration, add a `<Composition>` with `width={1920}`, `height={1080}`, `fps={FPS}`).
5. Add `"render:<topic>": "remotion render src/index.js <Topic> out/<topic>.mp4"` to `package.json`.
6. Verify (section 7).

## 6. Scene recipes

Each recipe says what to copy. The referenced file is `src/videos/LinkedList.jsx` unless stated.

### 6.1 Title card (first scene)

```jsx
[150, (d) => <TitleCard title="Stack" subtitle="// push, pop, last in first out" duration={d} fontSize={130} />]
```
Rules: title 1 to 3 words, Title Case; subtitle starts with `// `, at most 40 characters. Use `fontSize={130}` for titles up to about 12 characters, `110` for longer ones.

### 6.2 Problem scene (diagram only, shows the cost)

Copy `ArrayScene` from `LinkedList.jsx`. Structure:
- Dashed empty cells (`C.line`) with indices in `C.dim`.
- Existing values in `C.data` boxes. The values that move turn `C.error` while moving.
- The new value drops in with `C.focus`.
- Staggered movement: each value starts 15 frames after the previous one and moves over 20 frames with `ease`.
- Takeaway comment at the bottom, starting 10 frames after the last movement ends.

### 6.3 Concept scene (code on the left, diagram on the right)

Copy `ConceptScene` from `src/videos/Template.jsx` (or `NodeScene` from `LinkedList.jsx`). Order of events:
1. `CodeBlock` types from frame 8.
2. After the code is typed, diagram pieces appear one by one (`useFade`, arrows draw after their node).
3. `active` steps through the code lines while the matching part of the diagram glows (`glow` for data, `ptrGlow` for the pointer cell).
4. A `Pointer` (`head`) appears last.
5. `Comment` starts.

### 6.4 Step-through scene (an operation, like "insert at head")

Copy `InsertScene`. Pattern:
- 3 code lines typed first.
- One code line is `active` at a time (60 to 65 frames each). Line `active` changes at a fixed frame, for example `active = frame >= 110 && frame < 170 ? 1 : frame >= 170 && frame < 235 ? 2 : null`.
- The diagram change for each line happens **while its line is active**: an arrow draws (`progress` over 30 frames), a node moves (`ease` over 35 frames), a `Pointer` slides (change `x` with `interpolate`).
- Static parts of the diagram are visible from frame 0 (`nodeOpacity={() => fade(0)}`).

### 6.5 Traversal scene (a pointer that hops)

Copy `TraverseScene`. Pattern:
- An array of arrival frames `T = [110, 145, 180, 215, 250]` (35 frames apart).
- The pointer x is computed by chaining `interpolate` over the stops: `cx = interpolate(frame, [T[k] - 12, T[k]], [cx, centers[k]], ease)` for each stop.
- The node under the pointer gets `glow={C.focus}`.
- In new videos, start the comment **after** the last hop ends (the existing traverse scene starts it earlier; do not copy that).

### 6.6 Recap scene

Copy `RecapScene` from `Template.jsx`. Four lines, all green comments, `fontSize={60}`, `cps={0.7}`, starts at frame 15, 210 frames long.

### 6.7 Outro

```jsx
[150, (d) => <TitleCard title="Comments Make Sense" duration={d} />]
```
Always the last scene, exactly this text.

## 7. Verification (required)

Run the commands and look at the images. Open every image and check it.

```bash
# frames to check for each scene: just after the code is typed, in the middle of the animation, and at the end
npx remotion still src/index.js <Id> out/check_a.png --frame=<N>
```

To pick frames: scene start frame = sum of the durations of the previous scenes. A frame inside the scene = scene start + local frame.

For every scene check at least three frames: (a) code typed, no diagram yet or diagram partly drawn, (b) diagram fully visible, (c) the comment fully typed (local frame `commentEnd + 5`).

Then go through [QUALITY_CHECKLIST.md](QUALITY_CHECKLIST.md). Render the full video only when it passes: `npm run render:<topic>`.

## 8. Adapting to other topics (plans)

These are starting plans. Items marked **needs a diagram component** require adding a component to `src/lib/diagram.jsx` first (see ARCHITECTURE.md section 9); do not hand-draw it differently in each video.

### Stack
| Scene | Visuals | Code | Takeaway |
|---|---|---|---|
| Problem | undo history: last action must be undone first | none | `// last in, first out` |
| Idea | vertical stack of cells **needs a diagram component** | `int stack[5];`, `int top = -1;` | `// only the top is reachable` |
| Push | new cell lands on top, `top` pointer moves up | `stack[++top] = x;` | `// push: O(1)` |
| Pop | top cell leaves, pointer moves down | `return stack[top--];` | `// pop: O(1)` |

### Binary search
| Scene | Visuals | Code | Takeaway |
|---|---|---|---|
| Problem | scanning every cell of a sorted array (red) **needs array cells** | none | `// checking all of them: O(n)` |
| Idea | sorted array, `lo`, `mid`, `hi` pointers | `int mid = lo + (hi - lo) / 2;` | `// look at the middle first` |
| Step | half of the array dims, `lo` or `hi` moves | `if (a[mid] < k) lo = mid + 1;` | `// each step halves the range` |
| Cost | step counter for sizes 8, 16, 32 | none | `// halving: O(log n)` |

### Queue
Use linked-list nodes (`Chain`) with `head` and `tail` pointers. Enqueue at the tail, dequeue at the head. Takeaway comments: `// enqueue at the tail: O(1)`, `// dequeue from the head: O(1)`.

## 9. Common mistakes (and the fix)

| Mistake | Fix |
|---|---|
| Diagram appears while the code is still typing | Start diagram events after `codeEnd + 5` |
| Comment still typing when the scene fades out | Recompute `duration = commentEnd + 30` |
| `ListNode` or `Arrow` renders nothing | It is outside `<Diagram>` |
| Wrong time in a scene | Using whole-video frames; use scene-local frames |
| Colour not in the palette | Use `C.<key>` by meaning |
| Text crosses into the diagram | Shorten the code line or the comment; characters are `0.6 × fontSize` wide |
| Everything looks different from other videos | You did not start from `Template.jsx`; redo from the template |
| Too long | More than 7 scenes or more than 60 s; drop a scene |
