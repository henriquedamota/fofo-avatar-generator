import assert from 'node:assert/strict';
import { test } from 'node:test';
import { area, bounds, inside, parsePath, spanAt } from '../src/path/path.ts';
import { capsule, ellipse, hole, roundRect, roundedPolygon } from '../src/catalog/shapes.ts';

const shape = (d: string) => { const r = parsePath(d); if (!r.ok) throw new Error(r.error); return r.shape; };

test('parses absolute and relative commands and measures bounds', () => {
  const s = shape('M100 100h200v200H100z');
  assert.deepEqual(bounds(s), { minX: 100, minY: 100, maxX: 300, maxY: 300 });
  assert.ok(Math.abs(area(s) - 40000) < 1500);
});

test('nonzero rule: counter-clockwise circles are holes, clockwise ones are not', () => {
  const withHole = shape(roundRect(100, 100, 200, 200, 20) + hole(200, 200, 40));
  assert.equal(inside(withHole, 200, 200), false);
  assert.equal(inside(withHole, 120, 200), true);
  const union = shape(roundRect(100, 100, 200, 200, 20) + ellipse(200, 200, 40));
  assert.equal(inside(union, 200, 200), true);
});

test('builders wind clockwise so overlapping parts union', () => {
  const s = shape(capsule(150, 300, 360, 120, 30) + roundedPolygon([[100, 100], [200, 100], [150, 200]].reverse() as Array<[number, number]>, 10));
  assert.equal(inside(s, 255, 210), true);
  assert.equal(inside(s, 150, 130), true);
});

test('arcs, smooth curves and spans', () => {
  const s = shape('M156 256A100 100 0 1 1 356 256A100 100 0 1 1 156 256Z');
  const span = spanAt(s, 256, 256);
  assert.ok(span && Math.abs(span.left - 156) <= 2 && Math.abs(span.right - 356) <= 2);
  assert.ok(parsePath('M10 10C20 0 40 0 50 10S80 20 90 10Q100 0 110 10T130 10Z').ok);
});

test('rejects anything that is not plain path data', () => {
  for (const d of ['', 'L10 10', 'M0 0 L10 <script>', 'M0 0 X10 10', 'M0 0 L10', 'M0 0 A10 10 0 2 0 20 20']) {
    assert.equal(parsePath(d).ok, false, d);
  }
});
