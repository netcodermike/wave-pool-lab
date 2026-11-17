import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createBasin, depthAt, estimates, forcing, normalizeSettings, PRESETS } from './model.mjs';

const gentle = PRESETS['Gentle beach'];
const flat = { ...gentle, depth: 1, endDepth: 1, length: 84, gauge: 50, period: 8, cycles: 2 };

test('variable depth stays still with the wavemaker off', () => {
  const basin = createBasin({ ...gentle, amplitude: 0 });
  basin.advanceTo(120);
  assert.ok(basin.eta.every(height => height === 0));
});

test('bathymetry is flat before the beach and linear through the ramp', () => {
  assert.equal(depthAt(gentle, 0), gentle.depth);
  assert.equal(depthAt(gentle, 40), gentle.depth);
  assert.ok(Math.abs(depthAt(gentle, 60) - (gentle.depth + gentle.endDepth) / 2) < 1e-12);
  assert.ok(Math.abs(depthAt(gentle, 80) - gentle.endDepth) < 1e-12);
  assert.ok(estimates(gentle).timeToGauge > estimates(gentle).gaugeRange / Math.sqrt(9.81 * gentle.depth));
});

test('arrival and amplitude agree with a translated boundary wave in constant depth', () => {
  const basin = createBasin(flat, 720);
  const delay = estimates(flat).timeToGauge;
  for (const elapsed of [0, 3.2, 4, 6, 8, 10, 12]) {
    basin.advanceTo(delay + elapsed);
    assert.ok(Math.abs(basin.at(.5) - forcing(flat, elapsed)) < .012);
  }
});

test('a closed end reflects the wave packet while an open end passes it', () => {
  const closed = createBasin({ ...flat, boundary: 'wall' });
  const open = createBasin(flat);
  const returning = (2 * flat.length - flat.length / 2) / open.sourceSpeed + 6;
  closed.advanceTo(returning);
  open.advanceTo(returning);
  assert.ok(Math.abs(closed.at(.5)) > .03);
  assert.ok(Math.abs(open.at(.5)) < .009);
});

test('irregular browser frames leave the solution unchanged and bounded', () => {
  const reflecting = PRESETS['Reflecting basin'];
  const direct = createBasin(reflecting);
  const framed = createBasin(reflecting);
  for (let i = 1; i < 500; i++) {
    framed.advanceTo(.1 * i);
    framed.advanceTo(.1 * i + (i % 5) * .015);
  }
  framed.advanceTo(50);
  direct.advanceTo(50);
  assert.deepEqual(framed.eta, direct.eta);
  assert.ok(Math.max(...framed.eta.map(Math.abs)) < .15);
});

test('strong forcing and a steep depth transition remain finite within allowed inputs', () => {
  const basin = createBasin(normalizeSettings({ length: 24, depth: 4, endDepth: .25, amplitude: .4, period: 3, cycles: 10, beachStart: 88, gauge: 94, boundary: 'wall' }));
  basin.advanceTo(180);
  assert.ok(basin.eta.every(Number.isFinite));
  assert.ok(Math.max(...basin.eta.map(Math.abs)) < 4);
});
