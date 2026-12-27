# Prompts

Ready-to-paste prompts for AI assistants, including smaller models. Paste the **preamble** first, then one **task prompt**. Replace the `<...>` parts.

Why this works for smaller models: the prompts force a plan before code, point to exact files to copy from, and end with a checklist.

## Preamble (paste first, every time)

```
You are working in the "Comments Make Sense" Remotion repository.
Before you do anything, read these files completely and in this order:
1. AGENTS.md
2. docs/ai/STYLE_GUIDE.md
3. docs/ai/ARCHITECTURE.md
4. docs/ai/VIDEO_PLAYBOOK.md
5. docs/COMPONENTS.md
Rules you must follow:
- JavaScript only (.js/.jsx), never TypeScript.
- Reuse components from src/lib/. Start new videos by copying src/videos/Template.jsx.
- Use colours only through C from src/lib/theme.js.
- Do not invent technical facts. If the brief is missing something, ask me.
- Work in small steps. First write the plan, then implement.
- After implementing, render stills with `npx remotion still` and look at them.
- Finish by running through docs/ai/QUALITY_CHECKLIST.md and report what you could not verify.
```

## The content brief (fill this in for every new video)

```
TOPIC:
ONE-SENTENCE PROMISE:
AUDIENCE LEVEL: (beginner / intermediate)
CODE LANGUAGE: (C by default)
TARGET LENGTH: (seconds, 30 to 60)
KEY POINTS (3 to 5, in order):
1.
2.
3.
CODE FOR EACH SCENE (3 to 6 lines each):
-
DIAGRAM TYPE: (linked list nodes / array / other)
ANY EXTRA REQUEST:
```

### Filled example

```
TOPIC: Linked list
ONE-SENTENCE PROMISE: Why inserting at the front is fast.
AUDIENCE LEVEL: beginner
CODE LANGUAGE: C
TARGET LENGTH: 55
KEY POINTS:
1. Arrays shift every element on insert at the front: O(n)
2. A node holds data and a pointer to the next node
3. Insert at head only rewires two pointers: O(1)
4. Finding a value means walking node by node: O(n)
CODE FOR EACH SCENE:
- struct Node { int data; struct Node *next; };
- Node *n = new_node(5); n->next = head; head = n;
- Node *curr = head; while (curr != NULL) { curr = curr->next; }
DIAGRAM TYPE: linked list nodes
ANY EXTRA REQUEST: none
```
(This is the brief behind `src/videos/LinkedList.jsx`.)

## Task prompts

### 1. Make a new video

```
TASK: Create a new explainer video from this content brief.
<paste the brief>

Do these steps in order and show me the result of each step:
1. Write the scene plan table described in docs/ai/VIDEO_PLAYBOOK.md section 3 (scene, chapter label, visuals with frames, code lines, takeaway comment). Check every takeaway comment against the style guide (lowercase, 50 characters or fewer).
2. Compute every scene duration with the formulas in docs/ai/VIDEO_PLAYBOOK.md section 4. Show the arithmetic.
3. Copy src/videos/Template.jsx to src/videos/<Topic>.jsx and implement the scenes using the recipes in section 6.
4. Register the composition in src/Root.jsx and add a render:<topic> script in package.json.
5. Render stills for every scene (three frames per scene: code typed, diagram complete, comment complete). Open each image and fix any problem you see.
6. Go through docs/ai/QUALITY_CHECKLIST.md and list each item as passed, failed or not verified.
7. Render the full video with npm run render:<topic>.
Report: scene list with durations, total seconds, the render command, anything not verified.
```

### 2. Add or change one scene

```
TASK: In src/videos/<Topic>.jsx, <describe the change: add a scene after scene N / change the takeaway / add a step>.
Steps:
1. Find the scene function and its entry in the SCENES array.
2. Write the new timing with the formulas in docs/ai/VIDEO_PLAYBOOK.md section 4 and update the scene duration in SCENES.
3. Make the change. Keep every other scene unchanged.
4. Render stills at: code typed, diagram complete, comment complete. Look at them.
5. Run the checklist items in docs/ai/QUALITY_CHECKLIST.md sections B, C and D.
Report what changed and the new total video length in seconds.
```

### 3. Add a reusable component (for example an array cell or a tree node)

```
TASK: Add a new reusable component <Name> for <purpose> to src/lib/<file>.
Requirements:
- Follow the style of the existing components in src/lib/diagram.jsx (props with defaults, colours from C, sizes in the style guide).
- It must work inside <Diagram> and take x, y, opacity and glow-style props like ListNode.
- Update docs/COMPONENTS.md with a props table and an example (same format as the other components).
- Add an isolated still to src/docs/stills.jsx, add it to DOC_STILLS and to the IMAGES list in scripts/render_doc_images.mjs, then run npm run docs:images and look at the image.
- Do not change existing components.
Report: the file changed, the props, and the screenshot path.
```

### 4. Fix a visual problem

```
TASK: Fix this problem in <video or scene>: <describe, for example "the comment is cut off" / "text overlaps the diagram">.
Steps:
1. Render a still at the frame where the problem is visible and look at it.
2. Find the cause using docs/ai/VIDEO_PLAYBOOK.md section 9 (common mistakes) and docs/ai/STYLE_GUIDE.md section 12.
3. Change only what is needed.
4. Render the same frame again and confirm it is fixed. Check one frame before and one after.
Report the cause and the change.
```

### 5. Review a video file (no changes, only a report)

```
TASK: Review src/videos/<Topic>.jsx without changing it.
Go through docs/ai/QUALITY_CHECKLIST.md item by item. For each failed item give: the line or scene, what is wrong, and the exact fix. End with a list of the three most important fixes.
```

### 6. Write a better takeaway comment

```
TASK: Rewrite these takeaway comments to match docs/ai/STYLE_GUIDE.md section 8: <list>.
Give 3 options for each. Every option starts with "// " and a lowercase letter, has at most 50 characters, states the idea or the cost, and has no emojis or exclamation marks.
```

### 7. Plan the next five videos

```
TASK: Suggest five next video topics for the channel (programming concepts for beginners that suit typed code and simple box-and-arrow diagrams).
For each give: topic, one-sentence promise, the scene plan (docs/ai/VIDEO_PLAYBOOK.md section 2), which existing diagram components can be reused, and which new diagram component would be needed.
Do not write code.
```

## Tips for using smaller models

- Give **one task prompt at a time** and review the result before the next.
- If the model skips reading the docs, paste the contents of `AGENTS.md` and `docs/ai/STYLE_GUIDE.md` directly into the chat.
- If output drifts from the style, reply with: "Re-read docs/ai/STYLE_GUIDE.md section <N> and fix your output."
- Ask the model to **show the timing arithmetic**. Most layout bugs are wrong numbers.
- Always ask for rendered stills. Models that only edit code without looking at images produce more mistakes.
