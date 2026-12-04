import { darken, lighten } from '../../color.ts';
import type { RenderContext } from '../../context.ts';
import { blur, shade, shine } from '../../shade.ts';
import { capsule, n, starPath, tag } from '../../svg.ts';
import type { Anchors, GadgetDef } from '../types.ts';

/** Eye centers as src/face.ts draws them; `k` scales sizes from a 150-wide face. */
function eyeLine(ctx: RenderContext) {
  const { x, y, w, h } = ctx.face;
  const f = ctx.spec.face;
  const big = f.eyes === 'big';
  return {
    x, w, h, k: w / 150,
    y: y + h * (f.style === 'visor' ? 0 : 0.02),
    dx: w * (big ? 0.24 : 0.215),
    /** Lowest a face gadget may reach before it touches the mouth. */
    floor: y + h * 0.14,
  };
}

/** Half width for things worn around the neck: hugs the body but stays near the face. */
const neckHalf = (ctx: RenderContext, a: Anchors, y: number, cap = 0.62) =>
  Math.max(32, Math.min((a.halfWidthAt(y) || a.shoulderHalf) - 8, ctx.face.w * cap));

/** Widest half width of the body between two heights. */
function widestBetween(a: Anchors, y0: number, y1: number): number {
  let w = 0;
  for (let y = y0; y <= y1; y += 8) w = Math.max(w, a.halfWidthAt(y));
  return w || a.shoulderHalf;
}

const glint = (x: number, y: number, r: number, sw: number) =>
  tag('path', { d: `M${n(x - r * 0.62)} ${n(y + r * 0.05)}Q${n(x - r * 0.55)} ${n(y - r * 0.55)} ${n(x + r * 0.02)} ${n(y - r * 0.64)}`, fill: 'none', stroke: '#fff', 'stroke-width': sw, 'stroke-linecap': 'round', opacity: '0.75' });

