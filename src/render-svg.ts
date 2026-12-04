import { GADGETS } from './catalog/gadgets/index.ts';
import { MATERIALS } from './catalog/materials.ts';
import { patternTile } from './catalog/patterns.ts';
import type { Anchors, GadgetLayers } from './catalog/types.ts';
import { darken, lighten, luminance } from './color.ts';
import { createContext, type RenderContext } from './context.ts';
import { renderFace } from './face.ts';
import { buildFrame, type Frame } from './frame.ts';
import { bounds } from './path/path.ts';
import { blur, shade } from './shade.ts';
import { CX, SIZE, capsule, esc, hash, n, tag } from './svg.ts';
import type { MascotSpec } from './types.ts';

export const GROUND = 452;

export interface SvgOptions {
  /** Rendered width/height in px. Omit for a fluid SVG. */
  size?: number;
  /** Prefix for internal ids and the root class; defaults to `m-<id>`. */
  idPrefix?: string;
  /** Draw the background. Default true. */
  background?: boolean;
}

/** Extra pieces the animator adds to the same drawing. */
export interface Extras {
  style?: string;
  /** Drawn over the character, inside the fitted group (thought dots, confetti). */
  overlay?: string;
  /** Drawn under the character, inside the fitted group. */
  underlay?: string;
}

interface Limb { ax: number; ay: number; bx: number; by: number }

/** Accent defaults to a lighter or darker take on the body so two-tone subjects always read. */
export const accentOf = (spec: MascotSpec): string =>
  spec.colors.accent ?? (luminance(spec.colors.body) > 0.5 ? darken(spec.colors.body, 0.18) : lighten(spec.colors.body, 0.45));

function surfaceFilter(ctx: RenderContext): string {
  const f = MATERIALS[ctx.spec.material];
  const seed = hash(ctx.spec.id) % 997;
  const box = { id: ctx.id('fur'), x: '-15%', y: '-15%', width: '130%', height: '130%', 'color-interpolation-filters': 'sRGB' };
  if (f.edge === 0 && f.fibre === 0) return tag('filter', box, tag('feGaussianBlur', { stdDeviation: 0.5 }));
  return tag('filter', box,
    tag('feTurbulence', { type: 'fractalNoise', baseFrequency: f.freq, numOctaves: 2, seed, result: 'n1' })
    + tag('feDisplacementMap', { in: 'SourceGraphic', in2: 'n1', scale: f.edge, xChannelSelector: 'R', yChannelSelector: 'G', result: 'edge' })
    + tag('feTurbulence', { type: 'fractalNoise', baseFrequency: f.streak, numOctaves: 3, seed: seed + 7, result: 'n2' })
    + tag('feColorMatrix', { in: 'n2', type: 'matrix', values: '0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1', result: 'grey' })
    + tag('feComposite', { in: 'edge', in2: 'grey', operator: 'arithmetic', k1: f.fibre, k2: 1 - f.fibre / 2, k3: 0, k4: 0, result: 'tex' })
    + tag('feComposite', { in: 'tex', in2: 'edge', operator: 'in' }));
}

function rig(a: Anchors, limbs: MascotSpec['limbs'], pose: MascotSpec['pose']): { left: Limb | null; right: Limb | null; r: number; hand: { x: number; y: number; scale: number } | null } {
  const { cx, lap } = a;
  const y0 = a.shoulder + 26;
  const hw = a.halfWidthAt(y0) || a.shoulderHalf;
  const hold = { x: lap.x, y: lap.y, scale: lap.scale };
  if (limbs === 'none' || limbs === 'wheels') return { left: null, right: null, r: 0, hand: pose === 'hold' ? hold : null };
  if (limbs === 'nubs') {
    const nub = (s: -1 | 1): Limb => ({ ax: cx + s * (hw - 6), ay: y0, bx: cx + s * (hw + 10), by: y0 + 22 });
    if (pose === 'hold') return { left: { ax: lap.x - 62, ay: lap.y + 10, bx: lap.x - 50, by: lap.y + 18 }, right: { ax: lap.x + 62, ay: lap.y + 10, bx: lap.x + 50, by: lap.y + 18 }, r: 20, hand: hold };
    if (pose === 'wave') return { left: nub(-1), right: { ax: cx + hw - 4, ay: y0 - 6, bx: cx + hw + 24, by: y0 - 40 }, r: 20, hand: null };
    return { left: nub(-1), right: nub(1), r: 20, hand: null };
  }
  const r = limbs === 'wings' ? 24 : 26;
  const rest = (s: -1 | 1): Limb => ({ ax: cx + s * (hw - 10), ay: y0, bx: cx + s * (hw + 12), by: y0 + 88 });
  if (pose === 'wave') return { left: rest(-1), right: { ax: cx + hw - 12, ay: y0 + 4, bx: cx + hw + 46, by: y0 - 96 }, r, hand: { x: cx - hw - 16, y: y0 + 104, scale: 0.62 } };
  if (pose === 'hold') {
    return { left: { ax: cx - hw + 12, ay: y0 - 4, bx: lap.x - 50, by: lap.y + 18 }, right: { ax: cx + hw - 12, ay: y0 - 4, bx: lap.x + 50, by: lap.y + 18 }, r, hand: hold };
  }
  return { left: rest(-1), right: rest(1), r, hand: null };
}

