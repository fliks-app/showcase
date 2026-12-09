import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
  DestroyRef,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { prefersReducedMotion } from '../../../core/motion';
import { DeviceStage } from './device-stage';
import { DEVICES, nextDevice } from './devices';

export const INSTALL_URL = 'https://docs.fliks.media/getting-started/quick-start';

@Component({
  selector: 'app-hero',
  imports: [TranslatePipe, DeviceStage],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {
  private readonly translate = inject(TranslateService);
  private readonly stage = viewChild.required('stage', { read: ElementRef });

  protected readonly devices = DEVICES;
  protected readonly installUrl = INSTALL_URL;
  protected readonly dev = signal(0);
  protected readonly swapped = signal(false);
  protected readonly word = computed(() => {
    this.translate.currentLang();
    const name = this.translate.instant(`hero.devices.${DEVICES[this.dev()].key}.name`);
    return this.translate.instant('hero.kw', { name });
  });

  private auto = true;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (prefersReducedMotion()) return;
      let seen = false;
      const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
      io.observe(this.stage().nativeElement);
      const timer = setInterval(() => seen && this.auto && this.show(nextDevice(this.dev())), 3800);
      destroyRef.onDestroy(() => {
        clearInterval(timer);
        io.disconnect();
      });
    });
  }

  protected choose(i: number): void {
    this.auto = false;
    this.show(i);
  }

  private show(i: number): void {
    this.dev.set(i);
    this.swapped.set(true);
  }
}
