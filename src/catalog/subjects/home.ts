import { capsule, ellipse, hole, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

/** Horizontal grille slots below the purifier's face. */
const PURIFIER_GRILLE = [298, 330, 362, 394].map((y) => capsule(196, y, 316, y, 9)).join('');

/** Three round blade tips peeking out between the face and the guard ring. */
const FAN_BLADES = [-90, 30, 150].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return ellipse(256 + 112 * Math.cos(a), 184 + 112 * Math.sin(a), 38);
}).join('');

const BREAD = roundRect(150, 118, 96, 120, 38) + roundRect(266, 118, 96, 120, 38);

/** Visible toast tops: rounded top, flat bottom tucked just under the toaster's top edge. */
const toastTop = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;

const POT_LEAVES = capsule(256, 196, 256, 70, 36) + capsule(222, 200, 150, 112, 32) + capsule(290, 200, 362, 112, 32);

export const HOME: SubjectDef[] = [
  {
    id: 'air-purifier', group: 'home', label: 'air purifier',
    prompt: 'a tall chubby rounded air purifier with a top vent and soft horizontal grille slots',
    path: roundRect(146, 90, 220, 354, 72),
    accentPath: roundRect(186, 110, 140, 26, 13) + PURIFIER_GRILLE,
    face: { x: 256, y: 212, w: 170, h: 100 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#eef1f4', accent: '#9fb3c8', limbs: 'nubs' },
  },
  {
    id: 'fan', group: 'home', label: 'desk fan',
    prompt: 'a chubby desk fan with a big round head, a soft guard ring, a short neck and a round base',
    path: ellipse(256, 184, 148) + roundRect(230, 300, 52, 100, 22) + roundRect(150, 388, 212, 58, 28),
    accentPath: ellipse(256, 184, 148) + hole(256, 184, 132) + FAN_BLADES,
    face: { x: 256, y: 180, w: 112, h: 74 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#f3f6f9', accent: '#6fbfe3', limbs: 'nubs' },
  },
  {
    id: 'toaster', group: 'home', label: 'toaster',
    prompt: 'a chubby rounded toaster with two slices of toast popping out of the top and a little side lever',
    path: BREAD + roundRect(96, 196, 320, 232, 72) + roundRect(404, 252, 42, 36, 16)
      + roundRect(130, 410, 64, 36, 14) + roundRect(318, 410, 64, 36, 14),
    accentPath: toastTop(150, 118, 96, 86, 38) + toastTop(266, 118, 96, 86, 38),
    face: { x: 256, y: 318, w: 200, h: 100 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#9ad0c2', accent: '#e9b872', limbs: 'nubs' },
  },
  {
    id: 'washing-machine', group: 'home', label: 'washing machine',
    prompt: 'a chubby rounded front-loading washing machine with a big round door and a little control panel',
    path: roundRect(106, 96, 300, 348, 52),
    accentPath: ellipse(256, 304, 114) + hole(256, 304, 90)
      + roundRect(146, 128, 110, 32, 16) + ellipse(352, 144, 20),
    face: { x: 256, y: 304, w: 130, h: 80 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#f2f4f7', accent: '#7f9cc7', limbs: 'nubs' },
  },
  {
    id: 'plant-pot', group: 'home', label: 'potted plant',
    prompt: 'a chubby round clay flower pot with a rim and three soft leaves sprouting out of the top',
    path: POT_LEAVES + roundRect(100, 214, 312, 66, 28)
      + roundedPolygon([[124, 250], [388, 250], [358, 446], [154, 446]], 34),
    accentPath: POT_LEAVES,
    face: { x: 256, y: 352, w: 170, h: 88 },
    builtInLegs: true,
    defaults: { material: 'clay', body: '#d9774a', accent: '#6cbf6a', limbs: 'nubs' },
  },
];
