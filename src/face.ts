import { darken, lighten, luminance, mix } from './color.ts';
import type { RenderContext } from './context.ts';
import { n, tag } from './svg.ts';
import type { Eyes, MascotSpec } from './types.ts';

const INK = '#161212';
const BLUSH = '#f4908f';
const DEFAULT_GLOW = '#7cf2ff';

const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;

/** A crest's accent, else the subject accent, else a warm orange. */
function beakColor(spec: MascotSpec): string {
  return spec.gadgets?.find((g) => g.kind === 'crest')?.accent ?? spec.colors.accent ?? '#f2a23c';
}

/** Panel behind the features for window, visor and screen faces; nothing for open faces. */
function panel(ctx: RenderContext, k: number): string {
  const { spec, defs, id, url } = ctx;
  const { x, y, w, h } = ctx.face;
  const color = spec.face.panel ?? spec.colors.body;
  defs.push(tag('filter', { id: id('soft'), x: '-20%', y: '-20%', width: '140%', height: '140%' },
    tag('feGaussianBlur', { stdDeviation: 3.2 * k })));
  const box = (pw: number, ph: number, rx: number, ry: number, pad = 0) => ({
    x: x - pw / 2 - pad, y: y - ph / 2 - pad, width: pw + 2 * pad, height: ph + 2 * pad, rx: rx + pad, ry: ry + pad,
  });

  switch (spec.face.style) {
    case 'window': {
      defs.push(
        tag('radialGradient', { id: id('skin'), cx: '0.5', cy: '0.58', r: '0.7' },
          tag('stop', { offset: '0', 'stop-color': lighten(color, 0.14) })
          + tag('stop', { offset: '0.62', 'stop-color': color })
          + tag('stop', { offset: '1', 'stop-color': mix(color, darken(spec.colors.body, 0.3), 0.28) })),
        tag('linearGradient', { id: id('overhang'), x1: '0', y1: '0', x2: '0', y2: '1' },
          tag('stop', { offset: '0', 'stop-color': '#000', 'stop-opacity': '0.26' })
          + tag('stop', { offset: '0.34', 'stop-color': '#000', 'stop-opacity': '0' })),
      );
      const b = (pad: number) => box(w, h, w * 0.44, h * 0.5, pad);
      return tag('rect', { ...b(7 * k), fill: darken(spec.colors.body, 0.34), opacity: '0.55', filter: url('soft') })
        + tag('rect', { ...b(0), fill: url('skin') })
        + tag('rect', { ...b(0), fill: url('overhang') });
    }
    case 'visor': {
      const vw = w * 1.18;
      const vh = h * 0.58;
      defs.push(tag('linearGradient', { id: id('visor'), x1: '0', y1: '0', x2: '0', y2: '1' },
        tag('stop', { offset: '0', 'stop-color': lighten(color, 0.22) })
        + tag('stop', { offset: '0.5', 'stop-color': color })
        + tag('stop', { offset: '1', 'stop-color': darken(color, 0.35) })));
      return tag('rect', { ...box(vw, vh, vh / 2, vh / 2, 5 * k), fill: darken(spec.colors.body, 0.3), opacity: '0.5', filter: url('soft') })
        + tag('rect', { ...box(vw, vh, vh / 2, vh / 2), fill: url('visor') })
        + tag('path', {
          d: `M${n(x - vw * 0.36)} ${n(y - vh * 0.26)}Q${n(x - vw * 0.1)} ${n(y - vh * 0.42)} ${n(x + vw * 0.2)} ${n(y - vh * 0.3)}`,
          ...round, stroke: '#fff', 'stroke-width': 5 * k, opacity: '0.35',
        });
    }
    case 'screen': {
      const sw = w * 0.92;
      const sh = h * 0.86;
      return tag('rect', { ...box(sw, sh, 26 * k, 26 * k, 10 * k), fill: lighten(spec.colors.body, 0.25) })
        + tag('rect', { ...box(sw, sh, 22 * k, 22 * k), fill: color })
        + tag('rect', { ...box(sw * 0.9, sh * 0.16, 8 * k, 8 * k), y: y - sh / 2 + 6 * k, fill: '#fff', opacity: '0.07' });
    }
    case 'open':
    default:
      return '';
  }
}

