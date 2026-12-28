import { Component, computed, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { setPageTitle } from '../../core/page-title';
import { OG_IMAGE, setSeo } from '../../core/seo';

import { Reveal } from '../../shared/reveal/reveal';
import { SplitTitle, TitleKey } from '../../shared/split-title/split-title';
import { Hero } from './hero/hero';
import { InstallTerminal } from './install-terminal/install-terminal';
import { RequestFlow } from './request-flow/request-flow';
import { SettingsScene } from './settings-scene/settings-scene';

// Client OSes derived from the fliks README platform table (excludes device-only entries like Chromecast).
const OPERATING_SYSTEMS = [
  'Windows',
  'macOS',
  'Linux',
  'iOS',
  'iPadOS',
  'Android',
  'tvOS',
  'Tizen',
  'webOS',
];

@Component({
  selector: 'app-home',
  imports: [TranslatePipe, Reveal, SplitTitle, Hero, SettingsScene, RequestFlow, InstallTerminal],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly translate = inject(TranslateService);

  constructor() {
    setPageTitle('meta.title');
    setSeo({
      path: '',
      titleKey: 'meta.title',
      descriptionKey: 'meta.description',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Fliks',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: OPERATING_SYSTEMS,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        license: 'https://www.gnu.org/licenses/agpl-3.0.html',
        url: 'https://fliks.media/',
        image: OG_IMAGE.url,
        codeRepository: 'https://github.com/fliks-app/fliks',
        sameAs: ['https://github.com/fliks-app/fliks'],
      },
    });
  }

  /** Extras list; `doc` adds a "learn more" link after the text. */
  protected readonly more: { i: number; doc?: string }[] = [
    { i: 0, doc: 'https://docs.fliks.media/administration/push-notifications' },
    ...Array.from({ length: 7 }, (_, k) => ({ i: k + 1 })),
  ];

  protected readonly osTitle: TitleKey[] = [{ key: 'os.titleA' }, { key: 'os.titleKw', cls: 'kw' }];
  protected readonly osFacts = [0, 1, 2, 3];
  protected readonly osShot = computed(() => `img/home/${this.translate.currentLang()}/fliksos_home.webp`);
  protected readonly osSite = computed(() => `https://os.fliks.media/${this.translate.currentLang() === 'fr' ? 'fr/' : ''}`);
}
