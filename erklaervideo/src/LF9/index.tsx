import { useEffect, useState, type ComponentType } from "react";
import { AbsoluteFill, Composition, Folder, getStaticFiles, Html5Audio, Sequence, staticFile, useCurrentFrame, useDelayRender, useRemotionEnvironment } from "remotion";
import { HandoffScene, IntroductionScene, TimmyQuestionScene } from "./OfficeScenes";
import { BalanceScene, GapScene } from "./PlanScenes";
import { DefinitionScene, PaymentScene, SaleScene } from "./StudioScenes";
import { timeline, totalFrames, video, type SceneTiming } from "./timeline";

type SceneProps = { frame: number; mouth: number; timing: SceneTiming };
type MouthTracks = Record<string, string>;

const scenes: Record<string, ComponentType<SceneProps>> = {
  "01": IntroductionScene, "02": TimmyQuestionScene, "03": HandoffScene,
  "04": DefinitionScene, "05": SaleScene, "06": PaymentScene,
  "07": BalanceScene, "08": GapScene,
};

const audioPath = (leaf: string) => staticFile(`lf9-private/${leaf}`);

const readMouthTracks = async (): Promise<MouthTracks> => {
  const response = await fetch(audioPath("mouth.json"));
  if (!response.ok) throw new Error(`Munddaten fehlen (HTTP ${response.status}).`);
  const data = await response.json() as MouthTracks;
  for (const recording of timeline) {
    if (recording.speaker === "Erzähler") continue;
    const track = data[recording.id];
    if (typeof track !== "string" || track.length !== recording.audioFrames || /[^0-3]/.test(track)) {
      throw new Error(`Ungültige Munddaten für Szene ${recording.id}.`);
    }
  }
  return data;
};

const useMouthTracks = () => {
  const [tracks, setTracks] = useState<MouthTracks>();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("LF9-Munddaten laden"));
  useEffect(() => {
    let active = true;
    readMouthTracks().then((result) => {
      if (!active) return;
      setTracks(result);
      continueRender(handle);
    }).catch((error: unknown) => {
      if (!active) return;
      const message = error instanceof Error ? error.message : String(error);
      cancelRender(new Error(`LF9-Audio mit scripts/prepare-lf9-audio.py vorbereiten. ${message}`));
    });
    return () => { active = false; };
  }, [cancelRender, continueRender, handle]);
  return tracks;
};

const Scene = ({ timing, tracks }: { timing: SceneTiming; tracks?: MouthTracks }) => {
  const frame = useCurrentFrame();
  const Content = scenes[timing.id];
  const mouth = Number(tracks?.[timing.id]?.[frame] ?? 0);
  return (
    <>
      <Content {...{ frame, mouth, timing }} />
      {tracks && (
        <Sequence durationInFrames={timing.audioFrames} layout="none">
          <Html5Audio src={audioPath(`${timing.id}.wav`)} />
        </Sequence>
      )}
    </>
  );
};

type FilmProps = { first: number; last: number };
const FilmSequence = ({ first, last, tracks }: FilmProps & { tracks?: MouthTracks }) => {
  const section = timeline.slice(first, last);
  return (
    <AbsoluteFill>
      {section.map((timing) => (
        <Sequence key={timing.id} name={`${timing.id} · ${timing.speaker} · ${timing.scene}`}
          from={timing.start - section[0].start} durationInFrames={timing.duration}>
          <Scene timing={timing} tracks={tracks} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const FilmWithAudio = (props: FilmProps) => {
  const tracks = useMouthTracks();
  return <FilmSequence {...props} tracks={tracks} />;
};

const Film = (props: FilmProps) => {
  const { isStudio } = useRemotionEnvironment();
  const files = new Set(getStaticFiles().map((file) => file.name));
  const hasAudio = files.has("lf9-private/mouth.json") &&
    timeline.slice(props.first, props.last).every(({ id }) =>
      files.has(`lf9-private/${id}.wav`),
    );

  if (hasAudio || !isStudio) return <FilmWithAudio {...props} />;
  return (
    <>
      <FilmSequence {...props} />
      <div style={{
        position: "absolute", bottom: 18, right: 24, padding: "10px 18px",
        borderRadius: 9, background: "#0F2E57", color: "white", font: "24px Arial, sans-serif",
      }}>Studio-Vorschau ohne Ton · Private Audiodateien fehlen</div>
    </>
  );
};

const register = (id: string, first: number, last: number) => (
  <Composition key={id} id={id} component={Film} defaultProps={{ first, last }}
    durationInFrames={totalFrames(timeline.slice(first, last))} {...video} />
);

export const LF9Compositions = () => (
  // Remotion composition IDs allow hyphens, but not underscores.
  <Folder name="LF9">
    {register("LF9-01-Einleitung", 0, 3)}
    {register("LF9-02-Liquiditaet", 3, 8)}
    {register("LF9-01-02-Gesamt", 0, 8)}
    <Folder name="Einzelszenen">
      {timeline.map((timing, index) => register(`LF9-Szene-${timing.id}`, index, index + 1))}
    </Folder>
  </Folder>
);
