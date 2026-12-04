import { darken, lighten } from '../../color.ts';
import { shade } from '../../shade.ts';
import { capsule, n, tag } from '../../svg.ts';
import type { GadgetDef } from '../types.ts';

/** Neck and body wear. `clipped` layers are clipped to the silhouette by the renderer. */
export const OUTFIT_GADGETS: GadgetDef[] = [
  {
    id: 'scarf', slot: 'neck', prompt: 'a chunky knitted scarf wrapped around where a neck would be, one end hanging in front',
    draw: (ctx, a, g) => {
      const y = a.chin - 6; const w = Math.max(a.shoulderHalf, a.bottomHalf) + 40; const hw = a.halfWidthAt(y + 20) || a.shoulderHalf;
      const fill = shade(ctx, 'g-cloth', g.color, 0.8); const acc = g.accent ?? lighten(g.color, 0.6);
      return {
        clipped: tag('path', { d: `M${n(a.cx - w)} ${n(y)}Q${n(a.cx)} ${n(y + 26)} ${n(a.cx + w)} ${n(y)}L${n(a.cx + w)} ${n(y + 40)}Q${n(a.cx)} ${n(y + 66)} ${n(a.cx - w)} ${n(y + 40)}Z`, fill })
          + tag('path', { d: `M${n(a.cx - w)} ${n(y + 18)}Q${n(a.cx)} ${n(y + 44)} ${n(a.cx + w)} ${n(y + 18)}`, fill: 'none', stroke: acc, 'stroke-width': 6, opacity: '0.9' }),
        front: capsule(a.cx + hw * 0.42, y + 40, a.cx + hw * 0.5, y + 118, 17, { fill })
          + tag('rect', { x: a.cx + hw * 0.46 - 17, y: y + 92, width: 34, height: 6, fill: acc, opacity: '0.9' }),
      };
    },
  },
  {
    id: 'bandana', slot: 'neck', prompt: 'a dotted bandana tied around the neck area',
    draw: (ctx, a, g) => {
      const y0 = a.chin - 2; const w = Math.max(a.shoulderHalf, a.bottomHalf) + 40; const acc = g.accent ?? lighten(g.color, 0.7);
      return {
        clipped: tag('path', { d: `M${n(a.cx - w)} ${n(y0)}Q${n(a.cx)} ${n(y0 + 22)} ${n(a.cx + w)} ${n(y0)}L${n(a.cx + w)} ${n(y0 + 22)}Q${n(a.cx + 40)} ${n(y0 + 36)} ${n(a.cx)} ${n(y0 + 96)}Q${n(a.cx - 40)} ${n(y0 + 36)} ${n(a.cx - w)} ${n(y0 + 22)}Z`, fill: shade(ctx, 'g-cloth', g.color, 0.8) })
          + [[-14, 40], [14, 40], [0, 62], [-30, 26], [30, 26]].map(([dx, dy]) => tag('circle', { cx: a.cx + dx!, cy: y0 + dy!, r: 3.6, fill: acc })).join(''),
      };
    },
  },
  {
    id: 'cape', slot: 'back', prompt: 'a short soft cape over the shoulders with a round clasp', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const top = a.chin - 30; const half = Math.max(a.halfWidthAt(top), a.crown); const b = a.bottom; const bh = a.bottomHalf;
      const d = `M${n(a.cx - half + 6)} ${n(top)}C${n(a.cx - half - 30)} ${n(a.shoulder + 60)} ${n(a.cx - bh - 52)} ${n(b - 20)} ${n(a.cx - bh - 44)} ${n(b + 8)}`
        + `Q${n(a.cx)} ${n(b + 30)} ${n(a.cx + bh + 44)} ${n(b + 8)}C${n(a.cx + bh + 52)} ${n(b - 20)} ${n(a.cx + half + 30)} ${n(a.shoulder + 60)} ${n(a.cx + half - 6)} ${n(top)}Z`;
      return {
        back: tag('path', { d, fill: shade(ctx, 'g-cape', darken(g.color, 0.05)) }),
        front: tag('circle', { cx: a.cx, cy: a.chin + 18, r: 13, fill: shade(ctx, 'g-clasp', g.accent ?? '#ffd166', 1.3) })
          + tag('circle', { cx: a.cx - 4, cy: a.chin + 14, r: 3.5, fill: '#fff', opacity: '0.7' }),
      };
    },
  },
  {
    id: 'vest', slot: 'body', prompt: 'an open vest with small buttons',
    draw: (ctx, a, g) => {
      const y0 = a.chin; const w = Math.max(a.shoulderHalf, a.bottomHalf) + 40; const fill = shade(ctx, 'g-cloth', g.color, 0.8);
      const panel = (s: -1 | 1) => tag('path', { d: `M${n(a.cx + s * 24)} ${n(y0 + 40)}L${n(a.cx + s * 46)} ${n(y0)}L${n(a.cx + s * w)} ${n(y0)}L${n(a.cx + s * w)} ${n(a.bottom)}L${n(a.cx + s * 30)} ${n(a.bottom)}Z`, fill });
      return { clipped: panel(-1) + panel(1) + [0, 1, 2].map((i) => tag('circle', { cx: a.cx - 34, cy: y0 + 60 + i * 30, r: 5, fill: g.accent ?? lighten(g.color, 0.6) })).join('') };
    },
  },
  {
    id: 'robe', slot: 'body', prompt: 'a simple long robe with a V-neck and a sash',
    draw: (ctx, a, g) => {
      const y0 = a.chin + 8; const w = Math.max(a.shoulderHalf, a.bottomHalf) + 40; const b = a.bottom;
      const d = `M${n(a.cx - w)} ${n(y0)}L${n(a.cx - 30)} ${n(y0)}L${n(a.cx)} ${n(y0 + 64)}L${n(a.cx + 30)} ${n(y0)}L${n(a.cx + w)} ${n(y0)}L${n(a.cx + w)} ${n(b + 10)}L${n(a.cx - w)} ${n(b + 10)}Z`;
      return {
        clipped: tag('path', { d, fill: shade(ctx, 'g-cloth', g.color, 0.8) })
          + tag('path', { d: `M${n(a.cx - w)} ${n(b - 60)}Q${n(a.cx)} ${n(b - 82)} ${n(a.cx + w)} ${n(b - 60)}`, fill: 'none', stroke: g.accent ?? lighten(g.color, 0.5), 'stroke-width': 14 }),
      };
    },
  },
  {
    id: 'apron', slot: 'body', prompt: 'a small apron with a front pocket',
    draw: (ctx, a, g) => {
      const y0 = a.chin + 30; const w = Math.max(a.shoulderHalf, a.bottomHalf) + 40;
      return {
        clipped: tag('path', { d: `M${n(a.cx - w)} ${n(a.chin)}L${n(a.cx - 54)} ${n(y0)}M${n(a.cx + w)} ${n(a.chin)}L${n(a.cx + 54)} ${n(y0)}`, stroke: g.color, 'stroke-width': 10, fill: 'none' })
          + tag('rect', { x: a.cx - 64, y: y0, width: 128, height: a.bottom - y0 + 4, rx: 22, fill: shade(ctx, 'g-cloth', g.color, 0.8) })
          + tag('rect', { x: a.cx - 30, y: y0 + 40, width: 60, height: 32, rx: 10, fill: g.accent ?? darken(g.color, 0.15), opacity: '0.9' }),
      };
    },
  },
];
