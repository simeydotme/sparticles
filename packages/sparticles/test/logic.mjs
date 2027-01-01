import assert from "node:assert/strict";
import test from "node:test";
import Sparticles from "../dist/sparticles.mjs";
import { pulseEnvelope } from "../dist/pulse.mjs";
import { curlVector, fieldPhase } from "../dist/flow-field.mjs";
import "../dist/chaos.mjs";
import { blurSpritePad, parallaxBlurRadius, parallaxAlphaFactor } from "../dist/parallax-blur.mjs";

test("plugins register once, pulse then flow then chaos then parallax blur", () => {
  assert.deepEqual(
    Sparticles._plugins.map(plugin => plugin.name),
    ["pulse", "flowField", "chaos", "parallaxBlur"]
  );
  Sparticles.use(Sparticles._plugins[0]);
  assert.equal(Sparticles._plugins.length, 4);
});

test("parallax blur is sharp at min size and full at max size", () => {
  assert.equal(parallaxBlurRadius(2, 2, 10, 8), 0);
  assert.equal(parallaxBlurRadius(10, 2, 10, 8), 8);
  assert.equal(parallaxBlurRadius(6, 2, 10, 8), 4);
  assert.equal(parallaxBlurRadius(4, 4, 4, 8), 0);
  assert.equal(parallaxBlurRadius(6, 2, 10, 0), 0);
  assert.equal(parallaxBlurRadius(0, 2, 10, 8), 0);
  assert.equal(parallaxBlurRadius(16, 2, 10, 8), 8);
});

test("parallax alpha is full at min size and the set value at max size", () => {
  assert.equal(parallaxAlphaFactor(2, 2, 10, 0.2), 1);
  assert.equal(parallaxAlphaFactor(10, 2, 10, 0.2), 0.2);
  assert.equal(parallaxAlphaFactor(6, 2, 10, 0.2), 0.6);
  assert.equal(parallaxAlphaFactor(4, 4, 4, 0.2), 1);
  assert.equal(parallaxAlphaFactor(6, 2, 10, 1), 1);
  assert.equal(parallaxAlphaFactor(0, 2, 10, 0.2), 1);
  assert.equal(parallaxAlphaFactor(16, 2, 10, 0.2), 0.2);
  assert.equal(parallaxAlphaFactor(10, 2, 10, -1), 0);
});

test("parallax blur stays off at 0 and on above 0", () => {
  const plugin = Sparticles._plugins.find(item => item.name === "parallaxBlur");
  assert.equal(plugin.enabled({}), false);
  assert.equal(plugin.enabled({ parallaxBlur: 0 }), false);
  assert.equal(plugin.enabled({ parallaxBlur: 4 }), true);
  assert.equal(plugin.enabled({ parallaxAlpha: 1 }), false);
  assert.equal(plugin.enabled({ parallaxAlpha: 0.4 }), false);
  assert.equal(plugin.enabled({ parallaxBlur: 4, parallaxAlpha: 0.4 }), true);
});

test("parallax alpha multiplies drawAlpha and leaves the fade alpha alone", () => {
  const plugin = Sparticles._plugins.find(item => item.name === "parallaxBlur");
  const particle = {
    size: 10,
    alpha: 0.8,
    drawAlpha: 0.8,
    settings: { minSize: 2, maxSize: 10, parallaxAlpha: 0.5 },
  };
  plugin.alpha(particle);
  assert.equal(particle.alpha, 0.8);
  assert.equal(particle.drawAlpha, 0.4);
  particle.size = 2;
  particle.drawAlpha = 0.8;
  plugin.alpha(particle);
  assert.equal(particle.drawAlpha, 0.8);
});

test("parallax blur padding is three radii, and a sharp size has none", () => {
  assert.equal(blurSpritePad(0), 0);
  assert.equal(blurSpritePad(4), 12);
  assert.equal(blurSpritePad(2.5), 8);
});

test("parallax blur samples the baked size and does not filter the frame", () => {
  const plugin = Sparticles._plugins.find(item => item.name === "parallaxBlur");
  const sharp = { pad: 0, canvas: { mark: "sharp" } };
  const soft = { pad: 12, canvas: { mark: "soft" } };
  const particle = {
    color: "white",
    shape: "circle",
    style: "fill",
    size: 10,
    parent: {
      blurSprites: {
        white: { circle: { fill: { 2: sharp, 10: soft } } },
      },
    },
  };
  assert.equal(plugin.sprite(particle), soft);
  particle.size = 2;
  assert.equal(plugin.sprite(particle), sharp);
  particle.size = 7;
  assert.equal(plugin.sprite(particle), undefined);
  particle.shape = "image";
  particle.image = "blob.svg";
  particle.size = 10;
  particle.parent.blurSprites.white.image = { "blob.svg": { 10: soft } };
  assert.equal(plugin.sprite(particle), soft);
  particle.shape = "character";
  particle.character = "ア";
  particle.parent.blurSprites.white.character = { ア: { 10: soft } };
  assert.equal(plugin.sprite(particle), soft);
  assert.equal(plugin.stamp, undefined);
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
