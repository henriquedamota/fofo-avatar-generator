import { darken, lighten } from '../../color.ts';
import { blur, shade } from '../../shade.ts';
import { n, starPath, tag } from '../../svg.ts';
import type { GadgetDef } from '../types.ts';

/** Headwear sits on the crown of the head and never covers the face. */
const band = (faceTop: number, top: number) => Math.min(faceTop - 8, top + 58);

export const HEAD_GADGETS: GadgetDef[] = [
  {
    id: 'beanie', slot: 'head', prompt: 'a knitted beanie with a ribbed band and a fluffy pompom',
    draw: (ctx, a, g) => {
      const t = a.top; const b = band(ctx.face.y - ctx.face.h / 2, t); const half = a.crown + 6;
      const acc = g.accent ?? lighten(g.color, 0.55);
      return {
        front: tag('path', { d: `M${n(a.cx - half)} ${n(b)}C${n(a.cx - half)} ${n(t - 22)} ${n(a.cx + half)} ${n(t - 22)} ${n(a.cx + half)} ${n(b)}Z`, fill: shade(ctx, 'g-beanie', g.color) })
          + tag('rect', { x: a.cx - half - 4, y: b - 24, width: 2 * half + 8, height: 28, rx: 14, fill: shade(ctx, 'g-beanie-band', darken(g.color, 0.12)) })
          + tag('circle', { cx: a.cx, cy: t - 18, r: 22, fill: shade(ctx, 'g-beanie-pom', acc) }),
        top: t - 42,
      };
    },
  },
  {
    id: 'beret', slot: 'head', prompt: 'a slightly tilted felt beret',
    draw: (ctx, a, g) => ({
      front: tag('ellipse', { cx: a.cx + 12, cy: a.top + 12, rx: Math.max(a.crown * 1.05, 52), ry: 30, fill: shade(ctx, 'g-beret', g.color), transform: `rotate(-9 ${a.cx} ${n(a.top)})` })
        + tag('circle', { cx: a.cx + 4, cy: a.top - 18, r: 7, fill: darken(g.color, 0.2) }),
      top: a.top - 26,
    }),
  },
  {
    id: 'cowboy', slot: 'head', prompt: 'a cowboy hat with a band',
    draw: (ctx, a, g) => {
      const t = a.top; const w = Math.max(a.crown * 0.75, 48);
      const crown = `M${n(a.cx - w)} ${n(t + 34)}C${n(a.cx - w * 1.12)} ${n(t - 60)} ${n(a.cx - 10)} ${n(t - 40)} ${n(a.cx)} ${n(t - 30)}`
        + `C${n(a.cx + 10)} ${n(t - 40)} ${n(a.cx + w * 1.12)} ${n(t - 60)} ${n(a.cx + w)} ${n(t + 34)}Z`;
      return {
        front: tag('ellipse', { cx: a.cx, cy: t + 36, rx: w * 2.2, ry: 22, fill: shade(ctx, 'g-brim', darken(g.color, 0.08)) })
          + tag('path', { d: crown, fill: shade(ctx, 'g-cowboy', g.color) })
          + tag('rect', { x: a.cx - w * 1.03, y: t + 12, width: w * 2.06, height: 14, rx: 6, fill: g.accent ?? lighten(g.color, 0.5) }),
        top: t - 56,
      };
    },
  },
  {
    id: 'wizard', slot: 'head', prompt: 'a tall pointed wizard hat with a wide brim, sprinkled with small stars', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const t = a.top; const w = Math.max(a.crown * 0.95, 56); const apex = t - 118;
      const acc = g.accent ?? '#ffd166';
      const stars = [[-34, 14, 9], [12, -24, 7], [-6, 22, 6], [34, 16, 8]]
        .map(([dx, dy, r]) => tag('path', { d: starPath(a.cx + dx!, t + dy!, r!), fill: acc })).join('');
      return {
        front: tag('path', { d: `M${n(a.cx - w)} ${n(t + 40)}Q${n(a.cx - 20)} ${n(t - 30)} ${n(a.cx + 46)} ${n(apex)}Q${n(a.cx + 34)} ${n(t - 20)} ${n(a.cx + w)} ${n(t + 40)}Z`, fill: shade(ctx, 'g-wizard', g.color) })
          + stars + tag('ellipse', { cx: a.cx, cy: t + 40, rx: w * 1.35, ry: 18, fill: shade(ctx, 'g-brim', darken(g.color, 0.1)) }),
        top: apex - 6,
      };
    },
  },
  {
    id: 'crown', slot: 'head', prompt: 'a small rounded toy crown with gems', accent: '#ff5996',
    draw: (ctx, a, g) => {
      const w = Math.max(a.crown * 0.85, 40); const y0 = a.top + 14;
      const d = `M${n(a.cx - w)} ${n(y0)}L${n(a.cx - w - 6)} ${n(y0 - 42)}L${n(a.cx - w / 2)} ${n(y0 - 18)}L${n(a.cx)} ${n(y0 - 50)}`
        + `L${n(a.cx + w / 2)} ${n(y0 - 18)}L${n(a.cx + w + 6)} ${n(y0 - 42)}L${n(a.cx + w)} ${n(y0)}Z`;
      return {
        front: tag('path', { d, fill: shade(ctx, 'g-crown', g.color), stroke: g.color, 'stroke-width': 6, 'stroke-linejoin': 'round' })
          + [-w / 2, 0, w / 2].map((dx) => tag('circle', { cx: a.cx + dx, cy: y0 - 10, r: 6, fill: g.accent ?? '#ff5996' })).join(''),
        top: y0 - 56,
      };
    },
  },
  {
    id: 'halo', slot: 'crown', prompt: 'a softly glowing halo ring floating above the head', animation: 'glow',
    draw: (ctx, a, g) => {
      const ring = { cx: a.cx, cy: a.top - 30, rx: Math.max(a.crown * 0.75, 44), ry: 15, fill: 'none' };
      const acc = g.accent ?? lighten(g.color, 0.4);
      return {
        front: tag('ellipse', { ...ring, stroke: acc, 'stroke-width': 14, opacity: '0.7', filter: blur(ctx, 7) })
          + tag('ellipse', { ...ring, stroke: g.color, 'stroke-width': 8 })
          + tag('ellipse', { ...ring, cy: a.top - 32, stroke: lighten(g.color, 0.6), 'stroke-width': 2, opacity: '0.8' }),
        top: a.top - 54,
      };
    },
  },
  {
    id: 'headphones', slot: 'head', prompt: 'oversized over-ear headphones',
    draw: (ctx, a, g) => {
      const y = ctx.face.y - 6; const half = Math.max(a.halfWidthAt(y), ctx.face.w / 2 + 12);
      const fill = shade(ctx, 'g-phones', g.color); const acc = g.accent ?? lighten(g.color, 0.5);
      const arc = `M${n(a.cx - half + 4)} ${n(y - 16)}C${n(a.cx - half)} ${n(a.top - 46)} ${n(a.cx + half)} ${n(a.top - 46)} ${n(a.cx + half - 4)} ${n(y - 16)}`;
      const cup = (s: -1 | 1) => tag('rect', { x: a.cx + s * (half + 2) - 19, y: y - 36, width: 38, height: 70, rx: 17, fill })
        + tag('rect', { x: a.cx + s * (half - 10) - 7, y: y - 28, width: 14, height: 54, rx: 7, fill: acc });
      return { front: tag('path', { d: arc, fill: 'none', stroke: g.color, 'stroke-width': 13, 'stroke-linecap': 'round' }) + cup(-1) + cup(1), top: a.top - 28 };
    },
  },
  {
    id: 'cap', slot: 'head', prompt: 'a baseball cap with the visor turned slightly to the side',
    draw: (ctx, a, g) => {
      const t = a.top; const b = band(ctx.face.y - ctx.face.h / 2, t); const half = a.crown + 6; const acc = g.accent ?? darken(g.color, 0.15);
      return {
        front: tag('path', { d: `M${n(a.cx - half)} ${n(b)}C${n(a.cx - half)} ${n(t - 16)} ${n(a.cx + half)} ${n(t - 16)} ${n(a.cx + half)} ${n(b)}Z`, fill: shade(ctx, 'g-cap', g.color) })
          + tag('ellipse', { cx: a.cx + half * 0.5, cy: b - 2, rx: half * 0.78, ry: 13, fill: shade(ctx, 'g-visor', acc) })
          + tag('circle', { cx: a.cx, cy: t - 6, r: 6, fill: acc }),
        top: t - 18,
      };
    },
  },
  {
    id: 'bow', slot: 'head', prompt: 'a big satin bow on one side of the head',
    draw: (ctx, a, g) => {
      const bx = a.cx + a.crown * 0.6; const by = a.top + 24; const fill = shade(ctx, 'g-bow', g.color);
      const wing = (s: -1 | 1) => tag('path', { d: `M${n(bx)} ${n(by)}Q${n(bx + s * 30)} ${n(by - 36)} ${n(bx + s * 42)} ${n(by - 10)}Q${n(bx + s * 44)} ${n(by + 22)} ${n(bx)} ${n(by)}Z`, fill });
      return { front: wing(-1) + wing(1) + tag('circle', { cx: bx, cy: by - 2, r: 10, fill: g.accent ?? darken(g.color, 0.2) }), top: by - 40 };
    },
  },
  {
    id: 'helmet', slot: 'head', prompt: 'a smooth astronaut helmet ring framing the face like a visor', accent: '#8b93ff',
    draw: (ctx, _a, g) => {
      const { x, y, w, h } = ctx.face;
      const r = { x: x - w / 2 - 10, y: y - h / 2 - 10, width: w + 20, height: h + 20, rx: (w + 20) * 0.44, ry: (h + 20) * 0.5 };
      return {
        front: tag('rect', { ...r, fill: 'none', stroke: g.color, 'stroke-width': 16 })
          + tag('rect', { ...r, fill: 'none', stroke: lighten(g.color, 0.6), 'stroke-width': 3, opacity: '0.8', transform: 'translate(-2 -3)' })
          + [-1, 1].map((s) => tag('rect', { x: x + s * (w / 2 + 12) - 10, y: y - 16, width: 20, height: 32, rx: 8, fill: g.accent ?? '#8b93ff' })).join(''),
      };
    },
  },
];
