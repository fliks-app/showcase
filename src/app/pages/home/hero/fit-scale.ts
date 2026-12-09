import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/** Scales a natural-size device (width `appFit` px) down to its container via --ks. */
@Directive({ selector: '[appFit]' })
export class FitScale {
  readonly natural = input.required<number>({ alias: 'appFit' });
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(() => this.fit());
      ro.observe(this.el);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }

  /** Synchronous so a morph can measure the device right after it is shown. */
  fit(): void {
    if (this.el.clientWidth)
      this.el.style.setProperty('--ks', String(this.el.clientWidth / this.natural()));
  }
}
