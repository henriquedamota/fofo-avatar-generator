import { capsule, ellipse, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

/** Soft scallops hanging under a shop awning, left to right. */
const scallops = (x0: number, x1: number, y: number, count: number): string => {
  const r = (x1 - x0) / count / 2;
  return Array.from({ length: count }, (_, i) => ellipse(x0 + r + i * r * 2, y, r, r * 0.8)).join('');
};

export const BUILDINGS: SubjectDef[] = [
  {
    id: 'house', group: 'building', label: 'little house',
    prompt: 'a cosy little house with a pitched roof and a small chimney',
    path: roundRect(124, 226, 264, 208, 44) + roundRect(318, 130, 40, 96, 12)
      + roundedPolygon([[96, 256], [256, 98], [416, 256]], 30),
    accentPath: roundedPolygon([[96, 256], [256, 98], [416, 256]], 30) + roundRect(226, 352, 60, 82, 26),
    face: { x: 256, y: 306, w: 176, h: 80 },
    builtInLegs: true,
    defaults: { material: 'wood', body: '#f6e7cf', accent: '#c66b4a', limbs: 'none' },
  },
  {
    id: 'apartment', group: 'building', label: 'apartment block',
    prompt: 'a small chunky rounded apartment block with rows of soft square windows and a little front door',
    path: roundRect(136, 76, 240, 362, 40) + roundRect(122, 62, 268, 40, 18),
    accentPath: roundRect(160, 118, 50, 46, 14) + roundRect(231, 118, 50, 46, 14) + roundRect(302, 118, 50, 46, 14)
      + roundRect(160, 180, 50, 46, 14) + roundRect(231, 180, 50, 46, 14) + roundRect(302, 180, 50, 46, 14)
      + roundRect(222, 364, 68, 74, 26),
    face: { x: 256, y: 294, w: 180, h: 100 },
    builtInLegs: true,
    defaults: { material: 'clay', body: '#f2b5a0', accent: '#fff3c4', limbs: 'none' },
  },
  {
    id: 'shop', group: 'building', label: 'little shop',
    prompt: 'a cosy little storefront with a scalloped awning, a small sign board on top and a front door',
    path: roundRect(112, 176, 288, 262, 40) + roundRect(176, 92, 160, 70, 26)
      + roundRect(92, 150, 328, 64, 26),
    accentPath: roundRect(92, 150, 328, 64, 26) + scallops(92, 420, 214, 5)
      + roundRect(226, 366, 60, 72, 24),
    face: { x: 256, y: 300, w: 180, h: 96 },
    builtInLegs: true,
    defaults: { material: 'wood', body: '#fff0d6', accent: '#ff6f91', limbs: 'none' },
  },
  {
    id: 'castle', group: 'building', label: 'castle',
    prompt: 'a cute chunky toy castle with two round towers with cone roofs, a soft crenellated wall and an arched door',
    path: roundRect(146, 196, 220, 242, 30)
      + roundRect(160, 168, 48, 46, 14) + roundRect(232, 168, 48, 46, 14) + roundRect(304, 168, 48, 46, 14)
      + roundRect(78, 158, 100, 280, 34) + roundRect(334, 158, 100, 280, 34)
      + roundedPolygon([[64, 174], [128, 54], [192, 174]], 24) + roundedPolygon([[320, 174], [384, 54], [448, 174]], 24),
    accentPath: roundedPolygon([[64, 174], [128, 54], [192, 174]], 24) + roundedPolygon([[320, 174], [384, 54], [448, 174]], 24)
      + 'M222 438V392C222 366 238 352 256 352C274 352 290 366 290 392V438Z',
    face: { x: 256, y: 284, w: 172, h: 96 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#d8cdf0', accent: '#7b6cf6', limbs: 'none' },
  },
  {
    id: 'tent', group: 'building', label: 'camping tent',
    prompt: 'a chubby rounded camping tent with soft curved sides, a little flag pole on top and a door flap',
    path: 'M256 70C300 70 340 150 380 250C410 330 448 392 448 414Q448 440 420 440H92Q64 440 64 414C64 392 102 330 132 250C172 150 212 70 256 70Z'
      + capsule(256, 84, 256, 44, 12) + ellipse(256, 42, 20),
    accentPath: roundedPolygon([[256, 300], [324, 440], [188, 440]], 18) + ellipse(256, 42, 20),
    face: { x: 256, y: 238, w: 150, h: 86 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#f4a259', accent: '#5a3e36', limbs: 'none' },
  },
];
