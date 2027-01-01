import assert from "node:assert/strict";
import test from "node:test";

class HTMLElement {}

function makeContext() {
  const store = { globalAlpha: 1 };
  return new Proxy(store, {
    get(target, key) {
      if (key in target) return target[key];
      return () => {};
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  });
}

function makeCanvas() {
  return {
    width: 0,
    height: 0,
    style: {},
    parentNode: null,
    setAttribute() {},
    getContext() {
      return makeContext();
    },
  };
}

class Host extends HTMLElement {
  constructor() {
    super();
    this.clientWidth = 480;
    this.clientHeight = 320;
  }
  appendChild(node) {
    node.parentNode = this;
    this.canvas = node;
    return node;
  }
  removeChild(node) {
    return node;
  }
}

global.HTMLElement = HTMLElement;
global.Path2D = class Path2D {};
global.window = global;
global.document = {
  body: new Host(),
  createElement() {
    return makeCanvas();
  },
};
global.performance = { now: () => 0 };
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};
if (!global.addEventListener) global.addEventListener = () => {};
if (!global.removeEventListener) global.removeEventListener = () => {};

const { default: Sparticles } = await import("../dist/sparticles.mjs");
await import("../dist/pulse.mjs");
await import("../dist/chaos.mjs");
await import("../dist/flow-field.mjs");
await import("../dist/parallax-blur.mjs");

function create(options) {
  const host = new Host();
  return new Sparticles(host, options, 480, 320);
}

function step(instance, frames, dt = 1000 / 60) {
  for (let i = 0; i < frames; i++) {
    instance.drawFrame(dt);
  }
}

function onCanvasCount(instance) {
  const w = instance.width;
  const h = instance.height;
  let n = 0;
  const particles = instance.sparticles;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (p.dormant) continue;
    if (p.px > -p.size && p.py > -p.size && p.px < w && p.py < h) n += 1;
  }
  return n;
}

test("registered plugins stay off the hot path until an option enables them", () => {
  const instance = create({ count: 12, speed: 20, shape: "circle", rotate: false });
  assert.equal(instance.modules, null);
  assert.equal(instance.flowing, false);
  step(instance, 30);
  assert.equal(instance.modules, null);
  assert.ok(instance.sparticles.every(p => !p.dormant));
  instance.destroy();
});

test("default motion wraps off the bottom instead of escaping", () => {
  const instance = create({
    count: 8,
    speed: 80,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    shape: "circle",
    rotate: false,
    bounce: false,
  });
  let wraps = 0;
  let previous = instance.sparticles.map(p => p.py);
  for (let frame = 0; frame < 240; frame++) {
    instance.drawFrame(1000 / 60);
    for (let i = 0; i < previous.length; i++) {
      const py = instance.sparticles[i].py;
      if (previous[i] - py > instance.height * 0.5) wraps += 1;
      previous[i] = py;
    }
  }
  assert.ok(wraps > 0, "expected particles to wrap");
  instance.destroy();
});

test("bounce keeps particles inside instead of wrapping", () => {
  const instance = create({
    count: 10,
    speed: 80,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    shape: "circle",
    rotate: false,
    bounce: true,
  });
  let wraps = 0;
  let previous = instance.sparticles.map(p => p.py);
  for (let frame = 0; frame < 240; frame++) {
    instance.drawFrame(1000 / 60);
    for (let i = 0; i < previous.length; i++) {
      const py = instance.sparticles[i].py;
      if (previous[i] - py > instance.height * 0.5) wraps += 1;
      previous[i] = py;
      assert.ok(py > -40 && py < instance.height + 40);
    }
  }
  assert.equal(wraps, 0);
  instance.destroy();
});

