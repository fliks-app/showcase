import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { prefersReducedMotion } from '../../../core/motion';
import { Device, DEVICES, bezelPaint } from './devices';
import { FitScale } from './fit-scale';

const KIT_PARTS = ['stripe', 'header', 'sensors', 'btns', 'power'];
const MORPH_MS = 650;
const MARGIN = 200;
const SCALE = 0.5;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}
/** The visible device, relative to the stage: its picture, bezel box, screen box and bezel paint. */
interface Shot {
  src: string;
  bezel: Box;
  screen: Box;
  paint: [background: string, shadow: string];
  bar: number;
}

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
  private readonly translate = inject(TranslateService);
  protected readonly devices = DEVICES;
  protected readonly kitParts = KIT_PARTS;
  protected readonly device = computed(() => DEVICES[this.index()]);
  protected readonly ghost = signal<{ src: string } | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly dev = viewChild.required<ElementRef<HTMLElement>>('dev');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('amb');
  private readonly ghostEl = viewChild<ElementRef<HTMLElement>>('ghost');
  private readonly ghostBar = viewChild<ElementRef<HTMLElement>>('ghostBar');
  private readonly ghostScreen = viewChild<ElementRef<HTMLElement>>('ghostScreen');
  private readonly fits = viewChildren(FitScale);
  private readonly pics = new Map<string, HTMLImageElement>();
  private mid?: HTMLCanvasElement;
  private tiny?: HTMLCanvasElement;
  private current: Shot | null = null;
  private timer = 0;
  private raf = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterRenderEffect(() => {
      this.index();
      this.show();
    });
    afterNextRender(() => {
      const ro = new ResizeObserver(
        () => !this.ghost() && this.current && this.place(this.measure()),
      );
      ro.observe(this.host);
      destroyRef.onDestroy(() => ro.disconnect());
    });
    destroyRef.onDestroy(() => {
      clearTimeout(this.timer);
      cancelAnimationFrame(this.raf);
    });
  }

  protected src(d: Device): string {
    return `img/home/${this.translate.currentLang()}/${d.shot}.webp`;
  }

  private show(): void {
    this.fits().forEach((f) => f.fit());
    const from = this.current;
    const to = this.measure();
    if (this.ghost()) this.endMorph();
    if (from && from.src !== to.src && !prefersReducedMotion()) this.morph(from, to);
    else this.place(to);
  }

  private measure(): Shot {
    const d = DEVICES[this.index()];
    const q = (sel: string) => this.host.querySelector<HTMLElement>(sel)!;
    const kit = d.kit ? q('.kit.on') : null;
    const img = d.kit ? q('.kit.on .device-screen') : q('.screen img.on');
    const screen = d.kit ? img : q('.screen');
    const bezel = d.kit ? q('.kit.on .device-frame') : q('.frame');
    const k = kit ? kit.clientWidth / d.kit![1] : 1;
    const st = this.host.getBoundingClientRect();
    const box = (el: HTMLElement): Box => {
      const b = el.getBoundingClientRect();
      return {
        x: b.left - st.left,
        y: b.top - st.top,
        w: b.width,
        h: b.height,
        r: parseFloat(getComputedStyle(el).borderTopLeftRadius) * k,
      };
    };
    const bz = box(bezel);
    const sc = box(screen);
    return {
      src: img.getAttribute('src')!,
      bezel: bz,
      screen: sc,
      paint: bezelPaint(d.kit?.[0], k),
      bar: d.bar ? sc.y - bz.y : 0,
    };
  }

  /** A ghost bezel holding the new picture flies from the old device's rects to the new ones. */
  private morph(a: Shot, b: Shot): void {
    this.ghost.set({ src: b.src });
    afterNextRender(
      () => {
        const g = this.ghostEl()!.nativeElement;
        const opts: KeyframeAnimationOptions = {
          duration: MORPH_MS,
          easing: 'ease-in-out',
          fill: 'forwards',
        };
        const outer = (q: Shot) => ({
          left: `${q.bezel.x}px`,
          top: `${q.bezel.y}px`,
          width: `${q.bezel.w}px`,
          height: `${q.bezel.h}px`,
          borderRadius: `${q.bezel.r}px`,
        });
        const inner = (q: Shot) => ({
          left: `${q.screen.x - q.bezel.x}px`,
          top: `${q.screen.y - q.bezel.y}px`,
          width: `${q.screen.w}px`,
          height: `${q.screen.h}px`,
          borderRadius: `${q.screen.r}px`,
        });
        const look = (q: Shot) => ({ ...outer(q), background: q.paint[0], boxShadow: q.paint[1] });
        const screen = this.ghostScreen()!.nativeElement;
        Object.assign(g.style, outer(a));
        Object.assign(screen.style, inner(a));
        g.animate([look(a), look(b)], opts);
        screen.animate([inner(a), inner(b)], opts);
        this.ghostBar()!.nativeElement.animate(
          [{ height: `${a.bar}px` }, { height: `${b.bar}px` }],
          opts,
        );
        this.dev().nativeElement.animate(
          [{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }],
          { duration: MORPH_MS },
        );
        const t0 = performance.now();
        const follow = () => {
          if (!this.ghost()) return;
          const st = this.host.getBoundingClientRect();
          const q = g.getBoundingClientRect();
          const r = parseFloat(getComputedStyle(g).borderTopLeftRadius);
          this.paint({ x: q.left - st.left, y: q.top - st.top, w: q.width, h: q.height, r }, b.src);
          if (performance.now() - t0 < MORPH_MS) this.raf = requestAnimationFrame(follow);
        };
        this.raf = requestAnimationFrame(follow);
        this.timer = window.setTimeout(() => {
          this.endMorph();
          this.place(this.measure());
        }, MORPH_MS);
      },
      { injector: this.injector },
    );
  }

  private endMorph(): void {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.raf);
    this.ghost.set(null);
  }

  private place(shot: Shot): void {
    this.current = shot;
    this.paint(shot.bezel, shot.src);
  }

  private picture(src: string): HTMLImageElement {
    let img = this.pics.get(src);
    if (!img) {
      img = new Image();
      img.onload = () => !this.ghost() && this.current && this.place(this.measure());
      img.src = src;
      this.pics.set(src, img);
    }
    return img;
  }

  /** Two white shadows of the bezel give the glow's alpha; source-in fills it with the screen squeezed to 12x8. */
  private paint(o: Box, src: string): void {
    const amb = this.canvas().nativeElement;
    const W = (amb.width = amb.clientWidth * SCALE);
    const H = (amb.height = amb.clientHeight * SCALE);
    const c = amb.getContext('2d');
    if (!c || !W || !H) return;
    const x = (o.x + MARGIN) * SCALE;
    const y = (o.y + MARGIN) * SCALE;
    const w = o.w * SCALE;
    const h = o.h * SCALE;
    const far = 10000;
    for (const [blur, spread, alpha] of [
      [60, 14, 0.6],
      [150, 40, 0.25],
    ]) {
      const sp = spread * SCALE;
      c.save();
      c.shadowColor = `rgb(255 255 255 / ${alpha})`;
      c.shadowBlur = blur * SCALE;
      c.shadowOffsetX = far;
      c.beginPath();
      c.roundRect(x - sp - far, y - sp, w + 2 * sp, h + 2 * sp, o.r * SCALE + sp);
      c.fill();
      c.restore();
    }
    const img = this.picture(src);
    this.mid ??= canvasOf(64, 40);
    this.tiny ??= canvasOf(12, 8);
    const m = this.mid.getContext('2d')!;
    m.clearRect(0, 0, 64, 40);
    if (img.complete && img.naturalWidth) m.drawImage(img, 0, 0, 64, 40);
    const t = this.tiny.getContext('2d')!;
    t.clearRect(0, 0, 12, 8);
    t.drawImage(this.mid, 0, 0, 12, 8);
    const e = 190 * SCALE;
    c.globalCompositeOperation = 'source-in';
    c.filter = `blur(${Math.round(Math.max(w, h) * 0.12)}px) saturate(1.7) brightness(1.05)`;
    c.drawImage(this.tiny, x - e, y - e, w + 2 * e, h + 2 * e);
  }
}

const canvasOf = (width: number, height: number) =>
  Object.assign(document.createElement('canvas'), { width, height });
