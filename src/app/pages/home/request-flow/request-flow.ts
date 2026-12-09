import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, signal, untracked, viewChild } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LucideRotateCcw } from '@lucide/angular';
import { prefersReducedMotion } from '../../../core/motion';
import { Reveal } from '../../../shared/reveal/reveal';
import { SplitTitle, TitleKey } from '../../../shared/split-title/split-title';
import { cueAt, STEP_COUNT, STILLS, SUB_COUNT } from './cues';

@Component({
  selector: 'app-request-flow',
  imports: [TranslatePipe, Reveal, SplitTitle, LucideRotateCcw],
  templateUrl: './request-flow.html',
  styleUrl: './request-flow.css',
})
export class RequestFlow {
  private readonly translate = inject(TranslateService);
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('vid');
  private readonly banner = viewChild.required<ElementRef<HTMLElement>>('ban');
  private readonly phone = viewChild.required<ElementRef<HTMLElement>>('phone');
  private stillIndex = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Plays once, the first time the phone is half on screen; Replay restarts it.
    afterNextRender(() => {
      if (prefersReducedMotion()) return;
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        this.play();
      }, { threshold: 0.5 });
      // the phone, not the <video>: a language switch replaces the video element
      io.observe(this.phone().nativeElement);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected readonly steps = Array.from({ length: STEP_COUNT }, (_, i) => i);
  protected readonly videoBase = computed(() => `img/home/${this.translate.currentLang()}/iphone_req`);
  // the swapped video starts over, so the steps do too
  private readonly resetOnLang = effect(() => {
    this.videoBase();
    untracked(() => { this.step.set(0); this.sub.set(0); });
  });
  protected readonly step = signal(0);
  protected readonly sub = signal(0);
  protected readonly bannerOn = computed(() => this.step() > STEP_COUNT - 1);
  protected readonly progress = computed(() => (this.step() < 3 ? 0 : this.step() > 3 ? 1 : (this.sub() + 1) / SUB_COUNT));
  protected readonly subIndex = computed(() => (this.step() > 3 ? SUB_COUNT - 1 : this.sub()));
  protected readonly title = computed<TitleKey[]>(() => {
    const lit = (n: number) => this.step() > n;
    return [
      { key: 'requests.verbs.request', cls: 'vb', on: lit(0) },
      { text: ', ' },
      { key: 'requests.verbs.approve', cls: 'vb', on: lit(1) },
      { text: ', ' },
      { key: 'requests.verbs.download', cls: 'vb', on: lit(2) },
      { text: '.' },
    ];
  });
  protected readonly live = computed(() => {
    this.translate.currentLang();
    const t = (k: string, p?: object) => this.translate.instant(k, p);
    if (this.bannerOn()) return t('requests.liveBanner', { title: t('requests.banner.title'), text: t('requests.banner.text') });
    const n = this.step();
    return n ? t('requests.liveStep', { n, total: STEP_COUNT, title: t(`requests.steps.${n - 1}.title`) }) : '';
  });

  protected play(): void {
    const v = this.video().nativeElement;
    this.step.set(0);
    if (prefersReducedMotion()) {
      v.currentTime = STILLS[this.stillIndex++ % STILLS.length];
      this.sync();
      return;
    }
    this.sub.set(0);
    v.currentTime = 0;
    v.play().catch(() => {});
  }

  protected sync(): void {
    const v = this.video().nativeElement;
    const { step, sub } = cueAt(v.currentTime, v.ended);
    const was = this.step();
    this.step.set(step);
    this.sub.set(sub);
    if (step > STEP_COUNT - 1 && was <= STEP_COUNT - 1) this.revealBanner();
  }

  protected tick = (): void => {
    this.sync();
    const v = this.video().nativeElement;
    if (!v.paused && !v.ended) requestAnimationFrame(this.tick);
  };

  private revealBanner(): void {
    this.banner().nativeElement.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}
