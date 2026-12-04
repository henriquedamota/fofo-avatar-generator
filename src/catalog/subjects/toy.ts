import { capsule, ellipse, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

export const TOYS: SubjectDef[] = [
  {
    id: 'wind-up-robot', group: 'toy', label: 'wind-up tin robot',
    prompt: 'a vintage tin wind-up toy robot with a big boxy head, round ear bolts, a small boxy body and a wind-up key in its back',
    path: roundRect(120, 112, 272, 184, 44)
      + roundRect(170, 280, 172, 148, 32)
      + roundRect(90, 166, 44, 76, 18) + roundRect(378, 166, 44, 76, 18)
      + capsule(342, 354, 404, 354, 16)
      + ellipse(420, 326, 28) + ellipse(420, 382, 28),
    accentPath: roundRect(90, 166, 44, 76, 18) + roundRect(378, 166, 44, 76, 18)
      + capsule(342, 354, 404, 354, 12) + ellipse(420, 326, 22) + ellipse(420, 382, 22)
      + roundRect(212, 320, 88, 66, 18),
    face: { x: 256, y: 204, w: 200, h: 118 },
    defaults: { material: 'tin', body: '#a9bccb', accent: '#e05a47', limbs: 'stubby' },
  },
  {
    id: 'rubber-duck', group: 'toy', label: 'rubber duck',
    prompt: 'a classic round rubber bath duck with a big head, a flat beak and a perky tail',
    path: ellipse(276, 352, 178, 92)
      + ellipse(236, 212, 124, 112)
      + roundedPolygon([[412, 340], [470, 262], [450, 372]], 22),
    accentPath: roundRect(54, 194, 110, 56, 28),
    face: { x: 248, y: 206, w: 168, h: 104 },
    builtInLegs: true,
    defaults: { material: 'rubber', body: '#ffd23f', accent: '#ff8a3d', limbs: 'none' },
  },
  {
    id: 'spinning-top', group: 'toy', label: 'spinning top',
    prompt: 'a chubby wooden spinning top with a round knob handle on top, a wide striped belly and a rounded tip',
    path: capsule(256, 160, 256, 84, 26)
      + roundedPolygon([[100, 232], [256, 168], [412, 232], [404, 320], [256, 448], [108, 320]], 48),
    accentPath: capsule(256, 150, 256, 84, 20)
      + 'M140 340C200 360 312 360 372 340C352 370 330 392 310 408C276 414 236 414 202 408C182 392 160 370 140 340Z',
    face: { x: 256, y: 268, w: 200, h: 88 },
    builtInLegs: true,
    defaults: { material: 'wood', body: '#e8607a', accent: '#ffd166', limbs: 'none' },
  },
  {
    id: 'pull-toy-dog', group: 'toy', label: 'wooden pull-along dog',
    prompt: 'a vintage wooden pull-along toy dog with a big round head, floppy ears, short block legs and wheels',
    path: ellipse(196, 210, 120, 110)
      + roundRect(170, 250, 250, 124, 50)
      + roundRect(186, 340, 52, 70, 18) + roundRect(354, 340, 52, 70, 18)
      + capsule(404, 284, 450, 220, 22),
    accentPath: capsule(94, 150, 80, 250, 26) + capsule(300, 150, 314, 250, 26),
    face: { x: 196, y: 222, w: 150, h: 100 },
    builtInLegs: true,
    defaults: { material: 'wood', body: '#d9a066', accent: '#7a4a2a', limbs: 'wheels' },
  },
  {
    id: 'tin-rocket-on-stand', group: 'toy', label: 'tin rocket on a stand',
    prompt: 'a vintage tin toy rocket standing on a round display stand, with a rounded nose cone and three chunky fins',
    path: roundRect(164, 124, 184, 272, 80)
      + roundedPolygon([[180, 160], [256, 36], [332, 160]], 40)
      + roundedPolygon([[178, 296], [100, 370], [104, 418], [184, 398]], 20)
      + roundedPolygon([[334, 296], [412, 370], [408, 418], [328, 398]], 20)
      + roundRect(222, 380, 68, 50, 16) + roundRect(140, 414, 232, 36, 18),
    accentPath: roundedPolygon([[178, 296], [100, 370], [104, 418], [184, 398]], 20)
      + roundedPolygon([[334, 296], [412, 370], [408, 418], [328, 398]], 20)
      + roundedPolygon([[214, 110], [256, 36], [298, 110]], 26)
      + roundRect(140, 414, 232, 36, 18),
    face: { x: 256, y: 262, w: 150, h: 100 },
    builtInLegs: true,
    defaults: { material: 'tin', body: '#d9483b', accent: '#cfd8e2', limbs: 'none' },
  },
];
