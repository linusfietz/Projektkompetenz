import recordings from "./recordings.json";

export const fps = 30;
export const sampleRate = 48_000;
export const video = { width: 1920, height: 1080, fps };

let nextFrame = 0;
export const timeline = recordings.map((recording) => {
  const audioFrames = Math.ceil((recording.samples / sampleRate) * fps);
  const duration = audioFrames + recording.pause;
  const start = nextFrame;
  nextFrame += duration;
  return { ...recording, audioFrames, start, duration };
});

export type SceneTiming = typeof timeline[number];

export const totalFrames = (scenes: SceneTiming[]) =>
  scenes.reduce((frames, scene) => frames + scene.duration, 0);

// Clip-local word onsets, aligned against the recorded German dialogue.
export const cue = {
  intro: { timmy: 0.4, liquidity: 5.22, financing: 6.16, thinking: 8.06, manuela: 10.86 },
  question: { liquidity: 2.96, financing: 5.36 },
  handoff: { liquidity: 1.68 },
  definition: { equality: 0, ability: 1.30, funds: 2.98, bill: 5.24, complete: 6.90, timely: 7.98, paid: 8.76, cash: 12.24, bank: 14.50 },
  sale: { furniture: 1.32, sold: 2.12, bank: 3.64, doubt: 4.66 },
  payment: { sale: 1.50, open: 2.58, later: 3.70, distinction: 4.52, plan: 6.30, inflow: 9.58, outflow: 10.58, due: 11.96 },
  balance: { january: 1.68, opening: 3.18, inflow: 6.94, outflow: 8.40, result: 11.08, carry: 14.06, february: 15.94 },
  gap: { focus: 1.02, amount: 2.62, question: 6.02 },
};

export const atSecond = (seconds: number) => Math.round(seconds * fps);
