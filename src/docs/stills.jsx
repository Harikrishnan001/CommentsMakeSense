import React from "react";
import { AbsoluteFill } from "remotion";
import { CodeBlock, Cursor } from "../lib/CodeBlock";
import { Arrow, Chain, Diagram, Label, ListNode, Pointer } from "../lib/diagram";
import { CodePanel, Comment } from "../lib/layout";
import { Scene, TitleCard } from "../lib/Scene";
import { C, fontFamily } from "../lib/theme";

// Isolated stills used only to generate the screenshots in docs/COMPONENTS.md.

const base = { backgroundColor: C.bg, fontFamily, fontVariantLigatures: "none" };

const DocBox = ({ children, pad = 40 }) => (
  <AbsoluteFill style={{ ...base, padding: pad }}>{children}</AbsoluteFill>
);

// Shows the part of the 1920x1080 canvas that starts at (ox, oy).
const DocCanvas = ({ ox = 0, oy = 0, children }) => (
  <AbsoluteFill style={base}>
    <div style={{ position: "absolute", left: -ox, top: -oy, width: 1920, height: 1080 }}>
      {children}
    </div>
  </AbsoluteFill>
);

const STRUCT = [
  [["struct ", C.type], ["Node", C.struct], [" {", C.text]],
  [["    int ", C.type], ["data", C.variable], [";", C.text]],
  [["    struct ", C.type], ["Node ", C.struct], ["*", C.text], ["next", C.variable], [";", C.text]],
  [["};", C.text]],
];

const MEANINGS = [
  ["bg", "Background"],
  ["text", "Default text"],
  ["comment", "Comments and takeaways"],
  ["kw", "Keywords (while, return)"],
  ["type", "Types (int, struct)"],
  ["struct", "Struct and class names"],
  ["fn", "Function names"],
  ["num", "Numbers"],
  ["str", "Strings"],
  ["variable", "Variables and fields"],
  ["data", "Data values in diagrams"],
  ["error", "Bugs and costly operations"],
  ["focus", "Current step or focus"],
  ["dim", "Gutters and secondary text"],
  ["box", "Node and cell fill"],
  ["line", "Outlines"],
];

const DocPalette = () => (
  <DocBox>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 40px" }}>
      {MEANINGS.map(([key, meaning]) => (
        <div key={key} style={{ width: 790, display: "flex", alignItems: "center", fontSize: 24, whiteSpace: "nowrap" }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 8,
              marginRight: 20,
              backgroundColor: C[key],
              border: "2px solid #555",
            }}
          />
          <span style={{ color: C.text, width: 170 }}>C.{key}</span>
          <span style={{ color: C.dim, width: 130 }}>{C[key]}</span>
          <span style={{ color: C.text }}>{meaning}</span>
        </div>
      ))}
    </div>
  </DocBox>
);

