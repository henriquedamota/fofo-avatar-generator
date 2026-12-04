/**
 * Assemble the static playground in site/: the built library, every gallery spec and the
 * example renders. Run `npm run build` first. Serve with any static server.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateMascot } from '../src/index.ts';

const root = new URL('..', import.meta.url).pathname;
const site = join(root, 'site');
if (!existsSync(join(root, 'dist', 'index.js'))) throw new Error('run npm run build first');

cpSync(join(root, 'dist'), join(site, 'lib'), { recursive: true });
const mascots = join(root, 'examples', 'mascots');
if (existsSync(mascots)) cpSync(mascots, join(site, 'mascots'), { recursive: true });
// The brand book is authored as a page fragment; wrap it so it also opens as a local file.
for (const [src, out] of [['brand-book.html', 'brand.html'], ['moodboard.html', 'moodboard.html']] as const) {
  const page = readFileSync(join(root, 'brand', src), 'utf8');
  writeFileSync(join(site, out), `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${page}</body></html>\n`);
}

const groups = readdirSync(join(root, 'gallery'));
const gallery = groups.flatMap((group) =>
  readdirSync(join(root, 'gallery', group)).filter((f) => f.endsWith('.json')).map((f) => {
    const r = validateMascot(JSON.parse(readFileSync(join(root, 'gallery', group, f), 'utf8')));
    if (!r.ok) throw new Error(`${group}/${f}: ${r.errors.join('; ')}`);
    return { group, spec: r.value };
  }));
mkdirSync(site, { recursive: true });
writeFileSync(join(site, 'gallery.json'), `${JSON.stringify(gallery)}\n`);
process.stdout.write(`site/: ${gallery.length} specs\n`);
