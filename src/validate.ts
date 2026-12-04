import { GADGETS } from './catalog/gadgets/index.ts';
import { PATTERN_IDS } from './catalog/patterns.ts';
import { SUBJECTS } from './catalog/subjects/index.ts';
import { LIMB_IDS, MATERIAL_IDS, type FaceRect } from './catalog/types.ts';
import { contrast } from './color.ts';
import { distinctiveness } from './distinctiveness.ts';
import { area, bounds, inside, parsePath, type Shape } from './path/path.ts';
import {
  EYES, FACE_STYLES, MOUTHS, POSES,
  type CustomSubject, type GadgetRef, type MascotSpec, type ValidationResult,
} from './types.ts';

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
// Printable, no angle brackets or control characters: names and briefs never carry markup.
const SAFE_TEXT = /^[^<>\u0000-\u001f\u007f]*$/;

export const MAX_GADGETS = 4;
export const MAX_PATH_LENGTH = 6000;
export const MAX_SUBPATHS = 24;
const CANVAS = { min: 16, max: 496 };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Expands `#abc` to `#aabbcc` and lowercases. Assumes HEX matched. */
export function normalizeHex(hex: string): string {
  const h = hex.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}

class Checker {
  readonly errors: string[] = [];

  keys(obj: Obj, path: string, allowed: readonly string[], required: readonly string[]): void {
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) this.errors.push(`${path}.${k}: unknown field`);
    for (const k of required) if (!(k in obj)) this.errors.push(`${path}.${k}: required`);
  }

  object(v: unknown, path: string): Obj | undefined {
    if (isObj(v)) return v;
    this.errors.push(`${path}: must be an object`);
    return undefined;
  }

  oneOf<T extends string>(v: unknown, path: string, options: readonly T[]): T | undefined {
    if (typeof v === 'string' && (options as readonly string[]).includes(v)) return v as T;
    this.errors.push(`${path}: must be one of ${options.join(', ')}`);
    return undefined;
  }

  hex(v: unknown, path: string): string | undefined {
    if (typeof v === 'string' && HEX.test(v)) return normalizeHex(v);
    this.errors.push(`${path}: must be a #rgb or #rrggbb color`);
    return undefined;
  }

  bool(v: unknown, path: string): boolean | undefined {
    if (typeof v === 'boolean') return v;
    this.errors.push(`${path}: must be true or false`);
    return undefined;
  }

  num(v: unknown, path: string, min: number, max: number): number | undefined {
    if (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max) return v;
    this.errors.push(`${path}: must be a number from ${min} to ${max}`);
    return undefined;
  }

  text(v: unknown, path: string, max: number): string | undefined {
    if (typeof v === 'string' && v.trim().length > 0 && v.length <= max && SAFE_TEXT.test(v)) return v.trim();
    this.errors.push(`${path}: must be 1–${max} printable characters without < or >`);
    return undefined;
  }

  shape(v: unknown, path: string): { d: string; shape: Shape } | undefined {
    if (typeof v !== 'string' || v.length > MAX_PATH_LENGTH) {
      this.errors.push(`${path}: must be SVG path data of at most ${MAX_PATH_LENGTH} characters`);
      return undefined;
    }
    const r = parsePath(v);
    if (!r.ok) { this.errors.push(`${path}: ${r.error}`); return undefined; }
    if (r.shape.polygons.length > MAX_SUBPATHS) { this.errors.push(`${path}: at most ${MAX_SUBPATHS} subpaths`); return undefined; }
    const b = bounds(r.shape);
    if (b.minX < CANVAS.min || b.minY < CANVAS.min || b.maxX > CANVAS.max || b.maxY > CANVAS.max) {
      this.errors.push(`${path}: keep the drawing inside ${CANVAS.min}..${CANVAS.max} on both axes `
        + `(got x ${Math.round(b.minX)}..${Math.round(b.maxX)}, y ${Math.round(b.minY)}..${Math.round(b.maxY)})`);
    }
    return { d: v.trim(), shape: r.shape };
  }
}

/** Face points that must fall on solid fill: center, corners, edge midpoints. */
export function facePoints(face: FaceRect): Array<[number, number]> {
  const pts: Array<[number, number]> = [[face.x, face.y]];
  for (const sx of [-0.5, 0, 0.5]) for (const sy of [-0.5, 0.5]) pts.push([face.x + sx * face.w, face.y + sy * face.h]);
  pts.push([face.x - face.w / 2, face.y], [face.x + face.w / 2, face.y]);
  return pts;
}

