import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Cursor, TypingSound } from "./CodeBlock";
import { clamp } from "./anim";
import { C, fontFamily } from "./theme";

// Fades in and out so adjacent scenes cross through the background.
export const Scene = ({ duration, chapter, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8, duration - 8, duration], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity, fontFamily, fontVariantLigatures: "none" }}>
      {chapter && (
        <div style={{ position: "absolute", left: 90, top: 60, fontSize: 34, color: C.comment }}>
          {chapter}
        </div>
      )}
      {children}
    </AbsoluteFill>
  );
};

// Types the title, then comments it out with Ctrl+/ like the channel intro.
export const TitleCard = ({ title, subtitle, duration, fontSize = 110, cursor = {} }) => {
  const frame = useCurrentFrame();
  const START = 20;
  const GAP = 3;
  const SUB_CPS = 0.8;

  const n = frame < START ? 0 : Math.min(title.length, Math.floor((frame - START) / GAP) + 1);
  const typingEnd = START + title.length * GAP;
  const TOGGLE = typingEnd + 24;
  const commented = frame >= TOGGLE;
  const SUB = TOGGLE + 14;

  const subActive = Boolean(subtitle) && frame >= SUB;
  const subN = subActive ? Math.min(subtitle.length, Math.floor((frame - SUB) * SUB_CPS)) : 0;
  const subDone = subActive && subN >= subtitle.length;

  const text = commented ? "// " + title : title.slice(0, n);
  const typing = frame < typingEnd || (subActive && !subDone);
  const cursorOn = typing || Math.floor(frame / 15) % 2 === 0;
  const left = (1920 - (title.length + 3) * 0.6 * fontSize) / 2;
  const subSize = fontSize * 0.4;

  const titleKeys = Array.from({ length: title.length }, (_, i) => START + i * GAP);
  const subKeys = subtitle
    ? Array.from({ length: subtitle.length }, (_, i) => SUB + Math.ceil((i + 1) / SUB_CPS))
    : [];

  return (
    <Scene duration={duration}>
      <TypingSound frames={[...titleKeys, ...subKeys]} />
      <Sequence from={TOGGLE} durationInFrames={10}>
        <Audio src={staticFile("ctrl.wav")} />
      </Sequence>
      <Sequence from={TOGGLE + 2} durationInFrames={10}>
        <Audio src={staticFile("key2.wav")} />
      </Sequence>
      <div
        style={{
          position: "absolute",
          left,
          top: "50%",
          transform: "translateY(-50%)",
          whiteSpace: "pre",
        }}
      >
        <div style={{ fontSize, lineHeight: 1.3, color: commented ? C.comment : C.text }}>
          {text}
          {!subActive && <Cursor size={fontSize} on={cursorOn} {...cursor} />}
        </div>
        {subtitle && (
          <div style={{ fontSize: subSize, lineHeight: 1.5, color: C.comment, opacity: 0.8 }}>
            {subActive ? subtitle.slice(0, subN) : ""}
            {subActive && <Cursor size={subSize} on={cursorOn} {...cursor} />}
          </div>
        )}
      </div>
    </Scene>
  );
};
