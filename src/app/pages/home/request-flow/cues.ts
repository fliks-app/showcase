/** [seconds in iphone_req.mp4, step, sub-step]; step 5 means every step is done. */
export const CUES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 0],
  [2.5, 2, 0],
  [3.5, 3, 0],
  [4.97, 3, 1],
  [8, 3, 2],
  [11.1, 3, 3],
  [12.63, 4, 0],
];

export const STEP_COUNT = 4;
export const SUB_COUNT = 4;

/** Stills shown in turn, instead of playback, under reduced motion. */
export const STILLS = [2.6, 8, 14];

export function cueAt(t: number, ended: boolean): { step: number; sub: number } {
  let cue = CUES[0];
  for (const c of CUES) if (t >= c[0]) cue = c;
  return { step: ended ? STEP_COUNT + 1 : cue[1], sub: cue[2] };
}
