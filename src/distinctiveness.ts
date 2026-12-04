import { toHsl, toRgb } from './color.ts';
import type { MascotSpec } from './types.ts';

export interface Distinctiveness {
  /** Number of traits that set this mascot apart from the generic cream hooded plush. */
  score: number;
  traits: string[];
  warnings: string[];
}

/** Below this, a mascot reads as the generic base character rather than as your own. */
export const MIN_DISTINCT_TRAITS = 3;

/** Pale, low-chroma warm or neutral tones: the cream/oat/blush/white family of the base character. */
export function isGenericCream(hex: string): boolean {
  const { h, l } = toHsl(hex);
  const { r, g, b } = toRgb(hex);
  const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  return l >= 0.7 && chroma <= 0.22 && (h <= 50 || h >= 330 || chroma <= 0.04);
}

/**
 * Counts what makes a mascot its own. The hooded plush with a face window is one family
 * among several; a cream one with little else on it is too close to a specific commercial
 * character.
 */
export function distinctiveness(spec: MascotSpec): Distinctiveness {
  const traits: string[] = [];
  if (!isGenericCream(spec.colors.body)) traits.push('body color');
  if (spec.subject.kind !== 'hood') traits.push('subject');
  if (spec.face.style !== 'window') traits.push('face');
  if (spec.material !== 'plush') traits.push('material');
  if (spec.limbs !== 'stubby') traits.push('limbs');
  if (spec.face.mouth === 'beak') traits.push('beak');
  if (spec.pattern) traits.push('pattern');
  for (const g of spec.gadgets ?? []) traits.push(`gadget:${g.kind}`);

  const warnings = traits.length < MIN_DISTINCT_TRAITS
    ? [`distinctiveness: ${traits.length} distinct trait(s); add at least ${MIN_DISTINCT_TRAITS} `
      + '(a non-cream color, another subject, face style, material or limbs, a pattern or gadgets) so the mascot is clearly your own']
    : [];
  return { score: traits.length, traits, warnings };
}
