import recordings from "./recordings.json";

export const fps = 30;
export const sampleRate = 48_000;
export const video = { width: 1920, height: 1080, fps };

export type PreparedTrack = { id: string; samples: number; mouth: string };
export type PreparedAudio = {
  tracks: PreparedTrack[];
  studioCueSeconds: number;
};

export const makeTimeline = (tracks?: PreparedTrack[], first = 0, last = recordings.length) => {
  let nextSample = 0;
  let nextFrame = 0;
  return recordings.slice(first, last).map((recording, index) => {
    const samples = tracks?.[first + index].samples ?? Math.round(recording.seconds * sampleRate);
    const start = nextFrame;
    const startSample = nextSample;
    nextSample += samples;
    nextFrame = Math.ceil(nextSample * fps / sampleRate);
    return { ...recording, samples, startSample, endSample: nextSample,
      start, end: nextFrame, duration: nextFrame - start };
  });
};

export type SceneTiming = ReturnType<typeof makeTimeline>[number];

export const balanceSeconds = recordings.find(({ id }) => id === "07")!.seconds;

export const totalFrames = (scenes: SceneTiming[]) =>
  scenes[scenes.length - 1].end - scenes[0].start;

// Provisional visual cues based on the production script.
export const cue = {
  intro: { timmy: 0.4, liquidity: 5.22, financing: 6.16, thinking: 8.06, manuela: 10.86 },
  question: { liquidity: 2.96, financing: 4.65 },
  definition: { ability: 1.30, funds: 2.98, bill: 5.24, complete: 6.90, timely: 7.98, paid: 8.76, cash: 12.24, bank: 14.50 },
  sale: { furniture: 1.32, sold: 2.12, bank: 3.64, doubt: 3.92 },
  payment: { sale: 1.50, open: 2.58, later: 3.70, distinction: 4.52, plan: 6.30, inflow: 9.58, outflow: 10.58, due: 11.96 },
  // Onsets in the replacement narration after the 350 ms head trim.
  balance: { january: 1.55, opening: 2.80, inflow: 6.20, outflow: 7.45, result: 10.22, carry: 12.77, february: 15.50 },
  measures: { categories: [1.4, 3.2, 5.0], inflow: [7.6, 9.6, 11.6], outflow: [14.1, 15.8, 17.5] },
  funding: { options: [1.5, 4.5, 7.1, 9.6], recap: 12.0 },
  gap: { focus: 1.02, amount: 2.62, question: 4.42 },
};

export const atSecond = (seconds: number) => Math.round(seconds * fps);