test("align aims the sprite along velocity and overrides spin", () => {
  const instance = create({
    count: 6,
    speed: 25,
    direction: 90,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    shape: "star",
    rotate: true,
    rotation: 20,
    align: true,
  });
  step(instance, 10);
  for (let i = 0; i < instance.sparticles.length; i++) {
    const p = instance.sparticles[i];
    const vx = p.dx + (p.driftX || 0);
    const vy = p.dy + (p.driftY || 0);
    const heading = Math.atan2(vx, -vy);
    assert.ok(Math.abs(p.rotation - heading) < 1e-6);
    assert.ok(p.dx > 0, "direction 90 should travel right");
  }
  instance.destroy();

  const drifted = create({
    count: 4,
    speed: 20,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 8,
    shape: "star",
    rotate: true,
    align: true,
  });
  step(drifted, 20);
  let sawDrift = false;
  for (let i = 0; i < drifted.sparticles.length; i++) {
    const p = drifted.sparticles[i];
    if (Math.abs(p.driftX) + Math.abs(p.driftY) > 0.05) sawDrift = true;
    const heading = Math.atan2(p.dx + p.driftX, -(p.dy + p.driftY));
    assert.ok(Math.abs(p.rotation - heading) < 1e-6);
  }
  assert.ok(sawDrift, "drift should offset the heading align follows");
  drifted.destroy();
});

test("chaos spreads particles off a shared heading", () => {
  const instance = create({
    count: 24,
    speed: 20,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    chaos: 80,
    shape: "circle",
    rotate: false,
  });
  step(instance, 90);
  const dxs = instance.sparticles.map(p => p.dx);
  const mean = dxs.reduce((sum, value) => sum + value, 0) / dxs.length;
  const variance = dxs.reduce((sum, value) => sum + (value - mean) * (value - mean), 0) / dxs.length;
  assert.ok(Math.sqrt(variance) > 0.2, "stddev " + Math.sqrt(variance));
  const meanDy = instance.sparticles.reduce((sum, p) => sum + p.dy, 0) / instance.sparticles.length;
  assert.ok(meanDy > 0, "chaos should curl around the downward heading");
  instance.destroy();
});

test("pulse starts quiet, builds, then stops releasing during the interval", () => {
  const instance = create({
    count: 40,
    speed: 8,
    direction: 180,
    xVariance: 2,
    yVariance: 2,
    drift: 0,
    spawnFromPoint: true,
    pulse: true,
    pulseDuration: 2,
    pulseInterval: 2,
    shape: "circle",
    rotate: false,
    alphaSpeed: 0,
    minAlpha: 1,
    maxAlpha: 1,
  });
  assert.equal(instance.pulsing, true);
  step(instance, 2);
  const earlyAlive = instance.sparticles.filter(p => !p.dormant).length;
  assert.ok(earlyAlive < 8, "early alive " + earlyAlive);

  step(instance, 70);
  const builtAlive = instance.sparticles.filter(p => !p.dormant).length;
  assert.ok(builtAlive > earlyAlive, "built " + builtAlive + " early " + earlyAlive);

  const beforeInterval = instance.time;
  assert.ok(beforeInterval > 0.9 && beforeInterval < 1.6, "time " + beforeInterval);
  step(instance, 80);
  assert.ok(instance.time > 2 && instance.time < 3, "interval time " + instance.time);
  const aliveAtInterval = instance.sparticles.filter(p => !p.dormant).length;
  let spawned = 0;
  const wasDormant = instance.sparticles.map(p => p.dormant);
  step(instance, 20);
  for (let i = 0; i < wasDormant.length; i++) {
    if (wasDormant[i] && !instance.sparticles[i].dormant) spawned += 1;
  }
  assert.equal(spawned, 0, "spawned during interval");
  assert.ok(aliveAtInterval >= 0);
  instance.destroy();
});

