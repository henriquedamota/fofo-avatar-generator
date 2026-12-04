import { n, starPath, tag } from '../svg.ts';

export const PATTERN_IDS = ['stripes', 'dots', 'stars', 'checker', 'spots', 'scales', 'hearts'] as const;
export type PatternId = (typeof PATTERN_IDS)[number];

export const PATTERN_PROMPT: Readonly<Record<PatternId, string>> = {
  stripes: 'soft horizontal stripes',
  dots: 'little polka dots',
  stars: 'tiny scattered stars',
  checker: 'a gentle checkerboard',
  spots: 'organic rounded spots',
  scales: 'small rounded scales',
  hearts: 'tiny hearts',
};

/** An SVG <pattern> tile in user space. */
export function patternTile(id: string, kind: PatternId, color: string): string {
  const t = (w: number, h: number, body: string) =>
    tag('pattern', { id, width: w, height: h, patternUnits: 'userSpaceOnUse' }, body);
  switch (kind) {
    case 'stripes': return t(40, 40, tag('rect', { y: 0, width: 40, height: 14, fill: color }));
    case 'dots': return t(36, 36, tag('circle', { cx: 9, cy: 9, r: 6, fill: color }) + tag('circle', { cx: 27, cy: 27, r: 6, fill: color }));
    case 'stars': return t(48, 48, tag('path', { d: starPath(12, 12, 7), fill: color }) + tag('path', { d: starPath(36, 34, 5), fill: color }));
    case 'checker': return t(48, 48, tag('rect', { width: 24, height: 24, fill: color }) + tag('rect', { x: 24, y: 24, width: 24, height: 24, fill: color }));
    case 'spots': return t(90, 90, tag('ellipse', { cx: 22, cy: 24, rx: 14, ry: 11, fill: color }) + tag('ellipse', { cx: 66, cy: 62, rx: 18, ry: 13, fill: color }) + tag('circle', { cx: 70, cy: 18, r: 7, fill: color }));
    case 'scales': {
      const arc = (x: number, y: number) => `M${n(x - 12)} ${n(y)}A12 12 0 0 0 ${n(x + 12)} ${n(y)}`;
      return t(24, 20, tag('path', { d: arc(12, 6) + arc(0, 16) + arc(24, 16), fill: 'none', stroke: color, 'stroke-width': 2.6 }));
    }
    case 'hearts': {
      const h = 'M12 20C4 14 4 7 8.5 6C11 5.5 12 7 12 8C12 7 13 5.5 15.5 6C20 7 20 14 12 20Z';
      return t(40, 40, tag('path', { d: h, fill: color }) + tag('path', { d: h, fill: color, transform: 'translate(20 20) scale(0.7)' }));
    }
  }
}
