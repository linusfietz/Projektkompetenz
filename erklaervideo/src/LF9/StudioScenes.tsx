import { AbsoluteFill } from "remotion";
import { Character, type Role } from "./Character";
import { Arrow, Icon, type IconName } from "./Icons";
import { Card, ChapterTransition, IconCard, Lesson, Reveal } from "./Layout";
import { colors, rise } from "./motion";
import { atSecond as s, cue } from "./timeline";

const rightFigure = { position: "absolute", left: 1555, top: 472, width: 279, height: 543 } as const;

export const DefinitionScene = ({ frame, mouth }: { frame: number; mouth: number }) => {
  const c = cue.definition;
  const payment = rise(frame, s(c.complete), 27);
  const paymentOpacity = rise(frame, s(c.complete)) * (1 - rise(frame, s(c.paid), 9));
  return (
    <Lesson title="Was bedeutet Liquidität?">
      <Reveal frame={frame} at={6} style={{ position: "absolute", top: 212, left: 108, width: 1704 }}>
        <Card style={{ padding: "30px 41px", fontSize: 61, fontWeight: 800, background: "#D4F5F0", borderLeft: `11px solid ${colors.teal}` }}>
          Liquidität <span style={{ color: colors.tealDark }}>=</span>{" "}
          <span style={{ color: colors.tealDark, opacity: rise(frame, s(c.ability)) }}>Zahlungsfähigkeit</span>
        </Card>
      </Reveal>
      <Reveal frame={frame} at={s(c.funds)} style={{ position: "absolute", top: 383, left: 114, fontSize: 37, color: colors.inkMuted }}>
        Fällige Zahlungsverpflichtungen <strong>vollständig</strong> und <strong>fristgerecht</strong> erfüllen.
      </Reveal>
      <div style={{ ...rightFigure, left: 1552 }}>
        <Character role="Manuela" facing="left" frame={frame} expression="smile" gesture="point"
          gestureAt={s(frame >= s(c.cash) ? c.cash : c.bill)} gestureFor={118} mouth={mouth} />
      </div>
      <div style={{ position: "absolute", top: 492, left: 110, display: "flex", gap: 23 }}>
        <Reveal frame={frame} at={s(c.funds)}>
          <IconCard label="Bankguthaben" icon="bank" width={286} active={rise(frame, s(c.bank))} />
        </Reveal>
        <Reveal frame={frame} at={s(c.funds) + 10}>
          <IconCard label="Kassenbestand" icon="cash" width={286} active={rise(frame, s(c.cash))} />
        </Reveal>
        <div style={{ width: 186, display: "grid", placeItems: "center" }}>
          <Arrow width={160} progress={rise(frame, s(c.bill), 16)} />
        </div>
        <Reveal frame={frame} at={s(c.bill)}>
          <IconCard label="Fällige Rechnung" icon="invoice" width={293} />
        </Reveal>
        <Reveal frame={frame} at={s(c.timely)}>
          <IconCard label="Kalender" icon="calendar" width={233} />
        </Reveal>
      </div>
      <div style={{ position: "absolute", top: 548, left: 717 + payment * 190, opacity: paymentOpacity }}>
        <Icon name="cash" size={83} />
      </div>
      <Reveal frame={frame} at={s(c.paid)} style={{ position: "absolute", top: 754, left: 110, width: 1393 }}>
        <Card style={{ padding: "19px 30px", background: colors.greenLight, display: "flex", alignItems: "center", gap: 24 }}>
          <Icon name="check" size={62} />
          <span style={{ fontSize: 40, fontWeight: 800, color: colors.green }}>Vollständig und fristgerecht bezahlt</span>
        </Card>
      </Reveal>
      <ChapterTransition frame={frame} at={0} direction="in" />
    </Lesson>
  );
};

export const SaleScene = ({ frame, mouth }: { frame: number; mouth: number }) => (
  <Lesson title="Verkauft. Schon bezahlt?">
    <div style={{ position: "absolute", left: 84, top: 275, width: 320, height: 718 }}>
      <Character role="Timmy" frame={frame} mouth={mouth} expression="question" gesture="ask" gestureAt={s(cue.sale.furniture)} />
    </div>
    <div style={{ position: "absolute", top: 292, left: 508, display: "flex", gap: 22 }}>
      {([
        ["desk", "Schreibtisch"], ["chair", "Bürostuhl"], ["cabinet", "Aktenschrank"],
      ] as const).map(([icon, label], index) => (
        <Reveal key={icon} frame={frame} at={s(cue.sale.furniture) + index * 6}>
          <IconCard icon={icon} label={label} width={242} />
        </Reveal>
      ))}
      <div style={{ width: 90, display: "grid", placeItems: "center" }}>
        <Arrow progress={rise(frame, s(cue.sale.sold), 12)} width={78} />
      </div>
      <Reveal frame={frame} at={s(cue.sale.sold)}>
        <IconCard icon="invoice" label="Verkaufsrechnung" width={330} />
      </Reveal>
    </div>
    <Reveal frame={frame} at={s(cue.sale.bank)} style={{ position: "absolute", left: 509, top: 566, width: 1296 }}>
      <Card style={{ minHeight: 214, display: "flex", alignItems: "center", gap: 35, padding: "24px 44px" }}>
        <Icon name="bank" size={111} />
        <div style={{ fontSize: 48, fontWeight: 800 }}>Geld auf dem Konto?</div>
        <div style={{
          marginLeft: "auto", display: "grid", placeItems: "center", borderRadius: "50%", background: colors.orangeLight,
          width: 132, height: 132, color: colors.navy, fontSize: 93, fontWeight: 800,
          opacity: rise(frame, s(cue.sale.doubt)),
        }}>?</div>
      </Card>
    </Reveal>
  </Lesson>
);

