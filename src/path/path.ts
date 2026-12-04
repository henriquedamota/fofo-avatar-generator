/**
 * A small SVG path reader: parses `d`, flattens every segment into polygons and answers the
 * geometric questions the renderer and the validator need (bounds, inside/outside, spans).
 * No DOM, no dependencies.
 */

export type Point = [number, number];
export interface Polygon { points: Point[] }
export interface Shape { polygons: Polygon[]; commands: number }
export interface Box { minX: number; minY: number; maxX: number; maxY: number }

export type ParseResult = { ok: true; shape: Shape } | { ok: false; error: string };

const ALLOWED = 'MmLlHhVvCcSsQqTtAaZz';
const TOKEN = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)|([\s,]+)|(.)/g;
const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const STEPS = 12;

function tokenize(d: string): Array<string | number> | string {
  const out: Array<string | number> = [];
  TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN.exec(d)) !== null) {
    if (m[1]) out.push(m[1]);
    else if (m[2]) out.push(Number(m[2]));
    else if (m[4]) return `unexpected character "${m[4]}" at ${m.index}`;
  }
  return out;
}

function cubic(p0: Point, p1: Point, p2: Point, p3: Point, out: Point[]): void {
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
}

function quad(p0: Point, p1: Point, p2: Point, out: Point[]): void {
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const u = 1 - t;
    out.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
  }
}

