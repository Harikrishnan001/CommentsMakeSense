import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, useFade } from "../lib/anim";
import { CodeBlock } from "../lib/CodeBlock";
import { Arrow, Chain, Diagram, Label, ListNode, NODE_MID, Pointer, ROW_Y } from "../lib/diagram";
import { CodePanel, Comment, SceneSeries, totalDuration } from "../lib/layout";
import { Scene, TitleCard } from "../lib/Scene";
import { C } from "../lib/theme";

const ArrayScene = ({ duration }) => {
  const frame = useCurrentFrame();
  const fade = useFade();
  const cellX = (i) => 545 + i * 170;
  const Y = 400;
  const values = [10, 20, 30, 40];
  const newY = interpolate(frame, [160, 185], [230, Y], ease);

  return (
    <Scene duration={duration} chapter="// 01  the problem with arrays">
      <Diagram>
        <Label x={460} y={Y + 58} text="arr" color={C.variable} size={40} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect
              x={cellX(i)}
              y={Y}
              width={150}
              height={90}
              rx={10}
              fill="none"
              stroke={C.line}
              strokeWidth={3}
              strokeDasharray="8 8"
            />
            <Label x={cellX(i) + 75} y={Y + 140} text={i} color={C.dim} size={30} />
          </g>
        ))}
        {values.map((v, i) => {
          const start = 90 + (3 - i) * 15;
          const s = interpolate(frame, [start, start + 20], [0, 1], ease);
          const moving = s > 0 && s < 1;
          const color = moving ? C.error : C.data;
          return (
            <g key={i} transform={`translate(${cellX(i + s)},${Y})`}>
              <rect width={150} height={90} rx={10} fill={C.box} stroke={color} strokeWidth={4} />
              <text x={75} y={58} textAnchor="middle" fontSize={44} fill={color}>
                {v}
              </text>
            </g>
          );
        })}
        <g opacity={fade(40)} transform={`translate(${cellX(0)},${newY})`}>
          <rect width={150} height={90} rx={10} fill={C.box} stroke={C.focus} strokeWidth={4} />
          <text x={75} y={58} textAnchor="middle" fontSize={44} fill={C.focus}>
            5
          </text>
        </g>
      </Diagram>
      <Comment text="// insert at the front: shift everything, O(n)" start={165} left={170} />
    </Scene>
  );
};

const NodeScene = ({ duration }) => {
  const frame = useCurrentFrame();
  const fade = useFade();
  const xs = [1100, 1300, 1500];
  const starts = [100, 130, 160];
  const active = frame >= 105 && frame < 150 ? 1 : frame >= 150 && frame < 215 ? 2 : null;

  const lines = [
    [["struct ", C.type], ["Node", C.struct], [" {", C.text]],
    [["    int ", C.type], ["data", C.variable], [";", C.text]],
    [["    struct ", C.type], ["Node ", C.struct], ["*", C.text], ["next", C.variable], [";", C.text]],
    [["};", C.text]],
  ];

  return (
    <Scene duration={duration} chapter="// 02  the idea">
      <CodePanel>
        <CodeBlock lines={lines} start={8} cps={0.6} active={active} />
      </CodePanel>
      <Diagram>
        <Chain
          xs={xs}
          values={[10, 20, 30]}
          nodeOpacity={(i) => fade(starts[i])}
          arrowProgress={(i) =>
            interpolate(frame, [starts[i] + 15, starts[i] + 30], [0, 1], clamp)
          }
          glow={() => (active === 1 ? C.focus : null)}
          ptrGlow={() => (active === 2 ? C.focus : null)}
        />
        <Pointer x={1175} labelY={235} tailY={252} tipY={322} text="head" opacity={fade(215)} />
      </Diagram>
      <Comment text="// each node points to the next one" start={235} left={372} />
    </Scene>
  );
};

