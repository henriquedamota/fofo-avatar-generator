import { GADGETS } from './catalog/gadgets/index.ts';
import { MATERIALS } from './catalog/materials.ts';
import { PATTERN_PROMPT } from './catalog/patterns.ts';
import { colorName, luminance } from './color.ts';
import { resolveSubject } from './frame.ts';
import type { MascotSpec } from './types.ts';

/**
 * Turns a spec into a prompt for text-to-image models (GPT image, Gemini, Flux,
 * Midjourney, SDXL). The wording is fixed per choice, so the same spec always yields the
 * same prompt and a whole gallery shares one look.
 */
export interface ImagePrompt {
  prompt: string;
  /** For models that take one (SDXL, Flux with CFG). Others: append "Avoid: …". */
  negative: string;
  aspectRatio: '1:1';
}

const c = (hex: string) => `${colorName(hex)} (${hex})`;

const LIMBS: Record<MascotSpec['limbs'], string> = {
  stubby: 'It has short, thick, rounded stubby arms without fingers and two short stubby legs.',
  nubs: 'It has tiny round nub arms and tiny nub feet, barely there.',
  wings: 'It has two soft rounded little wings instead of arms and two tiny feet.',
  wheels: 'It rolls on two chunky round toy wheels.',
  none: 'It has no arms and no legs; it just sits on its base.',
};

/** Same limbs, for subjects whose silhouette already stands on legs or a base. */
const LIMBS_BUILT_IN: Record<MascotSpec['limbs'], string> = {
  stubby: 'It has short, thick, rounded stubby arms without fingers.',
  nubs: 'It has tiny round nub arms.',
  wings: 'It has two soft rounded little wings.',
  wheels: 'It rolls on two chunky round toy wheels.',
  none: '',
};

const FACE: Record<MascotSpec['face']['style'], (panel: string) => string> = {
  open: () => 'Its tiny face sits directly on the body, no separate face panel.',
  window: (p) => `The face is an inset, smooth, slightly recessed ${p} face window, framed by a soft rim that casts a gentle shadow onto it.`,
  visor: (p) => `Its face is a wide, glossy ${p} visor band, like a soft robot, with the eyes glowing through it.`,
  screen: (p) => `Its face is a small rounded ${p} display screen set into the body, with a light bezel, showing a glowing pixel face.`,
};

const EYES: Record<MascotSpec['face']['eyes'], string> = {
  bead: 'two small glossy black bead eyes set wide apart, each with a tiny white highlight',
  big: 'two big shiny kawaii eyes with large white highlights',
  button: 'two sewn-on button eyes with visible thread',
  stitch: 'two embroidered X-stitch eyes',
  happy: 'two happy closed eyes drawn as small upward arcs',
  wink: 'one bead eye and one winking eye drawn as an upward arc',
  calm: 'two peaceful closed eyes drawn as soft downward arcs, serene and content',
  pixel: 'two glowing rounded pixel eyes',
};

const MOUTH: Record<MascotSpec['face']['mouth'], string> = {
  smile: 'a tiny, thin, centered smile',
  open: 'a small open D-shaped smile with a dark inside and a little pink tongue',
  beak: 'a small rounded beak instead of a mouth',
  none: 'no mouth',
};

function gadgetClauses(spec: MascotSpec): { wear: string[]; held: string | null } {
  const wear: string[] = [];
  let held: string | null = null;
  for (const g of spec.gadgets ?? []) {
    const def = GADGETS.get(g.kind);
    if (!def) continue;
    const clause = `${def.prompt} in ${c(g.color)}${g.accent ? ` with ${c(g.accent)} accents` : ''}`;
    if (def.slot === 'hand') held = clause;
    else wear.push(clause);
  }
  return { wear, held };
}

export function compileImagePrompt(spec: MascotSpec): ImagePrompt {
  const subject = resolveSubject(spec.subject);
  const material = MATERIALS[spec.material];
  const { face, scene, colors } = spec;
  const lit = face.style === 'visor' || face.style === 'screen';
  const glowColor = scene.glow ?? '#7cf2ff';
  const { wear, held } = gadgetClauses(spec);

  const subjectText = subject ? subject.prompt : 'a soft rounded creature';
  const accent = colors.accent ? `, with details in ${c(colors.accent)}` : '';
  const pattern = spec.pattern ? ` Its surface is decorated with ${PATTERN_PROMPT[spec.pattern.kind]} in ${c(spec.pattern.color)}.` : '';

  let posePart: string;
  if (spec.pose === 'hold' && held) {
    posePart = spec.limbs === 'none' || spec.limbs === 'wheels'
      ? `${held[0]!.toUpperCase()}${held.slice(1)} rests in front of it.`
      : `It hugs ${held} against its belly.`;
  } else if (spec.pose === 'wave') {
    posePart = `It waves happily with one ${spec.limbs === 'wings' ? 'wing' : 'arm'} raised${held ? ` and holds ${held} with the other` : ''}.`;
  } else {
    posePart = 'It stands calmly, at rest.';
  }

  const glowWord = scene.glow ? colorName(scene.glow) : '';
  const glow = scene.glow ? ` ${/^[aeiou]/i.test(glowWord) ? 'An' : 'A'} ${c(scene.glow)} rim light glows behind the character and outlines its silhouette.` : '';
  const sceneTone = luminance(scene.background) < 0.18 ? 'a dark' : 'a soft, clean';
  const limbs = subject?.builtInLegs ? LIMBS_BUILT_IN[spec.limbs] : LIMBS[spec.limbs];

  const prompt = [
    `A high-end 3D render of an original cute character named "${spec.name}": ${material.genre}.`,
    `The character is ${subjectText}, reimagined as a soft, chunky, rounded toy with simplified forms, ${material.surface}, in ${c(colors.body)}${accent}.${pattern}`,
    FACE[face.style](face.panel ? c(face.panel) : ''),
    `It has ${EYES[face.eyes]}${lit ? ` in ${c(glowColor)}` : ''}, ${MOUTH[face.mouth]}${face.blush ? ', and soft blush on the cheeks' : ''}. The face is small and simple, with no eyebrows, no nose and no teeth.`,
    limbs,
    wear.length ? `It wears ${wear.join(', and ')}.` : '',
    posePart,
    spec.brief ? `Personality: ${spec.brief}` : '',
    `Scene: ${sceneTone} studio backdrop in ${c(scene.background)}, seamless, with a soft contact shadow.${glow}`,
    'Lighting and camera: large soft key light from the upper left, gentle fill, subtle ambient occlusion, shallow depth of field; one character, centered, full body, front three-quarter view, eye level, square 1:1 frame with comfortable margin.',
    'Make it charming and original, not a copy of any existing mascot, brand character or movie toy. No text, no letters, no logos, no symbols or emblems, no watermark.',
  ].filter(Boolean).join(' ');

  const negative = [
    'text', 'letters', 'logo', 'watermark', 'signature', 'realistic human', 'realistic animal anatomy', 'eyebrows', 'teeth',
    'fingers', 'long neck', 'thin limbs', 'flat 2D', 'outline cartoon', 'multiple characters', 'cropped', 'scary', 'creepy', 'horror',
  ].join(', ');

  return { prompt, negative, aspectRatio: '1:1' };
}