/** Endpoint-parameterized elliptical arc (SVG spec F.6.5), sampled into points. */
function arc(p0: Point, rx: number, ry: number, rotDeg: number, large: number, sweep: number, p: Point, out: Point[]): void {
  if (rx === 0 || ry === 0) { out.push(p); return; }
  rx = Math.abs(rx); ry = Math.abs(ry);
  const phi = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (p0[0] - p[0]) / 2;
  const dy = (p0[1] - p[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cx1 = coef * ((rx * y1) / ry);
  const cy1 = coef * (-(ry * x1) / rx);
  const cx = cos * cx1 - sin * cy1 + (p0[0] + p[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (p0[1] + p[1]) / 2;
  const angle = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const steps = Math.max(4, Math.ceil((Math.abs(dt) / (Math.PI / 2)) * STEPS));
  for (let i = 1; i <= steps; i++) {
    const t = t1 + (dt * i) / steps;
    const ex = rx * Math.cos(t);
    const ey = ry * Math.sin(t);
    out.push([cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]);
  }
}

/** Parses and flattens a path. Rejects anything that is not plain path data. */
export function parsePath(d: string): ParseResult {
  if (typeof d !== 'string' || d.trim() === '') return { ok: false, error: 'empty path' };
  const tokens = tokenize(d);
  if (typeof tokens === 'string') return { ok: false, error: tokens };
  if (typeof tokens[0] !== 'string' || !'Mm'.includes(tokens[0])) return { ok: false, error: 'path must start with M' };

  const polygons: Polygon[] = [];
  let current: Point[] = [];
  let pos: Point = [0, 0];
  let start: Point = [0, 0];
  let lastCtrl: Point | null = null;
  let lastCmd = '';
  let commands = 0;
  let i = 0;
  let cmd = '';

  const close = () => { if (current.length > 2) polygons.push({ points: current }); current = []; };

  while (i < tokens.length) {
    const t = tokens[i];
    if (typeof t === 'string') { cmd = t; i++; commands++; if (!ALLOWED.includes(cmd)) return { ok: false, error: `command ${cmd} not allowed` }; }
    else if (!cmd || cmd === 'Z' || cmd === 'z') return { ok: false, error: `number without a command at token ${i}` };
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;
    const n = ARGS[upper]!;
    if (upper === 'Z') {
      if (current.length) current.push(start);
      close();
      pos = start;
      lastCtrl = null; lastCmd = 'Z';
      continue;
    }
    const args: number[] = [];
    for (let k = 0; k < n; k++) {
      const v = tokens[i + k];
      if (typeof v !== 'number' || !Number.isFinite(v)) return { ok: false, error: `command ${cmd} expects ${n} numbers` };
      args.push(v);
    }
    i += n;
    const ox = rel ? pos[0] : 0;
    const oy = rel ? pos[1] : 0;
    const P = (x: number, y: number): Point => [ox + x, oy + y];
    switch (upper) {
      case 'M':
        close();
        pos = P(args[0]!, args[1]!); start = pos; current = [pos];
        cmd = rel ? 'l' : 'L';
        lastCtrl = null;
        break;
      case 'L': pos = P(args[0]!, args[1]!); current.push(pos); lastCtrl = null; break;
      case 'H': pos = [rel ? pos[0] + args[0]! : args[0]!, pos[1]]; current.push(pos); lastCtrl = null; break;
      case 'V': pos = [pos[0], rel ? pos[1] + args[0]! : args[0]!]; current.push(pos); lastCtrl = null; break;
      case 'C': {
        const c1 = P(args[0]!, args[1]!); const c2 = P(args[2]!, args[3]!); const p = P(args[4]!, args[5]!);
        cubic(pos, c1, c2, p, current); lastCtrl = c2; pos = p; break;
      }
      case 'S': {
        const c1: Point = lastCtrl && 'CS'.includes(lastCmd) ? [2 * pos[0] - lastCtrl[0], 2 * pos[1] - lastCtrl[1]] : pos;
        const c2 = P(args[0]!, args[1]!); const p = P(args[2]!, args[3]!);
        cubic(pos, c1, c2, p, current); lastCtrl = c2; pos = p; break;
      }
      case 'Q': {
        const c = P(args[0]!, args[1]!); const p = P(args[2]!, args[3]!);
        quad(pos, c, p, current); lastCtrl = c; pos = p; break;
      }
      case 'T': {
        const c: Point = lastCtrl && 'QT'.includes(lastCmd) ? [2 * pos[0] - lastCtrl[0], 2 * pos[1] - lastCtrl[1]] : pos;
        const p = P(args[0]!, args[1]!);
        quad(pos, c, p, current); lastCtrl = c; pos = p; break;
      }
      case 'A': {
        const p = P(args[5]!, args[6]!);
        if (args[3] !== 0 && args[3] !== 1) return { ok: false, error: 'arc flags must be 0 or 1' };
        if (args[4] !== 0 && args[4] !== 1) return { ok: false, error: 'arc flags must be 0 or 1' };
        arc(pos, args[0]!, args[1]!, args[2]!, args[3]!, args[4]!, p, current); pos = p; lastCtrl = null; break;
      }
    }
    lastCmd = upper;
  }
  close();
  if (polygons.length === 0) return { ok: false, error: 'path encloses no area' };
  return { ok: true, shape: { polygons, commands } };
}

export function bounds(shape: Shape): Box {
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  for (const poly of shape.polygons) for (const [x, y] of poly.points) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
}

/** Nonzero fill rule, the same rule the renderer uses. */
export function inside(shape: Shape, x: number, y: number): boolean {
  let winding = 0;
  for (const { points } of shape.polygons) {
    for (let i = 0; i < points.length; i++) {
      const [x0, y0] = points[i]!;
      const [x1, y1] = points[(i + 1) % points.length]!;
      if (y0 <= y) {
        if (y1 > y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) > 0) winding++;
      } else if (y1 <= y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) < 0) {
        winding--;
      }
    }
  }
  return winding !== 0;
}

/** Filled area, estimated on a grid (good to a few percent at step 4). */
export function area(shape: Shape, step = 4): number {
  const b = bounds(shape);
  let hits = 0;
  for (let y = b.minY + step / 2; y < b.maxY; y += step) {
    for (let x = b.minX + step / 2; x < b.maxX; x += step) if (inside(shape, x, y)) hits++;
  }
  return hits * step * step;
}

/** The filled run through (x, y) on that row, or null when (x, y) is outside. */
export function spanAt(shape: Shape, x: number, y: number, step = 2): { left: number; right: number } | null {
  if (!inside(shape, x, y)) return null;
  let left = x;
  while (left > 0 && inside(shape, left - step, y)) left -= step;
  let right = x;
  while (right < 512 && inside(shape, right + step, y)) right += step;
  return { left, right };
}

/** The filled run through (x, y) on that column. */
export function runAt(shape: Shape, x: number, y: number, step = 2): { top: number; bottom: number } | null {
  if (!inside(shape, x, y)) return null;
  let top = y;
  while (top > 0 && inside(shape, x, top - step)) top -= step;
  let bottom = y;
  while (bottom < 512 && inside(shape, x, bottom + step)) bottom += step;
  return { top, bottom };
}