function checkCustom(c: Checker, o: Obj): CustomSubject | undefined {
  c.keys(o, 'spec.subject', ['kind', 'label', 'description', 'path', 'accentPath', 'face', 'builtInLegs'], ['kind', 'label', 'description', 'path', 'face']);
  const label = c.text(o.label, 'spec.subject.label', 40);
  const description = c.text(o.description, 'spec.subject.description', 240);
  const body = c.shape(o.path, 'spec.subject.path');
  const accent = o.accentPath === undefined ? undefined : c.shape(o.accentPath, 'spec.subject.accentPath');
  const builtInLegs = o.builtInLegs === undefined ? undefined : c.bool(o.builtInLegs, 'spec.subject.builtInLegs');
  const f = c.object(o.face, 'spec.subject.face');
  let face: FaceRect | undefined;
  if (f) {
    c.keys(f, 'spec.subject.face', ['x', 'y', 'w', 'h'], ['x', 'y', 'w', 'h']);
    const x = c.num(f.x, 'spec.subject.face.x', 40, 472);
    const y = c.num(f.y, 'spec.subject.face.y', 40, 472);
    const w = c.num(f.w, 'spec.subject.face.w', 90, 260);
    const h = c.num(f.h, 'spec.subject.face.h', 60, 180);
    if (x !== undefined && y !== undefined && w !== undefined && h !== undefined) face = { x, y, w, h };
  }
  if (body) {
    if (area(body.shape) < 22000) c.errors.push('spec.subject.path: the silhouette is too small; fill at least ~22000 px² of the 512 box');
    if (face) {
      const pts = facePoints(face);
      const out = pts.filter(([x, y]) => !inside(body.shape, x, y)).length;
      if (out > 0) c.errors.push(`spec.subject.face: ${out} of ${pts.length} face points fall outside the silhouette; enlarge the face-bearing part or move the face to its calm center`);
    }
    if (face && accent) {
      const covered = facePoints(face).filter(([x, y]) => inside(accent.shape, x, y)).length;
      if (covered > 0) c.errors.push(`spec.subject.accentPath: covers ${covered} face points; keep accent parts off the face`);
    }
  }
  if (!label || !description || !body || !face) return undefined;
  return {
    kind: 'custom', label, description, path: body.d,
    ...(accent && { accentPath: accent.d }), face,
    ...(builtInLegs !== undefined && { builtInLegs }),
  };
}

function checkGadgets(c: Checker, v: unknown): GadgetRef[] | undefined {
  if (!Array.isArray(v)) { c.errors.push('spec.gadgets: must be an array'); return undefined; }
  if (v.length > MAX_GADGETS) c.errors.push(`spec.gadgets: at most ${MAX_GADGETS}`);
  const slots = new Map<string, string>();
  const out: GadgetRef[] = [];
  v.forEach((item, i) => {
    const p = `spec.gadgets[${i}]`;
    const o = c.object(item, p);
    if (!o) return;
    c.keys(o, p, ['kind', 'color', 'accent'], ['kind', 'color']);
    const def = typeof o.kind === 'string' ? GADGETS.get(o.kind) : undefined;
    if (!def) { c.errors.push(`${p}.kind: unknown gadget "${String(o.kind)}"; see docs/catalog.md`); return; }
    const taken = slots.get(def.slot);
    if (taken) c.errors.push(`${p}.kind: "${def.id}" and "${taken}" both use the ${def.slot} slot; keep one`);
    slots.set(def.slot, def.id);
    const color = c.hex(o.color, `${p}.color`);
    const accent = o.accent === undefined ? undefined : c.hex(o.accent, `${p}.accent`);
    if (color) out.push({ kind: def.id, color, ...(accent && { accent }) });
  });
  return out;
}

/**
 * Checks an untrusted value against the v2 contract and returns a normalized spec.
 * Unknown fields are errors. Warnings never block rendering.
 */
