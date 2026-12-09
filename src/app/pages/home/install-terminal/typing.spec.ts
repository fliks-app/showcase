import { typedLength, typeState } from './typing';

describe('typeState', () => {
  const texts = ['abc', 'de'];

  it('puts the caret on the first unfinished line', () => {
    expect(typeState(texts, 2)).toEqual([
      { done: 'ab', rest: 'c', here: true, wait: false },
      { done: '', rest: 'de', here: false, wait: true },
    ]);
  });

  it('moves on to the next line once one is complete', () => {
    const s = typeState(texts, 4);
    expect(s[0]).toMatchObject({ done: 'abc', here: false, wait: false });
    expect(s[1]).toMatchObject({ done: 'd', rest: 'e', here: true });
  });

  it('keeps the caret on the last line when everything is typed', () => {
    const s = typeState(texts, Infinity);
    expect(s.map((l) => l.rest)).toEqual(['', '']);
    expect(s[1].here).toBe(true);
    expect(typedLength(texts)).toBe(5);
  });
});
