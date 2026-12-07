import { Easing, interpolate } from "remotion";

export const colors = {
  navy: "#0F2E57",
  teal: "#16B7B1",
  orange: "#FF8A00",
  blue: "#E6F3FF",
  white: "#FFFFFF",
  inkMuted: "#446181",
  border: "#C9DFEF",
  green: "#147854",
  greenLight: "#E3F8EE",
  red: "#A72F3B",
  redLight: "#FFF0EF",
  orangeLight: "#FFF1DC",
  tealDark: "#087471",
} as const;

export const rise = (frame: number, at: number, duration = 11) =>
  interpolate(frame, [at, at + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const hold = (
  frame: number,
  start: number,
  end: number,
  fade = 10,
) => rise(frame, start, fade) * (1 - rise(frame, end - fade, fade));
