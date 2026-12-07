import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { OfficeBackground } from "../HeinrichOfficePreview/OfficeBackground";
import { Icon, type IconName } from "./Icons";
import { colors, hold, rise } from "./motion";

export const font = '"Liberation Sans", Arial, sans-serif';

export const Lesson = ({ title, children }: { title: string; children: ReactNode }) => (
  <AbsoluteFill style={{
    backgroundColor: colors.blue,
    backgroundImage: "radial-gradient(ellipse at 87% 6%, #F7FDFF 0%, transparent 57%)",
    color: colors.navy, fontFamily: font, overflow: "hidden",
  }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 12, background: colors.navy }} />
    <header style={{ position: "absolute", top: 47, left: 108, width: 1704 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, fontWeight: 700, letterSpacing: 2, color: colors.inkMuted }}>
        <div style={{ width: 40, height: 6, borderRadius: 3, background: colors.orange }} />
        LERNFELD 9
      </div>
      <h1 style={{ fontSize: 70, lineHeight: 1.08, letterSpacing: -1.6, margin: "15px 0 0", fontWeight: 800 }}>{title}</h1>
      <div style={{ position: "absolute", right: 0, top: 15, display: "flex", alignItems: "center", gap: 9, fontSize: 29, fontWeight: 800 }}>
        <Icon name="chair" size={40} /> Heinrich KG
      </div>
    </header>
    {children}
  </AbsoluteFill>
);

export const Office = ({ frame, children }: { frame: number; children: ReactNode }) => {
  const toast = hold(frame, 145, 211, 13);
  return (
    <AbsoluteFill style={{ fontFamily: font, color: colors.navy, background: colors.blue }}>
      <OfficeBackground />
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at 86% 47%, #FFF1C9 0%, transparent 50%)",
        opacity: 0.045 + 0.022 * Math.sin(frame / 110),
      }} />
      <div style={{
        position: "absolute", left: 499, top: 492, opacity: toast * 0.78,
        transform: `translateY(${(1 - toast) * 7}px)`, borderRadius: 13,
        padding: 6, display: "flex", background: "#F5FAFF", boxShadow: "0 6px 16px #0F2E5722",
      }}><Icon name="invoice" size={36} /></div>
      {children}
    </AbsoluteFill>
  );
};

export const Reveal = ({ frame, at, children, style, distance = 14 }: {
  frame: number; at: number; children: ReactNode; style?: CSSProperties; distance?: number;
}) => {
  const p = rise(frame, at);
  return <div style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * distance}px)` }}>{children}</div>;
};

export const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{
    background: colors.white, borderRadius: 28, border: `2px solid ${colors.border}`,
    boxShadow: "0 9px 0 #BCD8EA55", boxSizing: "border-box", ...style,
  }}>{children}</div>
);

export const PersonCard = ({ role, year, opacity, x }: {
  role: "Timmy" | "Manuela"; year: 2 | 3; opacity: number; x: number;
}) => (
  <div style={{
    position: "absolute", top: 176, left: x, width: 286, opacity,
    transform: `translateY(${(1 - opacity) * -10}px)`,
  }}>
    <Card style={{
      padding: "17px 24px 20px", borderRadius: 19, textAlign: "left",
      borderTop: `6px solid ${year === 2 ? colors.orange : colors.teal}`,
    }}>
      <div style={{ fontSize: 41, fontWeight: 800, lineHeight: 1.13 }}>{role}</div>
      <div style={{ fontSize: 25, color: colors.inkMuted, lineHeight: 1.26 }}>
        {year === 2 ? "Auszubildender" : "Auszubildende"}<br />{year}. Ausbildungsjahr
      </div>
    </Card>
  </div>
);

export const SpeechChip = ({ icon, children }: { icon: IconName; children: ReactNode }) => (
  <Card style={{
    display: "flex", alignItems: "center", gap: 14, padding: "12px 20px",
    fontSize: 32, fontWeight: 700, whiteSpace: "nowrap", borderRadius: "21px 21px 21px 6px",
  }}>
    <Icon name={icon} size={53} />{children}
  </Card>
);

export const IconCard = ({ label, icon, active = 0, width = 300 }: {
  label: string; icon: IconName; active?: number; width?: number;
}) => (
  <Card style={{
    width, minHeight: 190, display: "flex", flexDirection: "column", placeItems: "center",
    justifyContent: "center", gap: 11,
    outline: `4px solid rgba(22,183,177,${active})`, outlineOffset: 3,
    fontSize: 34, fontWeight: 700, whiteSpace: "nowrap",
  }}>
    <Icon name={icon} size={87} />{label}
  </Card>
);

export const ChapterTransition = ({ frame, at, direction }: {
  frame: number; at: number; direction: "in" | "out";
}) => {
  const p = rise(frame, at, 12);
  const x = direction === "in" ? 1940 * p : -1940 * (1 - p);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div style={{
        position: "absolute", width: 1940, height: 1080, background: colors.blue,
        left: x,
        borderRight: direction === "out" ? `15px solid ${colors.teal}` : undefined,
        borderLeft: direction === "in" ? `15px solid ${colors.teal}` : undefined,
      }} />
    </AbsoluteFill>
  );
};
