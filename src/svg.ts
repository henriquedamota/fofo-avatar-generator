/** Tiny SVG string helpers. Every value written here is a number, a validated hex or escaped text. */

export const CX = 256;
export const SIZE = 512;

export function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Rounds to 0.1 so output stays short and stable across platforms. */
export const n = (v: number): string => String(Math.round(v * 10) / 10);

type Attrs = Record<string, string | number | undefined>;

export function attrs(a: Attrs): string {
  return Object.entries(a)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => ` ${k}="${typeof v === 'number' ? n(v) : v}"`)
    .join('');
}

export const tag = (name: string, a: Attrs, children?: string): string =>
  children === undefined ? `<${name}${attrs(a)}/>` : `<${name}${attrs(a)}>${children}</${name}>`;

/**
 * A rounded limb from point A to point B with radius r: a capsule, the building block
 * for arms, legs, ears and stalks.
 */
export function capsule(ax: number, ay: number, bx: number, by: number, r: number, a: Attrs = {}): string {
  const len = Math.hypot(bx - ax, by - ay) + 2 * r;
  const deg = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI - 90;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  return tag('rect', {
    x: -r, y: -len / 2, width: 2 * r, height: len, rx: r,
    transform: `translate(${n(mx)} ${n(my)}) rotate(${n(deg)})`,
    ...a,
  });
}

/** Deterministic 32-bit hash for seeds (FNV-1a). */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A 5-point star centered at (x, y), outer radius r. */
export function starPath(x: number, y: number, r: number, inner = 0.48): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${n(x + rad * Math.cos(a))} ${n(y + rad * Math.sin(a))}`);
  }
  return `M${pts.join('L')}Z`;
}

export function heartPath(x: number, y: number, s: number): string {
  return `M${n(x)} ${n(y + 0.9 * s)}`
    + `C${n(x - 1.25 * s)} ${n(y + 0.05 * s)} ${n(x - 1.05 * s)} ${n(y - 0.95 * s)} ${n(x - 0.42 * s)} ${n(y - 0.92 * s)}`
    + `C${n(x - 0.12 * s)} ${n(y - 0.9 * s)} ${n(x)} ${n(y - 0.62 * s)} ${n(x)} ${n(y - 0.5 * s)}`
    + `C${n(x)} ${n(y - 0.62 * s)} ${n(x + 0.12 * s)} ${n(y - 0.9 * s)} ${n(x + 0.42 * s)} ${n(y - 0.92 * s)}`
    + `C${n(x + 1.05 * s)} ${n(y - 0.95 * s)} ${n(x + 1.25 * s)} ${n(y + 0.05 * s)} ${n(x)} ${n(y + 0.9 * s)}Z`;
}
