import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "./theme";

const lenOf = (parts) => parts.reduce((n, [t]) => n + t.length, 0);

export const DEFAULT_KEY_SOUNDS = ["key1.wav", "key2.wav", "key3.wav", "key4.wav"];

// files: names in public/ cycled per keystroke; volume scales the built-in variation.
export const TypingSound = ({ frames, files = DEFAULT_KEY_SOUNDS, volume = 1 }) => (
  <>
    {frames.map((f, i) => (
      <Sequence key={i} from={f} durationInFrames={10}>
        <Audio
          src={staticFile(files[i % files.length])}
          playbackRate={0.94 + ((i * 37) % 17) / 100}
          volume={Math.min(1, (0.7 + ((i * 13) % 7) / 25) * volume)}
        />
      </Sequence>
    ))}
  </>
);

const CURSOR_PRESETS = {
  line: { w: 0.08, h: 1.1 },
  block: { w: 0.6, h: 1.1 },
  underline: { w: 0.6, h: 0.08 },
};

// width and height are multiples of size; they override the variant's preset.
export const Cursor = ({
  size,
  on = true,
  color = "#aeafad",
  variant = "line",
  width,
  height,
}) => {
  const preset = CURSOR_PRESETS[variant] || CURSOR_PRESETS.line;
  const underline = variant === "underline";
  return (
    <span
      style={{
        display: "inline-block",
        width: size * (width ?? preset.w),
        height: size * (height ?? preset.h),
        marginLeft: 2,
        verticalAlign: underline ? "baseline" : "middle",
        position: "relative",
        top: underline ? size * 0.1 : 0,
        backgroundColor: color,
        opacity: on ? (variant === "block" ? 0.55 : 1) : 0,
      }}
    />
  );
};

// lines: array of lines, each an array of [text, colour] tokens.
export const CodeBlock = ({
  lines,
  start = 0,
  cps = 0.6,
  fontSize = 44,
  active = null,
  gutter = true,
  sound = true,
  soundFiles = DEFAULT_KEY_SOUNDS,
  soundVolume = 1,
  cursor = {},
}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;

  const typed = Math.floor((frame - start) * cps);
  const lens = lines.map(lenOf);
  const starts = [];
  let acc = 0;
  lens.forEach((l) => {
    starts.push(acc);
    acc += l + 1;
  });
  const total = acc - 1;
  const done = typed >= total;
  const cursorLine = done
    ? lines.length - 1
    : lens.findIndex((l, i) => typed <= starts[i] + l);
  const cursorOn = !done || Math.floor(frame / 15) % 2 === 0;

  const keyFrames = Array.from(
    { length: total },
    (_, i) => start + Math.ceil((i + 1) / cps),
  );

  return (
    <div style={{ fontSize, lineHeight: 1.5 }}>
      {sound && <TypingSound frames={keyFrames} files={soundFiles} volume={soundVolume} />}
      {lines.map((parts, i) => {
        if (typed < starts[i]) return null;
        let budget = Math.min(typed - starts[i], lens[i]);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              height: fontSize * 1.5,
              opacity: active === null || active === i ? 1 : 0.28,
              backgroundColor:
                active === i ? "rgba(255,255,255,0.07)" : "transparent",
            }}
          >
            {gutter && (
              <span
                style={{
                  width: fontSize * 1.6,
                  paddingRight: fontSize * 0.5,
                  textAlign: "right",
                  fontSize: fontSize * 0.6,
                  color: C.dim,
                }}
              >
                {i + 1}
              </span>
            )}
            <span style={{ whiteSpace: "pre", color: C.text }}>
              {parts.map(([t, c], k) => {
                const s = t.slice(0, Math.max(0, budget));
                budget -= t.length;
                return (
                  <span key={k} style={{ color: c }}>
                    {s}
                  </span>
                );
              })}
              {i === cursorLine && <Cursor size={fontSize} on={cursorOn} {...cursor} />}
            </span>
          </div>
        );
      })}
    </div>
  );
};
