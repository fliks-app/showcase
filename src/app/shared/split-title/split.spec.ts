import { splitParts } from './split';

describe('splitParts', () => {
  it('splits plain text per word and keeps classed parts whole', () => {
    const words = splitParts([
      { text: 'Make it ' },
      { text: 'your own', cls: 'kw' },
      { text: '.' },
    ]);
    expect(words.map((w) => w.text)).toEqual(['Make', ' ', 'it', ' ', 'your own', '.']);
    expect(words.filter((w) => w.i !== undefined).map((w) => w.i)).toEqual([0, 1, 2, 3]);
    expect(words[4].cls).toBe('kw');
  });
});
