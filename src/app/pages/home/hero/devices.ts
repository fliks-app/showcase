export type DeviceKey = 'tv' | 'phone' | 'tablet' | 'web';

export interface Device {
  key: DeviceKey;
  shot: string;
  /** Natural frame width and height/width ratio of the stage; px sizes of the drawn chrome. */
  w: number;
  ar: number;
  r: number;
  pad: number;
  ir: number;
  bar: number;
  neck: number;
  base: string;
  bh: number;
  /** devices.css model and its natural size, scaled to the stage. */
  kit?: [model: string, w: number, h: number];
}

const frame = { r: 0, pad: 0, ir: 0, bar: 0, neck: 0, base: '0%', bh: 0 };

export const DEVICES: Device[] = [
  {
    ...frame,
    key: 'tv',
    shot: 'tv_01-home',
    w: 1040,
    ar: 0.5625,
    r: 12,
    pad: 8,
    ir: 5,
    neck: 22,
    base: '34%',
    bh: 8,
  },
  {
    ...frame,
    key: 'phone',
    shot: 'iphone_01-home',
    w: 428,
    ar: 886 / 428,
    kit: ['iphone-14-pro', 428, 886],
  },
  {
    ...frame,
    key: 'tablet',
    shot: 'ipad_01-home',
    w: 560,
    ar: 729 / 560,
    kit: ['ipad-pro', 560, 729],
  },
  { ...frame, key: 'web', shot: 'web_01-home', w: 1040, ar: 0.5625, r: 14, bar: 38 },
];

export const nextDevice = (i: number): number => (i + 1) % DEVICES.length;

/** devices.css bezel paint at scale k: background and inset rings, so the morph ghost matches the real bezel. */
export function bezelPaint(
  model: string | undefined,
  k: number,
): [background: string, shadow: string] {
  switch (model) {
    case 'iphone-14-pro':
      return ['#010101', `inset 0 0 ${4 * k}px ${2 * k}px #c0b7cd, inset 0 0 0 ${6 * k}px #342c3f`];
    case 'ipad-pro':
      return ['#0d0d0d', `inset 0 0 0 ${k}px #babdbf, inset 0 0 ${k}px ${3 * k}px #e2e3e4`];
    default:
      return ['#050608', 'inset 0 0 0 0 #0000, inset 0 0 0 0 #0000'];
  }
}
