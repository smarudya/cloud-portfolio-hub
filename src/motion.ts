const EASE = 'cubic-bezier(.2,.7,.2,1)';

export const prefersReducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Motion 1: elements marked [data-reveal] rise in, staggered within each batch that enters the viewport. */
export function revealOnScroll(root: ParentNode = document): void {
  const items = [...root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')];
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          el.style.setProperty('--d', `${Math.min(i, 8) * 70}ms`);
          el.classList.add('is-in');
          io.unobserve(el);
        });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  items.forEach((el) => io.observe(el));
}

/** Motion 2: FLIP transition so cards that stay slide to their new slot and newly shown cards fade in. */
export function flip(items: HTMLElement[], mutate: () => void): void {
  if (prefersReducedMotion()) {
    mutate();
    return;
  }
  const first = new Map<HTMLElement, DOMRect>();
  items.forEach((el) => {
    if (!el.hidden) first.set(el, el.getBoundingClientRect());
  });

  mutate();

  items.forEach((el) => {
    if (el.hidden) return;
    const before = first.get(el);
    if (!before) {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(10px) scale(.98)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 360, easing: EASE },
      );
      return;
    }
    const after = el.getBoundingClientRect();
    const dx = before.left - after.left;
    const dy = before.top - after.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
      duration: 460,
      easing: EASE,
    });
  });
}

/** Motion 3: the hero drawing drifts slower than the page and the copy eases back as you scroll past. */
export function heroParallax(hero: HTMLElement, layer: HTMLElement, copy: HTMLElement): void {
  if (prefersReducedMotion()) return;
  let queued = false;
  const update = (): void => {
    queued = false;
    const h = hero.offsetHeight;
    const y = Math.min(window.scrollY, h);
    if (y >= h) return;
    layer.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
    copy.style.transform = `translate3d(0, ${(y * 0.08).toFixed(1)}px, 0)`;
    copy.style.opacity = (1 - Math.min(y / (h * 0.85), 1) * 0.55).toFixed(3);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
}

export function topbarOnScroll(bar: HTMLElement): void {
  const sync = (): void => {
    bar.classList.toggle('is-solid', window.scrollY > 24);
  };
  window.addEventListener('scroll', sync, { passive: true });
  sync();
}
