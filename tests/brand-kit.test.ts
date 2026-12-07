import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

test('brand kit builds from a different mascot, supports a direction-only brief and detects stale inputs', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'fofo-brand-'));
  const manifest = join(dir, 'brand.json');
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [join(root, 'scripts/brand-kit.ts'), manifest, ...args], {
      encoding: 'utf8',
    });
  try {
    cpSync(join(root, 'examples/mascots/showcase-dragon'), join(dir, 'dragon'), { recursive: true });
    const ref = { image: 'dragon/render.webp', label: 'Feltro', note: 'Textura da asa.' };
    const direction = {
      brand: 'Oficina & Cia.',
      mascotDir: 'dragon',
      hero: ref.image,
      signature: 'Juntos.',
      essence: 'Um guia curioso.',
      references: [ref],
      principles: [ref],
    };
    writeFileSync(manifest, JSON.stringify(direction));
    assert.equal(run('--moodboard').status, 0);
    assert.equal(existsSync(join(dir, 'brand-book.html')), false);
    assert.equal(run().status, 1);
    const full = {
      ...direction,
      audience: 'Estudantes',
      anatomy: 'Asas curtas',
      typography: 'Serifa',
      voice: [ref],
      applications: [ref],
    };
    writeFileSync(manifest, JSON.stringify(full));
    assert.equal(run().status, 0);
    const output = readFileSync(join(dir, 'brand-book.html'), 'utf8');
    assert.ok(output.includes('Oficina &amp; Cia.'));
    assert.ok(output.includes('dragon/celebrate.svg'));
    const spec = JSON.parse(readFileSync(join(dir, 'dragon/spec.json'), 'utf8'));
    assert.equal(JSON.parse(readFileSync(join(dir, 'mascot-colors.json'), 'utf8')).Corpo, spec.colors.body);
    assert.equal(run('--check').status, 0);
    writeFileSync(manifest, JSON.stringify({ ...full, signature: 'Mudança editorial' }));
    assert.equal(run('--check').status, 1);
    writeFileSync(manifest, JSON.stringify({ ...full, hero: 'missing.png' }));
    assert.equal(run().status, 1);
    assert.equal(readFileSync(join(dir, 'brand-book.html'), 'utf8'), output);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('project-authored compositions resolve approved fields and local assets in portable documents', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'fofo-edition-'));
  const file = join(dir, 'brand.json');
  const run = (...flags: string[]) =>
    spawnSync(process.execPath, [join(root, 'scripts/brand-kit.ts'), file, ...flags], { encoding: 'utf8' });
  const read = (name: string) => readFileSync(join(dir, name), 'utf8');
  const write = (name: string, value: string) => writeFileSync(join(dir, name), value);
  try {
    cpSync(join(root, 'examples/mascots/showcase-dragon'), join(dir, 'dragon'), { recursive: true });
    const fig = { image: 'dragon/render.webp', label: 'Retrato', note: 'Luz lateral' };
    const edit = { moodboard: 'board-source.html', stylesheet: 'edition.css', brandBook: 'book-source.html' };
    const data = {
      brand: 'Tinta & Asa',
      mascotDir: 'dragon',
      hero: fig.image,
      signature: 'Tinta',
      essence: 'Ateliê',
      references: [fig],
      principles: [fig],
      audience: 'Turma',
      anatomy: 'Asas',
      typography: 'Serifa',
      voice: [fig],
      applications: [fig],
      editorial: edit,
    };
    write('brand.json', JSON.stringify(data));
    write('board-source.html', '<h1>{{brand}}</h1><img src="{{hero}}" alt="{{mascot}}">{{palette}}');
    write('edition.css', '.sample { background-image:url("{{asset:dragon/render.webp}}") }');
    assert.equal(run('--moodboard').status, 0);
    write('book-source.html', '<article>{{applications}}<img src="{{asset:dragon/think.svg}}"></article>');
    assert.equal(run().status, 0);
    assert.ok(read('moodboard.html').includes('<h1>Tinta &amp; Asa</h1>'));
    assert.ok(read('brand-book.html').includes('url("dragon/render.webp")'));
    assert.ok(read('brand-book.html').includes('src="dragon/think.svg"'));
    assert.equal(run('--check').status, 0);
    write('book-source.html', '{{states}}');
    assert.equal(run('--check').status, 1);
    assert.equal(run().status, 0);
    write('book-source.html', '<img src="{{asset:missing.jpg}}">');
    assert.equal(run().status, 1);
    write('book-source.html', '{{absent}}');
    assert.equal(run().status, 1);
    write('brand.json', JSON.stringify({ ...data, editorial: { brandBook: 'brand-book.html' } }));
    assert.equal(run().status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