export function validateMascot(input: unknown): ValidationResult {
  const c = new Checker();
  const root = c.object(input, 'spec');
  if (!root) return { ok: false, errors: c.errors };

  c.keys(root, 'spec',
    ['version', 'id', 'name', 'brief', 'subject', 'material', 'colors', 'pattern', 'face', 'limbs', 'gadgets', 'pose', 'scene'],
    ['version', 'id', 'name', 'subject', 'material', 'colors', 'face', 'limbs', 'pose', 'scene']);

  if (root.version !== 2) c.errors.push('spec.version: must be 2');
  const id = typeof root.id === 'string' && SLUG.test(root.id) ? root.id : undefined;
  if (!id) c.errors.push('spec.id: lowercase slug of 1–40 characters (a-z, 0-9, inner -)');
  const name = c.text(root.name, 'spec.name', 40);
  const brief = root.brief === undefined ? undefined : c.text(root.brief, 'spec.brief', 240);

  let subject: MascotSpec['subject'] | undefined;
  const so = c.object(root.subject, 'spec.subject');
  if (so) {
    if (so.kind === 'custom') {
      subject = checkCustom(c, so);
    } else {
      c.keys(so, 'spec.subject', ['kind'], ['kind']);
      const def = typeof so.kind === 'string' ? SUBJECTS.get(so.kind) : undefined;
      if (!def) c.errors.push(`spec.subject.kind: unknown subject "${String(so.kind)}"; pick one from docs/catalog.md or use "custom"`);
      else subject = { kind: def.id };
    }
  }

  const material = c.oneOf(root.material, 'spec.material', MATERIAL_IDS);
  let colors: MascotSpec['colors'] | undefined;
  const co = c.object(root.colors, 'spec.colors');
  if (co) {
    c.keys(co, 'spec.colors', ['body', 'accent'], ['body']);
    const body = c.hex(co.body, 'spec.colors.body');
    const accent = co.accent === undefined ? undefined : c.hex(co.accent, 'spec.colors.accent');
    if (body) colors = accent ? { body, accent } : { body };
  }

  let pattern: MascotSpec['pattern'];
  if (root.pattern !== undefined) {
    const po = c.object(root.pattern, 'spec.pattern');
    if (po) {
      c.keys(po, 'spec.pattern', ['kind', 'color'], ['kind', 'color']);
      const kind = c.oneOf(po.kind, 'spec.pattern.kind', PATTERN_IDS);
      const color = c.hex(po.color, 'spec.pattern.color');
      if (kind && color) pattern = { kind, color };
    }
  }

  let face: MascotSpec['face'] | undefined;
  const fo = c.object(root.face, 'spec.face');
  if (fo) {
    c.keys(fo, 'spec.face', ['style', 'panel', 'eyes', 'mouth', 'blush'], ['style', 'eyes', 'mouth', 'blush']);
    const style = c.oneOf(fo.style, 'spec.face.style', FACE_STYLES);
    const panel = fo.panel === undefined ? undefined : c.hex(fo.panel, 'spec.face.panel');
    const eyes = c.oneOf(fo.eyes, 'spec.face.eyes', EYES);
    const mouth = c.oneOf(fo.mouth, 'spec.face.mouth', MOUTHS);
    const blush = c.bool(fo.blush, 'spec.face.blush');
    if (style === 'open' && fo.panel !== undefined) c.errors.push('spec.face.panel: not used with style "open"; remove it');
    if (style && style !== 'open' && fo.panel === undefined) c.errors.push(`spec.face.panel: required with style "${style}"`);
    if (eyes === 'pixel' && style && style !== 'screen' && style !== 'visor') c.errors.push('spec.face.eyes: "pixel" only with style screen or visor');
    if (style && eyes && mouth && blush !== undefined) face = { style, ...(panel && { panel }), eyes, mouth, blush };
  }

  const limbs = c.oneOf(root.limbs, 'spec.limbs', LIMB_IDS);
  const gadgets = root.gadgets === undefined ? undefined : checkGadgets(c, root.gadgets);
  const pose = c.oneOf(root.pose, 'spec.pose', POSES);

  let scene: MascotSpec['scene'] | undefined;
  const sc = c.object(root.scene, 'spec.scene');
  if (sc) {
    c.keys(sc, 'spec.scene', ['background', 'glow'], ['background']);
    const background = c.hex(sc.background, 'spec.scene.background');
    const glow = sc.glow === undefined ? undefined : c.hex(sc.glow, 'spec.scene.glow');
    if (background) scene = glow ? { background, glow } : { background };
  }

  const hasHand = (gadgets ?? []).some((g) => GADGETS.get(g.kind)?.slot === 'hand');
  if (pose === 'hold' && !hasHand) c.errors.push('spec.pose: "hold" needs a hand gadget (orb, book, lamp, …)');
  if (pose === 'wave' && (limbs === 'none' || limbs === 'wheels')) c.errors.push(`spec.pose: "wave" needs arms or wings, not limbs "${limbs}"`);

  if (c.errors.length > 0 || !id || !name || !subject || !material || !colors || !face || !limbs || !pose || !scene) {
    return { ok: false, errors: c.errors.length ? c.errors : ['spec: invalid'] };
  }

  const value: MascotSpec = {
    version: 2, id, name, ...(brief && { brief }),
    subject, material, colors, ...(pattern && { pattern }), face, limbs,
    ...(gadgets && gadgets.length > 0 && { gadgets }),
    pose, scene,
  };

  const warnings: string[] = [];
  if (hasHand && pose === 'rest') warnings.push('spec.pose: hand gadgets are not drawn in the "rest" pose; use "hold" or "wave"');
  if ((gadgets?.length ?? 0) > 3) warnings.push('spec.gadgets: more than three gadgets reads as clutter at small sizes');
  if (face.style === 'window' && face.panel && contrast(face.panel, colors.body) < 1.25) {
    warnings.push('spec.face.panel: a window panel should stand out from the body (contrast ≥ 1.25)');
  }
  warnings.push(...distinctiveness(value).warnings);
  return { ok: true, value, warnings };
}