const Zone = ({ left, top, width, height, label }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      border: "3px dashed rgba(255,255,255,0.4)",
      borderRadius: 8,
    }}
  >
    <span
      style={{
        position: "absolute",
        top: -40,
        left: 0,
        fontSize: 26,
        color: "rgba(255,255,255,0.75)",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  </div>
);

const DocLayout = () => (
  <DocCanvas>
    <Scene duration={200} chapter="// 02  the idea">
      <CodePanel>
        <CodeBlock lines={STRUCT} start={8} cps={0.6} sound={false} />
      </CodePanel>
      <Diagram>
        <Chain xs={[1100, 1300, 1500]} values={[10, 20, 30]} />
        <Pointer x={1175} labelY={235} tailY={252} tipY={322} text="head" />
      </Diagram>
      <Comment text="// each node points to the next one" start={60} left={372} />
    </Scene>
    <Zone left={70} top={45} width={560} height={65} label="chapter" />
    <Zone left={70} top={320} width={780} height={290} label="CodePanel (left 80, top 330)" />
    <Zone left={880} top={190} width={980} height={400} label="Diagram (x from 900, node row at y 330)" />
    <Zone left={360} top={745} width={1200} height={100} label="Comment (top 760)" />
  </DocCanvas>
);

const DocCodeBlock = () => (
  <DocBox>
    <CodeBlock lines={STRUCT} start={0} cps={0.6} sound={false} />
  </DocBox>
);

const DocCodeBlockActive = () => (
  <DocBox>
    <CodeBlock lines={STRUCT} start={0} cps={0.6} active={1} sound={false} />
  </DocBox>
);

const DocCodeBlockOptions = () => (
  <DocBox>
    <CodeBlock
      lines={[
        [["int ", C.type], ["x", C.variable], [" = ", C.text], ["5", C.num], [";", C.text]],
        [["x", C.variable], [" = x + ", C.text], ["1", C.num], [";", C.text]],
      ]}
      start={0}
      cps={1}
      fontSize={60}
      gutter={false}
      sound={false}
    />
  </DocBox>
);

const DocCursor = () => (
  <DocBox>
    <div style={{ fontSize: 56, color: C.text, display: "flex", alignItems: "center", gap: 70, whiteSpace: "nowrap" }}>
      <span>
        line
        <Cursor size={56} />
      </span>
      <span>
        block
        <Cursor size={56} variant="block" />
      </span>
      <span>
        underline
        <Cursor size={56} variant="underline" />
      </span>
    </div>
    <div style={{ fontSize: 56, color: C.text, display: "flex", alignItems: "center", gap: 70, marginTop: 30, whiteSpace: "nowrap" }}>
      <span>
        color
        <Cursor size={56} color={C.focus} />
      </span>
      <span>
        width
        <Cursor size={56} width={0.2} color={C.data} />
      </span>
      <span>
        height
        <Cursor size={56} height={1.5} color={C.error} />
      </span>
      <span>
        off
        <Cursor size={56} on={false} />
      </span>
    </div>
  </DocBox>
);

const Caption = ({ x, y, text }) => <Label x={x} y={y} text={text} color={C.dim} size={26} />;

const DocListNode = () => (
  <DocCanvas>
    <Diagram>
      <ListNode x={50} y={50} value={10} />
      <Caption x={125} y={180} text="default" />
      <ListNode x={290} y={50} value={20} glow={C.focus} />
      <Caption x={365} y={180} text="glow" />
      <ListNode x={530} y={50} value={30} ptrGlow={C.focus} />
      <Caption x={605} y={180} text="ptrGlow" />
      <ListNode x={770} y={50} value={40} opacity={0.35} />
      <Caption x={845} y={180} text="opacity 0.35" />
    </Diagram>
  </DocCanvas>
);

const DocArrow = () => (
  <DocCanvas>
    <Diagram>
      <Arrow x1={50} y1={80} x2={400} y2={80} />
      <Caption x={225} y={55} text="default" />
      <Arrow x1={50} y1={190} x2={400} y2={190} color={C.focus} progress={0.5} />
      <Caption x={225} y={165} text="progress 0.5" />
      <Arrow x1={500} y1={50} x2={900} y2={280} color={C.error} />
      <Caption x={760} y={80} text="color error" />
    </Diagram>
  </DocCanvas>
);

const DocLabel = () => (
  <DocCanvas>
    <Diagram>
      <Label x={150} y={90} text="head" color={C.focus} size={38} />
      <Label x={400} y={90} text="NULL" color={C.dim} />
      <Label x={640} y={90} text="default" />
      <Label x={640} y={160} text="size 28" size={28} />
    </Diagram>
  </DocCanvas>
);

const DocPointer = () => (
  <DocCanvas ox={950} oy={180}>
    <Diagram>
      <ListNode x={1100} y={330} value={10} />
      <Pointer x={1175} labelY={235} tailY={252} tipY={322} text="head" />
      <Pointer x={1175} labelY={535} tailY={490} tipY={432} text="curr" />
    </Diagram>
  </DocCanvas>
);

const DocChain = () => (
  <DocCanvas ox={1040} oy={270}>
    <Diagram>
      <Chain
        xs={[1100, 1300, 1500]}
        values={[10, 20, 30]}
        glow={(i) => (i === 1 ? C.focus : null)}
        ptrGlow={(i) => (i === 2 ? C.error : null)}
      />
    </Diagram>
  </DocCanvas>
);

const DocComment = () => (
  <DocCanvas>
    <Comment text="// each node points to the next one" start={0} left={40} top={30} />
  </DocCanvas>
);

const DocTitleCard = () => (
  <DocCanvas>
    <TitleCard title="Linked List" subtitle="// pointers, nodes, O(1) inserts" duration={160} fontSize={130} />
  </DocCanvas>
);

// [id, component, width, height]
export const DOC_STILLS = [
  ["Doc-Palette", DocPalette, 1720, 600],
  ["Doc-Layout", DocLayout, 1920, 1080],
  ["Doc-CodeBlock", DocCodeBlock, 920, 360],
  ["Doc-CodeBlockActive", DocCodeBlockActive, 920, 360],
  ["Doc-CodeBlockOptions", DocCodeBlockOptions, 760, 300],
  ["Doc-Cursor", DocCursor, 1200, 320],
  ["Doc-ListNode", DocListNode, 960, 240],
  ["Doc-Arrow", DocArrow, 960, 340],
  ["Doc-Label", DocLabel, 800, 220],
  ["Doc-Pointer", DocPointer, 500, 400],
  ["Doc-Chain", DocChain, 820, 230],
  ["Doc-Comment", DocComment, 1300, 140],
  ["Doc-TitleCard", DocTitleCard, 1920, 1080],
];