const InsertScene = ({ duration }) => {
  const frame = useCurrentFrame();
  const fade = useFade();
  const xs = [1100, 1300, 1500];
  const active = frame >= 110 && frame < 170 ? 1 : frame >= 170 && frame < 235 ? 2 : null;

  const nx = 900;
  const ny = interpolate(frame, [170, 205], [480, ROW_Y], ease);
  const hx = interpolate(frame, [170, 205], [1175, 975], ease);
  const linkProgress = interpolate(frame, [110, 140], [0, 1], clamp);

  const lines = [
    [["Node ", C.struct], ["*n = ", C.text], ["new_node", C.fn], ["(", C.text], ["5", C.num], [");", C.text]],
    [["n", C.variable], ["->", C.text], ["next", C.variable], [" = ", C.text], ["head", C.variable], [";", C.text]],
    [["head", C.variable], [" = ", C.text], ["n", C.variable], [";", C.text]],
  ];

  return (
    <Scene duration={duration} chapter="// 03  insert at the head">
      <CodePanel>
        <CodeBlock lines={lines} start={8} cps={0.6} active={active} />
      </CodePanel>
      <Diagram>
        <Chain
          xs={xs}
          values={[10, 20, 30]}
          nodeOpacity={() => fade(0)}
          arrowProgress={() => 1}
        />
        <Pointer x={hx} labelY={235} tailY={252} tipY={322} text="head" />
        <Arrow
          x1={nx + 125}
          y1={ny + 45}
          x2={xs[0]}
          y2={NODE_MID}
          color={C.focus}
          progress={linkProgress}
        />
        <ListNode
          x={nx}
          y={ny}
          value={5}
          opacity={fade(55)}
          glow={active === 2 ? C.focus : null}
          ptrGlow={active === 1 ? C.focus : null}
        />
      </Diagram>
      <Comment text="// O(1): just rewire two pointers" start={235} left={405} />
    </Scene>
  );
};

const TraverseScene = ({ duration }) => {
  const frame = useCurrentFrame();
  const fade = useFade();
  const xs = [900, 1100, 1300, 1500];
  const centers = [975, 1175, 1375, 1575, 1735];
  const T = [110, 145, 180, 215, 250];

  let cx = centers[0];
  for (let k = 1; k < T.length; k++) {
    cx = interpolate(frame, [T[k] - 12, T[k]], [cx, centers[k]], ease);
  }
  const moving = T.some((t, k) => k > 0 && frame > t - 12 && frame < t);
  const current = T.filter((t) => frame >= t).length - 1;
  const active = frame < 105 ? null : moving ? 2 : 1;

  const lines = [
    [["Node ", C.struct], ["*curr = ", C.text], ["head", C.variable], [";", C.text]],
    [["while", C.kw], [" (", C.text], ["curr", C.variable], [" != ", C.text], ["NULL", C.type], [") {", C.text]],
    [["    curr", C.variable], [" = ", C.text], ["curr", C.variable], ["->", C.text], ["next", C.variable], [";", C.text]],
    [["}", C.text]],
  ];

  return (
    <Scene duration={duration} chapter="// 04  finding a value">
      <CodePanel>
        <CodeBlock lines={lines} start={8} cps={0.7} active={active} />
      </CodePanel>
      <Diagram>
        <Chain
          xs={xs}
          values={[5, 10, 20, 30]}
          nodeOpacity={() => fade(0)}
          arrowProgress={() => 1}
          glow={(i) => (current === i ? C.focus : null)}
        />
        <Pointer x={975} labelY={235} tailY={252} tipY={322} text="head" />
        <Pointer
          x={cx}
          labelY={535}
          tailY={490}
          tipY={432}
          text="curr"
          opacity={interpolate(frame, [100, 110], [0, 1], clamp)}
        />
      </Diagram>
      <Comment text="// finding a value? walk node by node, O(n)" start={200} left={237} />
    </Scene>
  );
};

const RecapScene = ({ duration }) => {
  const lines = [
    [["// Linked List", C.comment]],
    [["// - nodes joined by pointers", C.comment]],
    [["// - insert at head: O(1)", C.comment]],
    [["// - search: O(n)", C.comment]],
  ];
  return (
    <Scene duration={duration}>
      <div style={{ position: "absolute", left: 280, top: 330 }}>
        <CodeBlock lines={lines} start={15} cps={0.7} fontSize={60} />
      </div>
    </Scene>
  );
};

const SCENES = [
  [150, (d) => <TitleCard title="Linked List" subtitle="// pointers, nodes, O(1) inserts" duration={d} fontSize={130} />],
  [240, (d) => <ArrayScene duration={d} />],
  [300, (d) => <NodeScene duration={d} />],
  [330, (d) => <InsertScene duration={d} />],
  [270, (d) => <TraverseScene duration={d} />],
  [210, (d) => <RecapScene duration={d} />],
  [150, (d) => <TitleCard title="Comments Make Sense" duration={d} />],
];

export const LINKED_LIST_DURATION = totalDuration(SCENES);

export const LinkedList = () => <SceneSeries scenes={SCENES} />;
