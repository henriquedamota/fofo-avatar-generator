import { darken, lighten, mix } from '../../color.ts';
import { shade } from '../../shade.ts';
import { capsule, n, tag } from '../../svg.ts';
import type { GadgetDef } from '../types.ts';

/** Things that grow from the top of the head. Ears use the body color and material. */
export const CROWN_GADGETS: GadgetDef[] = [
  {
    id: 'bunny-ears', slot: 'crown', prompt: 'two tall soft bunny ears',
    draw: (ctx, a, g) => {
      const fur = shade(ctx, 'g-ears', g.color);
      const inner = g.accent ?? mix(g.color, '#f4a6b8', 0.55);
      const ear = (s: -1 | 1, r: number, c: string, lift: number) =>
        capsule(a.cx + s * 36, a.top + 26 - lift, a.cx + s * 50, a.top - 84, r, { fill: c });
      return { furBack: ear(-1, 25, fur, 0) + ear(1, 25, fur, 0), furFront: ear(-1, 11, inner, 34) + ear(1, 11, inner, 34), top: a.top - 110 };
    },
  },
  {
    id: 'bear-ears', slot: 'crown', prompt: 'two small round bear ears',
    draw: (ctx, a, g) => {
      const fur = shade(ctx, 'g-ears', g.color); const inner = g.accent ?? mix(g.color, '#f4a6b8', 0.55);
      const ex = Math.max(a.crown * 0.82, 40);
      const ear = (s: -1 | 1) => tag('circle', { cx: a.cx + s * ex, cy: a.top + 30, r: 31, fill: fur }) + tag('circle', { cx: a.cx + s * ex, cy: a.top + 30, r: 15, fill: inner });
      return { furBack: ear(-1) + ear(1), top: a.top - 4 };
    },
  },
  {
    id: 'cat-ears', slot: 'crown', prompt: 'two pointed soft cat ears',
    draw: (ctx, a, g) => {
      const fur = shade(ctx, 'g-ears', g.color); const inner = g.accent ?? mix(g.color, '#f4a6b8', 0.55); const t = a.top;
      const ear = (s: -1 | 1, k: number, c: string) => {
        const bx = a.cx + s * Math.max(a.crown * 0.6, 28); const ax = a.cx + s * Math.max(a.crown * 0.92, 44);
        return tag('path', { d: `M${n(bx - s * 30 * k)} ${n(t + 46)}Q${n(ax - s * 6)} ${n(t - 44 * k)} ${n(ax)} ${n(t - 40 * k)}Q${n(ax + s * 6)} ${n(t - 30 * k)} ${n(bx + s * 34 * k)} ${n(t + 50)}Z`, fill: c });
      };
      return { furBack: ear(-1, 1, fur) + ear(1, 1, fur), furFront: ear(-1, 0.55, inner) + ear(1, 0.55, inner), top: t - 44 };
    },
  },
  {
    id: 'lamb-curls', slot: 'crown', prompt: 'a crown of curly wool on top and two floppy lamb ears at the sides',
    draw: (ctx, a, g) => {
      const fur = shade(ctx, 'g-ears', g.color); const inner = g.accent ?? mix(g.color, '#f4a6b8', 0.55);
      const y = ctx.face.y - ctx.face.h * 0.3; const hw = Math.max(a.halfWidthAt(y), ctx.face.w / 2 + 6);
      const ear = (s: -1 | 1, r: number, c: string) => capsule(a.cx + s * (hw - 14), y, a.cx + s * (hw + 34), y + 34, r, { fill: c });
      const curls = [-44, -22, 0, 22, 44].map((dx, i) => tag('circle', { cx: a.cx + dx, cy: a.top + 6 + (i % 2) * 8, r: 21, fill: shade(ctx, 'g-wool', lighten(g.color, 0.12)) })).join('');
      return { furBack: ear(-1, 20, fur) + ear(1, 20, fur), furFront: curls + ear(-1, 9, inner) + ear(1, 9, inner), top: a.top - 20 };
    },
  },
  {
    id: 'antenna', slot: 'crown', prompt: 'one short antenna ending in a glossy ball', animation: 'blink', accent: '#ffcf4a',
    draw: (ctx, a, g) => {
      const ball = g.accent ?? '#ffcf4a'; const t = a.top;
      return {
        front: capsule(a.cx, t + 10, a.cx + 12, t - 46, 4.5, { fill: darken(g.color, 0.25) })
          + tag('g', { class: 'anim-blink' },
            tag('circle', { cx: a.cx + 12, cy: t - 52, r: 15, fill: shade(ctx, 'g-ball', ball, 1.4) })
            + tag('circle', { cx: a.cx + 7, cy: t - 57, r: 4, fill: '#fff', opacity: '0.8' })),
        top: t - 70,
      };
    },
  },
  {
    id: 'horns', slot: 'crown', prompt: 'two small smooth rounded horns',
    draw: (ctx, a, g) => {
      const t = a.top; const fill = shade(ctx, 'g-horn', g.color, 1.2);
      const horn = (s: -1 | 1) => tag('path', { d: `M${n(a.cx + s * 30)} ${n(t + 14)}Q${n(a.cx + s * 40)} ${n(t - 30)} ${n(a.cx + s * 66)} ${n(t - 40)}Q${n(a.cx + s * 58)} ${n(t - 8)} ${n(a.cx + s * 60)} ${n(t + 22)}Z`, fill });
      return { front: horn(-1) + horn(1), top: t - 44 };
    },
  },
  {
    id: 'crest', slot: 'crown', prompt: 'a small crest of three soft feather tufts',
    draw: (ctx, a, g) => {
      const fur = shade(ctx, 'g-ears', g.color); const t = a.top;
      const tuft = (dx: number, h: number, tilt: number, r: number) => capsule(a.cx + dx, t + 12, a.cx + dx + tilt, t - h, r, { fill: fur });
      return { furBack: tuft(-8, 12, -22, 9) + tuft(0, 22, 2, 10) + tuft(8, 14, 24, 9), top: t - 34 };
    },
  },
  {
    id: 'sprout', slot: 'crown', prompt: 'a little green sprout with two leaves growing from the top', animation: 'sway',
    draw: (ctx, a, g) => {
      const t = a.top; const fill = shade(ctx, 'g-leaf', g.color, 1.2);
      const leaf = (s: -1 | 1) => tag('path', { d: `M${n(a.cx + 2)} ${n(t - 30)}Q${n(a.cx + s * 20)} ${n(t - 70)} ${n(a.cx + s * 52)} ${n(t - 58)}Q${n(a.cx + s * 40)} ${n(t - 26)} ${n(a.cx + 2)} ${n(t - 30)}Z`, fill });
      return {
        front: tag('g', { class: 'anim-sway' },
          capsule(a.cx, t + 8, a.cx + 2, t - 30, 4, { fill: darken(g.color, 0.15) }) + leaf(-1) + leaf(1)),
        top: t - 72,
      };
    },
  },
];
