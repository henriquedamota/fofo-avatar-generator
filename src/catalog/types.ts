import type { RenderContext } from '../context.ts';

/** A rectangle in the 512 canvas: center x/y, width, height. */
export interface FaceRect { x: number; y: number; w: number; h: number }

export const SUBJECT_GROUPS = [
  'creature', 'animal', 'fantasy', 'tech', 'vehicle', 'building', 'sport', 'food', 'nature', 'home', 'toy',
] as const;
export type SubjectGroup = (typeof SUBJECT_GROUPS)[number];

export const MATERIAL_IDS = [
  'plush', 'shaggy', 'velvet', 'wool', 'knit', 'felt', 'vinyl', 'clay', 'gel',
  'plastic', 'tin', 'wood', 'porcelain', 'glass', 'metal', 'rubber', 'paper', 'foam',
] as const;
export type MaterialId = (typeof MATERIAL_IDS)[number];

export const LIMB_IDS = ['stubby', 'nubs', 'wings', 'wheels', 'none'] as const;
export type LimbId = (typeof LIMB_IDS)[number];

/**
 * One subject of the catalog. Geometry lives in a fixed 512 × 512 box, ground line at
 * y = 452. The body sits on (or a little above) the ground; the face rect must lie fully
 * inside the body fill. See docs/catalog-contract.md.
 */
export interface SubjectDef {
  id: string;
  group: SubjectGroup;
  /** Short English noun phrase for listings, e.g. "medieval dragon". */
  label: string;
  /** What the image model should draw, e.g. "a chubby baby medieval dragon with two small horns…". */
  prompt: string;
  /** Main silhouette: one SVG path, nonzero fill, may hold several subpaths. */
  path: string;
  /** Optional second-color parts drawn over the body (belly, horn, windows, roof). */
  accentPath?: string;
  face: FaceRect;
  /** The silhouette already has legs, paws or a base: no stubby legs are added. */
  builtInLegs?: boolean;
  defaults: { material: MaterialId; body: string; accent?: string; limbs: LimbId };
}

export const SLOTS = ['crown', 'head', 'face', 'neck', 'body', 'back', 'hand', 'side'] as const;
export type Slot = (typeof SLOTS)[number];

export const ANIMATIONS = ['spin', 'flicker', 'glow', 'bob', 'blink', 'sway'] as const;
export type GadgetAnimation = (typeof ANIMATIONS)[number];

/** Where gadgets attach, derived from the subject's silhouette and face. */
export interface Anchors {
  /** Face center x: the column hats, ears and props line up on. */
  cx: number;
  /** Top of the head above the face center. */
  top: number;
  /** Half width of the head a little below its top. */
  crown: number;
  /** Bottom edge of the face rect. */
  chin: number;
  /** Where arms attach; just below the face. */
  shoulder: number;
  shoulderHalf: number;
  /** Lowest point of the body under the face. */
  bottom: number;
  bottomHalf: number;
  /** The held prop's center and scale. */
  lap: { x: number; y: number; scale: number };
  /** Half width of the body around the face column at height y. */
  halfWidthAt: (y: number) => number;
}

export interface GadgetLayers {
  /** Body-material parts behind the body, inside the material pass (ears, tufts). */
  furBack?: string;
  /** Body-material parts over the body, inside the material pass (inner ears, curls). */
  furFront?: string;
  /** Drawn behind the body (cape, wings, jetpack, balloon string). */
  back?: string;
  /** Drawn on the body, clipped to its silhouette (vest, apron, robe). */
  clipped?: string;
  /** Drawn on top of everything around it. */
  front?: string;
  /** Highest point reached, for fitting the canvas. */
  top?: number;
}

export interface GadgetInput { color: string; accent?: string }

export interface GadgetDef {
  id: string;
  slot: Slot;
  /** Clause for the image prompt, e.g. "round glasses"; color words are added by the compiler. */
  prompt: string;
  /** Optional idle animation for the animated SVG. */
  animation?: GadgetAnimation;
  /** Default accent when the spec gives none. */
  accent?: string;
  /** Draws the gadget. `hand` gadgets draw at (0, 0), about 90 units wide; others in canvas units. */
  draw: (ctx: RenderContext, a: Anchors, g: GadgetInput) => GadgetLayers;
}
