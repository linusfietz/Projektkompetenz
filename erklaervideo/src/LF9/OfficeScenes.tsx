import { Office, PersonCard, Reveal, SpeechChip } from "./Layout";
import { PositionedFigure } from "./StudioScenes";
import { hold, rise } from "./motion";
import { atSecond as s, cue, type SceneTiming } from "./timeline";

type Props = { frame: number; mouth: number; timing: SceneTiming };

const positions = { Timmy: 1063, Manuela: 1507 };

export const IntroductionScene = ({ frame, timing }: Props) => {
  const c = cue.intro;
  return (
    <Office frame={frame}>
      <PositionedFigure role="Timmy" x={positions.Timmy} frame={frame}
        expression={frame >= s(c.thinking) && frame < s(c.manuela) ? "think" : "neutral"} />
      <PositionedFigure role="Manuela" x={positions.Manuela} frame={frame} expression="smile"
        opacity={rise(frame, s(c.manuela), 15)} />
      <PersonCard role="Timmy" year={2} x={1086} opacity={hold(frame, s(c.timmy), s(c.liquidity))} />
      <PersonCard role="Manuela" year={3} x={1530}
        opacity={hold(frame, s(c.manuela), s(timing.seconds))} />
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

export const ManuelaInOffice = ({ frame, mouth, timing }: Props) => {
  const officeFrame = timing.start + frame;
  return (
    <Office frame={officeFrame}>
      <PositionedFigure role="Timmy" x={positions.Timmy} frame={officeFrame} expression="listen" />
      <PositionedFigure role="Manuela" x={positions.Manuela} frame={officeFrame}
        expression="smile" gesture="explain" gestureAt={timing.start} mouth={mouth} />
    </Office>
  );
};