test("flow field keeps a crowd on canvas without edge-wrap resets", () => {
  const instance = create({
    count: 36,
    speed: 30,
    direction: 90,
    xVariance: 1,
    yVariance: 1,
    drift: 0,
    bounce: true,
    flowField: true,
    flowAdherence: 70,
    shape: "circle",
    rotate: false,
  });
  assert.equal(instance.flowing, true);
  assert.equal(instance.settings.bounce, true);
  let samples = 0;
  let onCanvasTotal = 0;
  let inPlayTotal = 0;
  let minInPlay = instance.sparticles.length;
  let wraps = 0;
  const pad = instance.flowPad;
  let previous = instance.sparticles.map(p => ({ x: p.px, y: p.py }));
  for (let frame = 0; frame < 600; frame++) {
    instance.drawFrame(1000 / 60);
    let inPlay = 0;
    for (let i = 0; i < instance.sparticles.length; i++) {
      const p = instance.sparticles[i];
      if (
        p.px > -pad &&
        p.py > -pad &&
        p.px < instance.width + pad &&
        p.py < instance.height + pad
      ) {
        inPlay += 1;
      }
      const jumpedX = Math.abs(p.px - previous[i].x) > instance.width * 0.45;
      const jumpedY = Math.abs(p.py - previous[i].y) > instance.height * 0.45;
      if (jumpedX || jumpedY) wraps += 1;
      previous[i] = { x: p.px, y: p.py };
    }
    if (frame % 10 === 0) {
      samples += 1;
      onCanvasTotal += onCanvasCount(instance);
      inPlayTotal += inPlay;
      if (inPlay < minInPlay) minInPlay = inPlay;
    }
  }
  const averageOnCanvas = onCanvasTotal / samples;
  const averageInPlay = inPlayTotal / samples;
  assert.ok(averageOnCanvas > 10, "average on canvas " + averageOnCanvas);
  assert.ok(averageInPlay > 24, "average in play " + averageInPlay);
  assert.ok(minInPlay > 12, "min in play " + minInPlay);
  assert.ok(wraps < 90, "teleports " + wraps);
  instance.destroy();
});

test("chaos still deviates while the flow field is on", () => {
  const plain = create({
    count: 20,
    speed: 20,
    direction: 0,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    flowField: true,
    flowAdherence: 100,
    chaos: 0,
    shape: "circle",
  });
  const curly = create({
    count: 20,
    speed: 20,
    direction: 0,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    flowField: true,
    flowAdherence: 40,
    chaos: 90,
    shape: "circle",
  });
  step(plain, 40);
  step(curly, 40);
  function spread(instance) {
    const xs = instance.sparticles.map(p => p.dx);
    const ys = instance.sparticles.map(p => p.dy);
    const meanX = xs.reduce((s, v) => s + v, 0) / xs.length;
    const meanY = ys.reduce((s, v) => s + v, 0) / ys.length;
    const varX = xs.reduce((s, v) => s + (v - meanX) * (v - meanX), 0) / xs.length;
    const varY = ys.reduce((s, v) => s + (v - meanY) * (v - meanY), 0) / ys.length;
    return Math.sqrt(varX + varY);
  }
  assert.ok(spread(curly) > spread(plain), "curly " + spread(curly) + " plain " + spread(plain));
  plain.destroy();
  curly.destroy();
});

test("chaos from a point does not lock the first burst onto direction", () => {
  const instance = create({
    count: 48,
    speed: 20,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    chaos: 70,
    spawnFromPoint: true,
    spawnArea: 40,
    shape: "circle",
  });
  step(instance, 45);
  let up = 0;
  let down = 0;
  let left = 0;
  let right = 0;
  for (let i = 0; i < instance.sparticles.length; i++) {
    const p = instance.sparticles[i];
    if (p.dy < -0.15) up += 1;
    if (p.dy > 0.15) down += 1;
    if (p.dx < -0.15) left += 1;
    if (p.dx > 0.15) right += 1;
  }
  assert.ok(up > 4, "up " + up);
  assert.ok(down > 4, "down " + down);
  assert.ok(left > 4, "left " + left);
  assert.ok(right > 4, "right " + right);
  instance.destroy();
});

test("pulse stays off unless particles spawn from a point", () => {
  const instance = create({
    count: 12,
    pulse: true,
    pulseDuration: 1,
    pulseInterval: 1,
    shape: "circle",
  });
  assert.equal(instance.pulsing, false);
  assert.equal(instance.modules, null);
  step(instance, 30);
  const dormant = instance.sparticles.filter(p => p.dormant).length;
  assert.equal(dormant, 0);
  instance.destroy();
});

