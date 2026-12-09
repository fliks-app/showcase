import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { setPageTitle } from '../../core/page-title';
import { setSeo } from '../../core/seo';

import { Reveal } from '../../shared/reveal/reveal';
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
  imports: [TranslatePipe, Reveal, Hero, SettingsScene, RequestFlow, InstallTerminal],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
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
        image: 'https://fliks.media/img/social-card.jpg',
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
}
