import { capsule, ellipse, hole, roundRect, roundedPolygon, starPoints } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

/** Scalloped outline of six round petals, as one clockwise subpath around (cx, cy). */
function petalOutline(cx: number, cy: number, d: number, r: number, count = 6): string {
  const half = Math.PI / count;
  const mid = d * Math.cos(half);
  const reach = mid + Math.sqrt(r * r - (d * Math.sin(half)) ** 2);
  const at = (i: number) => {
    const a = (2 * half) * i - Math.PI / 2 - half;
    return `${(cx + reach * Math.cos(a)).toFixed(1)} ${(cy + reach * Math.sin(a)).toFixed(1)}`;
  };
  let p = `M${at(0)}`;
  for (let i = 1; i <= count; i++) p += `A${r} ${r} 0 1 1 ${at(i)}`;
  return `${p}Z`;
}

const PETALS = petalOutline(256, 252, 112, 64);

export const NATURE: SubjectDef[] = [
  {
    id: 'leaf', group: 'nature', label: 'leaf',
    prompt: 'a plump rounded leaf with a short curled stem on top and soft veins',
    path: 'M256 70C340 112 412 210 406 298C400 378 336 426 256 426C176 426 112 378 106 298C100 210 172 112 256 70Z'
      + ellipse(256, 90, 24) + capsule(256, 84, 286, 44, 13),
    accentPath: capsule(256, 104, 256, 214, 8) + capsule(256, 364, 256, 410, 8)
      + capsule(256, 176, 200, 140, 7) + capsule(256, 176, 312, 140, 7),
    face: { x: 256, y: 292, w: 180, h: 100 },
    defaults: { material: 'felt', body: '#7cc46a', accent: '#4e8f45', limbs: 'nubs' },
  },
  {
    id: 'flower', group: 'nature', label: 'flower',
    prompt: 'a chubby daisy-like flower head with six round petals around a big round center',
    path: PETALS + ellipse(256, 252, 110),
    accentPath: PETALS + hole(256, 252, 100),
    face: { x: 256, y: 250, w: 150, h: 90 },
    defaults: { material: 'felt', body: '#ffd447', accent: '#ff8fb8', limbs: 'nubs' },
  },
  {
    id: 'cactus', group: 'nature', label: 'potted cactus',
    prompt: 'a chubby round-topped cactus with two stubby arms, sitting in a little clay pot',
    path: capsule(256, 150, 256, 300, 92)
      + capsule(126, 196, 126, 272, 34) + capsule(126, 282, 200, 282, 34)
      + capsule(386, 166, 386, 242, 34) + capsule(386, 252, 312, 252, 34)
      + roundRect(140, 350, 232, 46, 20) + roundRect(160, 380, 192, 66, 24),
    accentPath: roundRect(140, 350, 232, 46, 20) + roundRect(160, 380, 192, 66, 24),
    face: { x: 256, y: 212, w: 150, h: 92 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#6cc070', accent: '#d9774a', limbs: 'none' },
  },
  {
    id: 'mushroom', group: 'nature', label: 'mushroom',
    prompt: 'a chubby mushroom with a big round spotted cap and a short thick stem',
    path: 'M66 276C66 154 156 84 256 84C356 84 446 154 446 276Q446 306 416 306H96Q66 306 66 276Z'
      + roundRect(180, 290, 152, 156, 56),
    accentPath: roundRect(180, 304, 152, 142, 56)
      + ellipse(128, 228, 26) + ellipse(384, 228, 26) + ellipse(256, 126, 28)
      + ellipse(176, 146, 18) + ellipse(336, 146, 18),
    face: { x: 256, y: 228, w: 180, h: 96 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#e5534b', accent: '#fff1d6', limbs: 'nubs' },
  },
  {
    id: 'sun', group: 'nature', label: 'sun',
    prompt: 'a chubby round sun with a ring of fat rounded rays',
    path: roundedPolygon(starPoints(256, 250, 196, 150, 12), 22),
    accentPath: roundedPolygon(starPoints(256, 250, 196, 150, 12), 22) + hole(256, 250, 132),
    face: { x: 256, y: 250, w: 180, h: 110 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#ffd447', accent: '#ff9f3a', limbs: 'nubs' },
  },
  {
    id: 'moon', group: 'nature', label: 'crescent moon',
    prompt: 'a chubby crescent moon with soft rounded tips and a few little craters',
    path: 'M300 420A180 180 0 1 1 300 80A260 260 0 0 0 300 420Z' + ellipse(290, 96, 17) + ellipse(290, 404, 17),
    accentPath: ellipse(116, 334, 18) + ellipse(172, 386, 14) + ellipse(132, 150, 14),
    face: { x: 150, y: 250, w: 130, h: 80 },
    defaults: { material: 'felt', body: '#ffe27a', accent: '#f2c14e', limbs: 'nubs' },
  },
  {
    id: 'planet', group: 'nature', label: 'ringed planet',
    prompt: 'a chubby round planet with a wide flat ring around its middle',
    path: ellipse(256, 270, 158) + ellipse(256, 320, 236, 56) + hole(256, 320, 196, 30),
    accentPath: 'M492 320A236 56 0 0 1 20 320L60 320A196 30 0 0 0 452 320Z'
      + 'M20 320A236 56 0 0 1 100 278L100 302A196 30 0 0 0 60 320Z'
      + 'M412 278A236 56 0 0 1 492 320L452 320A196 30 0 0 0 412 302Z',
    face: { x: 256, y: 236, w: 180, h: 104 },
    defaults: { material: 'vinyl', body: '#9b8cff', accent: '#ffcf6b', limbs: 'nubs' },
  },
];
