import { capsuleBody, roundedPolygon, starPoints } from '../shapes.ts';
import type { SubjectDef } from '../types.ts';

/** The original soft silhouettes: abstract creatures that become anything with color and gadgets. */
export const CREATURES: SubjectDef[] = [
  {
    id: 'hood', group: 'creature', label: 'hooded plush',
    prompt: 'a tall rounded capsule body where a hood and the body are one continuous shape, no neck',
    path: capsuleBody(92, 225, 112, 122, 424), face: { x: 256, y: 200, w: 150, h: 114 },
    defaults: { material: 'plush', body: '#8b93ff', limbs: 'stubby' },
  },
  {
    id: 'bean', group: 'creature', label: 'bean',
    prompt: 'an egg-shaped body, widest at the head and gently tapering toward the feet, no neck',
    path: capsuleBody(106, 240, 132, 114, 424), face: { x: 256, y: 214, w: 168, h: 118 },
    defaults: { material: 'plush', body: '#ff8fab', limbs: 'stubby' },
  },
  {
    id: 'blob', group: 'creature', label: 'blob',
    prompt: 'a squat, wide, soft mound-shaped body, low and round like a beanbag',
    path: capsuleBody(158, 292, 154, 156, 424), face: { x: 256, y: 262, w: 178, h: 108 },
    defaults: { material: 'clay', body: '#a259ff', limbs: 'stubby' },
  },
  {
    id: 'pear', group: 'creature', label: 'pear',
    prompt: 'a pear-shaped body with a small rounded top and a generous round bottom',
    path: capsuleBody(100, 214, 96, 142, 426), face: { x: 256, y: 196, w: 140, h: 104 },
    defaults: { material: 'felt', body: '#95bf47', limbs: 'stubby' },
  },
  {
    id: 'mochi', group: 'creature', label: 'mochi',
    prompt: 'a very wide, low, squishy rice-cake (mochi) body with a flat base, like a soft loaf',
    path: 'M92 398C88 250 164 192 256 192C348 192 424 250 420 398C418 428 380 432 256 432C132 432 94 428 92 398Z',
    face: { x: 256, y: 300, w: 190, h: 100 },
    defaults: { material: 'felt', body: '#8fd3a6', limbs: 'nubs' },
  },
  {
    id: 'drop', group: 'creature', label: 'droplet',
    prompt: 'a teardrop-shaped body with a soft rounded point on top, like a droplet or a little flame',
    path: 'M256 70C282 132 376 206 376 312C376 380 322 430 256 430C190 430 136 380 136 312C136 206 230 132 256 70Z',
    face: { x: 256, y: 290, w: 150, h: 100 },
    defaults: { material: 'gel', body: '#ffb53d', limbs: 'nubs' },
  },
  {
    id: 'cloud', group: 'creature', label: 'cloud',
    prompt: 'a puffy cumulus-cloud-shaped body with round lobes on top and a flat base',
    path: 'M106 404A52 52 0 0 1 100 300A70 70 0 0 1 194 206A84 84 0 0 1 328 214A66 66 0 0 1 414 300A52 52 0 0 1 406 404Q406 428 378 428L134 428Q106 428 106 404Z',
    face: { x: 256, y: 312, w: 182, h: 96 },
    defaults: { material: 'shaggy', body: '#b9a5e8', limbs: 'nubs' },
  },
  {
    id: 'star', group: 'creature', label: 'star',
    prompt: 'a puffy five-point star-shaped body with fat, rounded points',
    path: roundedPolygon(starPoints(256, 286, 190, 104, 5, 0.94), 34), face: { x: 256, y: 290, w: 140, h: 96 },
    builtInLegs: true,
    defaults: { material: 'vinyl', body: '#00c4cc', limbs: 'nubs' },
  },
  {
    id: 'cube', group: 'creature', label: 'soft cube',
    prompt: 'a soft rounded cube body, like a squishy box with very round corners',
    path: roundedPolygon([[110, 152], [402, 152], [402, 428], [110, 428]], 62), face: { x: 256, y: 278, w: 196, h: 124 },
    defaults: { material: 'felt', body: '#ff7a59', limbs: 'nubs' },
  },
];
