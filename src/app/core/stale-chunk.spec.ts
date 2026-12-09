import { isStaleChunk } from './stale-chunk';

describe('isStaleChunk', () => {
  it('recognises the module-load errors of Chrome, Firefox and Safari', () => {
    expect(isStaleChunk(new TypeError('Failed to fetch dynamically imported module: https://x/chunk-A.js'))).toBe(true);
    expect(isStaleChunk(new TypeError('error loading dynamically imported module: https://x/chunk-A.js'))).toBe(true);
    expect(isStaleChunk(new TypeError('Importing a module script failed.'))).toBe(true);
  });

  it('leaves other navigation errors alone', () => {
    expect(isStaleChunk(new Error('Cannot match any routes'))).toBe(false);
  });
});