/** Glasses, goggles and visors over the eyes, plus things worn at the neck, on the back and beside the body. */
export const ACCESSORY_GADGETS: GadgetDef[] = [
  // ── face ────────────────────────────────────────────────────────────────
  {
    id: 'glasses', slot: 'face', prompt: 'round glasses with thick soft rims',
    draw: (ctx, _a, g) => {
      const e = eyeLine(ctx); const r = 21 * e.k; const sw = 6 * e.k;
      const cy = Math.min(e.y, e.floor - r);
      const lens = (s: -1 | 1) => {
        const lx = e.x + s * e.dx;
        return tag('circle', { cx: lx, cy, r, fill: lighten(g.color, 0.85), opacity: '0.22' })
          + tag('circle', { cx: lx, cy, r, fill: 'none', stroke: g.color, 'stroke-width': sw })
          + glint(lx, cy, r * 0.78, 2.6 * e.k)
          + capsule(lx + s * r, cy - r * 0.25, lx + s * (r + 10 * e.k), cy - r * 0.38, 3.2 * e.k, { fill: g.color });
      };
      const bridge = `M${n(e.x - e.dx + r)} ${n(cy - 2 * e.k)}Q${n(e.x)} ${n(cy - 12 * e.k)} ${n(e.x + e.dx - r)} ${n(cy - 2 * e.k)}`;
      return { front: lens(-1) + lens(1) + tag('path', { d: bridge, fill: 'none', stroke: g.color, 'stroke-width': sw * 0.85, 'stroke-linecap': 'round' }) };
    },
  },
  {
    id: 'sunglasses', slot: 'face', prompt: 'chunky rounded sunglasses with dark lenses',
    draw: (ctx, _a, g) => {
      const e = eyeLine(ctx); const lw = 26 * e.k; const lh = 21 * e.k;
      const cy = Math.min(e.y - 1 * e.k, e.floor - lh);
      const tint = shade(ctx, 'g-sunglasses-lens', darken(g.accent ?? g.color, 0.62), 0.9);
      const lens = (s: -1 | 1) => {
        const lx = e.x + s * e.dx;
        return tag('rect', { x: lx - lw, y: cy - lh, width: 2 * lw, height: 2 * lh, rx: lh * 0.95, fill: tint, stroke: g.color, 'stroke-width': 5.5 * e.k })
          + tag('path', { d: `M${n(lx - lw * 0.55)} ${n(cy + lh * 0.25)}L${n(lx - lw * 0.05)} ${n(cy - lh * 0.55)}`, stroke: '#fff', 'stroke-width': 4 * e.k, 'stroke-linecap': 'round', opacity: '0.5' })
          + capsule(lx + s * lw, cy - lh * 0.45, lx + s * (lw + 9 * e.k), cy - lh * 0.55, 3.4 * e.k, { fill: g.color });
      };
      return { front: lens(-1) + lens(1) + capsule(e.x - e.dx + lw, cy - lh * 0.4, e.x + e.dx - lw, cy - lh * 0.4, 3.6 * e.k, { fill: g.color }) };
    },
  },
  {
    id: 'monocle', slot: 'face', prompt: 'a round monocle over one eye with a short dangling chain', accent: '#e8b04a',
    draw: (ctx, a, g) => {
      const e = eyeLine(ctx); const r = 22 * e.k; const rim = g.accent ?? g.color;
      const lx = e.x + e.dx; const cy = Math.min(e.y, e.floor - r);
      const ex = lx + r * 0.45; const ey = cy + r * 0.9;
      const endX = Math.min(lx + r + 10 * e.k, e.x + (a.halfWidthAt(a.chin) || e.w / 2) - 6);
      const chain = `M${n(ex)} ${n(ey)}Q${n(ex + 18 * e.k)} ${n(a.chin + 6)} ${n(endX)} ${n(a.chin + 24)}`;
      return {
        front: tag('path', { d: chain, fill: 'none', stroke: darken(rim, 0.1), 'stroke-width': 5.5 * e.k, 'stroke-linecap': 'round', 'stroke-dasharray': `${n(0.1)} ${n(8 * e.k)}` })
          + tag('circle', { cx: endX, cy: a.chin + 24, r: 4.5 * e.k, fill: shade(ctx, 'g-monocle-rim', rim, 1.2) })
          + tag('circle', { cx: lx, cy, r, fill: lighten(rim, 0.9), opacity: '0.15' })
          + tag('circle', { cx: lx, cy, r, fill: 'none', stroke: rim, 'stroke-width': 6.5 * e.k })
          + tag('circle', { cx: lx, cy, r: r + 2.4 * e.k, fill: 'none', stroke: lighten(rim, 0.45), 'stroke-width': 1.6 * e.k, opacity: '0.8' })
          + glint(lx, cy, r * 0.78, 2.6 * e.k),
      };
    },
  },
  {
    id: 'goggles', slot: 'face', prompt: 'chunky aviator goggles with a wide strap and riveted round lenses', accent: '#c98b4a',
    draw: (ctx, a, g) => {
      const e = eyeLine(ctx); const r = 20 * e.k; const cy = Math.min(e.y, e.floor - r * 0.9);
      const rim = g.accent ?? lighten(g.color, 0.4); const rimFill = shade(ctx, 'g-goggles-rim', rim, 1.2);
      const w = Math.max(a.shoulderHalf, a.bottomHalf, ctx.face.w) + 40;
      const strap = tag('rect', { x: e.x - w, y: cy - 11 * e.k, width: 2 * w, height: 22 * e.k, fill: shade(ctx, 'g-goggles-strap', g.color, 0.8) })
        + tag('rect', { x: e.x - w, y: cy - 2 * e.k, width: 2 * w, height: 3 * e.k, fill: darken(g.color, 0.25), opacity: '0.5' });
      const cup = (s: -1 | 1) => {
        const lx = e.x + s * e.dx;
        const rivets = [0.25, 0.75, 1.25, 1.75].map((t) => {
          const ang = Math.PI * t;
          return tag('circle', { cx: lx + Math.cos(ang) * (r + 4.5 * e.k), cy: cy + Math.sin(ang) * (r + 4.5 * e.k), r: 2.2 * e.k, fill: lighten(rim, 0.55) });
        }).join('');
        return tag('circle', { cx: lx, cy, r: r + 4 * e.k, fill: 'none', stroke: rimFill, 'stroke-width': 9 * e.k })
          + tag('circle', { cx: lx, cy, r, fill: lighten(rim, 0.9), opacity: '0.2' })
          + tag('circle', { cx: lx, cy, r, fill: 'none', stroke: darken(rim, 0.25), 'stroke-width': 2 * e.k, opacity: '0.6' })
          + rivets + glint(lx, cy, r * 0.8, 2.8 * e.k);
      };
      return {
        clipped: strap,
        front: capsule(e.x - e.dx + r, cy, e.x + e.dx - r, cy, 6 * e.k, { fill: rimFill }) + cup(-1) + cup(1),
      };
    },
  },
  {
    id: 'vr-visor', slot: 'face', prompt: 'a chunky rounded virtual reality visor with a glossy front panel', accent: '#7cc3f0',
    draw: (ctx, a, g) => {
      const e = eyeLine(ctx); const hw = e.dx + 30 * e.k; const hh = 22 * e.k;
      const cy = Math.min(e.y - 2 * e.k, e.floor - hh);
      const acc = g.accent ?? '#7cc3f0';
      const w = Math.max(a.shoulderHalf, a.bottomHalf, ctx.face.w) + 40;
      const panel = ctx.once('g-vr-visor-glass', (id) => tag('linearGradient', { id, x1: '0', y1: '0', x2: '0', y2: '1' },
        tag('stop', { offset: '0', 'stop-color': lighten(acc, 0.35) }) + tag('stop', { offset: '1', 'stop-color': darken(acc, 0.45) })));
      return {
        clipped: tag('rect', { x: e.x - w, y: cy - 8 * e.k, width: 2 * w, height: 16 * e.k, fill: shade(ctx, 'g-vr-visor-strap', darken(g.color, 0.2), 0.8) }),
        front: tag('rect', { x: e.x - hw, y: cy - hh, width: 2 * hw, height: 2 * hh, rx: hh * 0.9, fill: shade(ctx, 'g-vr-visor', g.color, 1.1) })
          + tag('rect', { x: e.x - hw + 7 * e.k, y: cy - hh + 6 * e.k, width: 2 * hw - 14 * e.k, height: 2 * hh - 12 * e.k, rx: hh * 0.62, fill: panel })
          + [-1, 1].map((s) => tag('ellipse', { cx: e.x + s * e.dx, cy, rx: 10 * e.k, ry: 7 * e.k, fill: lighten(acc, 0.7), opacity: '0.75', filter: blur(ctx, 2) })).join('')
          + tag('path', { d: `M${n(e.x - hw + 16 * e.k)} ${n(cy - hh + 12 * e.k)}L${n(e.x - hw + 46 * e.k)} ${n(cy - hh + 12 * e.k)}`, stroke: '#fff', 'stroke-width': 4 * e.k, 'stroke-linecap': 'round', opacity: '0.6' }),
      };
    },
  },

  // ── neck ────────────────────────────────────────────────────────────────
  {
    id: 'bowtie', slot: 'neck', prompt: 'a plump bow tie',
    draw: (ctx, a, g) => {
      const k = Math.min(1.2, Math.max(0.75, ctx.face.w / 160)); const x = a.cx; const y = a.chin + 8 * k;
      const fill = shade(ctx, 'g-bowtie', g.color, 1.1);
      const wing = (s: -1 | 1) => tag('path', {
        d: `M${n(x)} ${n(y - 6 * k)}C${n(x + s * 18 * k)} ${n(y - 26 * k)} ${n(x + s * 42 * k)} ${n(y - 30 * k)} ${n(x + s * 44 * k)} ${n(y - 6 * k)}`
          + `L${n(x + s * 44 * k)} ${n(y + 6 * k)}C${n(x + s * 42 * k)} ${n(y + 30 * k)} ${n(x + s * 18 * k)} ${n(y + 26 * k)} ${n(x)} ${n(y + 6 * k)}Z`,
        fill,
      }) + tag('path', { d: `M${n(x + s * 14 * k)} ${n(y - 7 * k)}Q${n(x + s * 26 * k)} ${n(y)} ${n(x + s * 14 * k)} ${n(y + 7 * k)}`, fill: 'none', stroke: darken(g.color, 0.25), 'stroke-width': 3 * k, 'stroke-linecap': 'round', opacity: '0.6' });
      return {
        front: wing(-1) + wing(1)
          + tag('rect', { x: x - 11 * k, y: y - 12 * k, width: 22 * k, height: 24 * k, rx: 9 * k, fill: shade(ctx, 'g-bowtie-knot', g.accent ?? darken(g.color, 0.15), 1.1) })
          + shine(x - 26 * k, y - 10 * k, 7 * k, 3.5 * k),
      };
    },
  },
  {
    id: 'tie', slot: 'neck', prompt: 'a short chunky necktie with a few diagonal stripes',
    draw: (ctx, a, g) => {
      const k = Math.min(1.25, Math.max(0.8, ctx.face.w / 150)); const x = a.cx; const y0 = a.chin + 2;
      const len = Math.max(68, Math.min(110 * k, a.bottom - y0 - 24));
      const acc = g.accent ?? lighten(g.color, 0.5);
      const fill = shade(ctx, 'g-tie', g.color, 1.1);
      const ky = y0 + 20 * k;
      const blade = `M${n(x - 12 * k)} ${n(ky)}L${n(x - 21 * k)} ${n(y0 + len - 16 * k)}Q${n(x)} ${n(y0 + len + 14 * k)} ${n(x + 21 * k)} ${n(y0 + len - 16 * k)}L${n(x + 12 * k)} ${n(ky)}Z`;
      const clip = ctx.once('g-tie-clip', (id) => tag('clipPath', { id }, tag('path', { d: blade })));
      const stripes = [0.32, 0.6, 0.88].map((t) => {
        const sy = ky + (y0 + len - ky) * t;
        return tag('path', { d: `M${n(x - 30 * k)} ${n(sy)}L${n(x + 30 * k)} ${n(sy - 22 * k)}`, stroke: acc, 'stroke-width': 6 * k, opacity: '0.9' });
      }).join('');
      return {
        front: tag('path', { d: blade, fill })
          + tag('g', { 'clip-path': clip }, stripes)
          + tag('path', { d: `M${n(x - 16 * k)} ${n(y0)}L${n(x + 16 * k)} ${n(y0)}L${n(x + 11 * k)} ${n(ky + 2 * k)}L${n(x - 11 * k)} ${n(ky + 2 * k)}Z`, fill: shade(ctx, 'g-tie-knot', darken(g.color, 0.1), 1.1), stroke: darken(g.color, 0.1), 'stroke-width': 5 * k, 'stroke-linejoin': 'round' }),
      };
    },
  },
  {
    id: 'medal', slot: 'neck', prompt: 'a big round medal on a ribbon with a star embossed on it', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const k = Math.min(1.25, Math.max(0.8, ctx.face.w / 150)); const x = a.cx;
      const hw = neckHalf(ctx, a, a.chin + 6, 0.42);
      const r = 22 * k; const my = a.chin + r + 8 * k;
      const gold = g.accent ?? '#ffd166';
      const ribbon = shade(ctx, 'g-medal-ribbon', g.color, 0.9);
      const strap = (s: -1 | 1) => tag('path', { d: `M${n(x + s * hw)} ${n(a.chin - 6)}L${n(x + s * (hw - 18 * k))} ${n(a.chin - 10)}L${n(x + s * 4 * k)} ${n(my - r * 0.6)}L${n(x + s * 20 * k)} ${n(my - r * 0.5)}Z`, fill: ribbon, 'stroke-linejoin': 'round' });
      return {
        front: strap(-1) + strap(1)
          + tag('circle', { cx: x, cy: my, r: r + 3 * k, fill: darken(gold, 0.25) })
          + tag('circle', { cx: x, cy: my, r, fill: shade(ctx, 'g-medal', gold, 1.3) })
          + tag('circle', { cx: x, cy: my, r: r * 0.72, fill: 'none', stroke: lighten(gold, 0.4), 'stroke-width': 2.5 * k })
          + tag('path', { d: starPath(x, my, r * 0.48, 0.5), fill: lighten(gold, 0.3), stroke: lighten(gold, 0.3), 'stroke-width': 3 * k, 'stroke-linejoin': 'round' })
          + shine(x - r * 0.45, my - r * 0.45, 6 * k, 3 * k),
      };
    },
  },
  {
    id: 'necklace', slot: 'neck', prompt: 'a necklace of big round pearls', accent: '#f8f6f0',
    draw: (ctx, a, g) => {
      const k = Math.min(1.25, Math.max(0.8, ctx.face.w / 150)); const x = a.cx; const y = a.chin - 2;
      const hw = neckHalf(ctx, a, y + 10, 0.56); const sag = 22 * k; const r = 10 * k;
      const count = Math.max(7, Math.round((2 * hw) / (r * 2.1)) | 1);
      const pearl = shade(ctx, 'g-necklace', g.color, 1.3);
      const beads = Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1);
        const bx = x - hw + 2 * hw * t; const by = y + sag * (1 - (2 * t - 1) ** 2) - 4 * k * Math.abs(2 * t - 1);
        const mid = i === (count - 1) / 2;
        return tag('circle', { cx: bx, cy: by + (mid ? 4 * k : 0), r: mid ? r * 1.45 : r, fill: mid ? shade(ctx, 'g-necklace-drop', g.accent ?? lighten(g.color, 0.6), 1.3) : pearl })
          + tag('circle', { cx: bx - r * 0.35, cy: by - r * 0.35 + (mid ? 2 * k : 0), r: r * 0.28, fill: '#fff', opacity: '0.75' });
      }).join('');
      return { front: beads };
    },
  },
  {
    id: 'bell-collar', slot: 'neck', prompt: 'a soft collar with a round jingle bell', accent: '#ffd166',
    draw: (ctx, a, g) => {
      const k = Math.min(1.25, Math.max(0.8, ctx.face.w / 150)); const x = a.cx; const y = a.chin + 2;
      const w = Math.max(a.shoulderHalf, a.bottomHalf) + 40;
      const gold = g.accent ?? '#ffd166'; const r = 16 * k; const by = y + 18 * k + r * 0.8;
      const band = `M${n(x - w)} ${n(y - 6)}Q${n(x)} ${n(y + 34 * k)} ${n(x + w)} ${n(y - 6)}`;
      const bandY = y - 6 + (y + 34 * k - (y - 6)) / 2;
      return {
        clipped: tag('path', { d: band, fill: 'none', stroke: g.color, 'stroke-width': 18 * k })
          + tag('path', { d: band, fill: 'none', stroke: lighten(g.color, 0.35), 'stroke-width': 3 * k, opacity: '0.6', transform: `translate(0 ${n(-5 * k)})` }),
        front: tag('rect', { x: x - 6 * k, y: bandY - 2 * k, width: 12 * k, height: 14 * k, rx: 5 * k, fill: darken(gold, 0.2) })
          + tag('circle', { cx: x, cy: by, r, fill: shade(ctx, 'g-bell-collar', gold, 1.3) })
          + tag('path', { d: `M${n(x - r * 0.95)} ${n(by - 2 * k)}Q${n(x)} ${n(by + 4 * k)} ${n(x + r * 0.95)} ${n(by - 2 * k)}`, fill: 'none', stroke: darken(gold, 0.3), 'stroke-width': 2.4 * k, opacity: '0.7' })
          + capsule(x, by + r * 0.3, x, by + r * 0.62, 2.6 * k, { fill: darken(gold, 0.5) })
          + tag('circle', { cx: x, cy: by + r * 0.3, r: 3.6 * k, fill: darken(gold, 0.5) })
          + shine(x - r * 0.4, by - r * 0.45, 5 * k, 2.6 * k),
      };
    },
  },

  // ── back ────────────────────────────────────────────────────────────────
  {
    id: 'backpack', slot: 'back', prompt: 'a small rounded backpack worn on the back with straps over the shoulders',
    draw: (ctx, a, g) => {
      const y0 = Math.max(a.top + 30, a.chin - 60); const y1 = Math.min(a.bottom - 12, a.chin + 150);
      const side = widestBetween(a, y0, y1) + 28;
      const acc = g.accent ?? darken(g.color, 0.18);
      const fill = shade(ctx, 'g-backpack', g.color, 1);
      const sx = Math.max(30, Math.min(a.shoulderHalf * 0.55, ctx.face.w * 0.42));
      const strapEnd = Math.min(a.bottom - 30, a.chin + 120);
      const strap = (s: -1 | 1) => capsule(a.cx + s * sx, a.chin - 20, a.cx + s * (sx + 4), strapEnd, 10, { fill: shade(ctx, 'g-backpack-strap', acc, 0.9) })
        + tag('rect', { x: a.cx + s * (sx + 2) - 12, y: a.chin + 46, width: 24, height: 14, rx: 5, fill: 'none', stroke: lighten(acc, 0.5), 'stroke-width': 3.5 });
      return {
        back: capsule(a.cx, y0 - 8, a.cx, y0 - 20, 24, { fill: 'none', stroke: acc, 'stroke-width': 8 })
          + tag('rect', { x: a.cx - side, y: y0, width: 2 * side, height: y1 - y0, rx: 40, fill })
          + [-1, 1].map((s) => tag('rect', { x: a.cx + s * (side - 6) - 18, y: y0 + (y1 - y0) * 0.42, width: 36, height: (y1 - y0) * 0.44, rx: 16, fill: shade(ctx, 'g-backpack-pocket', darken(g.color, 0.14), 1) })
            + tag('rect', { x: a.cx + s * (side - 6) - 18, y: y0 + (y1 - y0) * 0.42, width: 36, height: 12, rx: 6, fill: darken(g.color, 0.28), opacity: '0.7' })).join(''),
        clipped: strap(-1) + strap(1),
      };
    },
  },
  {
    id: 'jetpack', slot: 'back', prompt: 'a little jetpack with two rounded tanks and small exhaust flames', animation: 'flicker', accent: '#ffb53d',
    draw: (ctx, a, g) => {
      const r = 24; const t1 = Math.min(a.chin + 70, a.bottom - 40); const t0 = Math.max(a.top + r, t1 - 110);
      const side = widestBetween(a, t0, t1 + 70) - 4;
      const flame = g.accent ?? '#ffb53d';
      const tank = shade(ctx, 'g-jetpack', g.color, 1.2);
      const tube = (s: -1 | 1) => {
        const x = a.cx + s * side;
        return capsule(x, t0, x, t1, r, { fill: tank })
          + tag('rect', { x: x - r - 2, y: t0 + 18, width: 2 * r + 4, height: 10, rx: 5, fill: darken(g.color, 0.25) })
          + tag('path', { d: `M${n(x - 13)} ${n(t1 + r - 4)}L${n(x - 17)} ${n(t1 + r + 16)}L${n(x + 17)} ${n(t1 + r + 16)}L${n(x + 13)} ${n(t1 + r - 4)}Z`, fill: '#5f6470', stroke: '#5f6470', 'stroke-width': 6, 'stroke-linejoin': 'round' })
          + tag('g', { class: 'anim-flicker' },
            tag('path', { d: `M${n(x - 15)} ${n(t1 + r + 22)}Q${n(x - 18)} ${n(t1 + r + 54)} ${n(x)} ${n(t1 + r + 72)}Q${n(x + 18)} ${n(t1 + r + 54)} ${n(x + 15)} ${n(t1 + r + 22)}Z`, fill: flame, filter: blur(ctx, 1.5) })
            + tag('path', { d: `M${n(x - 7)} ${n(t1 + r + 22)}Q${n(x - 7)} ${n(t1 + r + 38)} ${n(x)} ${n(t1 + r + 48)}Q${n(x + 7)} ${n(t1 + r + 38)} ${n(x + 7)} ${n(t1 + r + 22)}Z`, fill: '#fff6d6' }))
          + shine(x - r * 0.4, t0 + 2, 6, 14);
      };
      const sx = Math.max(30, Math.min(a.shoulderHalf * 0.55, ctx.face.w * 0.42));
      return {
        back: tube(-1) + tube(1),
        clipped: [-1, 1].map((s) => capsule(a.cx + s * sx, a.chin - 20, a.cx + s * (sx + 4), Math.min(a.bottom - 30, a.chin + 110), 8, { fill: darken(g.color, 0.2) })).join(''),
      };
    },
  },
  {
    id: 'fairy-wings', slot: 'back', prompt: 'a pair of small translucent fairy wings', animation: 'sway',
    draw: (ctx, a, g) => {
      const y = a.chin - 6; const side = Math.max(20, (a.halfWidthAt(y) || a.shoulderHalf) - 36);
      const fill = lighten(g.color, 0.55); const edge = g.accent ?? g.color;
      const wing = (s: -1 | 1) => {
        const x = a.cx + s * side;
        const upper = `M${n(x)} ${n(y)}C${n(x + s * 30)} ${n(y - 120)} ${n(x + s * 150)} ${n(y - 130)} ${n(x + s * 140)} ${n(y - 60)}C${n(x + s * 134)} ${n(y - 20)} ${n(x + s * 70)} ${n(y + 6)} ${n(x)} ${n(y)}Z`;
        const lower = `M${n(x)} ${n(y + 6)}C${n(x + s * 70)} ${n(y + 4)} ${n(x + s * 116)} ${n(y + 40)} ${n(x + s * 96)} ${n(y + 80)}C${n(x + s * 78)} ${n(y + 112)} ${n(x + s * 30)} ${n(y + 70)} ${n(x)} ${n(y + 6)}Z`;
        const vein = `M${n(x)} ${n(y)}Q${n(x + s * 60)} ${n(y - 60)} ${n(x + s * 116)} ${n(y - 76)}M${n(x)} ${n(y + 6)}Q${n(x + s * 46)} ${n(y + 30)} ${n(x + s * 82)} ${n(y + 70)}`;
        return tag('g', { class: 'anim-sway', style: `transform-origin:${s < 0 ? '100%' : '0%'} 60%` },
          tag('path', { d: upper, fill, opacity: '0.6', stroke: edge, 'stroke-width': 4, 'stroke-linejoin': 'round' })
          + tag('path', { d: lower, fill, opacity: '0.6', stroke: edge, 'stroke-width': 4, 'stroke-linejoin': 'round' })
          + tag('path', { d: vein, fill: 'none', stroke: edge, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: '0.6' })
          + tag('ellipse', { cx: x + s * 92, cy: y - 78, rx: 16, ry: 8, fill: '#fff', opacity: '0.55', transform: `rotate(${s * -30} ${n(x + s * 92)} ${n(y - 78)})` }));
      };
      return { back: wing(-1) + wing(1), top: y - 124 };
    },
  },

  // ── side ────────────────────────────────────────────────────────────────
  {
    id: 'balloon', slot: 'side', prompt: 'a round party balloon on a string floating beside it', animation: 'bob',
    draw: (ctx, a, g) => {
      const r = 42; const sy = a.chin + 40;
      const side = a.halfWidthAt(sy) || a.shoulderHalf;
      const sx = a.cx + side - 4;
      const bx = Math.min(496 - r * 1.1, sx + 66); const by = Math.max(r * 1.1 + 22, Math.min(a.top + 16, a.chin - 80));
      const knotY = by + r * 1.12;
      const body = `M${n(bx)} ${n(knotY)}C${n(bx - r * 1.45)} ${n(by + r * 0.5)} ${n(bx - r * 1.1)} ${n(by - r * 1.12)} ${n(bx)} ${n(by - r * 1.1)}`
        + `C${n(bx + r * 1.1)} ${n(by - r * 1.12)} ${n(bx + r * 1.45)} ${n(by + r * 0.5)} ${n(bx)} ${n(knotY)}Z`;
      return {
        front: tag('path', { d: `M${n(sx)} ${n(sy)}C${n(sx + 30)} ${n(sy - 20)} ${n(bx - 26)} ${n(knotY + 50)} ${n(bx)} ${n(knotY + 8)}`, fill: 'none', stroke: darken(g.color, 0.35), 'stroke-width': 4.5, 'stroke-linecap': 'round' })
          + tag('circle', { cx: sx, cy: sy, r: 6, fill: darken(g.color, 0.35) })
          + tag('path', { d: `M${n(bx - 7)} ${n(knotY + 9)}L${n(bx)} ${n(knotY - 2)}L${n(bx + 7)} ${n(knotY + 9)}Z`, fill: darken(g.color, 0.1), stroke: darken(g.color, 0.1), 'stroke-width': 4, 'stroke-linejoin': 'round' })
          + tag('path', { d: body, fill: shade(ctx, 'g-balloon', g.color, 1.2) })
          + shine(bx - r * 0.42, by - r * 0.5, 9, 15, 0.6),
        top: by - r * 1.1 - 8,
      };
    },
  },
  {
    id: 'umbrella', slot: 'side', prompt: 'a small round umbrella with a scalloped canopy and a hooked handle', accent: '#f8f6f0',
    draw: (ctx, a, g) => {
      const R = 80; const ch = R * 0.72;
      const side = widestBetween(a, a.chin, a.chin + 90);
      const gy = Math.min(a.chin + 60, a.bottom - 20);
      const py = Math.max(ch + 34, Math.min(a.top + 24, a.chin - 100));
      const px = Math.min(a.cx + side + 18, 496 - R + (gy - py) * 0.17); const acc = g.accent ?? lighten(g.color, 0.7);
      const scallops = 4; const step = (2 * R) / scallops;
      let edge = '';
      for (let i = scallops - 1; i >= 0; i--) edge += `Q${n(px - R + step * (i + 0.5))} ${n(py + 16)} ${n(px - R + step * i)} ${n(py)}`;
      const canopy = `M${n(px - R)} ${n(py)}C${n(px - R)} ${n(py - ch * 1.3)} ${n(px + R)} ${n(py - ch * 1.3)} ${n(px + R)} ${n(py)}${edge}Z`;
      const clip = ctx.once('g-umbrella-clip', (id) => tag('clipPath', { id }, tag('path', { d: canopy })));
      const panels = [-1, 1].map((s) => tag('path', { d: `M${n(px + s * step * 0.5)} ${n(py + 20)}Q${n(px + s * step * 0.4)} ${n(py - ch)} ${n(px)} ${n(py - ch * 1.1)}Q${n(px + s * step * 1.6)} ${n(py - ch * 0.8)} ${n(px + s * step * 1.5)} ${n(py + 20)}Z`, fill: acc, opacity: '0.9' })).join('');
      return {
        front: tag('g', { transform: `rotate(-10 ${n(px)} ${n(gy)})` },
          capsule(px, py - 4, px, gy, 5, { fill: darken(g.color, 0.35) })
          + tag('path', { d: `M${n(px)} ${n(gy)}Q${n(px)} ${n(gy + 22)} ${n(px - 14)} ${n(gy + 22)}Q${n(px - 26)} ${n(gy + 22)} ${n(px - 26)} ${n(gy + 10)}`, fill: 'none', stroke: shade(ctx, 'g-umbrella-handle', darken(g.color, 0.2), 1), 'stroke-width': 11, 'stroke-linecap': 'round' })
          + tag('path', { d: canopy, fill: shade(ctx, 'g-umbrella', g.color, 1.1) })
          + tag('g', { 'clip-path': clip }, panels)
          + tag('circle', { cx: px, cy: py - ch * 0.98 - 8, r: 8, fill: darken(g.color, 0.25) })
          + shine(px - R * 0.5, py - ch * 0.55, 10, 18, 0.45)),
        top: py - ch - 20,
      };
    },
  },
];
