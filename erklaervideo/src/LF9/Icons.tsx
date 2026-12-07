import { colors } from "./motion";

const artwork = {
  cash: <><rect x="11" y="23" width="57" height="32" rx="5" fill="#9DE8D6" /><rect x="6" y="16" width="58" height="33" rx="5" fill="#C5F2E5" /><ellipse cx="35" cy="32" rx="8" ry="10" fill="#72D4B5" /><path d="M12 28 Q18 28 18 22 M52 22 Q52 28 58 28 M12 38 Q18 38 18 44 M52 44 Q52 38 58 38" /></>,
  bank: <><path d="M6 23 L36 7 L66 23Z" fill="#A4D9EB" /><path d="M13 25 H59 V56 H13Z" fill="#F6FAFF" /><path d="M20 30 V50 M31 30 V50 M42 30 V50 M53 30 V50" strokeWidth="5" /><rect x="8" y="55" width="56" height="9" rx="2" fill="#A4D9EB" /><circle cx="36" cy="17" r="2" fill="#0F2E57" stroke="none" /></>,
  invoice: <><path d="M16 7 H44 L57 21 V64 H16Z" fill="#FFFFFF" /><path d="M44 7 V21 H57" fill="#FBD397" /><path d="M24 28 H44 M24 36 H49 M24 44 H39" stroke="#68849F" /><path d="M41 54 H49" stroke="#FF8A00" strokeWidth="5" /></>,
  calendar: <><rect x="9" y="13" width="54" height="50" rx="7" fill="#FFFFFF" /><path d="M9 29 H63 V21 Q63 13 55 13 H17 Q9 13 9 21Z" fill="#FFBF72" /><path d="M22 8 V19 M50 8 V19" /><path d="M22 39 H26 M34 39 H38 M46 39 H50 M22 49 H26 M34 49 H38 M46 49 H50" strokeWidth="4" /></>,
  check: <><circle cx="36" cy="36" r="28" fill="#C2F3DE" stroke="#147854" /><path d="M22 36 L32 46 L51 26" stroke="#147854" strokeWidth="6" /></>,
  funding: <><ellipse cx="27" cy="53" rx="17" ry="8" fill="#FFCD83" /><path d="M10 44 V53 Q27 67 44 53 V44" fill="#FFCF88" /><ellipse cx="27" cy="44" rx="17" ry="8" fill="#FFE3B5" /><path d="M39 37 L59 16 M47 16 H59 V28" stroke="#087471" strokeWidth="5" /></>,
  desk: <><path d="M11 30 H61 V41 H11Z" fill="#E9B67F" /><path d="M15 42 V61 H21 V42 M51 42 V61 H57 V42" fill="#CBDFF0" /><rect x="30" y="12" width="20" height="12" rx="2" fill="#A4D9EB" /><path d="M40 24 V30 M35 30 H45" /></>,
  chair: <><rect x="21" y="9" width="22" height="29" rx="8" fill="#FFB047" /><path d="M40 28 L47 40 M34 47 V59 M34 57 L21 62 M34 57 L48 62" /><rect x="19" y="37" width="31" height="10" rx="4" fill="#FFCA83" /><circle cx="21" cy="62" r="2" /><circle cx="48" cy="62" r="2" /></>,
  cabinet: <><rect x="17" y="7" width="38" height="57" rx="4" fill="#BBD9F3" /><path d="M17 25 H55 M17 44 H55" /><path d="M31 17 H41 M31 35 H41 M31 54 H41" strokeWidth="4" /></>,
  plus: <><circle cx="36" cy="36" r="26" fill="#B9F0DD" /><path d="M23 36 H49 M36 23 V49" strokeWidth="6" stroke="#147854" /></>,
  minus: <><circle cx="36" cy="36" r="26" fill="#FFE1B7" /><path d="M23 36 H49" strokeWidth="6" stroke="#985000" /></>,
  warning: <><path d="M31 14 Q36 5 41 14 L64 55 Q68 63 58 63 H14 Q4 63 8 55Z" fill="#FFD4D2" stroke="#A72F3B" /><path d="M36 28 V42 M36 51 V52" stroke="#A72F3B" strokeWidth="5" /></>,
};

export type IconName = keyof typeof artwork;

export const Icon = ({ name, size = 72 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden="true"
    fill="none" stroke={colors.navy} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    {artwork[name]}
  </svg>
);

export const Arrow = ({ progress = 1, color = colors.tealDark, width = 90 }: {
  progress?: number; color?: string; width?: number;
}) => (
  <svg width={width} height="44" viewBox="0 0 100 44" aria-hidden="true">
    <path d="M4 22 H89" stroke={color} pathLength={1} strokeDasharray={1}
      strokeDashoffset={1 - progress} strokeWidth="4" strokeLinecap="round" />
    <path d="m78 10 14 12-14 12" fill="none" stroke={color} strokeWidth="4"
      strokeLinecap="round" strokeLinejoin="round" opacity={Math.max(0, progress * 5 - 4)} />
  </svg>
);
