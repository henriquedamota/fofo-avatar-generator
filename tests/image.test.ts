import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newestCodex } from '../scripts/lib/image.ts';

test('picks the newest Codex install, not the first on PATH', () => {
  const best = newestCodex([
    { path: '/nvm/bin/codex', version: [0, 153, 4] },
    { path: '/home/.local/bin/codex', version: [0, 172, 0] },
  ]);
  assert.equal(best?.path, '/home/.local/bin/codex');
});

test('compares major and minor before patch, keeps PATH order on ties', () => {
  assert.equal(newestCodex([{ path: 'a', version: [1, 0, 0] }, { path: 'b', version: [0, 99, 99] }])?.path, 'a');
  assert.equal(newestCodex([{ path: 'a', version: [0, 2, 0] }, { path: 'b', version: [0, 2, 0] }])?.path, 'a');
  assert.equal(newestCodex([]), null);
});
