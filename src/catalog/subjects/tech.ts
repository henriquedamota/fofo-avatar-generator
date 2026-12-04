import { capsule, ellipse, hole, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

/** Counter-clockwise rounded rect: cuts a see-through window when placed inside a clockwise outline. */
function cutRect(x: number, y: number, w: number, h: number, r: number): string {
  const k = Math.min(r, w / 2, h / 2);
  return `M${x + k} ${y}Q${x} ${y} ${x} ${y + k}V${y + h - k}Q${x} ${y + h} ${x + k} ${y + h}H${x + w - k}`
    + `Q${x + w} ${y + h} ${x + w} ${y + h - k}V${y + k}Q${x + w} ${y} ${x + w - k} ${y}Z`;
}

export const TECH: SubjectDef[] = [
  {
    id: 'tablet', group: 'tech', label: 'tablet',
    prompt: 'a chubby rounded tablet computer standing upright, with a thick soft bezel framing its screen',
    path: roundRect(128, 72, 256, 356, 54),
    accentPath: roundRect(128, 72, 256, 356, 54) + cutRect(152, 100, 208, 300, 30),
    face: { x: 256, y: 236, w: 176, h: 116 },
    defaults: { material: 'plastic', body: '#9fd8f5', accent: '#3b3f58', limbs: 'nubs' },
  },
  {
    id: 'phone', group: 'tech', label: 'phone',
    prompt: 'a chubby rounded smartphone standing upright, with a soft bezel around its screen and a small speaker slot on top',
    path: roundRect(158, 40, 196, 390, 58),
    accentPath: roundRect(158, 40, 196, 390, 58) + cutRect(176, 84, 160, 304, 34),
    face: { x: 256, y: 214, w: 136, h: 104 },
    defaults: { material: 'plastic', body: '#ffd3e2', accent: '#ff5a8a', limbs: 'nubs' },
  },
  {
    id: 'laptop', group: 'tech', label: 'laptop',
    prompt: 'a chubby rounded open laptop seen from the front, screen up, sitting on its thick keyboard base',
    path: roundRect(124, 104, 264, 236, 42)
      + roundedPolygon([[156, 330], [356, 330], [446, 440], [66, 440]], 28),
    accentPath: roundRect(124, 104, 264, 236, 42) + cutRect(148, 128, 216, 188, 26)
      + roundedPolygon([[180, 350], [332, 350], [384, 414], [128, 414]], 16),
    face: { x: 256, y: 222, w: 172, h: 108 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#c9d4e3', accent: '#55607a', limbs: 'none' },
  },
  {
    id: 'camera', group: 'tech', label: 'retro camera',
    prompt: 'a chubby rounded retro film camera seen from the front, with a big round lens, a viewfinder bump on top and a shutter button',
    path: roundRect(90, 160, 332, 268, 64) + roundRect(190, 110, 132, 70, 26) + roundRect(112, 126, 58, 50, 18),
    accentPath: ellipse(256, 238, 64) + hole(256, 238, 30) + roundRect(346, 186, 50, 34, 14),
    face: { x: 256, y: 360, w: 196, h: 90 },
    defaults: { material: 'plastic', body: '#f3e6cf', accent: '#3a3438', limbs: 'nubs' },
  },
  {
    id: 'game-controller', group: 'tech', label: 'game controller',
    prompt: 'a chubby rounded handheld game controller with two soft grips, a cross pad and round buttons',
    path: roundRect(80, 176, 352, 176, 80) + capsule(138, 300, 118, 384, 56) + capsule(374, 300, 394, 384, 56),
    accentPath: roundRect(100, 252, 70, 26, 10) + roundRect(122, 230, 26, 70, 10)
      + ellipse(366, 248, 16) + ellipse(398, 280, 16),
    face: { x: 268, y: 270, w: 150, h: 88 },
    builtInLegs: true,
    defaults: { material: 'plastic', body: '#7b6cf6', accent: '#ffd166', limbs: 'none' },
  },
  {
    id: 'robot', group: 'tech', label: 'robot',
    prompt: 'a round friendly toy robot with a big rounded head, a short antenna with a ball tip, side ear bolts and a small chest panel',
    path: roundRect(116, 96, 280, 212, 78) + roundRect(172, 290, 168, 138, 48)
      + roundRect(90, 162, 44, 80, 20) + roundRect(378, 162, 44, 80, 20)
      + capsule(256, 104, 256, 62, 13) + ellipse(256, 52, 26),
    accentPath: ellipse(256, 52, 26) + roundRect(214, 334, 84, 54, 18),
    face: { x: 256, y: 204, w: 192, h: 112 },
    defaults: { material: 'tin', body: '#8ecae6', accent: '#ff6b6b', limbs: 'nubs' },
  },
  {
    id: 'rocket', group: 'tech', label: 'rocket',
    prompt: 'a chubby rounded toy rocket standing upright, with a round porthole window and three soft fins',
    path: 'M256 34C320 34 362 150 362 250V384Q362 414 332 414H180Q150 414 150 384V250C150 150 192 34 256 34Z'
      + roundedPolygon([[160, 286], [94, 370], [94, 432], [166, 410]], 24)
      + roundedPolygon([[352, 286], [418, 370], [418, 432], [346, 410]], 24)
      + roundRect(202, 398, 108, 44, 18),
    accentPath: ellipse(256, 152, 42) + hole(256, 152, 24)
      + roundedPolygon([[160, 286], [94, 370], [94, 432], [166, 410]], 24)
      + roundedPolygon([[352, 286], [418, 370], [418, 432], [346, 410]], 24),
    face: { x: 256, y: 296, w: 164, h: 96 },
    builtInLegs: true,
    defaults: { material: 'vinyl', body: '#f4f1ea', accent: '#ff5a5f', limbs: 'none' },
  },
  {
    id: 'light-bulb', group: 'tech', label: 'light bulb',
    prompt: 'a chubby round light bulb with a soft glowing glass globe and a short ribbed screw base',
    path: ellipse(256, 196, 142, 136) + roundedPolygon([[178, 300], [334, 300], [318, 366], [194, 366]], 24)
      + roundRect(190, 350, 132, 74, 24) + roundRect(222, 414, 68, 28, 12),
    accentPath: roundRect(190, 350, 132, 34, 16) + roundRect(196, 390, 120, 34, 16) + roundRect(222, 414, 68, 28, 12),
    face: { x: 256, y: 196, w: 192, h: 116 },
    builtInLegs: true,
    defaults: { material: 'glass', body: '#ffe066', accent: '#9aa0ad', limbs: 'none' },
  },
  {
    id: 'speaker', group: 'tech', label: 'smart speaker',
    prompt: 'a chubby rounded cylindrical smart speaker covered in soft fabric, with a glowing light ring on top',
    path: roundRect(122, 132, 268, 296, 96),
    accentPath: ellipse(256, 168, 100, 24) + hole(256, 168, 72, 11),
    face: { x: 256, y: 296, w: 184, h: 110 },
    defaults: { material: 'knit', body: '#5d6b82', accent: '#7ee8ff', limbs: 'nubs' },
  },
];
