import { splitParts } from './split';

describe('splitParts', () => {
  it('splits plain text per word and keeps classed parts whole', () => {
    const words = splitParts([{ text: 'Make it ' }, { text: 'your own', cls: 'kw' }]);
    expect(words.map((w) => w.text)).toEqual(['Make', ' ', 'it', ' ', 'your own']);
    expect(words.filter((w) => w.i !== undefined).map((w) => w.i)).toEqual([0, 1, 2]);
    expect(words[4].cls).toBe('kw');
  });

  it('glues punctuation to the word before it, so a line never starts with a comma', () => {
    const words = splitParts([
      { text: 'Request', cls: 'vb' },
      { text: ', ' },
      { text: 'approve', cls: 'vb' },
    ]);
    expect(words.map((w) => [w.text, w.tail])).toEqual([
      ['Request', ','],
      [' ', undefined],
      ['approve', undefined],
    ]);
  });
});