function wing(l: Limb, r: number, fill: string): string {
  const dx = l.bx - l.ax;
  const len = Math.hypot(dx, l.by - l.ay) + r;
  const deg = (Math.atan2(l.by - l.ay, dx) * 180) / Math.PI;
  const s = dx < 0 ? -1 : 1;
  const d = `M0 ${n(-r * 0.9)}C${n(len * 0.5)} ${n(-r * 1.5)} ${n(len)} ${n(-r * 0.6)} ${n(len + 6)} ${n(r * 0.2)}`
    + `C${n(len * 0.82)} ${n(r * 0.35)} ${n(len * 0.86)} ${n(r * 0.9)} ${n(len * 0.66)} ${n(r * 0.95)}`
    + `C${n(len * 0.55)} ${n(r * 1.3)} ${n(len * 0.36)} ${n(r * 1.3)} ${n(len * 0.24)} ${n(r * 1.05)}C0 ${n(r * 1.2)} ${n(-r * 0.4)} ${n(r * 0.4)} 0 ${n(-r * 0.9)}Z`;
  return tag('path', { d, fill, transform: `translate(${n(l.ax)} ${n(l.ay)}) rotate(${n(deg)}) scale(1 ${s})` });
}

function arms(ctx: RenderContext, limbs: Array<[Limb, string]>, r: number, fill: string): string {
  if (limbs.length === 0) return '';
  const winged = ctx.spec.limbs === 'wings';
  const shadow = darken(ctx.spec.colors.body, 0.55);
  return limbs.map(([l, cls]) => tag('g', { class: cls },
    capsule(l.ax + 4, l.ay + 7, l.bx + 4, l.by + 7, r, { fill: shadow, opacity: '0.28', filter: blur(ctx, 6) })
    + tag('g', { filter: ctx.url('fur') }, winged ? wing(l, r, fill) : capsule(l.ax, l.ay, l.bx, l.by, r, { fill })))).join('');
}

function surfaceDetail(ctx: RenderContext, frame: Frame, clip: string): string {
  const f = MATERIALS[ctx.spec.material];
  const { a } = ctx;
  const b = bounds(frame.shape);
  const ink = darken(ctx.spec.colors.body, 0.35);
  const body = frame.subject.path;
  let out = '';
  switch (f.overlay) {
    case 'knit':
      out += tag('path', { d: body, 'clip-path': clip, fill: ctx.once('knit', (id) => tag('pattern', { id, width: 12, height: 10, patternUnits: 'userSpaceOnUse' },
        tag('path', { d: 'M1 1L6 8L11 1', fill: 'none', stroke: ink, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: '0.35' }))) });
      break;
    case 'wood':
      out += tag('path', { d: body, 'clip-path': clip, fill: ctx.once('wood', (id) => tag('pattern', { id, width: 120, height: 26, patternUnits: 'userSpaceOnUse' },
        tag('path', { d: 'M0 13C30 6 60 20 90 11S120 13 120 13', fill: 'none', stroke: ink, 'stroke-width': 1.4, opacity: '0.22' }))) });
      break;
    case 'paper':
      out += tag('path', { d: `M${n(b.minX)} ${n(b.minY + (b.maxY - b.minY) * 0.55)}L${n(b.maxX)} ${n(b.minY + (b.maxY - b.minY) * 0.35)}L${n(b.maxX)} ${n(b.maxY)}L${n(b.minX)} ${n(b.maxY)}Z`, fill: '#000', opacity: '0.07', 'clip-path': clip });
      break;
    case 'tin':
      // Rivets only: an outline stroke would show seams where catalog parts overlap.
      out += [[-0.8, 0.25], [0.8, 0.25], [-0.8, 0.85], [0.8, 0.85]].map(([sx, sy]) => tag('circle', { cx: a.cx + sx! * a.bottomHalf, cy: a.chin + sy! * (a.bottom - a.chin), r: 4, fill: lighten(ctx.spec.colors.body, 0.6), opacity: '0.8' })).join('');
      break;
    case 'glass':
      out += tag('path', { d: body, fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: '0.25', 'clip-path': clip, filter: blur(ctx, 4) });
      break;
    default:
      break;
  }
  if (f.gloss > 0) {
    const gx = a.cx - Math.max(a.crown, 50) * 0.75;
    const gy = a.top + Math.min(70, (a.chin - a.top) * 0.45);
    out += tag('ellipse', { cx: gx, cy: gy, rx: 22, ry: 46, fill: '#fff', opacity: String(f.gloss), transform: `rotate(28 ${n(gx)} ${n(gy)})`, 'clip-path': clip, filter: blur(ctx, 7) });
  }
  return out;
}

