import React, { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Observes when a DOM element enters the viewport (triggerOnce = true).
 * Immediately activates for elements already in or near the viewport on mount.
 */
export function useElementInView<T extends HTMLElement>(
  threshold = 0.02
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (inView) return;
    const node = ref.current;
    if (!node) {
      setInView(true);
      return;
    }

    const checkInView = (): boolean => {
      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 900;
      if (rect.top <= viewportHeight + 32 && rect.bottom >= 0) {
        setInView(true);
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 32) {
                  setInView(true);
                  observer?.disconnect();
                  break;
                }
              }
            },
            { threshold, rootMargin: '0px 0px 32px 0px' }
          )
        : null;

    observer?.observe(node);

    const onScroll = () => {
      if (checkInView()) {
        observer?.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [inView, threshold]);

  return [ref, inView];
}

/**
 * Smoothly counts a numeric metric from 0 to `target` using cubic easing when `active` is true.
 */
export function useAnimatedCounter(
  target: number,
  active: boolean,
  durationMs = 900
): number {
  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReducedMotion() ? target : 0
  );

  useEffect(() => {
    if (!active) return;

    if (prefersReducedMotion() || durationMs <= 0) {
      setDisplayValue(target);
      return;
    }

    let frameId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeOutCubic(progress);
      setDisplayValue(Math.round(target * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [target, active, durationMs]);

  return displayValue;
}

interface RevealOnScrollProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Smoothly fades and slides content upward (opacity-0 translate-y-6 -> opacity-100 translate-y-0)
 * as it enters the viewport, with staggered delay support.
 */
export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  delayMs = 0,
  className = '',
}) => {
  const [ref, isVisible] = useElementInView<HTMLDivElement>(0.08);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: isVisible ? `${delayMs}ms` : '0ms' }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
};
