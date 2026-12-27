import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/JetBrainsMono";
import {
  CTRL_FRAME,
  DURATION,
  ESC_FRAME,
  FADE_LENGTH,
  SLASH_FRAME,
  SQUIGGLE_FRAME,
  TEXT,
  events,
} from "./timing";

const { fontFamily } = loadFont();

const KIND = {
  class: { color: "#ee9d28", glyph: "C" },
  fn: { color: "#b180d7", glyph: "ƒ" },
  var: { color: "#75beff", glyph: "v" },
  kw: { color: "#c5c5c5", glyph: "k" },
};

const CANDIDATES = [
  ["Comments", "var"], ["COMMENT_MAX", "var"],
  ["calloc", "fn"], ["char", "kw"], ["clock", "fn"], ["const", "kw"],
  ["Make", "fn"], ["malloc", "fn"], ["main", "fn"], ["MAX_SIZE", "var"],
  ["memcpy", "fn"],
  ["Sense", "var"], ["scanf", "fn"], ["size_t", "class"], ["sizeof", "kw"],
  ["static", "kw"], ["strlen", "fn"], ["struct", "kw"],
];

const suggestionsFor = (word) =>
  CANDIDATES.filter(([n]) => n.toLowerCase().startsWith(word.toLowerCase())).slice(0, 6);

const ROW = 56;

const Suggest = ({ word, left, top }) => {
  const items = suggestionsFor(word);
  if (!items.length) return null;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        zIndex: 5,
        width: 640,
        padding: 4,
        backgroundColor: "#252526",
        border: "2px solid #454545",
        borderRadius: 8,
        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        fontSize: 34,
        color: "#cccccc",
      }}
    >
      {items.map(([name, kind], i) => (
        <div
          key={name}
          style={{
            display: "flex",
            alignItems: "center",
            height: ROW,
            padding: "0 14px",
            borderRadius: 4,
            backgroundColor: i === 0 ? "#04395e" : "transparent",
            color: i === 0 ? "#ffffff" : "#cccccc",
          }}
        >
          <span
            style={{
              width: 30,
              height: 30,
              marginRight: 18,
              borderRadius: 6,
              border: `2px solid ${KIND[kind].color}`,
              color: KIND[kind].color,
              fontSize: 20,
              lineHeight: "26px",
              textAlign: "center",
            }}
          >
            {KIND[kind].glyph}
          </span>
          <span>
            <span style={{ color: "#18a3ff", fontWeight: 700 }}>
              {name.slice(0, word.length)}
            </span>
            {name.slice(word.length)}
          </span>
        </div>
      ))}
    </div>
  );
};

const FONT_SIZE = 96;
const TEXT_LEFT = 260;
const INDENT = 4 * FONT_SIZE * 0.6;
const BG = "#1e1e1e";
const TEXT_COLOR = "#d4d4d4";
const COMMENT_COLOR = "#6a9955";
const LINE_H = FONT_SIZE * 1.5;

const KW = "#c586c0";
const BLUE = "#569cd6";
const PLAIN = "#d4d4d4";
const VAR = "#9cdcfe";
const NUM = "#b5cea8";
const FN = "#dcdcaa";
const ABOVE = [
  [["int ", BLUE], ["bsearch", FN], ["(", PLAIN], ["int ", BLUE], ["*a, ", VAR], ["int ", BLUE], ["n, ", VAR], ["int ", BLUE], ["k", VAR], [") {", PLAIN]],
  [["    int ", BLUE], ["lo ", VAR], ["= ", PLAIN], ["0", NUM], [", ", PLAIN], ["hi ", VAR], ["= ", PLAIN], ["n ", VAR], ["- ", PLAIN], ["1", NUM], [";", PLAIN]],
  [],
];
const BELOW = [
  [["    ", PLAIN], ["while ", KW], ["(", PLAIN], ["lo ", VAR], ["<= ", PLAIN], ["hi", VAR], [") {", PLAIN]],
  [["        int ", BLUE], ["mid ", VAR], ["= ", PLAIN], ["lo ", VAR], ["+ (", PLAIN], ["hi ", VAR], ["- ", PLAIN], ["lo", VAR], [") / ", PLAIN], ["2", NUM], [";", PLAIN]],
  [["        ", PLAIN], ["if ", KW], ["(", PLAIN], ["a", VAR], ["[", PLAIN], ["mid", VAR], ["] == ", PLAIN], ["k", VAR], [") ", PLAIN], ["return ", KW], ["mid", VAR], [";", PLAIN]],
];

const ContextLine = ({ parts, num }) => (
  <div
    style={{
      position: "relative",
      height: LINE_H,
      opacity: 0.22,
    }}
  >
    <span
      style={{
        position: "absolute",
        left: 140,
        lineHeight: `${LINE_H}px`,
        fontSize: FONT_SIZE * 0.55,
        color: "#858585",
      }}
    >
      {num}
    </span>
    <div
      style={{
        position: "absolute",
        left: TEXT_LEFT,
        lineHeight: `${LINE_H}px`,
        fontSize: FONT_SIZE,
        whiteSpace: "pre",
      }}
    >
      {parts.map(([t, c], i) => (
        <span key={i} style={{ color: c }}>
          {t}
        </span>
      ))}
    </div>
  </div>
);

