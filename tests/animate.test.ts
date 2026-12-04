import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STATES, renderAnimatedSvg, validateMascot, type MascotSpec } from '../src/index.ts';
import { base } from './fixtures.ts';

const spec = (): MascotSpec => {
  const r = validateMascot({ ...base(), gadgets: [{ kind: 'antenna', color: '#333' }, { kind: 'lamp', color: '#c47a45' }], pose: 'hold' });
  if (!r.ok) throw new Error(r.errors.join('; '));
  return r.value;
};

test('each state is a self-contained animated SVG with reduced-motion support', () => {
  for (const state of STATES) {
    const svg = renderAnimatedSvg(spec(), state);
    assert.match(svg, /<style>/);
    assert.match(svg, /@keyframes m-test-mascot-[a-z]+-/);
    assert.match(svg, /prefers-reduced-motion:reduce/);
    assert.ok(svg.includes(`class="m-test-mascot-${state}"`));
    assert.ok(svg.includes('class="char"'));
    assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
  }
});

test('states change expression and pose, gadgets animate', () => {
  assert.ok(renderAnimatedSvg(spec(), 'wave').includes('arm-r'));
  assert.ok(renderAnimatedSvg(spec(), 'think').includes('class="dot"'));
  assert.ok(renderAnimatedSvg(spec(), 'celebrate').includes('class="bit"'));
  assert.ok(renderAnimatedSvg(spec(), 'idle').includes('anim-blink'));
  assert.ok(renderAnimatedSvg(spec(), 'idle').includes('anim-flicker'));
});

test('is deterministic', () => {
  assert.equal(renderAnimatedSvg(spec(), 'celebrate'), renderAnimatedSvg(spec(), 'celebrate'));
});
