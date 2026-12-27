import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { CodeBlock } from "./CodeBlock";
import { C, fontFamily } from "./theme";

// Code on the left half, next to a diagram on the right.
export const CodePanel = ({ children, left = 80, top = 330 }) => (
  <div style={{ position: "absolute", left, top }}>{children}</div>
);

// The typed green takeaway line near the bottom of a scene.
export const Comment = ({ text, start, left, top = 760, fontSize = 56 }) => (
  <div style={{ position: "absolute", left, top }}>
    <CodeBlock
      lines={[[[text, C.comment]]]}
      start={start}
      cps={0.8}
      fontSize={fontSize}
      gutter={false}
    />
  </div>
);

// scenes: [[durationInFrames, (duration) => <Scene />], ...]
export const totalDuration = (scenes) => scenes.reduce((n, [d]) => n + d, 0);

export const SceneSeries = ({ scenes }) => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily }}>
      {scenes.map(([d, render], i) => {
        const start = from;
        from += d;
        return (
          <Sequence key={i} from={start} durationInFrames={d}>
            {render(d)}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
