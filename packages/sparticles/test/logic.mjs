import assert from "node:assert/strict";
import test from "node:test";
import Sparticles from "../dist/sparticles.mjs";
import { pulseEnvelope } from "../dist/pulse.mjs";
import { curlVector, fieldPhase } from "../dist/flow-field.mjs";
import "../dist/chaos.mjs";

test("plugins register once, pulse then flow then chaos", () => {
  assert.deepEqual(
    Sparticles._plugins.map(plugin => plugin.name),
    ["pulse", "flowField", "chaos"]
  );
  Sparticles.use(Sparticles._plugins[0]);
  assert.equal(Sparticles._plugins.length, 3);
});

test("pulse rise is one quarter and the fall lasts three times as long", () => {
  const duration = 4;
  const interval = 2;
  const rise = duration * 0.25;
  assert.equal(pulseEnvelope(0, duration, interval), 0);
  assert.ok(Math.abs(pulseEnvelope(rise, duration, interval) - 1) < 1e-9);
  const midFall = rise + (duration - rise) / 2;
  assert.ok(Math.abs(pulseEnvelope(midFall, duration, interval) - 0.5) < 1e-9);
  assert.equal(pulseEnvelope(duration, duration, interval), 0);
  assert.equal(pulseEnvelope(duration + interval / 2, duration, interval), 0);
  assert.equal((duration - rise) / rise, 3);
  assert.equal(pulseEnvelope(duration + interval, duration, interval), 0);
});

test("flow phase crossfades, and a slot offset joins the next field", () => {
  const evolve = 8;
  const count = 6;
  const start = fieldPhase(0, 0, count, evolve);
  assert.equal(start.slot, 0);
  assert.equal(start.u, 0);
  assert.equal(start.next, 1);
  const mid = fieldPhase(evolve * 0.5, 0, count, evolve);
  assert.equal(mid.slot, 0);
  assert.ok(Math.abs(mid.u - 0.5) < 1e-9);
  const joined = fieldPhase(0, 1, count, evolve);
  assert.equal(joined.slot, 1);
  assert.equal(joined.u, 0);
  const wrapped = fieldPhase(evolve * count, 0, count, evolve);
  assert.equal(wrapped.slot, 0);
  assert.equal(wrapped.u, 0);
});

test("curl stays finite and nearly divergence-free before any per-cell normalize", () => {
  const seed = 42;
  const sample = curlVector(0.35, 0.62, seed);
  assert.ok(Number.isFinite(sample.x) && Number.isFinite(sample.y));

  // Same spacing as the curl stencil in curlVector. A different step
  // measures the coarse derivative, not whether that stencil cancels.
  const step = 0.12;
  let worst = 0;
  let slope = 0;
  for (let y = 0.4; y <= 0.7; y += 0.15) {
    for (let x = 0.4; x <= 0.7; x += 0.15) {
      const up = curlVector(x, y + step, seed);
      const down = curlVector(x, y - step, seed);
      const right = curlVector(x + step, y, seed);
      const left = curlVector(x - step, y, seed);
      const divergence = (right.x - left.x) / (2 * step) + (up.y - down.y) / (2 * step);
      const change = Math.hypot(right.x - left.x, up.y - down.y) / (2 * step);
      worst = Math.max(worst, Math.abs(divergence));
      slope = Math.max(slope, change);
    }
  }
  assert.ok(slope > 0, "field should vary");
  assert.ok(worst < 1e-6, "divergence " + worst);
});
