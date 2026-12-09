/** Browser-only: call from handlers or afterNextRender, never during prerender. */
export function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