const Minimap = () => (
  <div
    style={{
      position: "absolute",
      right: 0,
      top: 0,
      bottom: 0,
      width: 90,
      backgroundColor: "rgba(255,255,255,0.03)",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 330,
        left: 0,
        right: 0,
        height: 420,
        backgroundColor: "rgba(121,121,121,0.15)",
      }}
    />
    {[0.5, 0.7, 0.35, 0.6, 0.45, 0.8, 0.3].map((w, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          top: 360 + i * 44,
          left: 12,
          width: 66 * w,
          height: 8,
          backgroundColor: "rgba(150,150,150,0.35)",
        }}
      />
    ))}
  </div>
);

export const Intro = () => {
  const frame = useCurrentFrame();

  const cur = [...events].reverse().find((e) => e.f <= frame);
  const commented = frame >= SLASH_FRAME;
  const text = cur ? cur.text : "";

  const wordStart = text.lastIndexOf(" ") + 1;
  const word = text.slice(wordStart);
  const showSuggest =
    !commented && frame < ESC_FRAME && word.length > 0 && cur.kind !== "tab";

  // Two adjacent identifiers are a syntax error; the linter flags the second one and keeps it until the line is fixed.
  const secondStart = text.indexOf(" ") + 1;
  const secondEndRaw = text.indexOf(" ", secondStart);
  const secondEnd = secondEndRaw === -1 ? text.length : secondEndRaw;
  const squiggle =
    !commented && frame >= SQUIGGLE_FRAME && secondStart > 0 && text.length > secondStart;

  // Cursor stays solid for 15 frames after any input, otherwise blinks.
  const inputs = [...events.map((e) => e.f), ESC_FRAME, CTRL_FRAME, SLASH_FRAME].filter(
    (f) => f <= frame,
  );
  const lastInput = inputs.length ? Math.max(...inputs) : -100;
  const cursorOn = frame - lastInput < 15 || Math.floor(frame / 15) % 2 === 0;

  const fade = interpolate(frame, [DURATION - FADE_LENGTH, DURATION], [0, 1], {
    extrapolateLeft: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily, fontVariantLigatures: "none" }}>
      <AbsoluteFill style={{ justifyContent: "center" }}>
        <div>
          <ContextLine parts={ABOVE[0]} num={11} />
          <ContextLine parts={ABOVE[1]} num={12} />
          <ContextLine parts={ABOVE[2]} num={13} />
          <div
            style={{
              position: "relative",
              boxSizing: "border-box",
              height: LINE_H,
              border: "2px solid #282828",
            }}
          >
            {text.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: 96,
                  top: 0,
                  bottom: 0,
                  width: 8,
                  backgroundColor: "#587c0c",
                }}
              />
            )}
            <span
              style={{
                position: "absolute",
                left: 140,
                top: 0,
                lineHeight: `${LINE_H}px`,
                fontSize: FONT_SIZE * 0.55,
                color: "#c6c6c6",
              }}
            >
              14
            </span>
            <div
              style={{
                position: "absolute",
                left: TEXT_LEFT + INDENT,
                top: 0,
                lineHeight: `${LINE_H}px`,
                fontSize: FONT_SIZE,
                whiteSpace: "pre",
                color: commented ? COMMENT_COLOR : TEXT_COLOR,
              }}
            >
              {commented ? (
                "// " + TEXT
              ) : (
                <>
                  {text.slice(0, secondStart)}
                  <span
                    style={{
                      textDecoration: squiggle ? "underline wavy #f14c4c" : "none",
                      textDecorationThickness: 4,
                      textUnderlineOffset: 10,
                    }}
                  >
                    {text.slice(secondStart, secondEnd)}
                  </span>
                  {text.slice(secondEnd)}
                </>
              )}
              <span
                style={{
                  display: "inline-block",
                  width: FONT_SIZE * 0.08,
                  height: FONT_SIZE * 1.1,
                  marginLeft: 2,
                  verticalAlign: "middle",
                  backgroundColor: "#aeafad",
                  opacity: cursorOn ? 1 : 0,
                }}
              />
            </div>
            {showSuggest && (
              <Suggest
                word={word}
                left={TEXT_LEFT + INDENT + wordStart * FONT_SIZE * 0.6 - 16}
                top={LINE_H + 8}
              />
            )}
          </div>
          <ContextLine parts={BELOW[0]} num={15} />
          <ContextLine parts={BELOW[1]} num={16} />
          <ContextLine parts={BELOW[2]} num={17} />
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />

      {events.map((e) => (
        <Sequence key={e.n} from={e.f} durationInFrames={10}>
          <Audio
            src={staticFile(
              e.kind === "space"
                ? "space.wav"
                : e.kind === "tab"
                  ? "key4.wav"
                  : `key${(e.n % 4) + 1}.wav`,
            )}
            playbackRate={(e.kind === "back" ? 0.9 : 0.94) + ((e.n * 37) % 17) / 100}
            volume={0.75 + ((e.n * 13) % 7) / 25}
          />
        </Sequence>
      ))}
      <Sequence from={ESC_FRAME} durationInFrames={10}>
        <Audio src={staticFile("key3.wav")} />
      </Sequence>
      <Sequence from={CTRL_FRAME} durationInFrames={10}>
        <Audio src={staticFile("ctrl.wav")} />
      </Sequence>
      <Sequence from={SLASH_FRAME} durationInFrames={10}>
        <Audio src={staticFile("key2.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};
