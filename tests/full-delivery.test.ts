import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

test('the full delivery profile seeds all nine families, protects existing maps and rejects empty delivery', (t) => {
  // Pillow is an optional dependency of the distribution workflow.
  if (spawnSync('python3', ['-c', 'import PIL']).status !== 0) {
    t.skip('Python 3 and Pillow are required by brand:entrega');
    return;
  }
  const root = fileURLToPath(new URL('..', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'fofo-delivery-'));
  const manifest = join(dir, 'entrega.json');
  const run = (...flags: string[]) =>
    spawnSync(
      'python3',
      [join(root, 'skills/build-mascot-brand-kit/scripts/entrega.py'), manifest, ...flags],
      { encoding: 'utf8' },
    );
  try {
    assert.equal(run('--init').status, 0);
    const map = readFileSync(manifest, 'utf8');
    const slots = Object.keys(JSON.parse(map).files);
    assert.equal(slots.length, 208);
    assert.equal(new Set(slots.map((slot) => slot.split('/')[0])).size, 9);
    assert.notEqual(run('--init').status, 0);
    assert.equal(readFileSync(manifest, 'utf8'), map);
    assert.notEqual(run().status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
