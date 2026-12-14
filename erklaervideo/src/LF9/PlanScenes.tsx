import { Character } from "./Character";
import { Icon } from "./Icons";
import { Card, Lesson, Reveal } from "./Layout";
import { euros, liquidityPlan } from "./liquidity-plan";
import { colors, rise } from "./motion";
import { atSecond as s, balanceSeconds, cue } from "./timeline";

const [january, february] = liquidityPlan;
const c = cue.balance;
const gapCue = cue.gap;
const januaryTimes = [s(c.opening), s(c.inflow), s(c.outflow), s(c.result)];
const februaryTimes = [
  s(c.february),
  s(c.february) + 22,
  s(c.february) + 36,
  s(c.february) + 50,
];
const labels = ["Anfangsbestand", "Einzahlungen", "Auszahlungen", "Endbestand"];

const cells = (month: typeof january) => [month.opening, month.inflow, -month.outflow, month.closing];

const MoneyCell = ({ value, frame, at, row, warning }: {
  value: number; frame: number; at: number; row: number; warning: number;
}) => {
  const isClosing = row === 3;
  const color = isClosing && value < 0 && warning > 0 ? colors.red
    : isClosing && value >= 0 ? colors.tealDark : row === 1 ? colors.green : colors.navy;
  return (
    <td style={{
      textAlign: "right", padding: "0 30px 0 0", fontSize: isClosing ? 56 : 47, fontWeight: 800, color,
      fontVariantNumeric: "tabular-nums",
      background: isClosing && value >= 0 ? "rgba(22,183,177,.13)"
        : isClosing && value < 0 ? `rgba(218,65,75,${warning * 0.13})` : undefined,
      borderTop: `2px solid ${colors.blue}`,
    }}>
      <span style={{ display: "inline-block", opacity: isClosing && value < 0 ? warning : rise(frame, at, 9) }}>{euros(value)}</span>
    </td>
  );
};

const BalanceTable = ({ frame, warning }: { frame: number; warning: number }) => {
  const carryStart = s(c.carry);
  const carry = rise(frame, carryStart, februaryTimes[0] - carryStart);
  const carryOpacity = rise(frame, carryStart, 7) * (1 - rise(frame, februaryTimes[3] + 1, 15));
  const janHighlight = rise(frame, s(c.january), 13) * (1 - rise(frame, februaryTimes[0], 13));
  const febHighlight = rise(frame, februaryTimes[0], 13);
  return (
    <Card style={{ position: "relative", width: 1374, overflow: "hidden", borderRadius: 28 }}>
      <table style={{
        width: "100%", borderCollapse: "separate", borderSpacing: 0, tableLayout: "fixed", fontSize: 36,
      }}>
        <colgroup><col style={{ width: 420 }} /><col style={{ width: 375 }} /><col style={{ width: 128 }} /><col /></colgroup>
        <thead>
          <tr style={{ height: 82, textAlign: "left", background: "#F4FAFF" }}>
            <th scope="col" style={{ paddingLeft: 35 }}>Position</th>
            <th scope="col" style={{ textAlign: "right", paddingRight: 30, background: `rgba(22,183,177,${janHighlight * 0.19})` }}>Januar</th>
            <td />
            <th scope="col" style={{ textAlign: "right", paddingRight: 30, background: `rgba(22,183,177,${febHighlight * 0.19})` }}>Februar</th>
          </tr>
        </thead>
        <tbody>
          {labels.map((label, row) => (
            <tr key={label} style={{ height: 101, background: row === 3 ? "#F0FAFC" : colors.white }}>
              <th scope="row" style={{ textAlign: "left", paddingLeft: 35, borderTop: `2px solid ${colors.blue}` }}>{label}</th>
              <MoneyCell value={cells(january)[row]} at={januaryTimes[row]} {...{ frame, row }} warning={0} />
              <td style={{ borderTop: `2px solid ${colors.blue}` }} />
              <MoneyCell value={cells(february)[row]} at={februaryTimes[row]} {...{ frame, row, warning }} />
            </tr>
          ))}
        </tbody>
      </table>
      <svg width="1374" height="486" viewBox="0 0 1374 486" aria-hidden="true"
        style={{ position: "absolute", top: 0, left: 0, opacity: carryOpacity }}>
        <path d="M780 435 H815 Q850 435 850 400 V168 Q850 133 885 133 H952" pathLength={1}
          strokeDasharray={1} strokeDashoffset={1 - carry} fill="none" stroke={colors.tealDark} strokeWidth="6" strokeLinecap="round" />
        <path d="m940 123 14 10-14 10" stroke={colors.tealDark} strokeWidth="6" fill="none"
          strokeLinecap="round" strokeLinejoin="round" opacity={rise(frame, februaryTimes[0] - 4, 7)} />
      </svg>
    </Card>
  );
};