export function renderFace(ctx: RenderContext): string {
  const { spec, defs, id, url } = ctx;
  const { x, y, w, h } = ctx.face;
  const k = w / 150;
  const face = spec.face;
  const lit = face.style === 'visor' || face.style === 'screen';
  const base = face.style === 'open' ? spec.colors.body : face.panel ?? spec.colors.body;
  const glow = spec.scene.glow ?? DEFAULT_GLOW;
  const ink = lit ? glow : luminance(base) < 0.22 ? '#f7f2ea' : INK;
  const out: string[] = [panel(ctx, k)];

  if (lit) {
    defs.push(tag('filter', { id: id('led'), x: '-80%', y: '-80%', width: '260%', height: '260%' },
      tag('feGaussianBlur', { stdDeviation: 3 * k, result: 'b' })
      + tag('feMerge', {}, tag('feMergeNode', { in: 'b' }) + tag('feMergeNode', { in: 'SourceGraphic' }))));
  }

  const ey = y + h * (face.style === 'visor' ? 0 : 0.02);
  const edx = w * (face.eyes === 'big' ? 0.24 : 0.215);
  const arc = (ex: number, up: boolean, sw = 5.4) => tag('path', {
    d: up
      ? `M${n(ex - 10 * k)} ${n(ey + 3 * k)}Q${n(ex)} ${n(ey - 9 * k)} ${n(ex + 10 * k)} ${n(ey + 3 * k)}`
      : `M${n(ex - 10 * k)} ${n(ey - 1 * k)}Q${n(ex)} ${n(ey + 8 * k)} ${n(ex + 10 * k)} ${n(ey - 1 * k)}`,
    ...round, stroke: ink, 'stroke-width': sw * k,
  });
  const eye = (ex: number, kind: Eyes): string => {
    switch (kind) {
      case 'bead':
        return tag('ellipse', { cx: ex, cy: ey, rx: 8.6 * k, ry: 9.6 * k, fill: ink })
          + (lit ? '' : tag('circle', { cx: ex - 3 * k, cy: ey - 3.6 * k, r: 2.7 * k, fill: '#fff', opacity: '0.92' }));
      case 'big':
        return tag('ellipse', { cx: ex, cy: ey, rx: 14 * k, ry: 16.5 * k, fill: ink })
          + tag('ellipse', { cx: ex, cy: ey + 5 * k, rx: 9 * k, ry: 8 * k, fill: mix(ink, '#6a4bd8', 0.35), opacity: '0.7' })
          + tag('circle', { cx: ex - 5 * k, cy: ey - 6 * k, r: 5 * k, fill: '#fff' })
          + tag('circle', { cx: ex + 5 * k, cy: ey + 6 * k, r: 2.2 * k, fill: '#fff', opacity: '0.85' });
      case 'button': {
        const c = luminance(base) < 0.22 ? '#f2ece2' : '#2a2230';
        return tag('circle', { cx: ex, cy: ey, r: 11 * k, fill: c })
          + tag('circle', { cx: ex, cy: ey, r: 8.4 * k, fill: 'none', stroke: lighten(c, 0.25), 'stroke-width': 1.6 * k })
          + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) =>
            tag('circle', { cx: ex + a! * 3 * k, cy: ey + b! * 3 * k, r: 1.5 * k, fill: lighten(c, 0.45) })).join('')
          + tag('circle', { cx: ex - 4 * k, cy: ey - 5 * k, r: 2.2 * k, fill: '#fff', opacity: '0.5' });
      }
      case 'stitch':
        return tag('path', {
          d: `M${n(ex - 7 * k)} ${n(ey - 7 * k)}L${n(ex + 7 * k)} ${n(ey + 7 * k)}M${n(ex + 7 * k)} ${n(ey - 7 * k)}L${n(ex - 7 * k)} ${n(ey + 7 * k)}`,
          ...round, stroke: ink, 'stroke-width': 4.6 * k,
        });
      case 'happy': return arc(ex, true);
      case 'calm': return arc(ex, false, 5);
      case 'pixel':
        return tag('rect', { x: ex - 8 * k, y: ey - 11 * k, width: 16 * k, height: 22 * k, rx: 5 * k, fill: ink });
      case 'wink': return '';
    }
  };

  if (face.blush) {
    defs.push(tag('filter', { id: id('blush'), x: '-50%', y: '-50%', width: '200%', height: '200%' },
      tag('feGaussianBlur', { stdDeviation: 3.4 * k })));
    for (const side of [-1, 1]) {
      out.push(tag('ellipse', {
        cx: x + side * w * 0.34, cy: y + h * 0.2, rx: 15 * k, ry: 9 * k,
        fill: lit ? glow : BLUSH, opacity: lit ? '0.35' : '0.5', filter: url('blush'),
      }));
    }
  }

  const eyes = face.eyes === 'wink'
    ? eye(x - edx, 'bead') + arc(x + edx, true)
    : eye(x - edx, face.eyes) + eye(x + edx, face.eyes);
  out.push(tag('g', { class: 'eyes', ...(lit && { filter: url('led') }) }, eyes));

  const my = y + h * (face.eyes === 'big' ? 0.26 : 0.2);
  let mouth = '';
  switch (face.mouth) {
    case 'smile':
      mouth = tag('path', {
        d: `M${n(x - 9 * k)} ${n(my)}Q${n(x)} ${n(my + 8 * k)} ${n(x + 9 * k)} ${n(my)}`,
        ...round, stroke: ink, 'stroke-width': 4 * k,
      });
      break;
    case 'open': {
      const d = `M${n(x - 13 * k)} ${n(my - 3 * k)}Q${n(x)} ${n(my - 5 * k)} ${n(x + 13 * k)} ${n(my - 3 * k)}`
        + `Q${n(x + 12 * k)} ${n(my + 16 * k)} ${n(x)} ${n(my + 17 * k)}Q${n(x - 12 * k)} ${n(my + 16 * k)} ${n(x - 13 * k)} ${n(my - 3 * k)}Z`;
      if (lit) {
        mouth = tag('path', { d, fill: ink });
      } else {
        defs.push(tag('clipPath', { id: id('mouth') }, tag('path', { d })));
        mouth = tag('path', { d, fill: '#3b1d1d' })
          + tag('ellipse', { cx: x, cy: my + 13 * k, rx: 8 * k, ry: 5 * k, fill: '#ef8a8a', 'clip-path': url('mouth') });
      }
      break;
    }
    case 'beak': {
      const c = beakColor(spec);
      mouth = tag('path', {
        d: `M${n(x - 13 * k)} ${n(my - 6 * k)}Q${n(x)} ${n(my - 13 * k)} ${n(x + 13 * k)} ${n(my - 6 * k)}`
          + `Q${n(x + 5 * k)} ${n(my + 12 * k)} ${n(x)} ${n(my + 14 * k)}Q${n(x - 5 * k)} ${n(my + 12 * k)} ${n(x - 13 * k)} ${n(my - 6 * k)}Z`,
        fill: c,
      }) + tag('ellipse', { cx: x - 3 * k, cy: my - 5 * k, rx: 5 * k, ry: 2.2 * k, fill: lighten(c, 0.5), opacity: '0.8' });
      break;
    }
    case 'none': break;
  }
  out.push(lit && mouth ? tag('g', { filter: url('led') }, mouth) : mouth);
  return out.join('');
}
