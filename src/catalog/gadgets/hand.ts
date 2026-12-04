import { darken, lighten } from '../../color.ts';
import type { RenderContext } from '../../context.ts';
import { blur, shade } from '../../shade.ts';
import { heartPath, n, starPath, tag } from '../../svg.ts';
import type { GadgetDef, GadgetInput } from '../types.ts';

const shine = (x: number, y: number, rx: number, ry: number) =>
  tag('ellipse', { cx: x, cy: y, rx, ry, fill: '#fff', opacity: '0.55', transform: `rotate(-25 ${n(x)} ${n(y)})` });

/** Held props, drawn centered at (0, 0) about 90 units wide; the renderer places and scales them. */
function drawHand(kind: string, ctx: RenderContext, g: GadgetInput): string {
  const c = g.color;
  const acc = g.accent ?? lighten(c, 0.65);
  const fill = shade(ctx, 'g-prop', c, 1.2);
  switch (kind) {
    case 'orb': {
      return tag('circle', { r: 46, fill: acc, opacity: '0.55', filter: blur(ctx, 12) })
        + tag('circle', { r: 36, fill: shade(ctx, 'g-orb', c, 1.6) })
        + tag('path', { d: 'M-24 6Q0 -10 24 6', fill: 'none', stroke: acc, 'stroke-width': 3, opacity: '0.8' })
        + shine(-12, -16, 11, 6);
    }
    case 'book':
      return tag('g', { transform: 'rotate(-8)' },
        tag('rect', { x: -36, y: 14, width: 72, height: 16, rx: 5, fill: acc })
        + tag('rect', { x: -40, y: -30, width: 80, height: 54, rx: 9, fill })
        + tag('rect', { x: -3, y: -30, width: 6, height: 54, fill: darken(c, 0.25) })
        + tag('rect', { x: -28, y: -16, width: 18, height: 4, rx: 2, fill: acc, opacity: '0.9' }));
    case 'lamp': {
      const flame = g.accent ?? '#ffb53d';
      return tag('circle', { cx: 26, cy: -34, r: 30, fill: flame, opacity: '0.6', filter: blur(ctx, 10) })
        + tag('path', { d: 'M-44 4Q-44 -18 -6 -18L26 -14Q40 -14 44 -22Q46 -6 30 8Q14 22 -8 22Q-44 22 -44 4Z', fill })
        + tag('path', { d: 'M-40 -2Q-62 -10 -56 8Q-52 20 -38 12', fill: 'none', stroke: darken(c, 0.15), 'stroke-width': 7, 'stroke-linecap': 'round' })
        + tag('ellipse', { cx: -10, cy: -18, rx: 14, ry: 4, fill: darken(c, 0.3) })
        + tag('path', { d: 'M38 -22Q26 -40 36 -60Q50 -40 38 -22Z', fill: flame })
        + tag('path', { d: 'M38 -26Q33 -36 37 -46Q44 -36 38 -26Z', fill: '#fff6d6' })
        + shine(-22, -6, 10, 4);
    }
    case 'heart':
      return tag('path', { d: heartPath(0, 0, 38), fill }) + shine(-14, -18, 9, 5);
    case 'note':
      return tag('g', { transform: 'rotate(6)' },
        tag('rect', { x: -34, y: -34, width: 68, height: 68, rx: 8, fill })
        + [-14, 0, 14].map((y, i) => tag('rect', { x: -22, y: y - 2, width: i === 2 ? 26 : 44, height: 5, rx: 2.5, fill: darken(c, 0.35), opacity: '0.7' })).join(''));
    case 'star':
      return tag('path', { d: starPath(0, 0, 44, 0.5), fill, stroke: c, 'stroke-width': 8, 'stroke-linejoin': 'round' }) + shine(-10, -14, 8, 4);
    case 'mug':
      return tag('path', { d: 'M28 -14Q50 -14 48 4Q46 20 26 18', fill: 'none', stroke: c, 'stroke-width': 9 })
        + tag('rect', { x: -32, y: -30, width: 62, height: 62, rx: 14, fill })
        + tag('ellipse', { cx: -1, cy: -26, rx: 24, ry: 5, fill: acc })
        + shine(-16, -8, 6, 12);
    case 'phone':
      return tag('g', { transform: 'rotate(-10)' },
        tag('rect', { x: -26, y: -44, width: 52, height: 88, rx: 12, fill })
        + tag('rect', { x: -21, y: -38, width: 42, height: 74, rx: 8, fill: acc })
        + tag('circle', { cx: 0, cy: -10, r: 9, fill: c, opacity: '0.5' }));
    case 'paintbrush':
      return tag('g', { transform: 'rotate(35)' },
        tag('rect', { x: -7, y: -6, width: 14, height: 58, rx: 7, fill })
        + tag('rect', { x: -9, y: -22, width: 18, height: 18, rx: 3, fill: '#c9ccd2' })
        + tag('path', { d: 'M-9 -22Q-12 -44 0 -56Q12 -44 9 -22Z', fill: acc }));
    case 'chart':
      return tag('rect', { x: -42, y: -34, width: 84, height: 68, rx: 12, fill })
        + [[-26, 10], [-8, -2], [10, -14]].map(([x, h]) => tag('rect', { x: x!, y: h!, width: 13, height: 24 - h!, rx: 4, fill: acc })).join('')
        + tag('path', { d: 'M-28 2L-4 -10L12 -6L30 -24', fill: 'none', stroke: darken(acc, 0.35), 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    case 'olive-branch': {
      const leaves = [[-30, 10, -30], [-14, -2, 30], [0, -12, -30], [16, -22, 30], [30, -34, -20]]
        .map(([x, y, a]) => tag('ellipse', { cx: x!, cy: y!, rx: 15, ry: 6.5, fill, transform: `rotate(${a} ${x} ${y})` })).join('');
      return tag('path', { d: 'M-44 26Q-6 4 36 -40', fill: 'none', stroke: darken(c, 0.3), 'stroke-width': 4.5, 'stroke-linecap': 'round' })
        + leaves + tag('circle', { cx: -4, cy: 10, r: 6, fill: g.accent ?? '#5b3f6e' }) + tag('circle', { cx: 22, cy: -14, r: 5.5, fill: g.accent ?? '#5b3f6e' });
    }
    case 'coin':
      return tag('circle', { r: 38, fill: darken(c, 0.12) })
        + tag('circle', { r: 34, fill })
        + tag('circle', { r: 24, fill: 'none', stroke: lighten(c, 0.4), 'stroke-width': 4 })
        + tag('path', { d: starPath(0, 0, 12, 0.5), fill: lighten(c, 0.35) })
        + shine(-14, -16, 8, 4);
    case 'bag':
      return tag('path', { d: 'M-16 -26Q-16 -48 0 -48Q16 -48 16 -26', fill: 'none', stroke: acc, 'stroke-width': 6, 'stroke-linecap': 'round' })
        + tag('path', { d: 'M-34 -28L34 -28L40 36Q40 42 34 42L-34 42Q-40 42 -40 36Z', fill })
        + shine(-20, -10, 6, 14);
    case 'house':
      return tag('path', { d: 'M-36 -6L0 -40L36 -6L36 34Q36 40 30 40L-30 40Q-36 40 -36 34Z', fill, 'stroke-linejoin': 'round' })
        + tag('path', { d: 'M-46 -4L0 -48L46 -4', fill: 'none', stroke: darken(c, 0.3), 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
        + tag('rect', { x: -10, y: 12, width: 20, height: 28, rx: 6, fill: acc });
    default:
      return '';
  }
}

const HAND: Array<[string, string, GadgetDef['animation']?]> = [
  ['orb', 'a glowing glass orb', 'glow'],
  ['book', 'a small closed storybook with a plain cover'],
  ['lamp', 'a small ancient clay oil lamp with a warm little flame', 'flicker'],
  ['heart', 'a soft plush heart'],
  ['note', 'a square sticky note'],
  ['star', 'a puffy five-point star'],
  ['mug', 'a little mug of something warm'],
  ['phone', 'a smartphone'],
  ['paintbrush', 'a paintbrush'],
  ['chart', 'a small card with a rising bar chart'],
  ['olive-branch', 'an olive branch with a few leaves and olives'],
  ['coin', 'a big shiny round coin with a star stamp and no currency symbol'],
  ['bag', 'a little shopping bag'],
  ['house', 'a tiny toy house'],
];

export const HAND_GADGETS: GadgetDef[] = HAND.map(([id, prompt, animation]) => ({
  id, slot: 'hand' as const, prompt, ...(animation && { animation }),
  draw: (ctx, _a, g) => ({ front: drawHand(id, ctx, g) }),
}));
