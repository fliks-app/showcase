import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Device, DEVICES } from './devices';
import { FitScale } from './fit-scale';

const KIT_PARTS = ['stripe', 'header', 'sensors', 'btns', 'power'];

@Component({
  selector: 'app-device-stage',
  imports: [TranslatePipe, FitScale],
  templateUrl: './device-stage.html',
  styleUrl: './device-stage.css',
  host: {
    class: 'wrap',
    '[style.--w]': 'device().w + "px"',
    '[style.--ar]': 'device().ar',
    '[style.--r]': 'device().r + "px"',
    '[style.--pad]': 'device().pad + "px"',
    '[style.--ir]': 'device().ir + "px"',
    '[style.--bar]': 'device().bar + "px"',
    '[style.--neck]': 'device().neck + "px"',
    '[style.--bh]': 'device().bh + "px"',
    '[style.--base]': 'device().base',
  },
})
export class DeviceStage {
  readonly index = input.required<number>();
  /** True once the user or the cycle changed the device: only then does a swap animate. */
  readonly swapped = input(false);

  private readonly translate = inject(TranslateService);
  protected readonly devices = DEVICES;
  protected readonly kitParts = KIT_PARTS;
  protected readonly device = computed(() => DEVICES[this.index()]);
  protected readonly swapClass = computed(() => (!this.swapped() ? '' : this.index() % 2 ? 'swap-a' : 'swap-b'));

  protected src(d: Device): string {
    return `img/home/${this.translate.currentLang()}/${d.shot}.webp`;
  }
}
