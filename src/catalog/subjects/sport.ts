import { capsule, ellipse, hole, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

type Pt = [number, number];

/** A soft band along a quadratic curve, built from overlapping capsules (all clockwise). */
function curveBand(p0: Pt, c: Pt, p1: Pt, r: number, steps = 8): string {
  const at = (t: number): Pt => [
    (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t ** 2 * p1[0],
    (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t ** 2 * p1[1],
  ];
  let d = '';
  for (let i = 0; i < steps; i++) {
    const [ax, ay] = at(i / steps);
    const [bx, by] = at((i + 1) / steps);
    d += capsule(ax, ay, bx, by, r);
  }
  return d;
}

/** A regular pentagon patch with soft corners. */
function pentagon(cx: number, cy: number, r: number): string {
  const pts: Pt[] = [0, 1, 2, 3, 4].map((i) => {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return roundedPolygon(pts, 10);
}

/** Patches sit on the rim, around the face: bottom, lower sides and upper diagonals. */
const SOCCER_PATCHES = [90, 18, 162, -54, -126].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return pentagon(256 + 118 * Math.cos(a), 268 + 118 * Math.sin(a), 30);
}).join('');

export const SPORTS: SubjectDef[] = [
  {
    id: 'soccer-ball', group: 'sport', label: 'soccer ball',
    prompt: 'a round chubby soccer ball with soft dark pentagon patches around its rim',
    path: ellipse(256, 268, 160),
    accentPath: SOCCER_PATCHES,
    face: { x: 256, y: 266, w: 160, h: 100 },
    defaults: { material: 'felt', body: '#f7f6f0', accent: '#2f2f3a', limbs: 'nubs' },
  },
  {
    id: 'basketball', group: 'sport', label: 'basketball',
    prompt: 'a round chubby basketball with soft curved seam lines',
    path: ellipse(256, 268, 160),
    accentPath: curveBand([190, 136], [96, 268], [190, 400], 10)
      + curveBand([322, 136], [416, 268], [322, 400], 10)
      + capsule(104, 268, 160, 268, 10) + capsule(352, 268, 408, 268, 10)
      + capsule(256, 118, 256, 194, 10) + capsule(256, 336, 256, 418, 10),
    face: { x: 256, y: 266, w: 150, h: 100 },
    defaults: { material: 'rubber', body: '#f08a3c', accent: '#5a2e1c', limbs: 'nubs' },
  },
  {
    id: 'tennis-ball', group: 'sport', label: 'tennis ball',
    prompt: 'a round fuzzy tennis ball with a soft curving white seam',
    path: ellipse(256, 268, 160),
    accentPath: curveBand([150, 172], [256, 236], [362, 172], 11)
      + curveBand([150, 366], [256, 302], [362, 366], 11),
    face: { x: 256, y: 270, w: 168, h: 76 },
    defaults: { material: 'felt', body: '#d4e84a', accent: '#fbfbf2', limbs: 'nubs' },
  },
  {
    id: 'trophy', group: 'sport', label: 'trophy',
    prompt: 'a chubby trophy cup with two round loop handles, a short stem and a block base',
    path: 'M134 104H378Q398 104 398 124C398 262 346 330 256 330C166 330 114 262 114 124Q114 104 134 104Z'
      + ellipse(118, 186, 50, 58) + hole(118, 186, 24, 32)
      + ellipse(394, 186, 50, 58) + hole(394, 186, 24, 32)
      + roundRect(218, 300, 76, 84, 18) + roundRect(156, 370, 200, 76, 24),
    accentPath: roundRect(156, 370, 200, 76, 24),
    face: { x: 256, y: 206, w: 176, h: 100 },
    builtInLegs: true,
    defaults: { material: 'metal', body: '#f4c542', accent: '#8a5a3c', limbs: 'none' },
  },
  {
    id: 'sneaker', group: 'sport', label: 'sneaker',
    prompt: 'a chubby rounded sneaker seen from the side, with a thick soft sole and a puffy toe',
    path: 'M120 178C156 162 214 166 242 194C300 220 370 244 414 274C446 296 446 380 404 384H124C96 384 90 340 92 300C94 236 98 190 120 178Z'
      + roundRect(80, 368, 370, 76, 34),
    accentPath: roundRect(80, 368, 370, 76, 34) + capsule(262, 228, 294, 212, 11) + capsule(302, 248, 334, 232, 11),
    face: { x: 228, y: 314, w: 176, h: 90 },
    builtInLegs: true,
    defaults: { material: 'knit', body: '#5aa9e6', accent: '#f6f4ee', limbs: 'none' },
  },
];
