import { DEVICES, bezelPaint, nextDevice } from './devices';

describe('nextDevice', () => {
  it('cycles through every device and wraps', () => {
    const seen = [0];
    for (let i = 1; i < DEVICES.length; i++) seen.push(nextDevice(seen[i - 1]));
    expect(seen).toEqual(DEVICES.map((_, i) => i));
    expect(nextDevice(DEVICES.length - 1)).toBe(0);
  });
});

describe('bezelPaint', () => {
  it('scales the devices.css rings and falls back to the drawn frame', () => {
    expect(bezelPaint('iphone-14-pro', 0.5)[1]).toContain('inset 0 0 2px 1px #c0b7cd');
    expect(bezelPaint('ipad-pro', 2)[0]).toBe('#0d0d0d');
    expect(bezelPaint(undefined, 1)[0]).toBe('#050608');
  });
});
