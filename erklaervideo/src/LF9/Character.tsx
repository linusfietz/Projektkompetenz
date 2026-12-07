import { useId } from "react";
import { colors, rise } from "./motion";

export type Role = "Timmy" | "Manuela";
export type Expression = "neutral" | "listen" | "smile" | "think" | "question" | "worried";
export type Gesture = "rest" | "explain" | "ask" | "point";

type CharacterProps = {
  role: Role;
  frame: number;
  expression?: Expression;
  gesture?: Gesture;
  gestureAt?: number;
  gestureFor?: number;
  mouth?: number;
  facing?: "left" | "right";
};

const wardrobe = {
  Timmy: {
    shirt: colors.navy, light: "#264C78", shade: "#0B2344",
    pants: "#D3B99A", pantsShade: "#A98B6B", shoes: "#394D66",
    hair: "#58392E", hairLight: "#825444", skin: "#E9AA83", skinLight: "#F5BF98",
  },
  Manuela: {
    shirt: "#139E9B", light: "#48C8BF", shade: "#087875",
    pants: "#2C3E5B", pantsShade: "#1C2C47", shoes: "#2A3A51",
    hair: "#51352B", hairLight: "#795141", skin: "#D5956D", skinLight: "#EBAD83",
  },
} as const;

const blink = (frame: number, offset: number) => {
  const phase = (frame + offset) % 106;
  return 1 - 0.94 * Math.max(0, 1 - Math.abs(phase - 99) / 3);
};

