import { capsule, ellipse, hole, roundRect, roundedPolygon } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

/** Drippy frosting cap on the donut: drips fall at the sides, never over the face. */
const DONUT_FROSTING = 'M74 282A182 128 0 0 1 438 282'
  + 'C442 314 430 346 410 346C390 346 388 316 376 300C356 278 326 264 256 264'
  + 'C186 264 156 278 136 300C124 316 122 346 102 346C82 346 70 314 74 282Z';

export const FOODS: SubjectDef[] = [
  {
    id: 'donut', group: 'food', label: 'donut',
    prompt: 'a chubby ring donut with drippy frosting on top',
    path: ellipse(256, 284, 196, 142) + hole(256, 214, 50, 24),
    accentPath: DONUT_FROSTING + hole(256, 214, 50, 24),
    face: { x: 256, y: 328, w: 168, h: 76 },
    defaults: { material: 'felt', body: '#e0a466', accent: '#ff8fb8', limbs: 'nubs' },
  },
  {
    id: 'cupcake', group: 'food', label: 'cupcake',
    prompt: 'a chubby cupcake with a big puffy frosting dome, a cherry on top and a pleated wrapper',
    path: 'M86 290C86 196 162 140 256 140C350 140 426 196 426 290Q426 314 402 314H110Q86 314 86 290Z'
      + ellipse(256, 132, 74, 46) + ellipse(256, 76, 30)
      + roundedPolygon([[112, 300], [400, 300], [368, 444], [144, 444]], 26),
    accentPath: roundedPolygon([[112, 306], [400, 306], [368, 444], [144, 444]], 26) + ellipse(256, 76, 30),
    face: { x: 256, y: 236, w: 184, h: 96 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#ffc4d6', accent: '#e8505b', limbs: 'nubs' },
  },
  {
    id: 'avocado', group: 'food', label: 'avocado half',
    prompt: 'a chubby halved avocado with a big round pit in its wide lower half',
    path: ellipse(256, 172, 96, 98) + ellipse(256, 296, 146, 134),
    accentPath: ellipse(256, 334, 64, 60),
    face: { x: 256, y: 214, w: 152, h: 86 },
    defaults: { material: 'felt', body: '#c6e07a', accent: '#8a5a3c', limbs: 'nubs' },
  },
  {
    id: 'pizza-slice', group: 'food', label: 'pizza slice',
    prompt: 'a chubby pizza slice pointing down, with a puffy crust on top and round pepperoni',
    path: roundedPolygon([[78, 132], [434, 132], [256, 446]], 40) + capsule(100, 138, 412, 138, 38),
    accentPath: capsule(100, 138, 412, 138, 38)
      + ellipse(152, 206, 22) + ellipse(360, 206, 22) + ellipse(256, 352, 26),
    face: { x: 256, y: 240, w: 150, h: 84 },
    builtInLegs: true,
    defaults: { material: 'felt', body: '#ffd166', accent: '#d0603c', limbs: 'nubs' },
  },
  {
    id: 'ice-cream', group: 'food', label: 'ice cream cone',
    prompt: 'a chubby ice cream cone with one big round scoop and a soft drippy rim',
    path: ellipse(256, 196, 150, 124)
      + [134, 194, 256, 318, 378].map((x) => ellipse(x, 282, 34, 30)).join('')
      + roundedPolygon([[150, 296], [362, 296], [256, 446]], 22),
    accentPath: roundedPolygon([[150, 304], [362, 304], [256, 446]], 22),
    face: { x: 256, y: 204, w: 184, h: 100 },
    builtInLegs: true,
    defaults: { material: 'clay', body: '#ffa8c5', accent: '#e0a35a', limbs: 'nubs' },
  },
];
