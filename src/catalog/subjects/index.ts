import type { SubjectDef } from '../types.ts';
import { ANIMALS } from './animal.ts';
import { BUILDINGS } from './building.ts';
import { CREATURES } from './creature.ts';
import { FANTASY } from './fantasy.ts';
import { FOODS } from './food.ts';
import { HOME } from './home.ts';
import { NATURE } from './nature.ts';
import { SPORTS } from './sport.ts';
import { TECH } from './tech.ts';
import { TOYS } from './toy.ts';
import { VEHICLES } from './vehicle.ts';

export const SUBJECT_LIST: readonly SubjectDef[] = [
  ...CREATURES, ...ANIMALS, ...FANTASY, ...TOYS, ...TECH, ...VEHICLES, ...BUILDINGS, ...SPORTS, ...FOODS, ...NATURE, ...HOME,
];
export const SUBJECTS: ReadonlyMap<string, SubjectDef> = new Map(SUBJECT_LIST.map((s) => [s.id, s]));