test("a pulse does not respawn particles that leave during the quiet gap", () => {
  const instance = create({
    count: 16,
    speed: 4,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    spawnFromPoint: true,
    spawnArea: 10,
    pulse: true,
    pulseDuration: 0.5,
    pulseInterval: 4,
    shape: "circle",
    alphaSpeed: 0,
    minAlpha: 1,
    maxAlpha: 1,
  });
  assert.equal(instance.pulsing, true);
  // The second pulse is at 4.5s. At this speed the first wave is still
  // inside the canvas, so that pulse has no parked particle to emit.
  step(instance, 330);
  assert.ok(instance.time > 5.2 && instance.time < 6, "time " + instance.time);
  assert.equal(instance.pulseBudget, 0);
  const alive = instance.sparticles.filter(p => !p.dormant).length;
  assert.ok(alive > 10, "still in the air " + alive);
  for (let i = 0; i < instance.sparticles.length; i++) {
    instance.sparticles[i].py = instance.height + 80;
  }
  step(instance, 8);
  const respawned = instance.sparticles.filter(p => !p.dormant).length;
  assert.equal(respawned, 0, "respawned during the quiet gap " + respawned);
  step(instance, 230);
  const again = instance.sparticles.filter(p => !p.dormant).length;
  assert.ok(again > 4, "next pulse emitted " + again + " at " + instance.time);
  instance.destroy();
});

test("flow field stays off for a point spawn and for pulse", () => {
  const fromPoint = create({
    flowField: true,
    spawnFromPoint: true,
    direction: 180,
    shape: "circle",
  });
  assert.equal(fromPoint.flowing, false);
  fromPoint.destroy();
  const pulsed = create({
    flowField: true,
    pulse: true,
    spawnFromPoint: true,
    shape: "circle",
  });
  assert.equal(pulsed.flowing, false);
  assert.equal(pulsed.pulsing, true);
  pulsed.destroy();
});

test("flow field bends around direction instead of replacing it", () => {
  const instance = create({
    count: 24,
    speed: 20,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    flowField: true,
    flowAdherence: 80,
    shape: "circle",
  });
  step(instance, 180);
  let meanDx = 0;
  let meanDy = 0;
  for (let i = 0; i < instance.sparticles.length; i++) {
    const p = instance.sparticles[i];
    assert.ok(p.dy > 0.3, "dy " + p.dy);
    meanDx += Math.abs(p.dx);
    meanDy += p.dy;
  }
  meanDx /= instance.sparticles.length;
  meanDy /= instance.sparticles.length;
  assert.ok(meanDx < meanDy, "sideways " + meanDx + " down " + meanDy);
  instance.destroy();
});

test("bounce with chaos leaves the edge instead of sticking", () => {
  const instance = create({
    count: 16,
    speed: 40,
    direction: 180,
    xVariance: 2,
    yVariance: 2,
    drift: 0,
    bounce: true,
    chaos: 70,
    shape: "circle",
    minSize: 8,
    maxSize: 8,
  });
  step(instance, 90);
  const stuck = new Array(instance.sparticles.length).fill(0);
  let maxStuck = 0;
  for (let frame = 0; frame < 180; frame++) {
    instance.drawFrame(1000 / 60);
    for (let i = 0; i < instance.sparticles.length; i++) {
      const p = instance.sparticles[i];
      const onEdge =
        p.px <= 1 ||
        p.py <= 1 ||
        p.px + p.size >= instance.width - 1 ||
        p.py + p.size >= instance.height - 1;
      stuck[i] = onEdge ? stuck[i] + 1 : 0;
      if (stuck[i] > maxStuck) maxStuck = stuck[i];
      assert.ok(p.py > -40 && p.py < instance.height + 40, "py " + p.py);
    }
  }
  assert.ok(maxStuck < 15, "stuck frames " + maxStuck);
  instance.destroy();
});

