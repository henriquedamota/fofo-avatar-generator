import type { Anchors, FaceRect } from './catalog/types.ts';
import type { MascotSpec } from './types.ts';

/**
 * Shared state for one render. `defs` collects gradients and filters; `id()` namespaces
 * every id so many mascots can sit inline on one page without clashing.
 */
export interface RenderContext {
  spec: MascotSpec;
  face: FaceRect;
  a: Anchors;
  defs: string[];
  id: (name: string) => string;
  url: (name: string) => string;
  /** Registers a def once (by id) and returns its url. */
  once: (name: string, build: (id: string) => string) => string;
}

export function createContext(spec: MascotSpec, face: FaceRect, a: Anchors, prefix: string): RenderContext {
  const defs: string[] = [];
  const seen = new Set<string>();
  const id = (name: string) => `${prefix}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  const once = (name: string, build: (full: string) => string) => {
    if (!seen.has(name)) { seen.add(name); defs.push(build(id(name))); }
    return url(name);
  };
  return { spec, face, a, defs, id, url, once };
}
