import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateMascot } from '../src/index.ts';
import { base, customSubject } from './fixtures.ts';

test('accepts a valid spec and normalizes colors', () => {
  const r = validateMascot({ ...base(), colors: { body: '#ABC', accent: '#fff' } });
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(r.value.colors, { body: '#aabbcc', accent: '#ffffff' });
});

test('rejects unknown fields, subjects, gadgets and v1 specs', () => {
  const r = validateMascot({ ...base(), extra: 1, subject: { kind: 'zeppelin' }, gadgets: [{ kind: 'laser', color: '#fff' }] });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.errors.includes('spec.extra: unknown field'));
    assert.ok(r.errors.some((e) => e.includes('unknown subject "zeppelin"')));
    assert.ok(r.errors.some((e) => e.includes('unknown gadget "laser"')));
  }
  assert.equal(validateMascot({ ...base(), version: 1 }).ok, false);
});

test('rejects markup in text and bad colors', () => {
  const r = validateMascot({ ...base(), id: 'Bad Id', name: '<script>', colors: { body: 'red' } });
  assert.equal(r.ok, false);
  if (!r.ok) {
    for (const f of ['spec.id', 'spec.name', 'spec.colors.body']) assert.ok(r.errors.some((e) => e.startsWith(f)), f);
  }
});

test('gadgets: one per slot, at most four, hold needs a hand gadget', () => {
  assert.equal(validateMascot({ ...base(), gadgets: [{ kind: 'beanie', color: '#111' }, { kind: 'cap', color: '#222' }] }).ok, false);
  assert.equal(validateMascot({ ...base(), pose: 'hold' }).ok, false);
  assert.equal(validateMascot({ ...base(), pose: 'hold', gadgets: [{ kind: 'orb', color: '#fff' }] }).ok, true);
  const five = ['beanie', 'scarf', 'orb', 'antenna', 'cape'].map((kind) => ({ kind, color: '#123456' }));
  assert.equal(validateMascot({ ...base(), gadgets: five }).ok, false);
});

test('face panel rules and wave needs limbs', () => {
  const { panel: _p, ...noPanel } = base().face;
  assert.equal(validateMascot({ ...base(), face: noPanel }).ok, false);
  assert.equal(validateMascot({ ...base(), face: { ...base().face, style: 'open' } }).ok, false);
  assert.equal(validateMascot({ ...base(), face: { ...noPanel, style: 'open' } }).ok, true);
  assert.equal(validateMascot({ ...base(), face: { ...base().face, eyes: 'pixel' } }).ok, false);
  assert.equal(validateMascot({ ...base(), pose: 'wave', limbs: 'wheels' }).ok, false);
});

test('custom subjects: valid one passes', () => {
  const r = validateMascot({ ...base(), subject: customSubject() });
  assert.equal(r.ok, true, r.ok ? '' : r.errors.join('; '));
});

test('custom subjects: geometry is checked', () => {
  const off = validateMascot({ ...base(), subject: { ...customSubject(), path: 'M0 0H600V600H0Z' } });
  assert.equal(off.ok, false);
  if (!off.ok) assert.ok(off.errors.some((e) => e.includes('keep the drawing inside')));
  const faceOut = validateMascot({ ...base(), subject: { ...customSubject(), face: { x: 120, y: 230, w: 160, h: 100 } } });
  assert.equal(faceOut.ok, false);
  if (!faceOut.ok) assert.ok(faceOut.errors.some((e) => e.includes('face points fall outside')));
  const tiny = validateMascot({ ...base(), subject: { ...customSubject(), path: 'M200 200H300V280H200Z', face: { x: 250, y: 240, w: 90, h: 60 } } });
  assert.equal(tiny.ok, false);
  const markup = validateMascot({ ...base(), subject: { ...customSubject(), path: 'M0 0"/><script>alert(1)</script>' } });
  assert.equal(markup.ok, false);
});

test('warns on hand gadgets at rest and on clutter', () => {
  const r = validateMascot({ ...base(), gadgets: [{ kind: 'orb', color: '#fff' }, { kind: 'beanie', color: '#111' }, { kind: 'scarf', color: '#222' }, { kind: 'antenna', color: '#333' }] });
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.ok(r.warnings.some((w) => w.includes('"rest" pose')));
    assert.ok(r.warnings.some((w) => w.includes('clutter')));
  }
});

test('custom subjects: accent parts must stay off the face', () => {
  const r = validateMascot({ ...base(), subject: { ...customSubject(), accentPath: 'M200 200H320V260H200Z' } });
  assert.equal(r.ok, false);
  if (!r.ok) assert.ok(r.errors.some((e) => e.includes('keep accent parts off the face')));
});
