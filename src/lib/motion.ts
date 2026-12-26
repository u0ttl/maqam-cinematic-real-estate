import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import { Observer } from 'gsap/Observer';

gsap.registerPlugin(ScrollTrigger, Flip, SplitText, Observer);

// Signature architectural easing — weighted, calm, zero cartoon bounce
export const MAQAM_EASE = 'power3.out';
export const MAQAM_CINEMATIC = 'expo.out';
export const MAQAM_SETTLE = 'power2.inOut';

export const MOTION_MEDIA = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Arabic-safe SplitText helper.
 * IMPORTANT: Never split Arabic cursive script into `chars`, as that breaks
 * connected glyph shaping (ligatures). Always split Arabic by `lines`.
 */
export function splitEditorialLines(
  el: Element | null,
  lang: 'ar' | 'en'
): { revert: () => void; targets: Element[] } | null {
  if (!el || prefersReducedMotion()) return null;
  try {
    const split = SplitText.create(el, {
      type: lang === 'ar' ? 'lines' : 'lines,words',
      mask: 'lines',
      aria: 'auto',
    });
    const targets = lang === 'ar' ? split.lines : split.lines;
    return {
      revert: () => split.revert(),
      targets,
    };
  } catch {
    return null;
  }
}

/**
 * Refreshes ScrollTrigger safely after layout/image/font settle.
 */
export function refreshScrollTriggers() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export { gsap, ScrollTrigger, Flip, SplitText, Observer };
