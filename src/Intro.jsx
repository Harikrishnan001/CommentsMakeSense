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
  TEXT,
  keyFrames,
} from "./timing";

const { fontFamily } = loadFont();

const KIND = {
  class: { color: "#ee9d28", glyph: "C" },
  fn: { color: "#b180d7", glyph: "ƒ" },
  var: { color: "#75beff", glyph: "v" },
  kw: { color: "#c5c5c5", glyph: "k" },
};

const CANDIDATES = [
  ["Comments", "var"], ["Comment", "class"], ["CommentThread", "class"],
  ["CommentRange", "class"], ["Component", "class"], ["Compare", "fn"],
  ["commit", "fn"], ["console", "var"], ["const", "kw"], ["concat", "fn"],
  ["Map", "class"], ["Math", "var"], ["Make", "fn"], ["MessageChannel", "class"],
  ["MouseEvent", "class"], ["makeStyles", "fn"],
  ["Sense", "var"], ["Set", "class"], ["SenseData", "class"], ["Server", "class"],
  ["Service", "class"], ["Session", "class"], ["Selection", "class"],
  ["setTimeout", "fn"],
];

const suggestionsFor = (word) =>
  CANDIDATES.filter(([n]) => n.toLowerCase().startsWith(word.toLowerCase()))
    .sort((a, b) => a[0].length - b[0].length)
    .slice(0, 6);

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

const FONT_SIZE = 110;
const TEXT_LEFT = 300;
const BG = "#1e1e1e";
const TEXT_COLOR = "#d4d4d4";
const COMMENT_COLOR = "#6a9955";

export const Intro = () => {
  const frame = useCurrentFrame();

  const typed = keyFrames.filter((f) => frame >= f).length;
  const commented = frame >= SLASH_FRAME;
  const content = commented ? "// " + TEXT : TEXT.slice(0, typed);

  const typedText = TEXT.slice(0, typed);
  const wordStart = typedText.lastIndexOf(" ") + 1;
  const word = typedText.slice(wordStart);
  const showSuggest = !commented && frame < ESC_FRAME && word.length > 0;

  // Cursor stays solid for 15 frames after any input, otherwise blinks.
  const events = [...keyFrames, CTRL_FRAME, SLASH_FRAME].filter((f) => f <= frame);
  const lastEvent = events.length ? events[events.length - 1] : -100;
  const solid = frame - lastEvent < 15;
  const cursorOn = solid || Math.floor(frame / 15) % 2 === 0;

  const scale = interpolate(frame, [0, DURATION], [1, 1.06]);
  const fade = interpolate(frame, [DURATION - FADE_LENGTH, DURATION], [0, 1], {
    extrapolateLeft: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily }}>
      <AbsoluteFill
        style={{ transform: `scale(${scale})`, justifyContent: "center" }}
      >
        <div
          style={{
            position: "relative",
            height: FONT_SIZE * 1.5,
            backgroundColor: "#282828",
            borderTop: "2px solid #2f2f2f",
            borderBottom: "2px solid #2f2f2f",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: 140,
              top: 0,
              lineHeight: `${FONT_SIZE * 1.5}px`,
              fontSize: FONT_SIZE * 0.55,
              color: "#c6c6c6",
            }}
          >
            1
          </span>
          <div
            style={{
              position: "absolute",
              left: TEXT_LEFT,
              top: 0,
              lineHeight: `${FONT_SIZE * 1.5}px`,
              fontSize: FONT_SIZE,
              whiteSpace: "pre",
              color: commented ? COMMENT_COLOR : TEXT_COLOR,
            }}
          >
            {content}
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
              left={TEXT_LEFT + wordStart * FONT_SIZE * 0.6 - 16}
              top={FONT_SIZE * 1.5 + 8}
            />
          )}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />

      <Audio
        src={staticFile("room.wav")}
        volume={(f) =>
          0.15 *
          interpolate(f, [DURATION - FADE_LENGTH, DURATION], [1, 0], {
            extrapolateLeft: "clamp",
          })
        }
      />
      {keyFrames.map((f, i) => (
        <Sequence key={i} from={f} durationInFrames={10}>
          <Audio
            src={staticFile(TEXT[i] === " " ? "space.wav" : `key${(i % 4) + 1}.wav`)}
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
