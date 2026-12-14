import { AbsoluteFill } from "remotion";
import { Character } from "./Character";
import { Arrow, Icon, type IconName } from "./Icons";
import { Card, Lesson, Reveal } from "./Layout";
import { MeasuresOpening } from "./PlanScenes";
import { colors, rise } from "./motion";
import { atSecond as s, cue } from "./timeline";

const categories = [
  { icon: "funding", label: "Einzahlungen beschleunigen", color: colors.green, fill: colors.greenLight },
  { icon: "minus", label: "Auszahlungen reduzieren", color: "#965108", fill: colors.orangeLight },
  { icon: "bank", label: "Zusätzliches Kapital beschaffen", color: colors.tealDark, fill: colors.blue },
] as const;

const actions = [
  [
    { icon: "calendar", label: "Kürzere Zahlungsziele" },
    { icon: "cash", label: "Anzahlungen oder Vorkasse" },
    { icon: "warning", label: "Offene Forderungen anmahnen" },
  ],
  [
    { icon: "minus", label: "Kosten senken" },
    { icon: "invoice", label: "Bestellungen reduzieren" },
    { icon: "calendar", label: "Investitionen verschieben" },
  ],
] as const;

const CategoryCards = ({ frame, active, onsets }: {
  frame: number; active?: number; onsets: readonly number[];
}) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
    {categories.map(({ icon, label, color, fill }, index) => (
      <Reveal key={label} frame={frame} at={s(onsets[index])}>
        <Card style={{ padding: "20px 24px", minHeight: 155, display: "flex", gap: 20,
          alignItems: "center", fontSize: 36, lineHeight: 1.12, fontWeight: 800,
          background: active === index ? fill : colors.white, borderTop: `7px solid ${color}`,
          opacity: active === undefined || active === index ? 1 : 0.73 }}>
          <div style={{ flexShrink: 0 }}><Icon name={icon} size={75} /></div>{label}
        </Card>
      </Reveal>
    ))}
  </div>
);

export const MeasuresScene = ({ frame, mouth }: { frame: number; mouth: number }) => {
  const { categories: onsets, inflow, outflow } = cue.measures;
  const active = frame >= s(outflow[0]) ? 1 : frame >= s(inflow[0]) ? 0 : undefined;
  const blend = rise(frame, 0, 15);
  return (
    <>
      {blend < 1 && <MeasuresOpening frame={frame} mouth={mouth} />}
      <AbsoluteFill style={{ opacity: blend }}>
        <Lesson title="Wie sichern wir unsere Liquidität?">
          <div style={{ position: "absolute", left: 108, top: 228, width: 1704 }}>
            <CategoryCards frame={frame} active={active} onsets={onsets} />
          </div>
          <div style={{ position: "absolute", left: 1480, top: 426, width: 345, height: 610 }}>
            <Character role="Manuela" facing="left" frame={frame} mouth={mouth}
              expression="smile" gesture="point" gestureAt={s(active === 1 ? outflow[0] : inflow[0])} />
          </div>
          {actions.map((items, group) => (
            <div key={group} style={{ position: "absolute", left: 108, top: 436, width: 1310,
              display: "grid", gap: 17,
              opacity: group === 0 ? 1 - rise(frame, s(outflow[0])) : rise(frame, s(outflow[0])) }}>
              {items.map(({ icon, label }, index) => (
                <Reveal key={label} frame={frame} at={s((group === 0 ? inflow : outflow)[index])}>
                  <Card style={{ minHeight: 128, padding: "14px 32px", display: "flex",
                    alignItems: "center", gap: 28, fontSize: 43, fontWeight: 700 }}>
                    <Icon name={icon} />{label}
                  </Card>
                </Reveal>
              ))}
            </div>
          ))}
        </Lesson>
      </AbsoluteFill>
    </>
  );
};

const options: { label: string; from: string; to: string; start: IconName; end: IconName }[] = [
  { label: "Vereinbarter Zahlungsaufschub", from: "Bisherige Fälligkeit", to: "Späterer Zahlungstermin", start: "invoice", end: "calendar" },
  { label: "Gesellschaftereinlagen", from: "Kapital der Gesellschafter", to: "Unternehmenskonto", start: "funding", end: "bank" },
  { label: "Kontokorrentkredit", from: "Vereinbarter Kreditrahmen", to: "Bei Bedarf abrufen", start: "bank", end: "cash" },
  { label: "Liquide Reserven", from: "Geschützter Geldbestand", to: "Unerwartete Ausgabe", start: "cash", end: "invoice" },
];

export const FundingScene = ({ frame }: { frame: number }) => {
  const { options: onsets, recap } = cue.funding;
  const firstOption = rise(frame, s(onsets[0]));
  const summary = rise(frame, s(recap), 12);
  return (
    <>
      {firstOption < 1 && <MeasuresScene frame={s(19.58)} mouth={0} />}
      <AbsoluteFill style={{ opacity: firstOption }}>
        <Lesson title="Weitere Möglichkeiten und Rücklagen">
          <div style={{ position: "absolute", left: 108, top: 229, width: 1704, display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)", gap: 22,
            transform: `translateY(${-summary * 37}px) scale(${1 - summary * 0.04})`, transformOrigin: "top center" }}>
            {options.map(({ label, from, to, start, end }, index) => (
              <Reveal key={label} frame={frame} at={s(onsets[index])}>
                <Card style={{ minHeight: 260, padding: "22px 26px" }}>
                  <strong style={{ fontSize: 39 }}>{label}</strong>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 106px 1fr", textAlign: "center",
                    gap: 8, alignItems: "center", marginTop: 15, fontSize: 28, fontWeight: 700 }}>
                    <div><Icon name={start} /><div>{from}</div></div>
                    <Arrow progress={rise(frame, s(onsets[index]) + 6, 18)} />
                    <div><Icon name={end} /><div>{to}</div></div>
                  </div>
                  {index === 2 && <div style={{ fontSize: 22, color: colors.inkMuted, marginTop: 9 }}>
                    Fremdkapital für kurzfristige Engpässe
                  </div>}
                </Card>
              </Reveal>
            ))}
          </div>
          <div style={{ position: "absolute", left: 108, top: 799, width: 1704 }}>
            <CategoryCards frame={frame} onsets={[recap, recap + 0.15, recap + 0.30]} />
          </div>
        </Lesson>
      </AbsoluteFill>
    </>
  );
};
