import assert from 'node:assert/strict';
import { test } from 'node:test';
import { colorName, compileImagePrompt } from '../src/index.ts';
import { base, customSubject } from './fixtures.ts';

test('names colors with words and keeps the hex', () => {
  assert.equal(colorName('#635bff'), 'blurple indigo');
  assert.ok(compileImagePrompt(base()).prompt.includes('blurple indigo (#635bff)'));
});

test('material sets the genre and gadgets are described', () => {
  const { prompt } = compileImagePrompt({
    ...base(), subject: { kind: 'car' }, material: 'tin', limbs: 'wheels',
    gadgets: [{ kind: 'beanie', color: '#123456' }, { kind: 'lamp', color: '#c47a45' }], pose: 'hold',
    scene: { background: '#101010', glow: '#ffb53d' },
  });
  for (const part of ['wind-up tin toy', 'toy car', 'knitted beanie', 'oil lamp', 'rests in front of it', 'chunky round toy wheels', 'rim light', 'a dark']) {
    assert.ok(prompt.includes(part), part);
  }
});

test('custom subjects use their description', () => {
  assert.ok(compileImagePrompt({ ...base(), subject: customSubject() }).prompt.includes('a chubby rounded air purifier'));
});

test('always forbids text, logos and copies, and is deterministic', () => {
  const p = compileImagePrompt(base());
  assert.ok(p.prompt.includes('No text, no letters, no logos, no symbols'));
  assert.ok(p.prompt.includes('not a copy of any existing mascot'));
  assert.equal(p.aspectRatio, '1:1');
  assert.deepEqual(p, compileImagePrompt(base()));
});
