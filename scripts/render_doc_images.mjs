// Renders the screenshots used by docs/COMPONENTS.md into docs/images/.
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const IMAGES = [
  ["Doc-Palette", 0, "palette"],
  ["Doc-Layout", 150, "layout"],
  ["Doc-CodeBlock", 12, "codeblock-typing"],
  ["Doc-CodeBlock", 100, "codeblock-done"],
  ["Doc-CodeBlockActive", 100, "codeblock-active"],
  ["Doc-CodeBlockOptions", 100, "codeblock-options"],
  ["Doc-Cursor", 0, "cursor"],
  ["Doc-ListNode", 0, "listnode"],
  ["Doc-Arrow", 0, "arrow"],
  ["Doc-Label", 0, "label"],
  ["Doc-Pointer", 0, "pointer"],
  ["Doc-Chain", 0, "chain"],
  ["Doc-Comment", 60, "comment"],
  ["Doc-TitleCard", 40, "titlecard-typing"],
  ["Doc-TitleCard", 140, "titlecard-done"],
];

mkdirSync("docs/images", { recursive: true });

for (const [id, frame, name] of IMAGES) {
  const r = spawnSync(
    "npx",
    ["remotion", "still", "src/index.js", id, `docs/images/${name}.png`, `--frame=${frame}`],
    { stdio: "inherit" },
  );
  if (r.status !== 0) process.exit(r.status ?? 1);
}
