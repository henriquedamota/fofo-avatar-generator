import { capsule, capsuleBody, ellipse, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

export const FANTASY: SubjectDef[] = [
  {
    id: 'dragon', group: 'fantasy', label: 'baby dragon',
    prompt: 'a chubby baby medieval dragon with two small round horns, stubby wings, a curled tail and a light belly',
    path: capsuleBody(150, 272, 126, 124, 428)
      + roundedPolygon([[150, 250], [56, 168], [74, 236], [40, 270], [92, 300], [150, 320]], 22)
      + roundedPolygon([[362, 250], [456, 168], [438, 236], [472, 270], [420, 300], [362, 320]], 22)
      + capsule(360, 412, 430, 414, 26) + capsule(430, 414, 462, 372, 24) + capsule(462, 372, 440, 336, 22),
    accentPath: roundedPolygon([[184, 190], [162, 118], [236, 168]], 16) + roundedPolygon([[328, 190], [350, 118], [276, 168]], 16)
      + ellipse(256, 382, 80, 42),
    face: { x: 256, y: 264, w: 172, h: 110 },
    defaults: { material: 'plush', body: '#7cc77a', accent: '#fff0c2', limbs: 'stubby' },
  },
  {
    id: 'unicorn', group: 'fantasy', label: 'unicorn',
    prompt: 'a chubby round baby unicorn pony with a short spiral horn, pointy ears, a puffy mane and tail and four stubby legs',
    path: ellipse(262, 236, 136, 120)
      + roundRect(160, 300, 212, 112, 52)
      + roundRect(176, 380, 54, 70, 22) + roundRect(302, 380, 54, 70, 22)
      + roundedPolygon([[234, 128], [262, 32], [290, 128]], 16)
      + roundedPolygon([[170, 168], [164, 86], [226, 128]], 18) + roundedPolygon([[354, 168], [360, 86], [298, 128]], 18),
    accentPath: roundedPolygon([[238, 120], [262, 32], [286, 120]], 14)
      + ellipse(196, 136, 40, 30) + ellipse(140, 184, 44) + ellipse(126, 240, 46) + ellipse(130, 300, 42) + ellipse(152, 346, 34)
      + ellipse(400, 318, 34) + ellipse(424, 364, 34) + ellipse(416, 410, 28),
    face: { x: 276, y: 250, w: 176, h: 106 },
    builtInLegs: true,
    defaults: { material: 'porcelain', body: '#f6ecfb', accent: '#f2c14e', limbs: 'none' },
  },
  {
    id: 'dinosaur', group: 'fantasy', label: 'baby dinosaur',
    prompt: 'a chubby round baby T-rex with tiny arms, a row of soft rounded back plates and a short thick tail',
    path: capsuleBody(150, 270, 130, 132, 430)
      + capsule(150, 400, 80, 420, 30) + capsule(80, 420, 44, 384, 22),
    accentPath: roundedPolygon([[196, 178], [212, 112], [252, 160]], 14)
      + roundedPolygon([[248, 156], [268, 92], [300, 158]], 14)
      + roundedPolygon([[296, 166], [330, 112], [338, 186]], 14)
      + ellipse(256, 386, 76, 38),
    face: { x: 256, y: 262, w: 176, h: 110 },
    defaults: { material: 'vinyl', body: '#6fc3a2', accent: '#ffd27a', limbs: 'stubby' },
  },
  {
    id: 'yeti', group: 'fantasy', label: 'yeti',
    prompt: 'a big fluffy round yeti covered in shaggy white fur, with a tuft on its head',
    path: capsuleBody(130, 262, 138, 142, 428)
      + roundedPolygon([[206, 150], [222, 76], [256, 128], [290, 70], [306, 150]], 18)
      + ellipse(120, 300, 40) + ellipse(392, 300, 40) + ellipse(126, 370, 40) + ellipse(386, 370, 40),
    accentPath: ellipse(256, 380, 70, 36),
    face: { x: 256, y: 246, w: 184, h: 112 },
    defaults: { material: 'shaggy', body: '#f1f5fb', accent: '#d5e2f3', limbs: 'stubby' },
  },
];
