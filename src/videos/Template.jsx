import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, useFade } from "../lib/anim";
import { CodeBlock } from "../lib/CodeBlock";
import { Chain, Diagram, Pointer } from "../lib/diagram";
import { CodePanel, Comment, SceneSeries, totalDuration } from "../lib/layout";
import { Scene, TitleCard } from "../lib/Scene";
import { C } from "../lib/theme";

// Copy this file for a new video. Replace the TODO parts, keep the structure and timing rules.
// Rules: docs/ai/VIDEO_PLAYBOOK.md. Components: docs/COMPONENTS.md.

// Scene 2: code on the left, diagram on the right, takeaway comment at the bottom.
// Timing: code types from frame 8 at 0.6 chars/frame; every visual event happens after it;
// the comment starts 10 frames after the last visual event ends (minimum 5); duration >= comment end + 30.
const ConceptScene = ({ duration }) => {
  const frame = useCurrentFrame();
  const fade = useFade();

  // TODO: replace with the real code. One line = array of [text, colour] tokens.
  const lines = [
    [["struct ", C.type], ["Node", C.struct], [" {", C.text]],
    [["    int ", C.type], ["data", C.variable], [";", C.text]],
    [["};", C.text]],
  ];
  // Total characters incl. one per line break: 13 + 1 + 13 + 1 + 2 = 30 -> typing ends near frame 58.
  const active = frame < 70 ? null : frame < 110 ? 1 : null; // step through code, lines are 0-based

  // TODO: replace the diagram. Nodes appear at frames 70, 90, 110 (after the code is typed).
  const starts = [70, 90, 110];

  return (
    <Scene duration={duration} chapter="// 01  the idea">
      <CodePanel>
        <CodeBlock lines={lines} start={8} cps={0.6} active={active} />
      </CodePanel>
      <Diagram>
        <Chain
          xs={[1100, 1300, 1500]}
          values={[1, 2, 3]}
          nodeOpacity={(i) => fade(starts[i])}
          arrowProgress={(i) =>
            interpolate(frame, [starts[i] + 15, starts[i] + 30], [0, 1], clamp)
          }
          glow={() => (active === 1 ? C.focus : null)}
        />
        <Pointer x={1175} labelY={235} tailY={252} tipY={322} text="head" opacity={fade(130)} />
      </Diagram>
      {/* 37 chars / 0.8 = 47 frames: starts 155 (last visual ends 145, +10), ends 202, scene 235 >= 202 + 30 */}
      <Comment text="// replace with the one-line takeaway" start={155} left={372} />
    </Scene>
  );
};

// Scene 3: recap typed as green comments, a title line plus three bullets.
const RecapScene = ({ duration }) => {
  const lines = [
    [["// Your Topic", C.comment]],
    [["// - first key point", C.comment]],
    [["// - second key point", C.comment]],
    [["// - third key point", C.comment]],
  ];
  return (
    <Scene duration={duration}>
      <div style={{ position: "absolute", left: 280, top: 330 }}>
        <CodeBlock lines={lines} start={15} cps={0.7} fontSize={60} />
      </div>
    </Scene>
  );
};

// Durations in frames at 30 fps. Total here: 150 + 235 + 210 + 150 = 745 (about 25 s).
const SCENES = [
  [150, (d) => <TitleCard title="Your Topic" subtitle="// one line about the topic" duration={d} fontSize={130} />],
  [235, (d) => <ConceptScene duration={d} />],
  [210, (d) => <RecapScene duration={d} />],
  [150, (d) => <TitleCard title="Comments Make Sense" duration={d} />],
];

export const TEMPLATE_DURATION = totalDuration(SCENES);
export const Template = () => <SceneSeries scenes={SCENES} />;
