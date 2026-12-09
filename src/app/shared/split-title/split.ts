export interface TitlePart {
  text: string;
  cls?: string;
  on?: boolean;
}

export interface TitleWord {
  text: string;
  /** Index among animated words; undefined for the spaces between them. */
  i?: number;
  cls?: string;
  on?: boolean;
  /** Punctuation glued to the word, so a line never starts with it. */
  tail?: string;
}

/** Plain parts split into one word each; a part with a class stays a single word. */
export function splitParts(parts: TitlePart[]): TitleWord[] {
  const out: TitleWord[] = [];
  let i = 0;
  for (const p of parts) {
    if (p.cls) {
      out.push({ text: p.text, i: i++, cls: p.cls, on: p.on });
      continue;
    }
    for (const t of p.text.split(/(\s+)/).filter(Boolean)) {
      const last = out.at(-1);
      if (/^[,.;:!?…]+$/.test(t) && last?.i !== undefined) last.tail = (last.tail ?? '') + t;
      else out.push(/^\s+$/.test(t) ? { text: t } : { text: t, i: i++ });
    }
  }
  return out;
}
