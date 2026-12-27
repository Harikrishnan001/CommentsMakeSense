# Documents for AI agents

This folder holds everything an AI assistant needs to produce consistent, high-quality videos in this repository.

Start with [AGENTS.md](../../AGENTS.md) in the repository root (it is also referenced by `.github/copilot-instructions.md`).

| File | Purpose |
|---|---|
| [STYLE_GUIDE.md](STYLE_GUIDE.md) | Exact colours, sizes, positions, timings, writing rules and the decisions that must not change |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Repository layout, how a video is assembled, module responsibilities, where to add things |
| [VIDEO_PLAYBOOK.md](VIDEO_PLAYBOOK.md) | Step-by-step process, timing formulas, scene recipes, plans for other topics |
| [QUALITY_CHECKLIST.md](QUALITY_CHECKLIST.md) | The gate to pass before work is called done |
| [PROMPTS.md](PROMPTS.md) | Preamble, content brief format and task prompts for smaller models |
| [../COMPONENTS.md](../COMPONENTS.md) | Reference for every reusable component, with screenshots |
| [../REMOTION_TUTORIAL.md](../REMOTION_TUTORIAL.md) | Remotion basics and official documentation links |

Code to copy from:
- `src/videos/Template.jsx` is the starting point for every new video (registered as the `Template` composition).
- `src/videos/LinkedList.jsx` is a finished video that uses every recipe.

Keep these documents in sync with the code. When a component or a rule changes, update the matching file in the same change.
