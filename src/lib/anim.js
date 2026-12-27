import { Easing, interpolate, useCurrentFrame } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
export const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

// Returns fade(from, len) giving 0 -> 1 opacity starting at a scene-local frame.
export const useFade = () => {
  const frame = useCurrentFrame();
  return (from, len = 15) => interpolate(frame, [from, from + len], [0, 1], clamp);
};