const Formula = ({ frame, warning }: { frame: number; warning: number }) => {
  const feb = frame >= februaryTimes[0];
  const month = feb ? february : january;
  const [opening, inflow, outflow, closing] = feb ? februaryTimes : januaryTimes;
  const terms = [
    { time: opening, sign: "", value: month.opening },
    { time: inflow, sign: "+", value: month.inflow },
    { time: outflow, sign: "−", value: month.outflow },
    { time: closing, sign: "=", value: month.closing },
  ];
  return (
    <Reveal frame={frame} at={januaryTimes[0]} style={{ position: "absolute", top: 773, left: 108, width: 1374 }}>
      <Card style={{ padding: "21px 31px 24px", background: "#F5FCFF", borderLeft: `9px solid ${colors.teal}` }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: colors.inkMuted, marginBottom: 14 }}>{month.label}</div>
        <div style={{ display: "flex", gap: 20, fontSize: 47, fontWeight: 800, alignItems: "baseline", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
          {terms.map(({ time, sign, value }) => (
            <span key={sign} style={{ opacity: feb && sign === "=" ? warning : rise(frame, time, 9), color: sign === "=" ? (feb ? colors.red : colors.tealDark) : colors.navy }}>
              {sign && <span style={{ marginRight: 17 }}>{sign}</span>}{euros(value)}
            </span>
          ))}
        </div>
      </Card>
    </Reveal>
  );
};

const PlanLayout = ({ frame, gap, mouth, manuelaFrame }: {
  frame: number; gap?: number; mouth: number; manuelaFrame?: number;
}) => {
  const warning = gap === undefined ? 0 : rise(gap, s(gapCue.focus), 13);
  const formulaFade = gap === undefined ? 0 : rise(gap, s(gapCue.question) - 8, 8);
  return (
    <Lesson title="Liquiditätsplan der Heinrich KG">
      <Reveal frame={frame} at={0} style={{ position: "absolute", left: 108, top: 229 }}>
        <BalanceTable frame={frame} warning={warning} />
      </Reveal>
      <div style={{ opacity: 1 - formulaFade }}>
        <Formula frame={frame} warning={warning} />
      </div>
      {gap === undefined ? (
        <div style={{ position: "absolute", left: 1515, top: 341, width: 292,
          opacity: rise(frame, s(c.carry)) * (1 - rise(frame, s(balanceSeconds) - 15, 13)) }}>
          <Card style={{ padding: "23px 20px", display: "grid", gap: 9, lineHeight: 1.21, borderTop: `6px solid ${colors.teal}` }}>
            <span style={{ fontSize: 30, fontWeight: 800 }}>Endbestand Januar</span>
            <span style={{ fontSize: 39, color: colors.tealDark }}>↓</span>
            <span style={{ fontSize: 30, fontWeight: 800 }}>Anfangsbestand Februar</span>
          </Card>
        </div>
      ) : (
        <>
          <Reveal frame={gap} at={0} style={{ position: "absolute", left: 1548, top: 392, width: 296, height: 626 }}>
            {manuelaFrame === undefined
              ? <Character role="Timmy" frame={gap} mouth={mouth} expression="worried" facing="left"
                  gesture="ask" gestureAt={s(gapCue.question)} />
              : <Character role="Manuela" frame={manuelaFrame} mouth={mouth} expression="smile"
                  facing="left" gesture="explain" gestureAt={0} />}
          </Reveal>
          <Reveal frame={gap} at={s(gapCue.amount)} style={{ position: "absolute", left: 1506, top: 229, width: 308 }}>
            <Card style={{ padding: "14px 18px 17px", background: colors.redLight, borderColor: "#EDB7BB", color: colors.red }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 26, fontWeight: 800 }}>
                <Icon name="warning" size={40} /> Finanzierungslücke
              </div>
              <div style={{ fontSize: 52, fontWeight: 800, marginTop: 1 }}>{euros(-february.closing)}</div>
              <div style={{ fontSize: 19, marginTop: 3 }}>Ohne zusätzliche Finanzierung</div>
            </Card>
          </Reveal>
          <Reveal frame={gap} at={s(gapCue.question)} style={{ position: "absolute", top: 773, left: 108, width: 1374 }}>
            <Card style={{ padding: "35px 36px", fontSize: 52, fontWeight: 800, background: "#D4F5F0", borderLeft: `9px solid ${colors.teal}` }}>
              Wie können wir unsere Liquidität sichern?
            </Card>
          </Reveal>
        </>
      )}
    </Lesson>
  );
};

export const BalanceScene = ({ frame }: { frame: number }) => <PlanLayout frame={frame} mouth={0} />;
export const GapScene = ({ frame, mouth }: { frame: number; mouth: number }) =>
  <PlanLayout frame={s(balanceSeconds) + frame} gap={frame} mouth={mouth} />;

export const MeasuresOpening = ({ frame, mouth }: { frame: number; mouth: number }) =>
  <PlanLayout frame={s(balanceSeconds) + s(6.11)} gap={s(6.11)} manuelaFrame={frame} mouth={mouth} />;
