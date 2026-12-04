import { capsule, capsuleBody, ellipse, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

export const ANIMALS: SubjectDef[] = [
  {
    id: 'bunny', group: 'animal', label: 'bunny',
    prompt: 'a round bunny with two tall soft ears',
    path: capsuleBody(150, 270, 126, 118, 428) + capsule(214, 178, 198, 56, 24) + capsule(298, 178, 314, 56, 24),
    accentPath: capsule(212, 150, 201, 72, 10) + capsule(300, 150, 311, 72, 10),
    face: { x: 256, y: 262, w: 168, h: 112 },
    defaults: { material: 'knit', body: '#f4a6b8', accent: '#ffd9e2', limbs: 'stubby' },
  },
  {
    id: 'bear', group: 'animal', label: 'teddy bear',
    prompt: 'a chubby round teddy bear with two round ears and a light round tummy',
    path: capsuleBody(136, 266, 136, 126, 428) + ellipse(158, 162, 44) + ellipse(354, 162, 44),
    accentPath: ellipse(158, 162, 22) + ellipse(354, 162, 22) + ellipse(256, 382, 66, 38),
    face: { x: 256, y: 256, w: 176, h: 112 },
    defaults: { material: 'plush', body: '#b27b52', accent: '#f1d6b4', limbs: 'stubby' },
  },
  {
    id: 'cat', group: 'animal', label: 'cat',
    prompt: 'a round kitten with two pointy soft ears and a curled tail',
    path: capsuleBody(148, 272, 128, 120, 428)
      + roundedPolygon([[136, 214], [150, 78], [246, 168]], 26) + roundedPolygon([[376, 214], [362, 78], [266, 168]], 26)
      + capsule(356, 408, 420, 400, 24) + capsule(420, 400, 446, 356, 24) + capsule(446, 356, 436, 300, 24),
    accentPath: roundedPolygon([[160, 190], [164, 116], [218, 166]], 14) + roundedPolygon([[352, 190], [348, 116], [294, 166]], 14),
    face: { x: 256, y: 264, w: 172, h: 112 },
    defaults: { material: 'velvet', body: '#f2a65a', accent: '#ffe3c4', limbs: 'stubby' },
  },
  {
    id: 'lamb', group: 'animal', label: 'lamb',
    prompt: 'a fluffy round lamb with a curly wool cloud body and two floppy ears',
    path: capsuleBody(150, 270, 128, 124, 428)
      + ellipse(186, 176, 50) + ellipse(256, 150, 54) + ellipse(326, 176, 50)
      + ellipse(142, 250, 42) + ellipse(370, 250, 42)
      + capsule(126, 262, 70, 300, 26) + capsule(386, 262, 442, 300, 26),
    accentPath: capsule(126, 262, 70, 300, 18) + capsule(386, 262, 442, 300, 18),
    face: { x: 256, y: 284, w: 176, h: 108 },
    defaults: { material: 'wool', body: '#f8f2e6', accent: '#f0b9b0', limbs: 'nubs' },
  },
  {
    id: 'bird', group: 'animal', label: 'songbird',
    prompt: 'a round plump little songbird like a dove, with a tiny beak, a small tail and a little head tuft',
    path: ellipse(256, 290, 148, 138)
      + roundedPolygon([[150, 236], [60, 130], [40, 186], [128, 330]], 22)
      + capsule(246, 168, 228, 118, 18) + capsule(266, 168, 292, 124, 18),
    accentPath: roundedPolygon([[392, 244], [462, 274], [392, 304]], 14),
    face: { x: 270, y: 260, w: 170, h: 108 },
    builtInLegs: false,
    defaults: { material: 'felt', body: '#8fc9f0', accent: '#ffb347', limbs: 'nubs' },
  },
  {
    id: 'fox', group: 'animal', label: 'fox',
    prompt: 'a round little fox with two big pointy ears and a big fluffy tail with a white tip',
    path: capsuleBody(150, 272, 128, 118, 428)
      + roundedPolygon([[132, 222], [128, 66], [238, 168]], 28) + roundedPolygon([[380, 222], [384, 66], [274, 168]], 28)
      + roundedPolygon([[330, 430], [424, 428], [474, 340], [462, 222], [404, 210], [396, 320], [340, 376]], 34),
    accentPath: roundedPolygon([[158, 196], [152, 106], [214, 164]], 14) + roundedPolygon([[354, 196], [360, 106], [298, 164]], 14)
      + roundedPolygon([[462, 270], [462, 222], [404, 210], [402, 262]], 22),
    face: { x: 256, y: 264, w: 170, h: 110 },
    defaults: { material: 'plush', body: '#f07c3a', accent: '#fff3e4', limbs: 'stubby' },
  },
  {
    id: 'penguin', group: 'animal', label: 'penguin',
    prompt: 'a round egg-shaped baby penguin with a dark back and a white tummy',
    path: capsuleBody(120, 262, 128, 136, 430),
    accentPath: ellipse(256, 374, 86, 54),
    face: { x: 256, y: 238, w: 172, h: 112 },
    defaults: { material: 'vinyl', body: '#3a4a6b', accent: '#f6f3ea', limbs: 'wings' },
  },
  {
    id: 'owl', group: 'animal', label: 'owl',
    prompt: 'a round fluffy owl with two little ear tufts, big round eye patches and a scalloped light chest',
    path: capsuleBody(150, 262, 138, 130, 428)
      + roundedPolygon([[126, 226], [92, 124], [196, 164]], 26) + roundedPolygon([[386, 226], [420, 124], [316, 164]], 26),
    accentPath: ellipse(214, 260, 36) + ellipse(298, 260, 36)
      + ellipse(256, 392, 86, 34) + ellipse(208, 366, 26) + ellipse(256, 358, 26) + ellipse(304, 366, 26),
    face: { x: 256, y: 258, w: 196, h: 100 },
    defaults: { material: 'felt', body: '#c09070', accent: '#f6e4c4', limbs: 'wings' },
  },
  {
    id: 'whale', group: 'animal', label: 'whale',
    prompt: 'a chubby round baby whale with a tail fluke curling up behind it',
    path: 'M70 330C70 220 160 176 256 176C352 176 412 230 418 320C420 420 360 440 250 440C140 440 70 420 70 330Z'
      + capsule(380, 380, 440, 260, 30)
      + ellipse(420, 222, 48, 30),
    accentPath: 'M110 380C150 412 200 424 250 424C310 424 360 414 386 388C370 430 320 438 250 438C170 438 124 420 110 380Z',
    face: { x: 236, y: 290, w: 190, h: 110 },
    builtInLegs: true,
    defaults: { material: 'rubber', body: '#5d8fe0', accent: '#dce9ff', limbs: 'nubs' },
  },
  {
    id: 'octopus', group: 'animal', label: 'octopus',
    prompt: 'a round little octopus with a big dome head and short curly tentacles',
    path: ellipse(256, 236, 150, 146)
      + capsule(146, 320, 108, 412, 30) + capsule(108, 412, 78, 400, 26)
      + capsule(210, 340, 200, 418, 30) + capsule(200, 418, 176, 424, 26)
      + capsule(302, 340, 312, 418, 30) + capsule(312, 418, 336, 424, 26)
      + capsule(366, 320, 404, 412, 30) + capsule(404, 412, 434, 400, 26),
    accentPath: ellipse(196, 140, 20) + ellipse(318, 128, 14) + ellipse(352, 182, 16),
    face: { x: 256, y: 262, w: 190, h: 112 },
    builtInLegs: true,
    defaults: { material: 'gel', body: '#ff8fb1', accent: '#ffc9da', limbs: 'none' },
  },
  {
    id: 'frog', group: 'animal', label: 'frog',
    prompt: 'a squat round frog with two big eye bumps on top and a pale belly',
    path: 'M82 350C82 250 160 210 256 210C352 210 430 250 430 350C430 420 380 430 256 430C132 430 82 420 82 350Z'
      + ellipse(174, 206, 54) + ellipse(338, 206, 54),
    accentPath: ellipse(256, 392, 90, 34),
    face: { x: 256, y: 292, w: 200, h: 100 },
    defaults: { material: 'vinyl', body: '#7cc46a', accent: '#e8f6c9', limbs: 'nubs' },
  },
  {
    id: 'bee', group: 'animal', label: 'bumblebee',
    prompt: 'a round fuzzy bumblebee with two stripes on its tummy and small wings',
    path: ellipse(256, 290, 150, 138)
      + capsule(174, 196, 132, 160, 40) + capsule(338, 196, 380, 160, 40)
      + capsule(232, 168, 204, 98, 13) + ellipse(200, 88, 24) + capsule(280, 168, 308, 98, 13) + ellipse(312, 88, 24),
    accentPath: 'M116 320C200 338 312 338 396 320C400 334 401 346 400 358C312 376 200 376 112 358C111 346 112 334 116 320Z'
      + 'M140 384C210 398 302 398 372 384C360 404 344 416 326 424C280 430 232 430 186 424C168 416 152 404 140 384Z',
    face: { x: 256, y: 244, w: 180, h: 100 },
    defaults: { material: 'velvet', body: '#ffc93c', accent: '#4a3a2c', limbs: 'nubs' },
  },
];
