import { Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/** Adds `in` once the element scrolls into view; `.js` on <html> arms the hidden state. */
@Directive({ selector: '[appReveal]', host: { '[class.in]': 'shown()' } })
export class Reveal {
  protected readonly shown = signal(false);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const root = inject(DOCUMENT).documentElement;
    afterNextRender(() => {
      root.classList.add('js');
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          this.shown.set(true);
          io.disconnect();
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      io.observe(el);
    });
  }
}
