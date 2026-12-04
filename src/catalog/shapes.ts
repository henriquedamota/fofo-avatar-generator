/**
 * Path builders for catalog authors. Every builder returns ONE closed subpath wound
 * clockwise on screen, so concatenating them always unions (nonzero) and never cuts holes.
 * Use `hole()` for an intended see-through cut-out (a mug handle, a ring).
 */
import { n } from '../svg.ts';

type Pt = [number, number];

const shoelace = (pts: Pt[]): number =>
  pts.reduce((s, [x0, y0], i) => {
    const [x1, y1] = pts[(i + 1) % pts.length]!;
    return s + (x0 * y1 - x1 * y0);
  }, 0);

/** Ellipse centered at (cx, cy). */
export function ellipse(cx: number, cy: number, rx: number, ry = rx): string {
  return `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(cx - rx)} ${n(cy)}Z`;
}

/** Counter-clockwise circle: a see-through hole when placed inside a clockwise outline. */
export function hole(cx: number, cy: number, rx: number, ry = rx): string {
  return `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(cx - rx)} ${n(cy)}Z`;
}

/** Rounded rectangle from its top-left corner. */
export function roundRect(x: number, y: number, w: number, h: number, r: number): string {
  const k = Math.min(r, w / 2, h / 2);
  return `M${n(x + k)} ${n(y)}H${n(x + w - k)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + k)}V${n(y + h - k)}`
    + `Q${n(x + w)} ${n(y + h)} ${n(x + w - k)} ${n(y + h)}H${n(x + k)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - k)}`
    + `V${n(y + k)}Q${n(x)} ${n(y)} ${n(x + k)} ${n(y)}Z`;
}

/** A capsule (rounded limb) from A to B with radius r. */
export function capsule(ax: number, ay: number, bx: number, by: number, r: number): string {
  const len = Math.hypot(bx - ax, by - ay) || 1;
  let nx = -(by - ay) / len;
  let ny = (bx - ax) / len;
  const corners = (sx: number, sy: number): Pt[] => [[ax + sx * r, ay + sy * r], [bx + sx * r, by + sy * r], [bx - sx * r, by - sy * r], [ax - sx * r, ay - sy * r]];
  if (shoelace(corners(nx, ny)) < 0) { nx = -nx; ny = -ny; }
  const [p1, p2, p3, p4] = corners(nx, ny);
  return `M${n(p1![0])} ${n(p1![1])}L${n(p2![0])} ${n(p2![1])}A${n(r)} ${n(r)} 0 0 1 ${n(p3![0])} ${n(p3![1])}`
    + `L${n(p4![0])} ${n(p4![1])}A${n(r)} ${n(r)} 0 0 1 ${n(p1![0])} ${n(p1![1])}Z`;
}

/** Polygon with every corner rounded; points may be given in either direction. */
export function roundedPolygon(points: Pt[], radius: number): string {
  const pts = shoelace(points) < 0 ? [...points].reverse() : points;
  const k = pts.length;
  const at = (i: number) => pts[((i % k) + k) % k]!;
  const toward = (a: Pt, b: Pt, d: number): Pt => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = Math.min(0.5, d / len);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  let d = '';
  for (let i = 0; i < k; i++) {
    const p = at(i);
    const a = toward(p, at(i - 1), radius);
    const b = toward(p, at(i + 1), radius);
    d += `${i === 0 ? 'M' : 'L'}${n(a[0])} ${n(a[1])}Q${n(p[0])} ${n(p[1])} ${n(b[0])} ${n(b[1])}`;
  }
  return `${d}Z`;
}

/** Mirrors points across the canvas center line (x → 512 − x). */
export const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [512 - x, y] as Pt);

/** Regular star or polygon points around (cx, cy). */
export function starPoints(cx: number, cy: number, outer: number, inner: number, spikes: number, squashY = 1): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / spikes) * i - Math.PI / 2;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * squashY]);
  }
  return pts;
}

/** The soft capsule body: hood and body in one shape, no neck. */
export function capsuleBody(t: number, s: number, sh: number, bh: number, b: number, cx = 256): string {
  return `M${n(cx)} ${n(t)}`
    + `C${n(cx + sh * 0.6)} ${n(t)} ${n(cx + sh)} ${n(s - (s - t) * 0.62)} ${n(cx + sh)} ${n(s)}`
    + `C${n(cx + sh)} ${n(s + (b - s) * 0.4)} ${n(cx + bh)} ${n(b - (b - s) * 0.35)} ${n(cx + bh)} ${n(b - 26)}`
    + `C${n(cx + bh)} ${n(b - 6)} ${n(cx + bh * 0.55)} ${n(b)} ${n(cx)} ${n(b)}`
    + `C${n(cx - bh * 0.55)} ${n(b)} ${n(cx - bh)} ${n(b - 6)} ${n(cx - bh)} ${n(b - 26)}`
    + `C${n(cx - bh)} ${n(b - (b - s) * 0.35)} ${n(cx - sh)} ${n(s + (b - s) * 0.4)} ${n(cx - sh)} ${n(s)}`
    + `C${n(cx - sh)} ${n(s - (s - t) * 0.62)} ${n(cx - sh * 0.6)} ${n(t)} ${n(cx)} ${n(t)}Z`;
}
