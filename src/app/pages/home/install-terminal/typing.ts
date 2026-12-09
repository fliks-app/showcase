export interface TypedLine {
  done: string;
  rest: string;
  /** The line holding the caret: the first unfinished one, or the last when all is typed. */
  here: boolean;
  /** Nothing typed yet and no caret: kept in the DOM, invisible, so the height stays stable. */
  wait: boolean;
}

export function typeState(texts: string[], typed: number): TypedLine[] {
  let left = typed;
  let placed = false;
  return texts.map((t, i) => {
    const n = Math.min(left, t.length);
    const here = !placed && (n < t.length || i === texts.length - 1);
    left -= n;
    placed ||= here;
    return { done: t.slice(0, n), rest: t.slice(n), here, wait: !n && !here };
  });
}

export const typedLength = (texts: string[]): number => texts.reduce((n, t) => n + t.length, 0);
