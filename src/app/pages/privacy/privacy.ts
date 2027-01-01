import { Component, inject, ViewEncapsulation } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import privacy from '../../../generated/privacy.json';
import { setPageTitle } from '../../core/page-title';
import { setSeo } from '../../core/seo';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.html',
  styleUrl: './privacy.css',
  // The policy is injected HTML: scoped styles would not reach it.
  encapsulation: ViewEncapsulation.None,
})
export class Privacy {
  // Our own document, rendered by GitHub at build time; the sanitizer would drop its anchors.
  protected readonly policy = inject(DomSanitizer).bypassSecurityTrustHtml(privacy.html);

  constructor() {
    setPageTitle('privacy.metaTitle');
    setSeo({
      path: 'privacy',
      titleKey: 'privacy.metaTitle',
      descriptionKey: 'privacy.metaDescription',
    });
  }
}
