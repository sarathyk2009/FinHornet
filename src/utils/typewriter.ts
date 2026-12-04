export const HERO_MORPH_INTERVAL_MS = 2800;

export const HERO_MORPH_PHRASES: readonly string[] = [
  'with FinHornet AI',
  'Prometric CBT Timing',
  'Standard Costing & Variances',
  'Financial Planning & Analytics',
];

export type WordMorphPhase = 'active' | 'exiting' | 'waiting';

/**
 * Computes the next phrase index cleanly wrapping around the list.
 */
export function getNextMorphIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

/**
 * Classifies each phrase slot for smooth vertical slide-and-fade morphing:
 * - 'active': centered at translateY(0), opacity 1
 * - 'exiting': previous phrase gliding upward to translateY(-100%), opacity 0
 * - 'waiting': parked below at translateY(100%), opacity 0 (no transition) ready to enter
 */
export function getWordMorphPhase(
  index: number,
  activeIndex: number,
  prevIndex: number | null
): WordMorphPhase {
  if (index === activeIndex) return 'active';
  if (prevIndex !== null && index === prevIndex) return 'exiting';
  return 'waiting';
}
