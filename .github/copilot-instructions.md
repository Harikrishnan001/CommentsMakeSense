# Copilot instructions

Follow `AGENTS.md` in the repository root. It is the main rule set for this project.

Key points (full details in `AGENTS.md` and `docs/ai/`):

- This is a Remotion project (JavaScript/JSX only, never TypeScript) for the YouTube channel "Comments Make Sense".
- Read before coding: `docs/ai/STYLE_GUIDE.md`, `docs/ai/ARCHITECTURE.md`, `docs/ai/VIDEO_PLAYBOOK.md`, `docs/COMPONENTS.md`.
- New videos start from `src/videos/Template.jsx`. Reuse components from `src/lib/`.
- Colours only through `C` in `src/lib/theme.js`. Never raw hex values in scenes.
- Every animation is a function of `useCurrentFrame()`. No CSS animations, timers or random values.
- Frames inside a scene are scene-local. Compute scene durations with the formulas in `docs/ai/VIDEO_PLAYBOOK.md`.
- Verify visual work by rendering stills (`npx remotion still src/index.js <Id> out/check.png --frame=<N>`) and looking at them.
- Finish with `docs/ai/QUALITY_CHECKLIST.md`. Do not add dependencies, effects (blur, zoom, vignette) or music.
- Do not commit, push or delete files unless asked.