function wheels(ctx: RenderContext, frame: Frame): string {
  const b = bounds(frame.shape);
  const w = b.maxX - b.minX;
  const r = Math.min(46, Math.max(26, w * 0.12));
  const y = Math.min(GROUND - r, b.maxY + r * 0.25);
  const tire = shade(ctx, 'g-tire', '#2b2630', 0.8);
  const hub = shade(ctx, 'g-hub', accentOf(ctx.spec), 1.2);
  return [b.minX + w * 0.24, b.maxX - w * 0.24].map((x) => tag('g', { class: 'wheel' },
    tag('circle', { cx: x, cy: y, r, fill: tire })
    + tag('circle', { cx: x, cy: y, r: r * 0.45, fill: hub })
    + tag('rect', { x: x - r * 0.08, y: y - r * 0.42, width: r * 0.16, height: r * 0.84, rx: r * 0.08, fill: darken(accentOf(ctx.spec), 0.3), opacity: '0.6' }))).join('');
}

/** Draws the full mascot; the animator reuses it with extra style and overlays. */
export function composeSvg(spec: MascotSpec, options: SvgOptions = {}, extras: Extras = {}): string {
  const frame = buildFrame(spec.subject);
  const prefix = options.idPrefix ?? `m-${spec.id}`;
  const ctx = createContext(spec, frame.face, frame.anchors, prefix);
  const a = frame.anchors;
  const mat = MATERIALS[spec.material];
  const body = frame.subject.path;
  const bodyFill = shade(ctx, 'shade-body', spec.colors.body, mat.shade);
  const accentFill = shade(ctx, 'shade-accent', accentOf(spec), mat.shade);
  ctx.defs.push(surfaceFilter(ctx), tag('clipPath', { id: ctx.id('body-clip') }, tag('path', { d: body })));
  const clip = ctx.url('body-clip');

  // Gadgets, drawn once and sorted into layers.
  const layers: Array<GadgetLayers & { slot: string; animation?: string }> = (spec.gadgets ?? []).flatMap((g) => {
    const def = GADGETS.get(g.kind);
    if (!def) return [];
    const input = { color: g.color, ...(g.accent ?? def.accent ? { accent: g.accent ?? def.accent } : {}) };
    return [{ ...def.draw(ctx, a, input), slot: def.slot, ...(def.animation && { animation: def.animation }) }];
  });
  const pick = (key: keyof GadgetLayers, slots?: string[]) => layers
    .filter((l) => (!slots || slots.includes(l.slot)) && l[key])
    .map((l) => {
      const s = String(l[key]);
      return l.animation && key === 'front' && !s.includes('anim-') ? tag('g', { class: `anim-${l.animation}` }, s) : s;
    }).join('');

  const r = rig(a, spec.limbs, spec.pose);
  const limbs: Array<[Limb, string]> = [];
  if (r.left) limbs.push([r.left, 'arm arm-l']);
  if (r.right) limbs.push([r.right, 'arm arm-r']);
  const holding = spec.pose === 'hold';
  const drawLegs = !frame.subject.builtInLegs && (spec.limbs === 'stubby' || spec.limbs === 'nubs');
  const legR = spec.limbs === 'nubs' ? 20 : 27;
  const legDx = Math.min(a.bottomHalf * 0.42, 60);
  const legs = drawLegs ? [-1, 1].map((s) => capsule(a.cx + s * legDx, a.bottom - 26, a.cx + s * legDx, GROUND - legR + 1, legR, { fill: bodyFill })).join('') : '';

  const hand = layers.find((l) => l.slot === 'hand');
  const prop = hand?.front && r.hand
    ? tag('g', { transform: `translate(${n(r.hand.x)} ${n(r.hand.y)}) scale(${n(r.hand.scale)})` },
      hand.animation ? tag('g', { class: `anim-${hand.animation}` }, hand.front) : hand.front)
    : '';
  const paws = holding && limbs.length && spec.limbs !== 'wings'
    ? tag('g', { filter: ctx.url('fur') }, limbs.map(([l]) => tag('circle', { cx: l.bx + Math.sign(a.cx - l.bx) * 8, cy: l.by - 2, r: r.r * 0.73, fill: bodyFill })).join(''))
    : '';

  // Pattern over the body, but never over the face.
  let pattern = '';
  if (spec.pattern) {
    const { x, y, w, h } = frame.face;
    const pfill = ctx.once('pattern', (id) => patternTile(id, spec.pattern!.kind, spec.pattern!.color));
    const mask = ctx.once('pattern-mask', (id) => tag('mask', { id },
      tag('rect', { width: SIZE, height: SIZE, fill: '#fff' }) + tag('rect', { x: x - w / 2 - 10, y: y - h / 2 - 10, width: w + 20, height: h + 20, rx: h / 2, fill: '#000' })));
    pattern = tag('path', { d: body, fill: pfill, opacity: '0.55', 'clip-path': clip, mask });
  }

  const glow = spec.scene.glow
    ? tag('path', { d: body, fill: 'none', stroke: spec.scene.glow, 'stroke-width': 34, opacity: '0.75', filter: blur(ctx, 26) })
    : '';
  const shadow = tag('ellipse', { cx: a.cx, cy: GROUND, rx: Math.max(a.bottomHalf, a.shoulderHalf) + 16, ry: 14, fill: darken(spec.scene.background, 0.6), opacity: '0.3', filter: blur(ctx, 7) });

  const character = tag('g', { class: 'char' }, [
    pick('back'),
    tag('g', { filter: ctx.url('fur'), opacity: mat.opacity !== undefined ? String(mat.opacity) : undefined },
      pick('furBack') + legs + tag('path', { d: body, fill: bodyFill })
      + (frame.subject.accentPath ? tag('path', { d: frame.subject.accentPath, fill: accentFill }) : '')
      + pick('furFront')),
    surfaceDetail(ctx, frame, clip),
    pattern,
    tag('g', { 'clip-path': clip }, pick('clipped')),
    pick('front', ['neck', 'body', 'back']),
    holding ? '' : arms(ctx, limbs, r.r, bodyFill),
    renderFace(ctx),
    pick('front', ['crown', 'head', 'face']),
    holding ? arms(ctx, limbs, r.r, bodyFill) : '',
    prop,
    paws,
    spec.limbs === 'wheels' ? wheels(ctx, frame) : '',
    pick('front', ['side']),
  ].join(''));

  // Tall ears and hats: shrink toward the ground line so everything stays on the canvas.
  const top = Math.min(a.top, ...layers.map((l) => l.top ?? a.top));
  const margin = 18;
  const fit = top < margin ? (GROUND + 10 - margin) / (GROUND + 10 - top) : 1;
  const inner = (extras.underlay ?? '') + glow + shadow + character + (extras.overlay ?? '');
  const placed = fit < 1
    ? tag('g', { transform: `translate(${CX} ${GROUND}) scale(${Math.round(fit * 1000) / 1000}) translate(${-CX} ${-GROUND})` }, inner)
    : inner;

  let bg = '';
  if (options.background !== false) {
    const bgc = spec.scene.background;
    const grad = ctx.once('bg', (id) => tag('radialGradient', { id, cx: '0.5', cy: '0.42', r: '0.75' },
      tag('stop', { offset: '0', 'stop-color': lighten(bgc, 0.16) }) + tag('stop', { offset: '0.6', 'stop-color': bgc }) + tag('stop', { offset: '1', 'stop-color': darken(bgc, 0.14) })));
    bg = tag('rect', { width: SIZE, height: SIZE, fill: grad });
  }
  const size = options.size ? { width: options.size, height: options.size } : {};
  const titleId = ctx.id('title');
  return tag('svg', {
    xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${SIZE} ${SIZE}`, ...size, class: prefix,
    role: 'img', 'aria-labelledby': titleId,
  }, `<title id="${titleId}">${esc(spec.name)}</title>${extras.style ? `<style>${extras.style}</style>` : ''}<defs>${ctx.defs.join('')}</defs>${bg}${placed}`);
}

/**
 * Renders a validated spec to a self-contained, static SVG string. Deterministic: the same
 * spec always yields the same bytes. Call validateMascot first on untrusted input.
 */
export function renderMascotSvg(spec: MascotSpec, options: SvgOptions = {}): string {
  return composeSvg(spec, options);
}
