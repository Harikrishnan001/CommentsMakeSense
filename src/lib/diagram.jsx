import React from "react";
import { C, fontFamily } from "./theme";

export const NODE_W = 150;
export const DATA_W = 100;
export const NODE_H = 90;

// Full-canvas SVG so diagram coordinates match screen pixels.
export const Diagram = ({ children }) => (
  <svg
    width={1920}
    height={1080}
    style={{ position: "absolute", left: 0, top: 0 }}
    fontFamily={fontFamily}
  >
    {children}
  </svg>
);

export const ListNode = ({
  x,
  y,
  value,
  opacity = 1,
  glow = null,
  ptrGlow = null,
}) => (
  <g opacity={opacity} transform={`translate(${x},${y})`}>
    <rect width={NODE_W} height={NODE_H} rx={10} fill={C.box} stroke={C.line} strokeWidth={3} />
    <line x1={DATA_W} y1={0} x2={DATA_W} y2={NODE_H} stroke={C.line} strokeWidth={3} />
    {glow && (
      <rect width={DATA_W} height={NODE_H} rx={10} fill="none" stroke={glow} strokeWidth={5} />
    )}
    {ptrGlow && (
      <rect
        x={DATA_W}
        width={NODE_W - DATA_W}
        height={NODE_H}
        rx={10}
        fill="none"
        stroke={ptrGlow}
        strokeWidth={5}
      />
    )}
    <text x={DATA_W / 2} y={NODE_H / 2 + 14} textAnchor="middle" fontSize={40} fill={C.data}>
      {value}
    </text>
    <circle cx={DATA_W + (NODE_W - DATA_W) / 2} cy={NODE_H / 2} r={7} fill={C.dim} />
  </g>
);

export const Arrow = ({ x1, y1, x2, y2, color = C.dim, progress = 1, width = 4, opacity = 1 }) => {
  if (progress <= 0) return null;
  const ex = x1 + (x2 - x1) * progress;
  const ey = y1 + (y2 - y1) * progress;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 18;
  const pts = [
    [ex, ey],
    [ex - h * Math.cos(a - 0.4), ey - h * Math.sin(a - 0.4)],
    [ex - h * Math.cos(a + 0.4), ey - h * Math.sin(a + 0.4)],
  ]
    .map((p) => p.join(","))
    .join(" ");
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={pts} fill={color} />
    </g>
  );
};

export const Label = ({ x, y, text, color = C.text, size = 36, opacity = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fill={color} opacity={opacity}>
    {text}
  </text>
);

// A named pointer (head, curr, ...): label plus an arrow from tailY to tipY.
export const Pointer = ({ x, labelY, tailY, tipY, text, color = C.focus, opacity = 1 }) => (
  <g opacity={opacity}>
    <Label x={x} y={labelY} text={text} color={color} size={38} />
    <Arrow x1={x} y1={tailY} x2={x} y2={tipY} color={color} />
  </g>
);

export const ROW_Y = 330;
export const NODE_MID = ROW_Y + NODE_H / 2;

// Row of linked-list nodes ending in NULL. The callbacks take the node index.
export const Chain = ({
  xs,
  values,
  nodeOpacity = () => 1,
  arrowProgress = () => 1,
  glow,
  ptrGlow,
}) => (
  <>
    {values.map((v, i) => {
      const last = i === values.length - 1;
      return (
        <g key={i}>
          <Arrow
            x1={xs[i] + 125}
            y1={NODE_MID}
            x2={last ? xs[i] + 185 : xs[i + 1]}
            y2={NODE_MID}
            progress={arrowProgress(i)}
            opacity={nodeOpacity(i)}
          />
          <ListNode
            x={xs[i]}
            y={ROW_Y}
            value={v}
            opacity={nodeOpacity(i)}
            glow={glow ? glow(i) : null}
            ptrGlow={ptrGlow ? ptrGlow(i) : null}
          />
          {last && (
            <Label
              x={xs[i] + 235}
              y={NODE_MID + 12}
              text="NULL"
              color={C.dim}
              opacity={nodeOpacity(i)}
            />
          )}
        </g>
      );
    })}
  </>
);
