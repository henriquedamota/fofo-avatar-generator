import { darken, lighten, mix } from '../../color.ts';
import type { RenderContext } from '../../context.ts';
import { blur, shade, shine } from '../../shade.ts';
import { capsule, n, starPath, tag } from '../../svg.ts';
import type { GadgetDef, GadgetInput } from '../types.ts';

const LEAF = '#78b86a';
const GLASS = '#dff3ff';
const FLAME = '#ffb53d';

/** A five-petal flower of circles. */
const flower = (x: number, y: number, r: number, petal: string, center: string) =>
  [0, 1, 2, 3, 4].map((i) => {
    const ang = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return tag('circle', { cx: x + Math.cos(ang) * r, cy: y + Math.sin(ang) * r, r: r * 0.95, fill: petal });
  }).join('') + tag('circle', { cx: x, cy: y, r: r * 0.7, fill: center });

/** Held tools, drawn centered at (0, 0) about 90 units wide; the renderer places and scales them. */
function drawTool(kind: string, ctx: RenderContext, g: GadgetInput): string {
  const c = g.color;
  const acc = g.accent ?? lighten(c, 0.65);
  const fill = shade(ctx, `g-${kind}`, c, 1.2);
  const accFill = shade(ctx, `g-${kind}-acc`, acc, 1.2);
  const dark = darken(c, 0.3);
  switch (kind) {
    case 'wand':
      return tag('g', { transform: 'rotate(28)' },
        capsule(0, 50, 0, -10, 6.5, { fill })
        + capsule(0, 50, 0, 38, 7, { fill: lighten(c, 0.7) })
        + tag('circle', { cx: 0, cy: -32, r: 34, fill: acc, opacity: '0.5', filter: blur(ctx, 10) })
        + tag('path', { d: starPath(0, -32, 26, 0.5), fill: accFill, stroke: acc, 'stroke-width': 7, 'stroke-linejoin': 'round' })
        + shine(-7, -40, 6, 3));
    case 'foam-sword':
      return tag('g', { transform: 'rotate(38) translate(0 6)' },
        tag('path', { d: 'M-14 20L-14 -40Q-14 -62 0 -62Q14 -62 14 -40L14 20Z', fill })
        + tag('rect', { x: -3, y: -50, width: 6, height: 64, rx: 3, fill: lighten(c, 0.35), opacity: '0.6' })
        + capsule(-30, 24, 30, 24, 9, { fill: accFill })
        + capsule(0, 32, 0, 48, 8, { fill: darken(acc, 0.3) })
        + tag('circle', { cx: 0, cy: 56, r: 10, fill: accFill }));
    case 'shield':
      return tag('circle', { r: 44, fill: shade(ctx, 'g-shield-rim', darken(c, 0.2)) })
        + tag('circle', { r: 35, fill })
        + tag('circle', { r: 24, fill: 'none', stroke: acc, 'stroke-width': 5, opacity: '0.85' })
        + tag('path', { d: starPath(0, 0, 14, 0.5), fill: acc, stroke: acc, 'stroke-width': 4, 'stroke-linejoin': 'round' })
        + [0, 90, 180, 270].map((d) => {
          const r = (d * Math.PI) / 180;
          return tag('circle', { cx: Math.cos(r + 0.785) * 40, cy: Math.sin(r + 0.785) * 40, r: 3.5, fill: lighten(c, 0.5) });
        }).join('')
        + shine(-16, -18, 9, 5);
    case 'camera':
      return tag('rect', { x: -16, y: -36, width: 30, height: 16, rx: 6, fill: dark })
        + tag('rect', { x: -44, y: -26, width: 88, height: 58, rx: 14, fill })
        + tag('circle', { cx: 28, cy: -30, r: 6, fill: acc })
        + tag('rect', { x: -36, y: -18, width: 14, height: 9, rx: 4, fill: lighten(c, 0.6) })
        + tag('circle', { cx: 2, cy: 4, r: 24, fill: dark })
        + tag('circle', { cx: 2, cy: 4, r: 17, fill: shade(ctx, 'g-camera-lens', mix(acc, '#2a2140', 0.55), 1.6) })
        + tag('circle', { cx: 2, cy: 4, r: 8, fill: '#2a2140', opacity: '0.6' })
        + shine(-5, -4, 6, 3.5, 0.8);
    case 'magnifier':
      return capsule(10, 12, 38, 42, 9, { fill: accFill })
        + tag('circle', { cx: -10, cy: -12, r: 27, fill: GLASS, opacity: '0.7' })
        + tag('circle', { cx: -10, cy: -12, r: 27, fill: 'none', stroke: c, 'stroke-width': 11 })
        + shine(-20, -22, 9, 4.5, 0.85);
    case 'wrench': {
      const jaw = (cy: number) => {
        const r = 16; const p = (deg: number) => `${n(Math.cos((deg * Math.PI) / 180) * r)} ${n(cy + Math.sin((deg * Math.PI) / 180) * r)}`;
        return tag('path', { d: `M${p(-55)}A${r} ${r} 0 1 1 ${p(-125)}`, fill: 'none', stroke: c, 'stroke-width': 15, 'stroke-linecap': 'round' });
      };
      return tag('g', { transform: 'rotate(40)' },
        capsule(0, -28, 0, 34, 9, { fill })
        + jaw(-40)
        + tag('circle', { cx: 0, cy: 44, r: 14, fill: 'none', stroke: c, 'stroke-width': 13 })
        + tag('rect', { x: -3, y: -16, width: 6, height: 38, rx: 3, fill: lighten(c, 0.45), opacity: '0.6' }));
    }
    case 'megaphone':
      return capsule(-12, 10, -16, 32, 7, { fill: dark })
        + tag('path', { d: 'M-30 -10L30 -34Q40 0 30 34L-30 10Z', fill, stroke: c, 'stroke-width': 8, 'stroke-linejoin': 'round' })
        + tag('ellipse', { cx: 33, cy: 0, rx: 10, ry: 36, fill: shade(ctx, 'g-megaphone-rim', acc) })
        + tag('ellipse', { cx: 34, cy: 0, rx: 5, ry: 26, fill: darken(acc, 0.35) })
        + capsule(-46, 0, -32, 0, 11, { fill: dark })
        + shine(-6, -12, 12, 4);
    case 'trophy-cup':
      return tag('path', { d: 'M-28 -34C-54 -36 -52 4 -22 4', fill: 'none', stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round' })
        + tag('path', { d: 'M28 -34C54 -36 52 4 22 4', fill: 'none', stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round' })
        + tag('rect', { x: -8, y: 14, width: 16, height: 22, rx: 4, fill: darken(c, 0.15) })
        + tag('rect', { x: -28, y: 32, width: 56, height: 16, rx: 7, fill: shade(ctx, 'g-trophy-cup-base', darken(c, 0.2)) })
        + tag('path', { d: 'M-34 -42L34 -42L31 -12Q26 20 0 20Q-26 20 -31 -12Z', fill, stroke: c, 'stroke-width': 6, 'stroke-linejoin': 'round' })
        + tag('ellipse', { cx: 0, cy: -42, rx: 33, ry: 6, fill: darken(c, 0.2) })
        + tag('path', { d: starPath(0, -12, 12, 0.5), fill: acc, stroke: acc, 'stroke-width': 3, 'stroke-linejoin': 'round' })
        + shine(-18, -24, 5, 11);
    case 'ball':
      return tag('circle', { r: 40, fill })
        + tag('path', { d: 'M-8 -39Q20 0 -8 39', fill: 'none', stroke: acc, 'stroke-width': 5, 'stroke-linecap': 'round' })
        + tag('path', { d: 'M-39 -6Q0 16 39 -6', fill: 'none', stroke: acc, 'stroke-width': 5, 'stroke-linecap': 'round' })
        + shine(-16, -18, 10, 6);
    case 'lantern': {
      const flame = g.accent ?? FLAME;
      return tag('circle', { cx: 0, cy: 0, r: 36, fill: flame, opacity: '0.5', filter: blur(ctx, 12) })
        + tag('circle', { cx: 0, cy: -46, r: 10, fill: 'none', stroke: dark, 'stroke-width': 6 })
        + tag('rect', { x: -22, y: -28, width: 44, height: 54, rx: 12, fill: '#fff2c4', opacity: '0.85' })
        + tag('path', { d: 'M0 16Q-12 6 -4 -6Q0 -14 0 -20Q12 -6 9 6Q6 16 0 16Z', fill: shade(ctx, 'g-lantern-flame', flame, 1.2) })
        + tag('path', { d: 'M0 13Q-5 6 -1 -2Q5 4 4 9Q3 13 0 13Z', fill: '#fff6d6' })
        + capsule(-22, -24, -22, 22, 6, { fill })
        + capsule(22, -24, 22, 22, 6, { fill })
        + tag('path', { d: 'M-28 -26Q-26 -40 0 -40Q26 -40 28 -26Z', fill, stroke: c, 'stroke-width': 6, 'stroke-linejoin': 'round' })
        + tag('rect', { x: -30, y: 22, width: 60, height: 14, rx: 7, fill })
        + shine(-12, -16, 4, 9, 0.7);
    }
    case 'flashlight': {
      const beam = g.accent ?? '#fff3b0';
      return tag('path', { d: 'M24 -14L58 -30L58 30L24 14Z', fill: beam, opacity: '0.55', filter: blur(ctx, 6) })
        + capsule(-46, 0, -6, 0, 13, { fill })
        + tag('path', { d: 'M-6 -13L14 -22Q24 -22 24 -12L24 12Q24 22 14 22L-6 13Z', fill: shade(ctx, 'g-flashlight-head', darken(c, 0.12)) })
        + tag('ellipse', { cx: 25, cy: 0, rx: 5, ry: 18, fill: lighten(beam, 0.4) })
        + tag('rect', { x: -30, y: -19, width: 14, height: 9, rx: 4.5, fill: acc })
        + shine(-34, -6, 10, 3);
    }
    case 'microphone':
      return tag('g', { transform: 'rotate(18)' },
        tag('path', { d: 'M-15 -2L15 -2L8 50Q0 56 -8 50Z', fill, stroke: c, 'stroke-width': 4, 'stroke-linejoin': 'round' })
        + tag('circle', { cx: 0, cy: -28, r: 25, fill: shade(ctx, 'g-microphone-grille', '#c9ccd2', 1.2) })
        + tag('path', { d: 'M-22 -36Q0 -28 22 -36M-24 -24Q0 -16 24 -24', fill: 'none', stroke: '#8f949c', 'stroke-width': 2.5, opacity: '0.7' })
        + tag('rect', { x: -19, y: -8, width: 38, height: 12, rx: 6, fill: accFill })
        + shine(-9, -38, 7, 4, 0.7));
    case 'gift':
      return tag('rect', { x: -36, y: -12, width: 72, height: 52, rx: 9, fill })
        + tag('rect', { x: -41, y: -26, width: 82, height: 20, rx: 7, fill: shade(ctx, 'g-gift-lid', lighten(c, 0.1)) })
        + tag('rect', { x: -8, y: -26, width: 16, height: 66, rx: 3, fill: accFill })
        + tag('ellipse', { cx: -15, cy: -34, rx: 16, ry: 10, fill: accFill, transform: 'rotate(-20 -15 -34)' })
        + tag('ellipse', { cx: 15, cy: -34, rx: 16, ry: 10, fill: accFill, transform: 'rotate(20 15 -34)' })
        + tag('circle', { cx: 0, cy: -30, r: 8, fill: darken(acc, 0.15) })
        + shine(-24, 0, 5, 10);
    case 'laptop': {
      const screen = g.accent ?? '#cfe6fa';
      return tag('rect', { x: -40, y: -42, width: 80, height: 58, rx: 9, fill })
        + tag('rect', { x: -33, y: -35, width: 66, height: 44, rx: 5, fill: screen })
        + tag('rect', { x: -24, y: -26, width: 30, height: 6, rx: 3, fill: darken(screen, 0.3), opacity: '0.6' })
        + tag('rect', { x: -24, y: -15, width: 42, height: 6, rx: 3, fill: darken(screen, 0.3), opacity: '0.45' })
        + tag('circle', { cx: 18, cy: -2, r: 6, fill: darken(screen, 0.3), opacity: '0.45' })
        + tag('path', { d: 'M-46 16L46 16L41 30Q39 34 34 34L-34 34Q-39 34 -41 30Z', fill: shade(ctx, 'g-laptop-base', darken(c, 0.12)) })
        + tag('rect', { x: -12, y: 21, width: 24, height: 7, rx: 3.5, fill: lighten(c, 0.3), opacity: '0.7' });
    }
    case 'key':
      return tag('g', { transform: 'rotate(-28)' },
        tag('circle', { cx: -26, cy: 0, r: 18, fill: 'none', stroke: fill, 'stroke-width': 14 })
        + capsule(-8, 0, 42, 0, 7.5, { fill })
        + tag('rect', { x: 20, y: 2, width: 10, height: 16, rx: 4, fill: c })
        + tag('rect', { x: 34, y: 2, width: 10, height: 12, rx: 4, fill: c })
        + tag('circle', { cx: -26, cy: -18, r: 5, fill: acc }));
    case 'guitar':
      return tag('g', { transform: 'rotate(38) translate(0 9)' },
        capsule(0, -18, 0, -54, 6, { fill: darken(c, 0.4) })
        + tag('rect', { x: -9, y: -72, width: 18, height: 20, rx: 6, fill: darken(c, 0.45) })
        + tag('circle', { cx: 0, cy: -4, r: 21, fill })
        + tag('circle', { cx: 0, cy: 24, r: 28, fill })
        + tag('circle', { cx: 0, cy: 6, r: 8.5, fill: darken(c, 0.5) })
        + tag('ellipse', { cx: 13, cy: 22, rx: 8, ry: 12, fill: acc, opacity: '0.85' })
        + tag('rect', { x: -10, y: 30, width: 20, height: 7, rx: 3.5, fill: darken(c, 0.4) })
        + shine(-12, 12, 6, 12, 0.4));
    case 'flower': {
      const paper = g.accent ?? '#f8f6f0';
      const petalA = fill; const petalB = shade(ctx, 'g-flower-b', lighten(c, 0.45), 1.2);
      return tag('ellipse', { cx: -28, cy: -14, rx: 13, ry: 6, fill: LEAF, transform: 'rotate(-35 -28 -14)' })
        + tag('ellipse', { cx: 28, cy: -14, rx: 13, ry: 6, fill: LEAF, transform: 'rotate(35 28 -14)' })
        + flower(-21, -22, 9, petalA, '#ffd166')
        + flower(21, -22, 9, petalA, '#ffd166')
        + flower(0, -42, 10, petalB, '#ffd166')
        + tag('path', { d: 'M-32 -10L32 -10L7 48Q0 54 -7 48Z', fill: shade(ctx, 'g-flower-paper', paper, 1.2), stroke: paper, 'stroke-width': 5, 'stroke-linejoin': 'round' })
        + tag('path', { d: 'M-12 -8L0 40', fill: 'none', stroke: darken(paper, 0.15), 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '0.6' })
        + tag('ellipse', { cx: -7, cy: 14, rx: 10, ry: 6, fill: c, transform: 'rotate(-20 -7 14)' })
        + tag('ellipse', { cx: 7, cy: 14, rx: 10, ry: 6, fill: c, transform: 'rotate(20 7 14)' })
        + tag('circle', { cx: 0, cy: 14, r: 5, fill: darken(c, 0.2) });
    }
    default:
      return '';
  }
}

const TOOLS: Array<[string, string, GadgetDef['animation']?, string?]> = [
  ['wand', 'a little magic wand with a star tip', 'glow', '#ffd166'],
  ['foam-sword', 'a soft toy foam sword with a rounded tip'],
  ['shield', 'a round toy shield with a small star in the middle'],
  ['camera', 'a chunky little camera'],
  ['magnifier', 'a big round magnifying glass'],
  ['wrench', 'a chunky toy wrench'],
  ['megaphone', 'a little megaphone'],
  ['trophy-cup', 'a small trophy cup with two handles'],
  ['ball', 'a plain round sports ball'],
  ['lantern', 'a small lantern with a warm little flame', 'flicker'],
  ['flashlight', 'a little flashlight with a soft beam'],
  ['microphone', 'a handheld microphone'],
  ['gift', 'a wrapped gift box with a ribbon bow'],
  ['laptop', 'a small open laptop'],
  ['key', 'a big chunky key'],
  ['guitar', 'a little acoustic guitar'],
  ['flower', 'a small bouquet of flowers in wrapping paper'],
];

export const TOOL_GADGETS: GadgetDef[] = TOOLS.map(([id, prompt, animation, accent]) => ({
  id, slot: 'hand' as const, prompt, ...(animation && { animation }), ...(accent && { accent }),
  draw: (ctx, _a, g) => ({ front: drawTool(id, ctx, g) }),
}));
