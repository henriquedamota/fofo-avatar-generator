import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { base } from './fixtures.ts';

const root = new URL('..', import.meta.url).pathname;

test('make writes every output for a spec', () => {
  const dir = mkdtempSync(join(tmpdir(), 'make-'));
  try {
    const file = join(dir, 'spec.json');
    writeFileSync(file, JSON.stringify(base()));
    const run = spawnSync(process.execPath, [join(root, 'scripts/make.ts'), file, '--out', dir], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    for (const f of ['spec.json', 'preview.svg', 'idle.svg', 'happy.svg', 'wave.svg', 'think.svg', 'celebrate.svg', 'prompt.txt', 'index.html']) {
      assert.ok(existsSync(join(dir, 'test-mascot', f)), f);
    }
    assert.match(readFileSync(join(dir, 'test-mascot', 'index.html'), 'utf8'), /<img src="idle.svg"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('make exits non-zero on an invalid spec', () => {
  const dir = mkdtempSync(join(tmpdir(), 'make-'));
  try {
    const file = join(dir, 'bad.json');
    writeFileSync(file, JSON.stringify({ ...base(), subject: { kind: 'nope' } }));
    const run = spawnSync(process.execPath, [join(root, 'scripts/make.ts'), file, '--out', dir], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /unknown subject/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
