import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input, signal } from '@angular/core';

/** Scales a natural-size device (width `appFit` px) down to its container via --ks. */
@Directive({ selector: '[appFit]', host: { '[style.--ks]': 'scale()' } })
export class FitScale {
  readonly natural = input.required<number>({ alias: 'appFit' });
  protected readonly scale = signal(1);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(() => el.clientWidth && this.scale.set(el.clientWidth / this.natural()));
      ro.observe(el);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }
}
