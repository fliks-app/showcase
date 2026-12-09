import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild, viewChildren } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { prefersReducedMotion } from '../../../core/motion';
import { Reveal } from '../../../shared/reveal/reveal';
import { SplitTitle, TitleKey } from '../../../shared/split-title/split-title';
import { INSTALLS } from './installs';
import { typedLength, typeState } from './typing';

@Component({
  selector: 'app-install-terminal',
  imports: [TranslatePipe, Reveal, SplitTitle],
  templateUrl: './install-terminal.html',
  styleUrl: './install-terminal.css',
})
export class InstallTerminal {
  private readonly translate = inject(TranslateService);
  private readonly term = viewChild.required<ElementRef<HTMLElement>>('term');
  private readonly tabEls = viewChildren<ElementRef<HTMLElement>>('tabBtn');
  private typer: ReturnType<typeof setInterval> | undefined;
  private copyTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly installs = INSTALLS;
  protected readonly title: TitleKey[] = [{ key: 'install.titleA' }, { key: 'install.titleKw', cls: 'kw' }, { text: '.' }];
  protected readonly tab = signal(0);
  protected readonly typed = signal(Infinity);
  protected readonly copied = signal<boolean | null>(null);
  protected readonly current = computed(() => INSTALLS[this.tab()]);
  protected readonly entries = computed(() => {
    this.translate.currentLang();
    const { id, lines } = this.current();
    return lines.map((l) =>
      'cmd' in l
        ? { prefix: '$', cmd: true, text: l.cmd }
        : { prefix: '#', cmd: false, text: this.translate.instant(`install.items.${id}.${l.note}`) as string },
    );
  });
  protected readonly lines = computed(() => typeState(this.entries().map((e) => e.text), this.typed()));
  protected readonly commands = computed(() => this.entries().filter((e) => e.cmd).map((e) => e.text));

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!prefersReducedMotion()) {
        const io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            io.disconnect();
            this.type();
          },
          { threshold: 0.6 },
        );
        io.observe(this.term().nativeElement);
        destroyRef.onDestroy(() => io.disconnect());
      }
      destroyRef.onDestroy(() => {
        clearInterval(this.typer);
        clearTimeout(this.copyTimer);
      });
    });
  }

  protected pick(i: number): void {
    this.tab.set(i);
    this.copied.set(null);
    this.type();
  }

  protected onKeys(e: KeyboardEvent): void {
    const n = INSTALLS.length;
    const to = { ArrowRight: this.tab() + 1, ArrowLeft: this.tab() - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + n) % n;
    this.pick(i);
    this.tabEls()[i].nativeElement.focus();
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.commands().join('\n'));
      this.copied.set(true);
    } catch {
      this.copied.set(false);
    }
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(null), 1600);
  }

  private type(): void {
    clearInterval(this.typer);
    if (prefersReducedMotion()) return;
    const end = typedLength(this.entries().map((e) => e.text));
    this.typed.set(0);
    this.typer = setInterval(() => {
      this.typed.update((t) => t + 2);
      if (this.typed() >= end) clearInterval(this.typer);
    }, 22);
  }
}
