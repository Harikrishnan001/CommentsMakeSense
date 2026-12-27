export const FPS = 30;
export const TEXT = "Comments Make Sense";

const START = 24;
const jitter = [0, 1, -1, 1, 0, -1, 1, 0, 1, -1];

// Keyboard script: strings are keystrokes, objects are special actions.
const SCRIPT = [
  ..."Comm",
  { tab: "Comments" },
  " ",
  "M",
  "a",
  "e",
  { pause: 7 },
  { back: true },
  "k",
  "e",
  " ",
  { pause: 14 },
  ..."Sense",
  ";",
  { pause: 22 },
  { back: true },
];

// Every text-changing event: frame, kind and the full text after it.
export const events = (() => {
  const out = [];
  let f = START;
  let text = "";
  for (const op of SCRIPT) {
    if (typeof op === "object" && op.pause) {
      f += op.pause;
      continue;
    }
    let kind = "key";
    if (typeof op === "string") {
      text += op;
      if (op === " ") kind = "space";
    } else if (op.tab) {
      f += 4;
      text = op.tab;
      kind = "tab";
    } else if (op.back) {
      text = text.slice(0, -1);
      kind = "back";
    }
    out.push({ f, kind, text, n: out.length });
    let gap = 3 + jitter[out.length % jitter.length];
    if (kind === "space") gap += 3;
    if (kind === "back") gap += 2;
    f += gap;
  }
  return out;
})();

if (events[events.length - 1].text !== TEXT) {
  throw new Error("Keyboard script does not produce TEXT");
}

const lastKey = events[events.length - 1].f;
export const SQUIGGLE_FRAME = events.find((e) => e.text === "Comments Make ").f + 12;
export const CTRL_FRAME = lastKey + 24;
export const ESC_FRAME = CTRL_FRAME - 8;
export const SLASH_FRAME = CTRL_FRAME + 3;
export const FADE_LENGTH = 20;
export const DURATION = SLASH_FRAME + 60 + FADE_LENGTH;
