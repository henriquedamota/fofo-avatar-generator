import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distinctiveness, isGenericCream, validateMascot } from '../src/index.ts';
import { base } from './fixtures.ts';

test('cream tones are recognized as the generic base', () => {
  assert.equal(isGenericCream('#e6d5c3'), true);
  assert.equal(isGenericCream('#f3d5d0'), true);
  assert.equal(isGenericCream('#635bff'), false);
  assert.equal(isGenericCream('#2b2b2b'), false);
});

test('a bare cream hooded plush is flagged', () => {
  const { gadgets: _g, ...bare } = { ...base(), subject: { kind: 'hood' }, colors: { body: '#e6d5c3' } };
  const r = validateMascot(bare);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(distinctiveness(r.value).score, 0);
    assert.ok(r.warnings.some((w) => w.startsWith('distinctiveness')));
  }
});

test('subject, color and a gadget are enough', () => {
  const d = distinctiveness(base());
  assert.deepEqual(d.traits, ['body color', 'subject', 'gadget:beanie']);
  assert.equal(d.warnings.length, 0);
});
