import { SUBJECTS } from './catalog/subjects/index.ts';
import type { Anchors, FaceRect, SubjectDef } from './catalog/types.ts';
import { parsePath, runAt, spanAt, type Shape } from './path/path.ts';
import type { CustomSubject, SubjectRef } from './types.ts';

/** A subject ready to draw, from the catalog or custom. */
export interface ResolvedSubject {
  id: string;
  label: string;
  prompt: string;
  path: string;
  accentPath?: string;
  face: FaceRect;
  builtInLegs: boolean;
  custom: boolean;
}

export interface Frame {
  subject: ResolvedSubject;
  shape: Shape;
  face: FaceRect;
  anchors: Anchors;
}

export const isCustom = (s: SubjectRef): s is CustomSubject => s.kind === 'custom';

export function resolveSubject(ref: SubjectRef): ResolvedSubject | null {
  if (isCustom(ref)) {
    return {
      id: 'custom', label: ref.label, prompt: ref.description, path: ref.path,
      ...(ref.accentPath && { accentPath: ref.accentPath }),
      face: ref.face, builtInLegs: ref.builtInLegs ?? false, custom: true,
    };
  }
  const def: SubjectDef | undefined = SUBJECTS.get(ref.kind);
  if (!def) return null;
  return {
    id: def.id, label: def.label, prompt: def.prompt, path: def.path,
    ...(def.accentPath && { accentPath: def.accentPath }),
    face: def.face, builtInLegs: def.builtInLegs ?? false, custom: false,
  };
}

const shapes = new Map<string, Shape>();

export function shapeOf(path: string): Shape {
  const hit = shapes.get(path);
  if (hit) return hit;
  const r = parsePath(path);
  if (!r.ok) throw new Error(`invalid subject path: ${r.error}`);
  shapes.set(path, r.shape);
  return r.shape;
}

/** Derives gadget anchors from any silhouette and its face rect. */
export function computeAnchors(shape: Shape, face: FaceRect): Anchors {
  const fx = face.x;
  const chin = face.y + face.h / 2;
  const column = runAt(shape, fx, face.y) ?? { top: face.y - face.h / 2, bottom: chin + 40 };
  const widths = new Map<number, number>();
  const halfWidthAt = (y: number): number => {
    const key = Math.round(y);
    const cached = widths.get(key);
    if (cached !== undefined) return cached;
    const s = spanAt(shape, fx, key);
    const half = s ? (s.right - s.left) / 2 : 0;
    widths.set(key, half);
    return half;
  };
  const top = column.top;
  const bottom = Math.max(column.bottom, chin + 20);
  const crown = Math.max(28, halfWidthAt(Math.min(top + 26, face.y - face.h / 2)));
  const shoulder = Math.min(chin + 8, bottom - 30);
  const room = bottom - chin;
  return {
    cx: fx, top, crown, chin, shoulder,
    shoulderHalf: Math.max(halfWidthAt(shoulder + 30), face.w / 2),
    bottom,
    bottomHalf: Math.max(halfWidthAt(bottom - 26), 40),
    lap: { x: fx, y: (chin + bottom) / 2 + 6, scale: Math.min(1.4, Math.max(0.78, room / 118)) },
    halfWidthAt,
  };
}

export function buildFrame(ref: SubjectRef): Frame {
  const subject = resolveSubject(ref);
  if (!subject) throw new Error(`unknown subject "${ref.kind}"`);
  const shape = shapeOf(subject.path);
  return { subject, shape, face: subject.face, anchors: computeAnchors(shape, subject.face) };
}
