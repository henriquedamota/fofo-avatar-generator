import {
  readFileSync,
  writeFileSync,
  realpathSync,
  statSync,
  mkdtempSync,
  renameSync,
  rmSync,
  existsSync,
} from 'node:fs';
import { dirname, join, relative, resolve, isAbsolute, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { validateMascot, STATES } from '../src/index.ts';
import {
  moodboard,
  book,
  page,
  editorialFields,
  type Direction,
  type Identity,
  type Figure,
  type Note,
} from './brand/documents.ts';

type Obj = Record<string, unknown>;
function record(value: unknown, field: string): Obj {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error(`Expected an object at ${field}`);
  return value as Obj;
}
function string(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing text at ${field}`);
  return value.trim();
}
function list<T>(value: unknown, field: string, parse: (o: Obj) => T): T[] {
  if (!Array.isArray(value) || !value.length) throw new Error(`Expected entries for ${field}`);
  return value.map((v, i) => parse(record(v, `${field}[${i}]`)));
}
const note = (o: Obj): Note => ({ label: string(o.label, 'label'), note: string(o.note, 'note') });

function printPdf(htmlFile: string, pdfFile: string, profile: string): void {
  const candidates = process.env.CHROME_BIN
    ? [process.env.CHROME_BIN]
    : [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        'chromium',
        'google-chrome',
        'chromium-browser',
      ];
  for (const bin of candidates) {
    const result = spawnSync(
      bin,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-pdf-header-footer',
        `--user-data-dir=${profile}`,
        `--print-to-pdf=${pdfFile}`,
        pathToFileURL(htmlFile).href,
      ],
      { encoding: 'utf8', timeout: 60000 },
    );
    if ((result.error as NodeJS.ErrnoException | undefined)?.code === 'ENOENT') continue;
    if (result.status !== 0 || !existsSync(pdfFile) || !statSync(pdfFile).size) {
      throw new Error(`PDF export failed: ${result.error?.message ?? result.stderr.slice(-350)}`);
    }
    return;
  }
  throw new Error('PDF export needs local Chromium or Chrome. Set CHROME_BIN to the executable.');
}

function main(args: string[]): void {
  const [file, ...flags] = args;
  if (
    !file ||
    file.startsWith('--') ||
    flags.some((f) => !['--moodboard', '--pdf', '--check'].includes(f)) ||
    (flags.includes('--check') && flags.includes('--pdf'))
  ) {
    throw new Error('Usage: npm run brand:kit -- path/to/brand.json [--moodboard] [--check | --pdf]');
  }
  const root = dirname(realpathSync(file));
  const input = record(JSON.parse(readFileSync(file, 'utf8')), file);
  // Keep generated links portable when the kit moves to another machine.
  function asset(value: unknown): string {
    const path = string(value, 'asset');
    if (isAbsolute(path)) throw new Error(`Use a kit-relative path: ${path}`);
    const absolute = realpathSync(resolve(root, path));
    const rel = relative(root, absolute);
    if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel) || !statSync(absolute).isFile())
      throw new Error(`Asset outside kit or not a file: ${path}`);
    return rel;
  }
  const url = (path: string) => path.split(sep).map(encodeURIComponent).join('/');
  const image = (o: Obj): Figure => ({ ...note(o), image: url(asset(o.image)) });
  const mascotDir = string(input.mascotDir, 'mascotDir');
  const spec = validateMascot(
    JSON.parse(readFileSync(join(root, asset(join(mascotDir, 'spec.json'))), 'utf8')),
  );
  if (!spec.ok) throw new Error(spec.errors.join('\n'));
  const s = spec.value;
  const colors: Record<string, string> = { Corpo: s.colors.body };
  if (s.colors.accent) colors.Detalhe = s.colors.accent;
  if (s.face.panel) colors.Painel = s.face.panel;
  if (s.scene.glow) colors.Luz = s.scene.glow;
  colors.Fundo = s.scene.background;
  const d: Direction = {
    brand: string(input.brand, 'brand'),
    mascot: s.name,
    signature: string(input.signature, 'signature'),
    essence: string(input.essence, 'essence'),
    hero: url(asset(input.hero)),
    colors,
    principles: list(input.principles, 'principles', note),
    reference: list(input.references, 'references', image),
  };
  const css = readFileSync(
    new URL('../skills/build-mascot-brand-kit/assets/brand.css', import.meta.url),
    'utf8',
  );
  const editorial = input.editorial === undefined ? {} : record(input.editorial, 'editorial');
  // Resolve sources inside the kit. A generated output cannot be its own editable source.
  function editorialSource(value: unknown): string {
    const rel = asset(value);
    if (/^(?:moodboard|brand-book)\.(?:html|pdf)$|^mascot-colors\.json$/.test(rel))
      throw new Error(`Use a separate editable source for ${rel}`);
    return readFileSync(join(root, rel), 'utf8');
  }
  function localUrl(path: string): string {
    return url(asset(path)).replaceAll("'", '%27').replaceAll('(', '%28').replaceAll(')', '%29');
  }
  function renderDocument(id?: Identity): string {
    const fragment = editorial[id ? 'brandBook' : 'moodboard'];
    let styles = css;
    if (editorial.stylesheet !== undefined) {
      const custom = editorialSource(editorial.stylesheet);
      styles += '\n' + custom.replace(/\{\{asset:([^{}]+)\}\}/g, (_, path: string) => localUrl(path.trim()));
    }
    if (fragment === undefined) return id ? book(d, id, styles) : moodboard(d, styles);
    const fields = editorialFields(d, id);
    const body = editorialSource(fragment).replace(/\{\{([^{}]+)\}\}/g, (_, raw: string) => {
      const key = raw.trim();
      if (key.startsWith('asset:')) return localUrl(key.slice(6).trim());
      if (!Object.hasOwn(fields, key)) throw new Error(`Unknown editorial field: ${key}`);
      return fields[key]!;
    });
    return page(`${id ? 'Guia de marca' : 'Moodboard'} · ${d.brand}`, styles, body);
  }
  const pages: Record<string, string> = { 'moodboard.html': renderDocument() };
  if (!flags.includes('--moodboard')) {
    const labels = {
      idle: 'Repouso',
      happy: 'Alegria',
      wave: 'Saudação',
      think: 'Reflexão',
      celebrate: 'Comemoração',
    };
    pages['brand-book.html'] = renderDocument({
      audience: string(input.audience, 'audience'),
      anatomy: string(input.anatomy, 'anatomy'),
      typography: string(input.typography, 'typography'),
      voice: list(input.voice, 'voice', note),
      applications: list(input.applications, 'applications', image),
      logo: input.logo ? image(record(input.logo, 'logo')) : undefined,
      states: STATES.map((state) => ({
        label: labels[state],
        image: url(asset(join(mascotDir, state + '.svg'))),
      })),
    });
    pages['mascot-colors.json'] = JSON.stringify(colors, null, 2) + '\n';
  }
  for (const name of Object.keys(pages)) {
    if (join(root, name) === realpathSync(file)) throw new Error('Manifest collides with output: ' + name);
  }
  if (flags.includes('--check')) {
    for (const [name, content] of Object.entries(pages)) {
      if (readFileSync(join(root, name), 'utf8') !== content) throw new Error('Stale output: ' + name);
    }
  } else {
    const tmp = mkdtempSync(join(root, '.fofo-brand-'));
    try {
      for (const [name, content] of Object.entries(pages)) writeFileSync(join(tmp, name), content);
      const outputs = Object.keys(pages);
      if (flags.includes('--pdf')) {
        const base = pathToFileURL(root + sep).href.replaceAll('&', '&amp;');
        for (const [name, content] of Object.entries(pages).filter(([name]) => name.endsWith('.html'))) {
          const printInput = join(tmp, 'print.html');
          writeFileSync(
            printInput,
            content.replace('<head>', () => `<head><base href="${base}">`),
          );
          const pdf = name.replace(/\.html$/, '.pdf');
          printPdf(printInput, join(tmp, pdf), join(tmp, 'chrome'));
          outputs.push(pdf);
        }
      }
      for (const name of outputs) renameSync(join(tmp, name), join(root, name));
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
  process.stdout.write(
    `${flags.includes('--check') ? 'Checked' : 'Generated'}: ${Object.keys(pages).join(', ')} in ${root}\n`,
  );
}
try {
  main(process.argv.slice(2));
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
}
