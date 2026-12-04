/** Small color helpers on validated `#rrggbb` strings. No dependencies. */

export interface Rgb { r: number; g: number; b: number }
export interface Hsl { h: number; s: number; l: number }

export function toRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function toHex({ r, g, b }: Rgb): string {
  const c = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Linear mix: t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t });
}

export const lighten = (hex: string, t: number): string => mix(hex, '#ffffff', t);
/** Darkens toward a warm near-black so shadows on plush never go grey. */
export const darken = (hex: string, t: number): string => mix(hex, '#1a1210', t);

export function toHsl(hex: string): Hsl {
  const { r, g, b } = toRgb(hex);
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  h *= 60;
  return { h, s, l };
}

/** WCAG relative luminance, 0..1. */
export function luminance(hex: string): number {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const { r, g, b } = toRgb(hex);
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const NAMED: ReadonlyArray<[string, string]> = [
  ['warm cream', '#efe3d0'], ['ivory white', '#f8f6f0'], ['snow white', '#fbfbfd'],
  ['oat beige', '#d9c4a8'], ['sand', '#e2c79a'], ['caramel', '#c98b4a'], ['honey gold', '#e8b04a'],
  ['amber', '#e9a13b'], ['tangerine orange', '#f07f2e'], ['burnt orange', '#d9692f'],
  ['coral', '#ff5a5f'], ['tomato red', '#e5483b'], ['cherry red', '#c8102e'], ['rose pink', '#f4a6b8'],
  ['blush pink', '#f3d0cb'], ['hot pink', '#ff4fa3'], ['magenta', '#d43b9c'], ['plum', '#7a2f6b'],
  ['aubergine purple', '#4a154b'], ['lavender', '#b9a5e8'], ['violet', '#8b5cf6'],
  ['electric purple', '#a259ff'], ['blurple indigo', '#635bff'], ['periwinkle', '#8b93ff'],
  ['indigo', '#5e6ad2'], ['navy blue', '#1f2a5c'], ['cobalt blue', '#2f55f4'], ['royal blue', '#0b5cff'],
  ['sky blue', '#7cc3f0'], ['baby blue', '#cfe6fa'], ['cyan', '#36c5f0'], ['teal', '#00c4cc'],
  ['mint green', '#a8e6cf'], ['spring green', '#1db954'], ['leaf green', '#95bf47'], ['emerald', '#0acf83'],
  ['olive green', '#7b8b3a'], ['forest green', '#2e5e3e'], ['mustard yellow', '#ecb22e'],
  ['lemon yellow', '#f8e16c'], ['charcoal', '#2b2b2b'], ['ink black', '#121212'], ['slate grey', '#6b7280'],
  ['silver grey', '#b8bcc2'], ['midnight violet', '#2a2140'], ['deep navy', '#0a2540'], ['dove grey', '#d7d9de'], ['chocolate brown', '#5a3a28'],
  ['walnut brown', '#8c5a3c'], ['terracotta', '#c66b4a'], ['peach', '#f6c6a8'], ['warm skin peach', '#f6dccb'],
];

/** The closest everyday color word, for prompts. Weighted RGB distance. */
export function colorName(hex: string): string {
  const a = toRgb(hex);
  let best = NAMED[0]![0];
  let bestD = Infinity;
  for (const [name, ref] of NAMED) {
    const b = toRgb(ref);
    const rm = (a.r + b.r) / 2;
    const d = (2 + rm / 256) * (a.r - b.r) ** 2 + 4 * (a.g - b.g) ** 2 + (2 + (255 - rm) / 256) * (a.b - b.b) ** 2;
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}