test("each flow field instance bakes a different current", () => {
  const a = create({ count: 1, flowField: true, shape: "circle" });
  const b = create({ count: 1, flowField: true, shape: "circle" });
  assert.equal(typeof a.flowSeed, "number");
  assert.notEqual(a.flowSeed, b.flowSeed);
  const first = a.flowGrids[0];
  const other = b.flowGrids[0];
  let differ = false;
  for (let i = 0; i < first.length; i++) {
    if (first[i] !== other[i]) {
      differ = true;
      break;
    }
  }
  assert.ok(differ, "grids matched");
  let sibling = false;
  const second = a.flowGrids[1];
  for (let i = 0; i < first.length; i++) {
    if (first[i] !== second[i]) {
      sibling = true;
      break;
    }
  }
  assert.ok(sibling, "a field copied its sibling");
  a.destroy();
  b.destroy();
});

test("trails fades through the alpha filter, and copies if that filter is missing", () => {
  const fadeMs = Math.ceil((4 / 120) * 1000);
  const plain = create({ count: 2, shape: "circle" });
  let clears = 0;
  plain.ctx.clearRect = () => {
    clears += 1;
  };
  plain.drawFrame(16);
  assert.equal(clears, 1);
  assert.equal(plain._trailBuffer, undefined);
  plain.destroy();

  const held = create({ count: 2, shape: "circle", trails: true, trailOpacity: 0 });
  let heldClears = 0;
  held.ctx.clearRect = () => {
    heldClears += 1;
  };
  held.drawFrame(fadeMs);
  assert.equal(heldClears, 0);
  assert.equal(held._trailBuffer, undefined);
  held.destroy();

  const trails = create({
    count: 2,
    shape: "circle",
    trails: true,
    trailOpacity: 0.25,
    composition: "lighter",
  });
  const fills = [];
  let cleared = 0;
  trails.ctx.fillRect = () => {
    fills.push({
      op: trails.ctx.globalCompositeOperation,
      fill: trails.ctx.fillStyle,
    });
  };
  trails.ctx.clearRect = () => {
    cleared += 1;
  };
  // Filter missing: multiply every frame, no spare buffer.
  trails.drawFrame(16);
  assert.equal(cleared, 0);
  assert.equal(fills.length, 1);
  assert.equal(fills[0].op, "destination-out");
  assert.equal(trails._trailBuffer, undefined);

  trails.drawFrame(fadeMs);
  assert.equal(cleared, 0);
  assert.equal(fills.length, 2);
  assert.equal(fills[1].op, "destination-out");
  assert.equal(trails._trailBuffer, undefined);
  assert.equal(trails.ctx.globalCompositeOperation, "lighter");

  const node = {
    setAttribute(name, value) {
      this[name] = value;
    },
  };
  Sparticles._trailFilter = true;
  Sparticles._trailFilterNode = node;
  const seen = [];
  trails.ctx.drawImage = () => {
    seen.push({ alpha: trails.ctx.globalAlpha, filter: trails.ctx.filter });
  };
  trails.drawFrame(fadeMs);
  assert.equal(cleared, 1);
  assert.equal(seen[0].alpha, 1);
  assert.equal(seen[0].filter, "url(#sparticles-trail-fade)");
  assert.ok(Number(node.slope) > 0 && Number(node.slope) < 1);
  assert.ok(Number(node.intercept) < 0);
  assert.ok(trails._trailBuffer);
  assert.equal(trails.ctx.filter, "none");
  assert.equal(trails.ctx.globalCompositeOperation, "lighter");
  Sparticles._trailFilter = false;
  Sparticles._trailFilterNode = null;
  trails.destroy();
});

test("flow field resets spread along the inflow instead of a few lanes", () => {
  const instance = create({
    count: 80,
    speed: 40,
    direction: 180,
    xVariance: 0,
    yVariance: 0,
    drift: 0,
    flowField: true,
    shape: "circle",
    rotate: false,
    minSize: 4,
    maxSize: 4,
  });
  step(instance, 500);
  const w = instance.width;
  const h = instance.height;
  const buckets = new Set();
  const bin = w / 24;
  let on = 0;
  for (let i = 0; i < instance.sparticles.length; i++) {
    const p = instance.sparticles[i];
    if (p.px < -p.size || p.px > w + p.size || p.py < -p.size || p.py > h + p.size) continue;
    on += 1;
    buckets.add(Math.floor((p.px + p.size) / bin));
  }
  assert.ok(on > 20, "on canvas " + on);
  assert.ok(buckets.size > 12, "lanes " + buckets.size + " of " + on);
  instance.destroy();
});

