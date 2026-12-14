import type { ComponentType } from "react";
import {
  AbsoluteFill, type CalculateMetadataFunction, Composition, Folder,
  getStaticFiles, Html5Audio, Sequence, staticFile, useCurrentFrame,
} from "remotion";
import { FundingScene, MeasuresScene } from "./FundingScenes";
import { IntroductionScene, ManuelaInOffice, TimmyQuestionScene } from "./OfficeScenes";
import { BalanceScene, GapScene } from "./PlanScenes";
import { DefinitionScene, PaymentScene, SaleScene } from "./StudioScenes";
import { rise } from "./motion";
import { fps, makeTimeline, sampleRate, totalFrames, video, type PreparedAudio, type SceneTiming } from "./timeline";

type SceneProps = { frame: number; mouth: number; timing: SceneTiming };
type FilmProps = { first: number; last: number; audio: PreparedAudio | null };

const scenes: Record<string, ComponentType<SceneProps>> = {
  "01": IntroductionScene, "02": TimmyQuestionScene, "05": SaleScene, "06": PaymentScene,
  "07": BalanceScene, "08": GapScene, "09": MeasuresScene, "10": FundingScene,
};

const audioDirectory = "lf9-audio/01-03";
const audioPath = (leaf: string) => staticFile(`${audioDirectory}/${leaf}`);
const nominalTimeline = makeTimeline();
const audioError = "LF9-Ton fehlt. Prüfe, ob die Audio- und Timing-Dateien aus public/lf9-audio/01-03 im Checkout enthalten sind.";

const calculateMetadata: CalculateMetadataFunction<FilmProps> = async ({ props, isRendering }) => {
  const files = new Set(getStaticFiles().map(({ name }) => name));
  if (!files.has(`${audioDirectory}/timing.json`) || !files.has(`${audioDirectory}/01-10.wav`)) {
    if (isRendering) throw new Error(audioError);
    return {};
  }

  const response = await fetch(audioPath("timing.json"));
  if (!response.ok) throw new Error(audioError);
  const audio = await response.json() as PreparedAudio;
  if (!Array.isArray(audio.tracks) || audio.tracks.length !== nominalTimeline.length ||
    !audio.tracks.every((track, index) => track.id === nominalTimeline[index].id &&
      Number.isSafeInteger(track.samples) && track.samples >= sampleRate / fps &&
      typeof track.mouth === "string" && /^[0-3]*$/.test(track.mouth) &&
      (nominalTimeline[index].speaker === "Erzähler" ||
        track.mouth.length === Math.ceil(track.samples * fps / sampleRate))) ||
    !Number.isFinite(audio.studioCueSeconds) || audio.studioCueSeconds < 0 ||
    audio.studioCueSeconds >= audio.tracks[2].samples / sampleRate) {
    throw new Error("LF9-Timing passt nicht zu den neun Aufnahmen. Prüfe timing.json und die zugehörigen Audiodateien im Checkout.");
  }

  const section = makeTimeline(audio.tracks, props.first, props.last);
  return { props: { ...props, audio }, durationInFrames: totalFrames(section) };
};

const Scene = ({ timing, mouthTrack, studioCueSeconds }: {
  timing: SceneTiming; mouthTrack: string; studioCueSeconds: number;
}) => {
  const localFrame = useCurrentFrame();
  const audioFrame = localFrame + timing.start - timing.startSample * fps / sampleRate;
  const mouth = Number(mouthTrack[Math.floor(audioFrame)] ?? 0);
  const frame = localFrame * timing.seconds * fps / timing.duration;
  const props = { frame, mouth, timing };
  if (timing.id === "04") {
    const transitionStart = Math.max(0, studioCueSeconds * fps -
      (timing.start - timing.startSample * fps / sampleRate));
    const transition = rise(localFrame, transitionStart, 14);
    return (
      <>
        {transition < 1 && <ManuelaInOffice {...props} frame={localFrame} />}
        {transition > 0 && (
          <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${100 * (1 - transition)}%)` }}>
            <DefinitionScene frame={frame} mouth={mouth} />
          </AbsoluteFill>
        )}
      </>
    );
  }
  const Content = scenes[timing.id];
  return <Content {...props} />;
};

const Film = ({ first, last, audio }: FilmProps) => {
  if (!audio) {
    return <AbsoluteFill style={{ background: "#E6F3FF", color: "#0F2E57",
      font: "42px Arial", display: "grid", placeItems: "center", padding: 120 }}>{audioError}</AbsoluteFill>;
  }
  const section = makeTimeline(audio.tracks, first, last);
  const audioFile = section.length === 1 ? `${section[0].id}.wav`
    : `${section[0].id}-${section[section.length - 1].id}.wav`;
  return (
    <AbsoluteFill>
      <Html5Audio src={audioPath(audioFile)} />
      {section.map((timing, index) => (
        <Sequence key={timing.id} name={`${timing.id} · ${timing.speaker} · ${timing.scene}`}
          from={timing.start - section[0].start} durationInFrames={timing.duration}>
          <Scene timing={timing} mouthTrack={audio.tracks[first + index].mouth}
            studioCueSeconds={audio.studioCueSeconds} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const register = (id: string, first: number, last: number) => (
  <Composition key={id} id={id} component={Film} defaultProps={{ first, last, audio: null }}
    calculateMetadata={calculateMetadata}
    durationInFrames={totalFrames(makeTimeline(undefined, first, last))} {...video} />
);

export const LF9Compositions = () => (
  <Folder name="LF9">
    {register("LF9-01-Einleitung", 0, 2)}
    {register("LF9-02-Liquiditaet", 2, 7)}
    {register("LF9-03-Finanzierungsluecken", 7, 9)}
    {register("LF9-01-03-Gesamt", 0, 9)}
    {register("LF9-01-02-Gesamt", 0, 7)}
    <Folder name="Einzelszenen">
      {nominalTimeline.map((timing, index) => register(`LF9-Szene-${timing.id}`, index, index + 1))}
    </Folder>
  </Folder>
);
