import { DEVICES, nextDevice } from './devices';

describe('nextDevice', () => {
  it('cycles through every device and wraps', () => {
    const seen = [0];
    for (let i = 1; i < DEVICES.length; i++) seen.push(nextDevice(seen[i - 1]));
    expect(seen).toEqual(DEVICES.map((_, i) => i));
    expect(nextDevice(DEVICES.length - 1)).toBe(0);
  });
});
