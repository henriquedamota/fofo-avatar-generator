import { darken, lighten } from './color.ts';
import type { RenderContext } from './context.ts';
import { n, tag } from './svg.ts';

/**
 * A soft volume gradient (light from the upper left) for one color. Registered once per
 * name; returns the `url(#…)` to fill with. Each shape gets its own bounding box, so
 * every part reads as a rounded volume.
 */
export function shade(ctx: RenderContext, name: string, color: string, strength = 1): string {
  return ctx.once(name, (id) => tag('radialGradient', { id, cx: '0.36', cy: '0.3', r: '0.86' },
    tag('stop', { offset: '0', 'stop-color': lighten(color, 0.2 * strength) })
    + tag('stop', { offset: '0.52', 'stop-color': color })
    + tag('stop', { offset: '1', 'stop-color': darken(color, Math.min(0.6, 0.3 * strength)) })));
}

/** A shared Gaussian blur filter. */
export function blur(ctx: RenderContext, sd: number): string {
  return ctx.once(`blur-${String(sd).replace('.', '_')}`, (id) =>
    tag('filter', { id, x: '-60%', y: '-60%', width: '220%', height: '220%' }, tag('feGaussianBlur', { stdDeviation: sd })));
}

/** A small white specular highlight. */
export const shine = (x: number, y: number, rx: number, ry: number, opacity = 0.55): string =>
  tag('ellipse', { cx: x, cy: y, rx, ry, fill: '#fff', opacity: String(opacity), transform: `rotate(-25 ${n(x)} ${n(y)})` });
