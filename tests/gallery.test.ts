import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { validateMascot } from '../src/index.ts';

const root = new URL('../gallery/', import.meta.url).pathname;
const files = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.json'));

test('gallery has specs', () => assert.ok(files.length >= 10));

for (const file of files) {
  test(`gallery/${file} is valid, warning-free and named after its id`, () => {
    const r = validateMascot(JSON.parse(readFileSync(join(root, file), 'utf8')));
    assert.equal(r.ok, true, r.ok ? '' : r.errors.join('; '));
    if (r.ok) {
      assert.deepEqual(r.warnings, []);
      assert.ok(file.endsWith(`${r.value.id}.json`));
    }
  });
}
