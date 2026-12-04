import { capsule, ellipse, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

export const VEHICLES: SubjectDef[] = [
  {
    id: 'car', group: 'vehicle', label: 'toy car',
    prompt: 'a chubby rounded toy car seen from the side, with a bubbly cabin on top',
    path: roundRect(88, 246, 336, 150, 64)
      + 'M146 262C150 214 188 172 256 172C324 172 362 214 366 262Z',
    accentPath: roundRect(178, 192, 70, 58, 20) + roundRect(264, 192, 70, 58, 20),
    face: { x: 256, y: 322, w: 200, h: 96 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#e5483b', accent: '#cfe6fa', limbs: 'wheels' },
  },
  {
    id: 'bus', group: 'vehicle', label: 'toy bus',
    prompt: 'a chubby rounded toy bus seen from the side, long and tall, with a row of big soft windows',
    path: roundRect(52, 146, 408, 250, 60),
    accentPath: roundRect(80, 174, 78, 64, 20) + roundRect(170, 174, 78, 64, 20)
      + roundRect(260, 174, 78, 64, 20) + roundRect(350, 174, 82, 64, 20),
    face: { x: 256, y: 318, w: 220, h: 96 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#ffc83d', accent: '#cfe6fa', limbs: 'wheels' },
  },
  {
    id: 'plane', group: 'vehicle', label: 'toy plane',
    prompt: 'a chubby rounded toy propeller plane seen from the side, with a fat round body, a stubby wing, a tail fin and a little cockpit window',
    path: roundRect(56, 206, 384, 160, 80)
      + roundedPolygon([[64, 262], [86, 116], [148, 116], [196, 236]], 26)
      + roundedPolygon([[206, 300], [326, 300], [292, 396], [218, 396]], 26)
      + capsule(462, 222, 462, 350, 15) + ellipse(446, 286, 24),
    accentPath: roundedPolygon([[206, 300], [326, 300], [292, 396], [218, 396]], 26)
      + roundRect(384, 230, 46, 38, 16) + capsule(462, 222, 462, 350, 15),
    face: { x: 290, y: 258, w: 164, h: 74 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#5aa9e6', accent: '#ffd166', limbs: 'wheels' },
  },
  {
    id: 'boat', group: 'vehicle', label: 'tugboat',
    prompt: 'a chubby rounded toy tugboat with a deep hull, a big round cabin and a short smokestack',
    path: roundedPolygon([[46, 300], [468, 278], [424, 442], [104, 442]], 36)
      + roundRect(138, 146, 240, 170, 52) + roundRect(304, 72, 72, 100, 24),
    accentPath: roundedPolygon([[46, 300], [468, 278], [424, 442], [104, 442]], 36)
      + roundRect(304, 72, 72, 36, 18),
    face: { x: 260, y: 230, w: 172, h: 100 },
    builtInLegs: true,
    defaults: { material: 'wood', body: '#f6efe2', accent: '#e5483b', limbs: 'none' },
  },
  {
    id: 'scooter', group: 'vehicle', label: 'scooter',
    prompt: 'a chubby rounded toy motor scooter seen from the side, with a round rear body, a padded seat, a footboard and a front column with handlebars',
    path: roundRect(184, 226, 246, 170, 80) + roundRect(110, 336, 200, 60, 26)
      + capsule(138, 370, 160, 156, 32) + capsule(120, 148, 196, 148, 20),
    accentPath: capsule(242, 220, 392, 220, 22) + ellipse(148, 196, 20),
    face: { x: 310, y: 312, w: 170, h: 92 },
    builtInLegs: true,
    defaults: { material: 'vinyl', body: '#7fd1b9', accent: '#5a3e36', limbs: 'wheels' },
  },
];