test("flow field starts across the canvas and the offscreen margin", () => {
  const instance = create({
    count: 80,
    speed: 10,
    direction: 180,
    flowField: true,
    shape: "circle",
  });
  const pad = instance.flowPad;
  let outside = 0;
  let inside = 0;
  for (let i = 0; i < instance.sparticles.length; i++) {
    const p = instance.sparticles[i];
    assert.ok(p.px >= -pad - 2 && p.px <= instance.width + pad + 2, "px " + p.px);
    assert.ok(p.py >= -pad - 2 && p.py <= instance.height + pad + 2, "py " + p.py);
    const on =
      p.px >= 0 && p.py >= 0 && p.px <= instance.width && p.py <= instance.height;
    if (on) inside += 1;
    else outside += 1;
  }
  assert.ok(outside > 8, "outside " + outside);
  assert.ok(inside > 8, "inside " + inside);
  instance.destroy();
});

test("parallax blur paints smaller particles behind larger ones", () => {
  const off = create({
    count: 12,
    minSize: 4,
    maxSize: 40,
    parallax: 0,
    parallaxBlur: 0,
    shape: "circle",
    color: "#ffffff",
  });
  assert.equal(off.sortBySize, false);
  off.destroy();

  const instance = create({
    count: 24,
    minSize: 4,
    maxSize: 40,
    parallax: 0,
    parallaxBlur: 8,
    speed: 0,
    shape: "circle",
    color: "#ffffff",
  });
  const sizes = instance.sparticles.map(particle => particle.size);
  assert.deepEqual(
    sizes,
    sizes.slice().sort((a, b) => a - b)
  );
  instance.drawFrame(16);
  const after = instance.sparticles.map(particle => particle.size);
  assert.deepEqual(
    after,
    after.slice().sort((a, b) => a - b)
  );
  instance.destroy();
});

test("parallax alpha stays off unless parallax blur is on, then multiplies draw alpha by size", () => {
  const off = create({
    count: 8,
    minSize: 4,
    maxSize: 20,
    parallaxBlur: 0,
    parallaxAlpha: 0.5,
    shape: "circle",
    color: "#ffffff",
  });
  assert.equal(off.modules, null);
  off.destroy();

  const instance = create({
    count: 24,
    minSize: 4,
    maxSize: 20,
    minAlpha: 0.8,
    maxAlpha: 0.8,
    alphaSpeed: 0,
    speed: 0,
    parallaxBlur: 4,
    parallaxAlpha: 0.5,
    shape: "circle",
    color: "#ffffff",
  });
  assert.ok(instance.modules);
  assert.equal(instance.settings.parallaxAlpha, 0.5);
  instance.drawFrame(16);
  instance.sparticles.forEach(particle => {
    const t = (particle.size - 4) / (20 - 4);
    const factor = 1 + (0.5 - 1) * Math.min(1, Math.max(0, t));
    assert.equal(particle.alpha, 0.8);
    assert.ok(Math.abs(particle.drawAlpha - 0.8 * factor) < 1e-9);
  });
  instance.destroy();
});

test("character shape trims each item to its first glyph and bakes a sprite per color", () => {
  const instance = create({
    count: 6,
    shape: "character",
    characters: ["A!", "B extra", "  ", "A again", "ア"],
    color: ["#ffffff", "#00ff88"],
    minSize: 12,
    maxSize: 12,
    glow: 0,
    rotate: false,
  });
  assert.deepEqual(instance.characters, ["A", "B", "ア"]);
  assert.ok(instance.canvasses["#ffffff"].character.A);
  assert.ok(instance.canvasses["#00ff88"].character["ア"]);
  assert.equal(instance.canvasses["#ffffff"].character["A!"], undefined);
  instance.sparticles.forEach(particle => {
    assert.equal(particle.shape, "character");
    assert.ok(["A", "B", "ア"].indexOf(particle.character) !== -1);
  });
  instance.destroy();
});
