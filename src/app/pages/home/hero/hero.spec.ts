import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { appTranslateLoader, DEFAULT_LANG } from '../../../core/translate-loader';
import { Hero } from './hero';

class StubObserver {
  observe() {}
  disconnect() {}
}

describe('Hero device picker', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.stubGlobal('IntersectionObserver', StubObserver);
    vi.stubGlobal('ResizeObserver', StubObserver);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          loader: { provide: TranslateLoader, useValue: appTranslateLoader },
          lang: DEFAULT_LANG,
        }),
      ],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts on the TV and follows the picked device in the headline keyword', async () => {
    const fixture = TestBed.createComponent(Hero);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const picks = el.querySelectorAll<HTMLButtonElement>('.pick');
    expect(picks[0].getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.hero-kw')?.textContent).toBe('your TV');

    picks[1].click();
    await fixture.whenStable();
    expect(picks[1].getAttribute('aria-pressed')).toBe('true');
    expect(picks[0].getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.hero-kw')?.textContent).toBe('your phone');
  });
});
