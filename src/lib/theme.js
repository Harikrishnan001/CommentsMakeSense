import { loadFont } from "@remotion/google-fonts/JetBrainsMono";

export const { fontFamily } = loadFont();

// Each colour keeps one meaning across every video.
export const C = {
  bg: "#1e1e1e",
  text: "#d4d4d4",
  comment: "#6a9955",
  kw: "#c586c0",
  type: "#569cd6",
  struct: "#4ec9b0",
  fn: "#dcdcaa",
  num: "#b5cea8",
  str: "#ce9178",
  variable: "#9cdcfe",
  data: "#4fc1ff",
  error: "#f14c4c",
  focus: "#ffd166",
  dim: "#858585",
  box: "#2a2d2e",
  line: "#454545",
};
