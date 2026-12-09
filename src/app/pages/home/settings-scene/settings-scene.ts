import { Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Reveal } from '../../../shared/reveal/reveal';
import { SplitTitle, TitleKey } from '../../../shared/split-title/split-title';

export const SETTING_KEYS = ['spoil', 'subs', 'remote', 'hw'] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

@Component({
  selector: 'app-settings-scene',
  imports: [TranslatePipe, Reveal, SplitTitle],
  templateUrl: './settings-scene.html',
  styleUrl: './settings-scene.css',
})
export class SettingsScene {
  private readonly translate = inject(TranslateService);
  protected readonly keys = SETTING_KEYS;
  protected readonly title: TitleKey[] = [
    { key: 'settings.titleA' },
    { key: 'settings.titleKw', cls: 'kw' },
    { text: '.' },
  ];
  protected readonly on = signal<Record<SettingKey, boolean>>({ spoil: false, subs: true, remote: true, hw: false });
  protected readonly last = signal<SettingKey>('subs');
  protected readonly chips = ['QSV', 'VAAPI', 'NVENC', 'AMF', 'VideoToolbox'];

  protected toggle(k: SettingKey): void {
    this.on.update((o) => ({ ...o, [k]: !o[k] }));
    this.last.set(k);
  }

  protected img(name: string): string {
    return `img/home/${this.translate.currentLang()}/${name}.webp`;
  }
}
