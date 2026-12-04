/**
 * Mascot spec v2 — see docs/spec.md.
 *
 * A spec describes a soft collectible character as named choices plus, optionally, a
 * custom silhouette drawn as plain SVG path data. The same spec drives the vector
 * preview, the animated states and the prompt for image models. Nothing in a spec is
 * markup, so it is safe to validate and render.
 */
import type { FaceRect, LimbId, MaterialId } from './catalog/types.ts';
import type { PatternId } from './catalog/patterns.ts';

export { MATERIAL_IDS, LIMB_IDS, SLOTS, SUBJECT_GROUPS } from './catalog/types.ts';
export type { FaceRect, LimbId, MaterialId, Slot, SubjectGroup } from './catalog/types.ts';
export { PATTERN_IDS } from './catalog/patterns.ts';
export type { PatternId } from './catalog/patterns.ts';

export const FACE_STYLES = ['open', 'window', 'visor', 'screen'] as const;
export const EYES = ['bead', 'big', 'button', 'stitch', 'happy', 'wink', 'calm', 'pixel'] as const;
export const MOUTHS = ['smile', 'open', 'beak', 'none'] as const;
export const POSES = ['rest', 'wave', 'hold'] as const;
export const STATES = ['idle', 'happy', 'wave', 'think', 'celebrate'] as const;

export type FaceStyle = (typeof FACE_STYLES)[number];
export type Eyes = (typeof EYES)[number];
export type Mouth = (typeof MOUTHS)[number];
export type Pose = (typeof POSES)[number];
export type AnimationState = (typeof STATES)[number];

/** `#rrggbb`, lowercase after validation. */
export type Hex = string;

/** A silhouette drawn by the designer (or an LLM) when nothing in the catalog fits. */
export interface CustomSubject {
  kind: 'custom';
  /** Short name of the thing, e.g. "air purifier". */
  label: string;
  /** What the image model should draw, e.g. "a chubby rounded air purifier with a grille". */
  description: string;
  /** Silhouette in the 512 box, ground at y 452. Plain path data only. */
  path: string;
  /** Optional second-color parts. */
  accentPath?: string;
  /** Where the face sits; must lie inside the silhouette. */
  face: FaceRect;
  /** True when the silhouette already stands on the ground (legs, base, wheels drawn in). */
  builtInLegs?: boolean;
}

export type SubjectRef = { kind: string } | CustomSubject;

export interface GadgetRef {
  kind: string;
  color: Hex;
  accent?: Hex;
}

export interface MascotSpec {
  version: 2;
  /** Lowercase slug, e.g. "corner-bakery". */
  id: string;
  /** Display name, ≤ 40 printable characters. */
  name: string;
  /** One line of personality. Feeds the image prompt; never rendered as markup. */
  brief?: string;
  /** A catalog subject (`{ "kind": "dragon" }`) or a custom silhouette. */
  subject: SubjectRef;
  material: MaterialId;
  colors: { body: Hex; accent?: Hex };
  pattern?: { kind: PatternId; color: Hex };
  face: {
    /** `open` on the body · `window` inset panel under a hood rim · `visor` glossy band · `screen` small display. */
    style: FaceStyle;
    /** Panel color for window, visor and screen. Not allowed with `open`. */
    panel?: Hex;
    eyes: Eyes;
    mouth: Mouth;
    blush: boolean;
  };
  limbs: LimbId;
  /** Up to four gadgets, at most one per slot. */
  gadgets?: GadgetRef[];
  pose: Pose;
  scene: {
    background: Hex;
    /** Rim light behind the body; also the glow of visor and screen eyes. */
    glow?: Hex;
  };
}

export type ValidationResult =
  | { ok: true; value: MascotSpec; warnings: string[] }
  | { ok: false; errors: string[] };