const planRows: { icon: IconName; label: string; detail: string; when: number }[] = [
  { icon: "plus", label: "Einzahlungen", detail: "erhöhen den verfügbaren Bestand", when: cue.payment.inflow },
  { icon: "minus", label: "Auszahlungen", detail: "verringern den verfügbaren Bestand", when: cue.payment.outflow },
  { icon: "calendar", label: "Fälligkeit", detail: "bestimmt den Zeitraum der Zahlung", when: cue.payment.due },
];

export const PaymentScene = ({ frame, mouth }: { frame: number; mouth: number }) => {
  const c = cue.payment;
  const plan = rise(frame, s(c.plan), 15);
  return (
    <Lesson title="Verkauf und Zahlungseingang">
      <div style={rightFigure}>
        <Character role="Manuela" facing="left" frame={frame} mouth={mouth} expression="neutral" gesture="point" gestureAt={s(frame >= s(c.inflow) ? c.inflow : c.sale)} />
      </div>
      <AbsoluteFill style={{ opacity: 1 - plan, transform: `translateY(${-plan * 18}px)` }}>
        <div style={{ position: "absolute", top: 307, left: 108, display: "flex", gap: 17 }}>
          <Reveal frame={frame} at={s(c.sale)}>
            <IconCard label="Verkauf" icon="desk" width={292} />
          </Reveal>
          <div style={{ width: 144, display: "grid", placeItems: "center" }}>
            <Arrow progress={rise(frame, s(c.open), 11)} width={125} />
          </div>
          <Reveal frame={frame} at={s(c.open)}>
            <IconCard label="Offene Forderung" icon="invoice" width={353} />
          </Reveal>
          <div style={{ width: 176, display: "flex", flexDirection: "column", placeItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: colors.inkMuted, opacity: rise(frame, s(c.later)) }}>Später</div>
            <Arrow progress={rise(frame, s(c.later), 22)} width={142} />
          </div>
          <Reveal frame={frame} at={s(c.later) + 20}>
            <IconCard label="Zahlungseingang" icon="cash" width={344} />
          </Reveal>
        </div>
        <Reveal frame={frame} at={s(c.distinction)} style={{ position: "absolute", top: 590, left: 108, width: 1377 }}>
          <Card style={{ padding: "35px 39px", fontSize: 51, fontWeight: 800, background: colors.orangeLight, borderLeft: `10px solid ${colors.orange}` }}>
            Umsatz <span style={{ color: "#965108" }}>≠</span> sofortiger Zahlungseingang
          </Card>
        </Reveal>
      </AbsoluteFill>
      <Reveal frame={frame} at={s(c.plan)} style={{ position: "absolute", left: 108, top: 238, width: 1360 }}>
        <Card style={{ padding: "0 35px", minHeight: 546 }}>
          <div style={{ fontSize: 43, fontWeight: 800, padding: "27px 0 23px", borderBottom: `3px solid ${colors.border}` }}>Liquiditätsplan</div>
          {planRows.map(({ icon, label, detail, when }) => (
            <Reveal key={label} frame={frame} at={s(when)} style={{
              minHeight: 131, borderBottom: `2px solid ${colors.blue}`,
              display: "grid", gridTemplateColumns: "100px 357px 1fr", alignItems: "center",
            }}>
              <Icon name={icon} size={65} />
              <strong style={{ fontSize: 37 }}>{label}</strong>
              <span style={{ color: colors.inkMuted, fontSize: 33 }}>{detail}</span>
            </Reveal>
          ))}
        </Card>
      </Reveal>
    </Lesson>
  );
};

export const PositionedFigure = ({ role, x, frame, mouth = 0, expression, gesture, gestureAt, opacity = 1 }: {
  role: Role; x: number; frame: number; mouth?: number; expression: React.ComponentProps<typeof Character>["expression"];
  gesture?: React.ComponentProps<typeof Character>["gesture"]; gestureAt?: number; opacity?: number;
}) => (
  <div style={{ position: "absolute", top: 305, left: x, width: 332, height: 645, opacity }}>
    <Character role={role} facing={role === "Timmy" ? "right" : "left"} {...{ frame, mouth, expression, gesture, gestureAt }} />
  </div>
);
