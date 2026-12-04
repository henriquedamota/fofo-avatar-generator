import { lighten } from './color.ts';
import { buildFrame } from './frame.ts';
import { accentOf, composeSvg, type SvgOptions } from './render-svg.ts';
import { hash, n, tag } from './svg.ts';
import type { AnimationState, MascotSpec } from './types.ts';

/**
 * Animated SVG for one state. The drawing is the same as the static preview; motion is
 * pure CSS inside the SVG, scoped to this mascot, so it plays in <img>, inline SVG,
 * GitHub READMEs and apps, and stops for people who prefer reduced motion.
 */
export function renderAnimatedSvg(spec: MascotSpec, state: AnimationState = 'idle', options: SvgOptions = {}): string {
  const p = options.idPrefix ?? `m-${spec.id}-${state}`;
  const s = stateSpec(spec, state);
  const frame = buildFrame(s.subject);
  const a = frame.anchors;
  const k = (name: string) => `${p}-${name}`;

  const shared = `
.${p} .eyes{transform-box:fill-box;transform-origin:50% 50%;animation:${k('blink')} 4.6s infinite}
.${p} .anim-spin,.${p} .wheel{transform-box:fill-box;transform-origin:50% 50%;animation:${k('spin')} 1.4s linear infinite}
.${p} .anim-flicker{transform-box:fill-box;transform-origin:50% 100%;animation:${k('flicker')} 1.3s ease-in-out infinite}
.${p} .anim-glow{transform-box:fill-box;transform-origin:50% 50%;animation:${k('glow')} 2.4s ease-in-out infinite}
.${p} .anim-bob{animation:${k('bob')} 3s ease-in-out infinite}
.${p} .anim-blink{animation:${k('led')} 1.6s steps(2,jump-none) infinite}
.${p} .anim-sway{transform-box:fill-box;transform-origin:50% 100%;animation:${k('sway')} 2.6s ease-in-out infinite}
@keyframes ${k('blink')}{0%,90%,96%,100%{transform:scaleY(1)}93%{transform:scaleY(.08)}}
@keyframes ${k('spin')}{to{transform:rotate(360deg)}}
@keyframes ${k('flicker')}{0%,100%{transform:scale(1,1);opacity:1}30%{transform:scale(.94,1.06);opacity:.9}60%{transform:scale(1.04,.96);opacity:1}}
@keyframes ${k('glow')}{0%,100%{opacity:.82;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
@keyframes ${k('bob')}{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes ${k('led')}{0%{opacity:1}100%{opacity:.35}}
@keyframes ${k('sway')}{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@media (prefers-reduced-motion:reduce){.${p} *{animation:none!important}}`;

  const body: Record<AnimationState, string> = {
    idle: `.${p} .char{transform-box:fill-box;transform-origin:50% 100%;animation:${k('breathe')} 3.2s ease-in-out infinite}
@keyframes ${k('breathe')}{0%,100%{transform:scale(1,1)}50%{transform:scale(1.014,.982)}}`,
    happy: `.${p} .char{transform-box:fill-box;transform-origin:50% 100%;animation:${k('hop')} 1.1s cubic-bezier(.3,0,.3,1) infinite}
@keyframes ${k('hop')}{0%,100%{transform:translateY(0) scale(1.04,.95)}15%{transform:translateY(0) scale(.97,1.04)}45%{transform:translateY(-22px) scale(1,1)}80%{transform:translateY(0) scale(1.03,.96)}}`,
    wave: `.${p} .char{transform-box:fill-box;transform-origin:50% 100%;animation:${k('breathe')} 3.2s ease-in-out infinite}
.${p} .arm-r{transform-box:fill-box;transform-origin:12% 88%;animation:${k('wave')} .55s ease-in-out infinite alternate}
@keyframes ${k('breathe')}{0%,100%{transform:scale(1,1)}50%{transform:scale(1.014,.982)}}
@keyframes ${k('wave')}{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}`,
    think: `.${p} .char{transform-box:fill-box;transform-origin:50% 100%;animation:${k('ponder')} 3.6s ease-in-out infinite}
.${p} .dot{animation:${k('dot')} 1.5s ease-in-out infinite}
@keyframes ${k('ponder')}{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ${k('dot')}{0%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-6px)}}`,
    celebrate: `.${p} .char{transform-box:fill-box;transform-origin:50% 100%;animation:${k('jump')} 1.3s cubic-bezier(.3,0,.3,1) infinite}
.${p} .bit{transform-box:fill-box;transform-origin:50% 50%;animation:${k('fall')} 2.2s linear infinite}
@keyframes ${k('jump')}{0%,100%{transform:translateY(0) scale(1.05,.94)}12%{transform:translateY(0) scale(.96,1.05)}40%{transform:translateY(-34px) rotate(-4deg)}60%{transform:translateY(-30px) rotate(4deg)}85%{transform:translateY(0) scale(1.03,.96)}}
@keyframes ${k('fall')}{0%{transform:translateY(-30px) rotate(0);opacity:0}15%{opacity:1}100%{transform:translateY(90px) rotate(260deg);opacity:0}}`,
  };

  let overlay = '';
  if (state === 'think') {
    const x = a.cx + Math.max(a.crown, 50) + 18;
    const y = a.top + 4;
    overlay = [0, 1, 2].map((i) => tag('circle', {
      class: 'dot', cx: x + i * 22, cy: y - i * 14, r: 8 + i * 2, fill: '#fff', stroke: lighten(spec.colors.body, 0.1), 'stroke-width': 3,
      style: `animation-delay:${i * 0.25}s`,
    })).join('');
  }
  if (state === 'celebrate') {
    const palette = [spec.colors.body, accentOf(spec), '#ffd166', '#ff5996', '#36c5f0', '#8fd3a6'];
    let seed = hash(spec.id);
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
    overlay = Array.from({ length: 18 }, (_, i) => {
      const x = 40 + rnd() * 432;
      const y = 20 + rnd() * 220;
      const color = palette[i % palette.length]!;
      const shape = i % 3 === 0
        ? tag('circle', { cx: x, cy: y, r: 5, fill: color })
        : tag('rect', { x: x - 4, y: y - 8, width: 8, height: 16, rx: 2, fill: color, transform: `rotate(${n(rnd() * 180)} ${n(x)} ${n(y)})` });
      return tag('g', { class: 'bit', style: `animation-delay:${n(rnd() * 2.2)}s` }, shape);
    }).join('');
  }

  return composeSvg(s, { ...options, idPrefix: p }, { style: shared + body[state], overlay });
}

/** Each state may show a different expression or pose of the same character. */
function stateSpec(spec: MascotSpec, state: AnimationState): MascotSpec {
  const joyful = state === 'happy' || state === 'celebrate';
  const canWave = spec.limbs !== 'none' && spec.limbs !== 'wheels';
  const face = joyful && spec.face.eyes !== 'pixel'
    ? { ...spec.face, eyes: 'happy' as const, mouth: spec.face.mouth === 'beak' || spec.face.mouth === 'none' ? spec.face.mouth : ('open' as const) }
    : spec.face;
  const pose = state === 'wave' && canWave ? 'wave' as const : spec.pose;
  return { ...spec, face, pose };
}
