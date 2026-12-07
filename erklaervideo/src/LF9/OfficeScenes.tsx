import { Icon } from "./Icons";
import { Card, ChapterTransition, Office, PersonCard, Reveal, SpeechChip } from "./Layout";
import { PositionedFigure } from "./StudioScenes";
import { colors, hold, rise } from "./motion";
import { atSecond as s, cue, timeline, type SceneTiming } from "./timeline";

type Props = { frame: number; mouth: number; timing: SceneTiming };

const positions = { Timmy: 1063, Manuela: 1507 };

export const IntroductionScene = ({ frame }: Props) => {
  const c = cue.intro;
  return (
    <Office frame={frame}>
      <PositionedFigure role="Timmy" x={positions.Timmy} frame={frame}
        expression={frame >= s(c.thinking) && frame < s(c.manuela) ? "think" : "neutral"} />
      <PositionedFigure role="Manuela" x={positions.Manuela} frame={frame} expression="smile"
        opacity={rise(frame, s(c.manuela), 15)} />
      <PersonCard role="Timmy" year={2} x={1086} opacity={hold(frame, s(c.timmy), s(c.liquidity))} />
      <PersonCard role="Manuela" year={3} x={1530}
        opacity={hold(frame, s(c.manuela), timeline[0].duration)} />
      <div style={{ position: "absolute", left: 1110, top: 208, display: "flex", gap: 20 }}>
        <div style={{ opacity: hold(frame, s(c.liquidity), s(c.manuela)) }}>
          <SpeechChip icon="invoice">Geld &amp; Rechnungen</SpeechChip>
        </div>
        <div style={{ opacity: hold(frame, s(c.financing), s(c.manuela)) }}>
          <SpeechChip icon="funding">Kapitalbeschaffung</SpeechChip>
        </div>
      </div>
    </Office>
  );
};

export const TimmyQuestionScene = ({ frame, mouth, timing }: Props) => (
  <Office frame={timing.start + frame}>
    <PositionedFigure role="Timmy" x={positions.Timmy} frame={timing.start + frame}
      expression="question" gesture="ask"
      gestureAt={timing.start + (frame >= s(cue.question.financing) ? s(cue.question.financing) : 14)} mouth={mouth} />
    <PositionedFigure role="Manuela" x={positions.Manuela} frame={timing.start + frame} expression="listen" />
    <Reveal frame={frame} at={s(cue.question.liquidity)} style={{ position: "absolute", top: 180, left: 1020 }}>
      <SpeechChip icon="cash">Liquidität sichern</SpeechChip>
    </Reveal>
    <Reveal frame={frame} at={s(cue.question.financing)} style={{ position: "absolute", top: 180, left: 1390 }}>
      <SpeechChip icon="funding">Finanzierung</SpeechChip>
    </Reveal>
  </Office>
);

export const HandoffScene = ({ frame, mouth, timing }: Props) => (
  <Office frame={timing.start + frame}>
    <PositionedFigure role="Timmy" x={positions.Timmy} frame={timing.start + frame} expression="listen" />
    <PositionedFigure role="Manuela" x={positions.Manuela} frame={timing.start + frame}
      expression="smile" gesture="explain" gestureAt={timing.start + 9} mouth={mouth} />
    <Reveal frame={frame} at={s(cue.handoff.liquidity)} style={{ position: "absolute", top: 173, left: 1430 }}>
      <Card style={{
        padding: "13px 22px", fontSize: 43, fontWeight: 800, display: "flex", gap: 15,
        alignItems: "center", borderLeft: `8px solid ${colors.teal}`,
      }}><Icon name="cash" size={58} /> Liquidität</Card>
    </Reveal>
    <ChapterTransition frame={frame} at={timing.duration - 13} direction="out" />
  </Office>
);
