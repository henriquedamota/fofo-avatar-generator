import type { MaterialId } from './types.ts';

export interface MaterialDef {
  /** Silhouette fuzz in px (displacement). */
  edge: number;
  /** Noise frequency for the edge fuzz. */
  freq: number;
  /** Noise frequency (x y) for the surface texture. */
  streak: string;
  /** Texture contrast 0..1. */
  fibre: number;
  /** Specular highlight strength 0..1. */
  gloss: number;
  /** Shading contrast multiplier for the volume gradient. */
  shade: number;
  /** Extra surface drawing. */
  overlay?: 'knit' | 'wood' | 'paper' | 'tin' | 'glass';
  /** Body opacity (translucent finishes). */
  opacity?: number;
  /** The kind of object the image model should make. */
  genre: string;
  /** How the surface looks, for the image prompt. */
  surface: string;
}

export const MATERIALS: Readonly<Record<MaterialId, MaterialDef>> = {
  plush: {
    edge: 7, freq: 0.9, streak: '0.9 0.24', fibre: 0.55, gloss: 0, shade: 1,
    genre: 'a designer collectible plush toy, tactile and huggable, physically based fur shading',
    surface: 'covered in short, dense, matte plush fur with visible soft fibres and a gently fuzzy silhouette edge',
  },
  shaggy: {
    edge: 20, freq: 0.5, streak: '0.5 0.08', fibre: 0.75, gloss: 0, shade: 1,
    genre: 'a long-haired collectible plush creature, physically based fur shading',
    surface: 'covered in long, shaggy, layered fur tufts that soften the whole silhouette',
  },
  velvet: {
    edge: 2.5, freq: 1.4, streak: '1.4 1.4', fibre: 0.22, gloss: 0.12, shade: 1,
    genre: 'a premium flocked art toy with a soft velvet sheen',
    surface: 'covered in fine, short velvet flock with a soft sheen, almost smooth',
  },
  wool: {
    edge: 11, freq: 0.16, streak: '0.35 0.35', fibre: 0.5, gloss: 0, shade: 1,
    genre: 'a cosy bouclé wool plush toy',
    surface: 'covered in tight curly lamb-wool bouclé loops',
  },
  knit: {
    edge: 2.5, freq: 0.6, streak: '0.08 0.6', fibre: 0.35, gloss: 0, shade: 1, overlay: 'knit',
    genre: 'a handmade crochet amigurumi toy photographed up close, visible yarn texture and tiny stitch details',
    surface: 'crocheted from chunky cotton yarn with clearly visible stitch rows',
  },
  felt: {
    edge: 1.6, freq: 2.4, streak: '2.2 2.2', fibre: 0.3, gloss: 0, shade: 1,
    genre: 'a handmade needle-felted wool figure, soft matte fibres, craft-shop charm',
    surface: 'made of needle-felted wool with a fine fuzzy halo',
  },
  vinyl: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.6, shade: 1.1,
    genre: 'a glossy designer vinyl art toy, collectible figure, studio product photography',
    surface: 'made of smooth glossy soft vinyl with crisp specular highlights',
  },
  clay: {
    edge: 3, freq: 0.035, streak: '0.05 0.05', fibre: 0.28, gloss: 0.22, shade: 1,
    genre: 'a stop-motion claymation character, handmade plasticine, warm practical lighting',
    surface: 'sculpted from matte modelling clay with subtle fingerprints and soft tool marks',
  },
  gel: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.5, shade: 1, opacity: 0.93,
    genre: 'a squishy translucent gummy toy with subsurface scattering',
    surface: 'made of translucent soft-touch jelly with subsurface glow and a glossy highlight',
  },
  plastic: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.7, shade: 1.15,
    genre: 'a classic toy-box plastic action toy from a 1990s toy store, chunky injection-moulded parts, slightly worn paint, warm nostalgic studio light',
    surface: 'made of glossy injection-moulded toy plastic with visible part seams and painted details',
  },
  tin: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.55, shade: 1.3, overlay: 'tin',
    genre: 'a vintage wind-up tin toy, lithographed metal with a little wind-up key, collector photography',
    surface: 'made of printed tin plate with folded tabs, tiny rivets and a soft metallic sheen',
  },
  wood: {
    edge: 0.8, freq: 1.2, streak: '0.02 0.5', fibre: 0.35, gloss: 0.1, shade: 1, overlay: 'wood',
    genre: 'a hand-painted wooden toy, smooth sanded beech with visible grain, Scandinavian toy-shop style',
    surface: 'carved from smooth sanded wood with visible grain and soft painted colors',
  },
  porcelain: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.65, shade: 0.8,
    genre: 'a glazed porcelain figurine, soft ceramic glaze, gallery product shot',
    surface: 'made of glazed porcelain with a smooth milky sheen',
  },
  glass: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.8, shade: 1.1, overlay: 'glass', opacity: 0.82,
    genre: 'a hand-blown art-glass figurine with refraction and caustics',
    surface: 'made of tinted hand-blown glass with soft refractions',
  },
  metal: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.75, shade: 1.5,
    genre: 'a polished metal collectible figure with soft chrome reflections, rounded like a toy',
    surface: 'made of softly brushed rounded metal with gentle reflections',
  },
  rubber: {
    edge: 0, freq: 1, streak: '1 1', fibre: 0, gloss: 0.35, shade: 1.05,
    genre: 'a squeaky soft rubber bath toy',
    surface: 'made of soft matte rubber with a satin sheen',
  },
  paper: {
    edge: 0.6, freq: 2, streak: '1.6 1.6', fibre: 0.18, gloss: 0, shade: 0.9, overlay: 'paper',
    genre: 'a handmade papercraft figure, folded and layered colored paper, diorama photography',
    surface: 'made of folded colored paper with crisp creases and layered paper edges',
  },
  foam: {
    edge: 1.2, freq: 1.8, streak: '1.8 1.8', fibre: 0.2, gloss: 0, shade: 0.9,
    genre: 'a squishy slow-rising foam toy, soft marshmallow surface',
    surface: 'made of soft squishy foam with a fine matte marshmallow texture',
  },
};
