import { Component, computed, inject, input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Reveal } from '../reveal/reveal';
import { splitParts, TitlePart } from './split';

export interface TitleKey {
  /** Translation key, or `text` for punctuation that is not prose. */
  key?: string;
  text?: string;
  cls?: string;
  on?: boolean;
}

/** Heading revealed word by word; `cls` marks keyword spans (kw, vb). */
@Component({
  selector: '[appSplitTitle]',
  templateUrl: './split-title.html',
  hostDirectives: [Reveal],
  host: { class: 'split' },
})
export class SplitTitle {
  private readonly translate = inject(TranslateService);
  readonly parts = input.required<TitleKey[]>({ alias: 'appSplitTitle' });

  protected readonly words = computed(() => {
    this.translate.currentLang();
    const parts: TitlePart[] = this.parts().map((p) => ({ cls: p.cls, on: p.on, text: p.text ?? this.translate.instant(p.key!) }));
    return splitParts(parts);
  });
}
