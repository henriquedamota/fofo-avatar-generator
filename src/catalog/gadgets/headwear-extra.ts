import { darken, lighten } from '../../color.ts';
import { shade, shine } from '../../shade.ts';
import { capsule, n, starPath, tag } from '../../svg.ts';
import type { GadgetDef } from '../types.ts';

/** Headwear sits on the crown of the head and never covers the face. */
const band = (faceTop: number, top: number) => Math.min(faceTop - 8, top + 58);
const faceTop = (f: { y: number; h: number }) => f.y - f.h / 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** A rounded dome from the band line up over the head top; peaks near `t + 0.75·(-lift) + 0.25·(b - t)`. */
const dome = (cx: number, b: number, t: number, half: number, lift: number) =>
  `M${n(cx - half)} ${n(b)}C${n(cx - half)} ${n(t - lift)} ${n(cx + half)} ${n(t - lift)} ${n(cx + half)} ${n(b)}Z`;

/** Point on a quadratic Bézier. */
const qAt = (p0: [number, number], c: [number, number], p1: [number, number], u: number): [number, number] => [
  (1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * c[0] + u ** 2 * p1[0],
  (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * c[1] + u ** 2 * p1[1],
];

/** A five-petal flower of circles. */
const flower = (x: number, y: number, r: number, petal: string, center: string) =>
  [0, 1, 2, 3, 4].map((i) => {
    const ang = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return tag('circle', { cx: x + Math.cos(ang) * r, cy: y + Math.sin(ang) * r, r: r * 0.95, fill: petal });
  }).join('') + tag('circle', { cx: x, cy: y, r: r * 0.7, fill: center });

const LEAF = '#78b86a';

export const HEADWEAR_EXTRA_GADGETS: GadgetDef[] = [
  {
    id: 'party-hat', slot: 'head', prompt: 'a little cone party hat with polka dots and a fluffy pompom on the tip',
    draw: (ctx, a, g) => {
      const t = a.top; const w = clamp(a.crown * 0.6, 34, 50); const y0 = t + 18;
      const ax = a.cx + 12; const ay = y0 - 100;
      const acc = g.accent ?? lighten(g.color, 0.6);
      const d = `M${n(a.cx - w)} ${n(y0)}L${n(ax - 5)} ${n(ay + 8)}Q${n(ax)} ${n(ay)} ${n(ax + 5)} ${n(ay + 8)}L${n(a.cx + w)} ${n(y0)}Q${n(a.cx)} ${n(y0 + 12)} ${n(a.cx - w)} ${n(y0)}Z`;
      const lerp = (k: number, side: number) => [a.cx + side * w * (1 - k) + (ax - a.cx) * k, y0 + (ay - y0) * k] as const;
      const dots = ([[0.18, -0.45], [0.2, 0.5], [0.45, 0.05], [0.66, -0.3]] as const).map(([k, s]) => {
        const [x0, y] = lerp(k, -1); const [x1] = lerp(k, 1);
        return tag('circle', { cx: (x0 + x1) / 2 + s * (x1 - x0) / 2, cy: y, r: 8 - k * 4, fill: acc });
      }).join('');
      return {
        front: tag('path', { d, fill: shade(ctx, 'g-party-hat', g.color), stroke: g.color, 'stroke-width': 4, 'stroke-linejoin': 'round' })
          + dots
          + tag('path', { d: `M${n(a.cx - w - 4)} ${n(y0)}Q${n(a.cx)} ${n(y0 + 16)} ${n(a.cx + w + 4)} ${n(y0)}`, fill: 'none', stroke: acc, 'stroke-width': 9, 'stroke-linecap': 'round' })
          + tag('circle', { cx: ax, cy: ay - 4, r: 15, fill: shade(ctx, 'g-party-hat-pom', acc) }),
        top: ay - 20,
      };
    },
  },
  {
    id: 'propeller-cap', slot: 'head', prompt: 'a beanie cap with a little propeller on top', animation: 'spin', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const t = a.top; const b = band(faceTop(ctx.face), t); const half = a.crown + 6;
      const acc = g.accent ?? '#ffd166';
      const d = dome(a.cx, b, t, half, 16);
      const clip = ctx.once('g-propeller-cap-clip', (id) => tag('clipPath', { id }, tag('path', { d })));
      const hubY = t - 22;
      const blade = (s: -1 | 1, c: string) => tag('ellipse', { cx: a.cx + s * 27, cy: hubY, rx: 27, ry: 9, fill: c, transform: `rotate(${s * 10} ${n(a.cx)} ${n(hubY)})` });
      return {
        front: tag('path', { d, fill: shade(ctx, 'g-propeller-cap', g.color) })
          + [-1, 1].map((s) => tag('path', { d: `M${n(a.cx)} ${n(t - 10)}L${n(a.cx + s * half * 0.35)} ${n(b + 4)}L${n(a.cx + s * half * 0.8)} ${n(b + 4)}Z`, fill: acc, 'clip-path': clip })).join('')
          + tag('ellipse', { cx: a.cx, cy: b - 1, rx: half * 0.62, ry: 12, fill: shade(ctx, 'g-propeller-cap-visor', darken(g.color, 0.15)) })
          + capsule(a.cx, t + 4, a.cx, hubY, 4, { fill: darken(g.color, 0.3) })
          + tag('g', { class: 'anim-spin' },
            blade(-1, shade(ctx, 'g-propeller-cap-blade-a', acc)) + blade(1, shade(ctx, 'g-propeller-cap-blade-b', lighten(g.color, 0.25)))
            + tag('circle', { cx: a.cx, cy: hubY, r: 7, fill: darken(acc, 0.25) })),
        top: hubY - 16,
      };
    },
  },
  {
    id: 'chef-hat', slot: 'head', prompt: 'a puffy chef hat',
    draw: (ctx, a, g) => {
      const b = band(faceTop(ctx.face), a.top); const bw = clamp(a.crown * 0.78, 40, 66);
      const puff = shade(ctx, 'g-chef-hat', g.color);
      const by = b - 30; const r = bw * 0.58;
      return {
        front: tag('circle', { cx: a.cx - bw * 0.62, cy: by - r * 0.55, r, fill: puff })
          + tag('circle', { cx: a.cx + bw * 0.62, cy: by - r * 0.55, r, fill: puff })
          + tag('circle', { cx: a.cx, cy: by - r * 1.05, r: r * 1.12, fill: puff })
          + tag('rect', { x: a.cx - bw, y: by - r * 0.6, width: 2 * bw, height: r * 0.7, rx: r * 0.3, fill: puff })
          + tag('rect', { x: a.cx - bw, y: by, width: 2 * bw, height: 32, rx: 11, fill: shade(ctx, 'g-chef-hat-band', darken(g.color, 0.06)) })
          + [-0.5, 0, 0.5].map((k) => tag('rect', { x: a.cx + k * bw - 2, y: by + 6, width: 4, height: 20, rx: 2, fill: darken(g.color, 0.16), opacity: '0.6' })).join('')
          + shine(a.cx - bw * 0.2, by - r * 1.6, r * 0.35, r * 0.18, 0.4),
        top: by - r * 2.2,
      };
    },
  },
  {
    id: 'graduation-cap', slot: 'head', prompt: 'a square graduation cap with a tassel', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const t = a.top; const sw = clamp(a.crown * 0.7, 40, 60); const W = sw * 1.6; const by = t + 4;
      const acc = g.accent ?? '#ffd166';
      const board = (dy: number) => `M${n(a.cx - W)} ${n(by + dy)}L${n(a.cx)} ${n(by - 18 + dy)}L${n(a.cx + W)} ${n(by + dy)}L${n(a.cx)} ${n(by + 18 + dy)}Z`;
      const skull = `M${n(a.cx - sw)} ${n(by)}L${n(a.cx + sw)} ${n(by)}L${n(a.cx + sw)} ${n(t + 36)}Q${n(a.cx)} ${n(t + 50)} ${n(a.cx - sw)} ${n(t + 36)}Z`;
      const tx = a.cx + W * 0.72;
      return {
        front: tag('path', { d: skull, fill: shade(ctx, 'g-graduation-cap', darken(g.color, 0.1)), stroke: darken(g.color, 0.1), 'stroke-width': 6, 'stroke-linejoin': 'round' })
          + tag('path', { d: board(7), fill: darken(g.color, 0.3), stroke: darken(g.color, 0.3), 'stroke-width': 8, 'stroke-linejoin': 'round' })
          + tag('path', { d: board(0), fill: shade(ctx, 'g-graduation-cap-board', g.color), stroke: g.color, 'stroke-width': 8, 'stroke-linejoin': 'round' })
          + tag('path', { d: `M${n(a.cx)} ${n(by)}Q${n(tx - 6)} ${n(by - 2)} ${n(tx)} ${n(by + 6)}L${n(tx)} ${n(by + 30)}`, fill: 'none', stroke: acc, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
          + capsule(tx, by + 32, tx, by + 46, 7, { fill: shade(ctx, 'g-graduation-cap-tassel', acc) })
          + tag('circle', { cx: a.cx, cy: by, r: 6, fill: acc }),
        top: by - 26,
      };
    },
  },
  {
    id: 'flower-crown', slot: 'head', prompt: 'a crown of little flowers and leaves', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const hw = Math.max(a.crown, 44); const t = a.top;
      const center = g.accent ?? '#ffd166';
      const yAt = (k: number) => t + 16 + k * k * 22;
      const ks = [-0.86, -0.43, 0, 0.43, 0.86];
      const vine = `M${n(a.cx - hw * 0.98)} ${n(yAt(-0.98))}Q${n(a.cx)} ${n(t - 6)} ${n(a.cx + hw * 0.98)} ${n(yAt(0.98))}`;
      const leaves = [-0.64, -0.22, 0.22, 0.64].map((k, i) => {
        const x = a.cx + k * hw; const y = yAt(k) - 4;
        return tag('ellipse', { cx: x, cy: y, rx: 13, ry: 6.5, fill: LEAF, transform: `rotate(${i % 2 ? 30 : -30} ${n(x)} ${n(y)})` });
      }).join('');
      const petalA = shade(ctx, 'g-flower-crown', g.color); const petalB = shade(ctx, 'g-flower-crown-b', lighten(g.color, 0.45));
      const flowers = ks.map((k, i) => flower(a.cx + k * hw, yAt(k), i === 2 ? 11 : 9.5, i % 2 ? petalB : petalA, center)).join('');
      return {
        front: tag('path', { d: vine, fill: 'none', stroke: darken(LEAF, 0.15), 'stroke-width': 6, 'stroke-linecap': 'round' }) + leaves + flowers,
        top: t - 6,
      };
    },
  },
  {
    id: 'viking-helmet', slot: 'head', prompt: 'a round toy viking helmet with two soft rounded horns', accent: '#f3e6c8',
    draw: (ctx, a, g) => {
      const t = a.top; const b = band(faceTop(ctx.face), t); const half = a.crown + 8;
      const hornC = g.accent ?? '#f3e6c8';
      const horn = (s: -1 | 1) => {
        const p0: [number, number] = [a.cx + s * (half - 8), b - 26];
        const c: [number, number] = [a.cx + s * (half + 40), b - 22];
        const p1: [number, number] = [a.cx + s * (half + 22), t - 22];
        const m = qAt(p0, c, p1, 0.55); const cm: [number, number] = [p0[0] + (c[0] - p0[0]) * 0.55, p0[1] + (c[1] - p0[1]) * 0.55];
        const stroke = (d: string, w: number) => tag('path', { d, fill: 'none', stroke: hornC, 'stroke-width': w, 'stroke-linecap': 'round' });
        return stroke(`M${n(p0[0])} ${n(p0[1])}Q${n(c[0])} ${n(c[1])} ${n(p1[0])} ${n(p1[1])}`, 19)
          + stroke(`M${n(p0[0])} ${n(p0[1])}Q${n(cm[0])} ${n(cm[1])} ${n(m[0])} ${n(m[1])}`, 32)
          + tag('path', { d: `M${n(p0[0])} ${n(p0[1])}Q${n(c[0])} ${n(c[1])} ${n(p1[0])} ${n(p1[1])}`, fill: 'none', stroke: lighten(hornC, 0.5), 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.6', transform: `translate(${-s * 4} -3)` });
      };
      const rimY = b - 22;
      const rivets = [-0.7, -0.35, 0, 0.35, 0.7].map((k) => tag('circle', { cx: a.cx + k * half, cy: rimY + 11, r: 4, fill: lighten(g.color, 0.45) })).join('');
      return {
        front: horn(-1) + horn(1)
          + tag('path', { d: dome(a.cx, b, t, half, 24), fill: shade(ctx, 'g-viking-helmet', g.color) })
          + capsule(a.cx, t + 8, a.cx, rimY - 4, 6, { fill: darken(g.color, 0.15) })
          + tag('rect', { x: a.cx - half - 3, y: rimY, width: 2 * half + 6, height: 24, rx: 12, fill: shade(ctx, 'g-viking-helmet-rim', darken(g.color, 0.2)) })
          + rivets + shine(a.cx - half * 0.45, t + 18, 12, 6, 0.45),
        top: t - 34,
      };
    },
  },
  {
    id: 'knight-helmet-open', slot: 'head', prompt: 'a rounded open-face toy knight helmet with a soft plume', accent: '#ff7a7a',
    draw: (ctx, a, g) => {
      const f = ctx.face;
      const L = f.x - f.w / 2 - 6; const R = f.x + f.w / 2 + 6; const Ti = faceTop(f) - 6;
      const th = 24; const OL = L - th; const OR = R + th;
      const To = Math.max(Math.min(a.top - 10, Ti - 42), Ti - 84); const Yb = f.y + f.h * 0.32;
      const ro = Math.min((OR - OL) / 2, Yb - To - 12); const ri = Math.min(f.h * 0.45, f.w * 0.3);
      const d = `M${n(OL)} ${n(Yb)}L${n(OL)} ${n(To + ro)}Q${n(OL)} ${n(To)} ${n(OL + ro)} ${n(To)}L${n(OR - ro)} ${n(To)}Q${n(OR)} ${n(To)} ${n(OR)} ${n(To + ro)}`
        + `L${n(OR)} ${n(Yb)}A${n(th / 2)} ${n(th / 2)} 0 0 1 ${n(R)} ${n(Yb)}L${n(R)} ${n(Ti + ri)}Q${n(R)} ${n(Ti)} ${n(R - ri)} ${n(Ti)}`
        + `L${n(L + ri)} ${n(Ti)}Q${n(L)} ${n(Ti)} ${n(L)} ${n(Ti + ri)}L${n(L)} ${n(Yb)}A${n(th / 2)} ${n(th / 2)} 0 0 1 ${n(OL)} ${n(Yb)}Z`;
      const plume = g.accent ?? '#ff7a7a'; const pf = shade(ctx, 'g-knight-helmet-open-plume', plume);
      const cx = (OL + OR) / 2;
      const rivets = [-1, 1].map((s) => tag('circle', { cx: cx + s * ((OR - OL) / 2 - th / 2), cy: Ti + 10, r: 4.5, fill: lighten(g.color, 0.5) })).join('');
      return {
        front: tag('ellipse', { cx: cx + 18, cy: To - 6, rx: 24, ry: 13, fill: pf, transform: `rotate(-24 ${n(cx + 18)} ${n(To - 6)})` })
          + tag('ellipse', { cx: cx + 2, cy: To - 14, rx: 20, ry: 14, fill: pf, transform: `rotate(-12 ${n(cx + 2)} ${n(To - 14)})` })
          + tag('path', { d, fill: shade(ctx, 'g-knight-helmet-open', g.color), stroke: darken(g.color, 0.12), 'stroke-width': 2 })
          + capsule(cx, To + 8, cx, Ti - 12, 6, { fill: darken(g.color, 0.14) })
          + rivets + shine(OL + (OR - OL) * 0.27, To + 22, 14, 7, 0.5),
        top: To - 30,
      };
    },
  },
  {
    id: 'winter-hat', slot: 'head', prompt: 'a knitted winter hat with earflaps, a fuzzy trim and a pompom',
    draw: (ctx, a, g) => {
      const t = a.top; const f = ctx.face; const b = band(faceTop(f), t); const half = a.crown + 6;
      const acc = g.accent ?? lighten(g.color, 0.7);
      // Earflaps hang from the hat's rim; when they reach the face rows they step out beside it.
      const fb = b + 44; const fx = fb > faceTop(f) ? Math.max(half - 10, f.w / 2 + 22) : half - 10;
      const flapFill = shade(ctx, 'g-winter-hat-flap', darken(g.color, 0.06));
      const flap = (s: -1 | 1) => capsule(a.cx + s * fx, b - 8, a.cx + s * fx, fb, 18, { fill: flapFill })
        + tag('circle', { cx: a.cx + s * fx, cy: fb + 22, r: 10, fill: acc });
      return {
        front: flap(-1) + flap(1)
          + tag('path', { d: dome(a.cx, b, t, half, 22), fill: shade(ctx, 'g-winter-hat', g.color) })
          + [-0.5, 0, 0.5].map((k) => tag('path', { d: `M${n(a.cx + k * half * 0.9)} ${n(b - 24)}Q${n(a.cx + k * half * 0.5)} ${n(t + 6)} ${n(a.cx + k * half * 0.2)} ${n(t + 4)}`, fill: 'none', stroke: darken(g.color, 0.15), 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.45' })).join('')
          + tag('rect', { x: a.cx - half - 5, y: b - 24, width: 2 * half + 10, height: 28, rx: 14, fill: shade(ctx, 'g-winter-hat-trim', acc) })
          + tag('circle', { cx: a.cx, cy: t - 16, r: 22, fill: shade(ctx, 'g-winter-hat-pom', acc) }),
        top: t - 40,
      };
    },
  },
  {
    id: 'headband', slot: 'head', prompt: 'a soft headband with a little star on one side', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const t = a.top; const yE = t + 46;
      const hw = Math.max(36, Math.min(a.crown + 4, a.halfWidthAt(yE) - 8));
      const p0: [number, number] = [a.cx - hw, yE]; const p1: [number, number] = [a.cx + hw, yE];
      const c: [number, number] = [a.cx, 2 * (t + 9) - yE];
      const d = `M${n(p0[0])} ${n(p0[1])}Q${n(c[0])} ${n(c[1])} ${n(p1[0])} ${n(p1[1])}`;
      const [sx, sy] = qAt(p0, c, p1, 0.74);
      const acc = g.accent ?? '#ffd166';
      return {
        front: tag('path', { d, fill: 'none', stroke: darken(g.color, 0.12), 'stroke-width': 16, 'stroke-linecap': 'round', transform: 'translate(0 2)' })
          + tag('path', { d, fill: 'none', stroke: g.color, 'stroke-width': 14, 'stroke-linecap': 'round' })
          + tag('path', { d, fill: 'none', stroke: lighten(g.color, 0.45), 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '0.7', transform: 'translate(0 -3)' })
          + tag('path', { d: starPath(sx, sy - 2, 21, 0.52), fill: shade(ctx, 'g-headband-star', acc), stroke: acc, 'stroke-width': 6, 'stroke-linejoin': 'round' }),
        top: Math.min(t, sy - 28),
      };
    },
  },
  {
    id: 'witch-hat', slot: 'head', prompt: 'a wide-brimmed witch hat with a bent tip and a buckled band', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const t = a.top; const w = clamp(a.crown * 0.62, 40, 56); const yB = t + 32; const cx = a.cx;
      const acc = g.accent ?? '#ffd166';
      const d = `M${n(cx - w)} ${n(yB)}C${n(cx - w * 0.72)} ${n(t - 24)} ${n(cx - 18)} ${n(t - 64)} ${n(cx + 2)} ${n(t - 86)}`
        + `Q${n(cx + 28)} ${n(t - 102)} ${n(cx + 50)} ${n(t - 78)}Q${n(cx + 30)} ${n(t - 82)} ${n(cx + 18)} ${n(t - 70)}`
        + `C${n(cx + w * 0.5)} ${n(t - 36)} ${n(cx + w * 0.82)} ${n(t - 8)} ${n(cx + w)} ${n(yB)}Z`;
      const bandY = yB - 26; const bw = w * 0.93;
      return {
        front: tag('ellipse', { cx, cy: yB + 2, rx: Math.max(a.crown * 1.3, 74), ry: 17, fill: shade(ctx, 'g-witch-hat-brim', darken(g.color, 0.1)) })
          + tag('path', { d, fill: shade(ctx, 'g-witch-hat', g.color), stroke: g.color, 'stroke-width': 8, 'stroke-linejoin': 'round' })
          + tag('circle', { cx: cx + 50, cy: t - 79, r: 7, fill: g.color })
          + tag('rect', { x: cx - bw, y: bandY, width: 2 * bw, height: 18, rx: 7, fill: darken(g.color, 0.35) })
          + tag('rect', { x: cx - 11, y: bandY - 3, width: 22, height: 24, rx: 6, fill: 'none', stroke: acc, 'stroke-width': 5 }),
        top: t - 104,
      };
    },
  },
];
