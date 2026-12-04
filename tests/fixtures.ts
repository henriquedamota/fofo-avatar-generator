import type { MascotSpec } from '../src/index.ts';

export const base = (): MascotSpec => ({
  version: 2,
  id: 'test-mascot',
  name: 'Testy',
  subject: { kind: 'bean' },
  material: 'plush',
  colors: { body: '#635bff' },
  face: { style: 'window', panel: '#f7e6df', eyes: 'bead', mouth: 'smile', blush: true },
  limbs: 'stubby',
  gadgets: [{ kind: 'beanie', color: '#36c5f0' }],
  pose: 'rest',
  scene: { background: '#f4ede4' },
});

/** A valid custom silhouette: a rounded box with a dome, face on the box. */
export const customSubject = () => ({
  kind: 'custom' as const,
  label: 'air purifier',
  description: 'a chubby rounded air purifier with a soft grille',
  path: 'M150 150Q150 110 190 110H322Q362 110 362 150V410Q362 430 342 430H170Q150 430 150 410Z',
  accentPath: 'M180 370H332V400H180Z',
  face: { x: 256, y: 230, w: 160, h: 100 },
});
