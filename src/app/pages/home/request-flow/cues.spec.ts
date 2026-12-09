import { cueAt } from './cues';

describe('cueAt', () => {
  it('starts on the request step', () => {
    expect(cueAt(0, false)).toEqual({ step: 1, sub: 0 });
  });

  it('maps the video time to a step and sub-step', () => {
    expect(cueAt(2.5, false)).toEqual({ step: 2, sub: 0 });
    expect(cueAt(3.6, false)).toEqual({ step: 3, sub: 0 });
    expect(cueAt(9, false)).toEqual({ step: 3, sub: 2 });
    expect(cueAt(12.63, false)).toEqual({ step: 4, sub: 0 });
  });

  it('marks every step done once the video ended', () => {
    expect(cueAt(15.8, true).step).toBe(5);
  });
});
