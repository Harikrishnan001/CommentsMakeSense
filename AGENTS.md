# AGENTS.md

Instructions for AI coding agents working in this repository. Read this file fully before changing anything. It is written so that smaller models can follow it step by step.

## What this project is

Video production for the YouTube channel **"Comments Make Sense"**, built with [Remotion](https://www.remotion.dev) (React renders each video frame).

- Videos explain programming concepts. Every scene looks like a zoomed-in dark VS Code editor.
- Signature idea: **code is typed key by key, and the takeaway of every scene ends as a green `// comment`.**
- Output: 1920 × 1080, 30 fps, MP4.

## Read these documents (in this order)

| Order | File | Read it when |
|---|---|---|
| 1 | This file | Always |
| 2 | [docs/ai/STYLE_GUIDE.md](docs/ai/STYLE_GUIDE.md) | Before writing any visual, text or timing |
| 3 | [docs/ai/ARCHITECTURE.md](docs/ai/ARCHITECTURE.md) | Before editing code or adding files |
| 4 | [docs/ai/VIDEO_PLAYBOOK.md](docs/ai/VIDEO_PLAYBOOK.md) | When asked to make or change a video |
| 5 | [docs/COMPONENTS.md](docs/COMPONENTS.md) | Exact props of every reusable component |
| 6 | [docs/ai/QUALITY_CHECKLIST.md](docs/ai/QUALITY_CHECKLIST.md) | Before saying the work is done |
| 7 | [docs/ai/PROMPTS.md](docs/ai/PROMPTS.md) | Ready-made task prompts and the content brief format |
| 8 | [docs/REMOTION_TUTORIAL.md](docs/REMOTION_TUTORIAL.md) | When you need Remotion basics or official doc links |

## The 12 golden rules

1. **JavaScript only.** Files are `.js` and `.jsx`. Never create `.ts` or `.tsx`. Do not add TypeScript.
2. **Never write a new component if one in `src/lib/` can do the job.** Look at [docs/COMPONENTS.md](docs/COMPONENTS.md) first.
3. **Start a new video by copying `src/videos/Template.jsx`.** Do not start from a blank file.
4. **Colours come from `C` in `src/lib/theme.js`.** Never write raw hex values in scenes. Colour meanings are fixed (see the style guide).
5. **Frames inside a scene are scene-local.** `useCurrentFrame()` starts at 0 when the scene starts.
6. **Every animation is a function of `useCurrentFrame()`.** Never use CSS `animation`, `transition`, `@keyframes`, `setTimeout`, `setInterval`, `Math.random()` or `Date.now()` for anything visual.
7. **Diagram pieces (`ListNode`, `Arrow`, `Label`, `Pointer`, `Chain`) go inside `<Diagram>`.** `CodeBlock`, `Comment`, `CodePanel` go outside it.
8. **Stay inside the layout zones** (code left, diagram right, takeaway comment at the bottom). Coordinates are in the style guide.
9. **Use the fixed timings** (typing speeds, fades, scene lengths). Compute scene durations with the formulas in the playbook. Do not guess.
10. **One idea per scene. The green comment is the last thing to appear.**
11. **Verify by rendering stills and looking at them** (`npx remotion still ...`, then open the image). Never claim a visual result without checking it.
12. **Do not change existing decisions** listed in the style guide section "Decisions already made". Do not "improve" them.

## Commands

| Task | Command |
|---|---|
| Preview in the browser | `npm run dev` |
| Render the channel intro | `npm run render` |
| Render the linked list video | `npm run render:linkedlist` |
| Render the template video | `npm run render:template` |
| Render one frame to check it | `npx remotion still src/index.js <CompositionId> out/check.png --frame=<N>` |
| Regenerate keystroke sounds | `npm run sounds` |
| Regenerate documentation screenshots | `npm run docs:images` |

Output goes to `out/`, which is git-ignored.

## File map (short)

```
src/index.js              entry point, do not edit
src/Root.jsx              registers every composition
src/Intro.jsx, timing.js  the channel intro (special, do not reuse its code)
src/lib/                  reusable components (theme, anim, CodeBlock, diagram, layout, Scene)
src/videos/               one file per video; Template.jsx is the starting point
src/docs/stills.jsx       isolated stills used for documentation screenshots
public/                   keystroke sounds (key1..4.wav, space.wav, ctrl.wav)
docs/                     human and AI documentation
scripts/                  sound generation and doc image rendering
```

## Standard workflow for any video task

1. Read the content brief (format in [docs/ai/PROMPTS.md](docs/ai/PROMPTS.md)). If a field is missing, ask the user. Do not invent facts about the topic.
2. Write the scene plan table (see the playbook).
3. Copy `src/videos/Template.jsx` to `src/videos/<Topic>.jsx`, then fill in scenes using the recipes in the playbook.
4. Register the composition in `src/Root.jsx` and add a `render:<topic>` script in `package.json`.
5. Render stills at the key frames of every scene and look at them.
6. Fix problems, then go through [docs/ai/QUALITY_CHECKLIST.md](docs/ai/QUALITY_CHECKLIST.md).
7. Render the full video only after the checklist passes.
8. Report: what was built, the scene durations, the render command, and anything not verified.

## What not to do

- Do not add npm dependencies unless the user asks.
- Do not change a component's props or behaviour in `src/lib/` without also updating [docs/COMPONENTS.md](docs/COMPONENTS.md) and the matching still in `src/docs/stills.jsx`, then running `npm run docs:images`.
- Do not add blur, zoom, drift, vignette, glow or other camera effects. The look is a real, sharp editor.
- Do not add background music or room noise. Only keystroke sounds are used.
- Do not use emojis in videos or documentation.
- Do not commit, push or delete files unless the user asks.
- Do not write long explanations of code you did not change.

## When you are unsure

Pick the option that matches an existing example in `src/videos/LinkedList.jsx` or `src/videos/Template.jsx`. Consistency with the existing videos is more important than a clever new idea.
