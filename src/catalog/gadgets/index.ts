import type { GadgetDef } from '../types.ts';
import { ACCESSORY_GADGETS } from './accessories.ts';
import { CROWN_GADGETS } from './crown.ts';
import { HAND_GADGETS } from './hand.ts';
import { HEAD_GADGETS } from './head.ts';
import { HEADWEAR_EXTRA_GADGETS } from './headwear-extra.ts';
import { OUTFIT_GADGETS } from './outfit.ts';
import { TOOL_GADGETS } from './tools.ts';

export const GADGET_LIST: readonly GadgetDef[] = [
  ...CROWN_GADGETS, ...HEAD_GADGETS, ...HEADWEAR_EXTRA_GADGETS, ...ACCESSORY_GADGETS, ...OUTFIT_GADGETS, ...HAND_GADGETS, ...TOOL_GADGETS,
];
export const GADGETS: ReadonlyMap<string, GadgetDef> = new Map(GADGET_LIST.map((g) => [g.id, g]));
