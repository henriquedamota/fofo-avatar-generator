import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EYES, FACE_STYLES, GADGET_LIST, LIMB_IDS, MATERIAL_IDS, MOUTHS, PATTERN_IDS, POSES, SUBJECT_LIST,
  renderMascotSvg, validateMascot, type MascotSpec,
} from '../src/index.ts';
import { base, customSubject } from './fixtures.ts';

const ok = (spec: unknown): MascotSpec => {
  const r = validateMascot(spec);
  if (!r.ok) throw new Error(r.errors.join('; '));
  return r.value;
};
const clean = (svg: string) => {
  assert.ok(svg.length > 1000);
  assert.ok(!svg.includes('NaN'), 'no NaN');
  assert.ok(!svg.includes('undefined'), 'no undefined');
};

test('renders a well-formed, accessible, deterministic SVG', () => {
  const svg = renderMascotSvg(base());
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512"/);
  assert.match(svg, /<title id="m-test-mascot-title">Testy<\/title>/);
  assert.equal(svg, renderMascotSvg(base()));
});

test('namespaces ids and escapes the name', () => {
  assert.ok(renderMascotSvg(base(), { idPrefix: 'a1' }).includes('id="a1-fur"'));
  assert.ok(renderMascotSvg({ ...base(), name: 'A & "B"' }).includes('A &amp; &quot;B&quot;'));
});

test('every subject renders with three materials', () => {
  for (const s of SUBJECT_LIST) for (const material of ['plush', 'vinyl', 'knit'] as const) {
    clean(renderMascotSvg(ok({ ...base(), id: `t-${s.id}`, subject: { kind: s.id }, material, limbs: s.defaults.limbs })));
  }
});

test('every gadget renders on four different subjects', () => {
  for (const g of GADGET_LIST) for (const kind of ['bean', 'cube', 'car', 'house']) {
    const subject = SUBJECT_LIST.find((s) => s.id === kind)!;
    const gadgets = g.slot === 'hand' ? [{ kind: g.id, color: '#ffcc00' }] : [{ kind: g.id, color: '#334455' }, { kind: 'orb', color: '#fff' }];
    clean(renderMascotSvg(ok({ ...base(), subject: { kind }, limbs: subject.defaults.limbs, gadgets, pose: 'hold' })));
  }
});

test('every material, limb, pose, face, eye, mouth and pattern renders', () => {
  const variants: unknown[] = [];
  for (const material of MATERIAL_IDS) variants.push({ ...base(), material });
  for (const limbs of LIMB_IDS) for (const pose of POSES) {
    if (pose === 'wave' && (limbs === 'none' || limbs === 'wheels')) continue;
    variants.push({ ...base(), limbs, pose, gadgets: [{ kind: 'heart', color: '#f45' }] });
  }
  for (const style of FACE_STYLES) for (const eyes of EYES) for (const mouth of MOUTHS) {
    if (eyes === 'pixel' && (style === 'open' || style === 'window')) continue;
    variants.push({ ...base(), face: style === 'open' ? { style, eyes, mouth, blush: true } : { style, panel: '#202030', eyes, mouth, blush: true } });
  }
  for (const kind of PATTERN_IDS) variants.push({ ...base(), pattern: { kind, color: '#ffffff' } });
  variants.push({ ...base(), scene: { background: '#101010', glow: '#00ffaa' } });
  for (const v of variants) clean(renderMascotSvg(ok(v)));
});

test('custom subjects render their own path', () => {
  const svg = renderMascotSvg(ok({ ...base(), subject: customSubject() }));
  clean(svg);
  assert.ok(svg.includes('M150 150Q150 110 190 110'));
});

test('tall gadgets shrink the character to fit the canvas', () => {
  const svg = renderMascotSvg(ok({ ...base(), gadgets: [{ kind: 'wizard', color: '#1f2a5c' }, { kind: 'bunny-ears', color: '#635bff' }] }));
  assert.match(svg, /scale\(0\.\d+\)/);
});