export const Character = ({
  role, frame, expression = "neutral", gesture = "rest", gestureAt = 0,
  gestureFor = 91, mouth = 0, facing = "right",
}: CharacterProps) => {
  const clip = useId();
  const c = wardrobe[role];
  const manuela = role === "Manuela";
  const breath = Math.sin(frame / 19) * 1.65;
  const nod = expression === "listen"
    ? Math.max(0, Math.sin((frame + 15) / 22)) ** 9 * 5 : 0;
  const questioning = expression === "question" || expression === "worried";
  const headTilt = expression === "think" ? -5 : questioning ? -3 : 0;
  const eyes = blink(frame, manuela ? 31 : 9);
  const look = expression === "think" ? -2 : expression === "listen" ? 4 : 2;
  const motion = rise(frame, gestureAt, 16) * (1 - rise(frame, gestureAt + gestureFor - 18, 18));
  const sway = Math.sin((frame - gestureAt) / 12) * (mouth ? 5 : 2);
  const restingArm = Math.sin(frame / 15) * 1.7;
  const gestureAngle = gesture === "point" ? -67 : gesture === "ask" ? -28 : -40;
  const forearmAngle = gesture === "point" ? -13 : gesture === "ask" ? -49 : -61;
  const smile = expression === "smile" || expression === "listen";
  const openMouth = mouth > 0;
  const mouthShape = mouth === 1 ? "M142 136 Q152 132 162 135 Q153 143 142 136Z"
    : mouth === 2 ? "M139 135 Q151 130 163 134 Q159 149 149 147 Q142 145 139 135Z"
      : "M143 135 C143 127 158 126 161 135 C166 148 144 152 143 135Z";
  const leftBrow = expression === "worried" ? "M109 99 Q120 100 130 93"
    : questioning ? "M106 96 Q119 86 130 93" : "M107 97 Q119 92 131 96";
  const rightBrow = expression === "worried" ? "M151 93 Q162 93 173 101"
    : questioning ? "M150 91 Q161 85 173 91" : "M151 96 Q162 91 172 95";

  return (
    <svg viewBox="0 0 270 525" width="100%" height="100%" style={{ overflow: "visible" }} role="img" aria-label={role}>
      <ellipse cx="136" cy="508" rx="96" ry="12" fill="#192E5033" />
      <g transform={facing === "left" ? "translate(270 0) scale(-1 1)" : undefined}>
        <g stroke={colors.navy} strokeWidth="3.6" strokeLinejoin="round">
          <path d="M75 310 Q134 300 188 313 L181 388 L179 477 Q160 485 136 477 L129 374 L116 424 L112 477 Q88 485 64 476 L69 391Z" fill={c.pants} />
          <path d="M130 356 L147 382 L144 473 Q154 475 164 475 L165 370 Q151 337 158 313 L134 313Z" fill={c.pantsShade} stroke="none" />
          <path d="M82 372 Q98 374 107 365 M94 395 L89 453 M168 410 L167 454" fill="none" stroke={c.pantsShade} strokeWidth="3" strokeLinecap="round" />
          <path d="M65 469 Q84 478 112 469 L114 491 Q112 506 88 506 H52 Q41 505 41 496 Q41 484 65 481Z" fill={c.shoes} />
          <path d="M136 470 Q158 478 179 471 L184 481 Q211 482 218 494 Q222 506 208 506 H151 Q133 507 132 495Z" fill={c.shoes} />
          <path d="M43 497 Q53 500 113 497 M134 497 Q172 501 216 498" fill="none" stroke="#EDF4FC" />
          <path d="M73 486 L84 489 M181 487 L193 490" stroke="#BDD0E2" strokeWidth="3" strokeLinecap="round" />
        </g>

        <g transform={`translate(0 ${breath})`} stroke={colors.navy} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          {manuela && (
            <path d="M87 59 C78 82 77 119 74 157 Q66 188 61 203 Q80 208 104 196 Q132 218 161 201 Q188 207 204 194 Q190 168 190 135 L190 87 Q179 52 151 47Z" fill={c.hair} />
          )}
          <g transform={`rotate(${restingArm + (gesture === "ask" ? motion * 16 : 0)} 88 197)`}>
            <path d="M84 178 Q63 181 57 206 L47 268 L48 322 Q57 333 72 325 L79 278 L104 221 Q112 195 97 185Z" fill={c.shade} />
            <path d="M48 316 L71 319 Q74 331 70 347 Q65 360 56 356 Q48 352 49 340 Q40 343 43 335Z" fill={c.skin} />
          </g>
          <path d="M109 154 L105 176 L86 182 Q111 214 149 204 L165 180 L155 175 L158 149Z" fill={c.skin} />
          <path d="M100 174 Q117 193 143 191 Q157 190 166 173 Q185 178 195 191 Q204 211 192 245 L189 314 Q156 334 75 318 L77 262 Q74 226 80 192 Q86 181 100 174Z" fill={c.shirt} />
          <path d="M86 200 Q77 232 85 270 L84 310 Q121 323 148 317 L183 310 L184 318 Q140 332 76 319 L78 261 Q73 222 80 197Z" fill={c.shade} stroke="none" />
          <path d="M100 178 Q125 203 155 190 L166 177 M92 304 Q116 313 139 310" fill="none" stroke={c.light} strokeWidth="4" />
          {manuela
            ? <path d="M110 189 L133 208 L154 189 M133 208 L133 233" fill="none" stroke={c.light} strokeWidth="3" />
            : <path d="M91 234 Q105 240 118 237" fill="none" stroke={c.light} strokeWidth="3" />}
          <g transform={`rotate(${restingArm + (gesture === "rest" ? 0 : (gestureAngle + sway) * motion)} 181 200)`}>
            <path d="M181 182 Q198 184 204 206 L216 267 Q206 281 183 275 L165 226 Q159 197 181 182Z" fill={c.shirt} />
            <path d="M190 200 Q199 223 200 245" fill="none" stroke={c.light} strokeWidth="4" />
            <g transform={`rotate(${gesture === "rest" ? 0 : (forearmAngle - sway) * motion} 199 265)`}>
              <path d="M184 259 Q201 254 214 262 L211 319 Q198 327 185 317 L183 279 Q178 267 184 259Z" fill={c.shirt} />
              <path d="M185 310 Q196 316 211 311 L210 328 Q197 335 184 328Z" fill={c.shade} />
              {gesture === "point" && motion > 0.4
                ? <path d="M184 329 Q196 334 210 328 L213 347 L211 370 Q208 377 202 373 L200 354 Q190 362 186 350 L178 344 Q175 337 184 329Z" fill={c.skinLight} />
                : <path d="M185 328 Q199 333 210 326 Q220 333 218 345 Q215 359 204 361 Q192 361 190 347 Q182 343 180 336Z" fill={c.skinLight} />}
            </g>
          </g>

          <g transform={`translate(0 ${nod}) rotate(${headTilt + Math.sin(frame / 28) * 1.2} 135 162)`}>
            <path d="M90 92 Q79 91 80 106 Q81 118 94 119 L99 98Z" fill={c.skin} />
            <path d="M89 71 Q99 42 143 44 Q179 43 188 81 L185 109 Q186 122 179 141 Q170 163 145 170 Q119 169 105 151 Q91 135 90 112Z" fill={c.skinLight} />
            <path d="M94 111 Q101 137 117 150 Q144 169 166 154 Q159 165 145 170 Q118 169 105 151 Q95 141 91 118Z" fill={c.skin} stroke="none" />
            {manuela ? (
              <>
                <path d="M88 122 Q74 101 77 76 Q80 56 93 45 Q105 28 132 28 Q163 26 181 47 Q196 60 196 89 Q196 116 188 137 Q178 119 178 91 Q155 83 143 62 Q122 86 94 91 L95 119Z" fill={c.hair} />
                <path d="M93 70 Q112 45 144 44 Q169 45 182 65 M88 86 Q88 117 84 135" fill="none" stroke={c.hairLight} strokeWidth="4" />
                <circle cx="92" cy="123" r="4" fill="#FFB450" strokeWidth="2" />
              </>
            ) : (
              <>
                <path d="M90 105 L84 92 Q77 77 84 63 L78 59 L96 55 Q107 36 130 38 L125 30 Q148 33 158 46 Q175 42 185 56 Q198 66 186 89 L179 94 L176 75 Q164 80 149 73 Q136 77 121 71 Q109 84 98 88 L98 106Z" fill={c.hair} />
                <path d="M98 66 Q116 50 146 52 M120 60 Q144 58 168 66" fill="none" stroke={c.hairLight} strokeWidth="4" />
              </>
            )}
            <path d={leftBrow} stroke={c.hair} fill="none" strokeWidth="3.5" />
            <path d={rightBrow} stroke={c.hair} fill="none" strokeWidth="3.5" />
            <g strokeWidth="2.1">
              {[118, 160].map((x) => (
                <g key={x} transform={`translate(${x} 109) scale(1 ${eyes})`}>
                  <ellipse rx="12" ry="8.5" fill="#FFFAF4" />
                  <ellipse cx={look} rx="4.3" ry="5.6" fill={colors.navy} stroke="none" />
                  <circle cx={look + 1.4} cy="-1.7" r="1.25" fill="white" stroke="none" />
                </g>
              ))}
            </g>
            <path d="M141 107 Q138 117 137 122 Q141 125 146 122" stroke="#A5684E" strokeWidth="2.6" fill="none" />
            <path d="M105 124 Q112 121 120 125 M164 125 Q171 122 176 124" stroke="#D38170" opacity=".58" strokeWidth="3.3" fill="none" />
            {openMouth ? (
              <>
                <defs><clipPath id={clip}><path d={mouthShape} /></clipPath></defs>
                <path d={mouthShape} fill="#663238" stroke="#793D42" strokeWidth="2" />
                <g clipPath={`url(#${clip})`}>
                  <path d="M138 131 Q150 129 163 131 L164 135 Q153 138 139 135Z" fill="#FFF6EF" stroke="none" />
                  <ellipse cx="153" cy="146" rx="8" ry="3.4" fill="#D87783" stroke="none" />
                </g>
              </>
            ) : (
              <path d={smile ? "M139 135 Q151 147 165 133" : expression === "worried"
                ? "M142 139 Q152 132 161 138" : "M142 137 Q153 140 161 135"}
              stroke="#873E43" strokeWidth="2.8" fill="none" />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};
