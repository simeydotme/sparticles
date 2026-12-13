/**!
 * Sparticles - Lightweight, High Performance Particles in Canvas
 * @version 2.3.0
 * @license MPL-2.0
 * @author simeydotme <simey.me@gmail.com>
 * @website http://sparticlesjs.dev
 * @repository https://github.com/simeydotme/sparticles.git
 */

var SparticlesFlowField = (function (exports, Sparticles) {
  'use strict';

  Sparticles = Sparticles && Object.prototype.hasOwnProperty.call(Sparticles, 'default') ? Sparticles['default'] : Sparticles;

  var FIELD_COUNT = 6;
  var COLS = 28;
  var ROWS = 20;
  var EVOLVE_SECONDS = 8;

  function length(x, y) {
    return Math.sqrt(x * x + y * y);
  }

  function clamp(value, min, max) {
    if (value < min) return min;
    if (value > max) return max;
    return value;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hash(ix, iy, seed) {
    var n = (ix | 0) * 374761393 + (iy | 0) * 668265263 + (seed | 0) * 1442695041;
    n = (n ^ n >> 13) * 1274126177;
    n = n ^ n >> 16;
    return (n >>> 0) / 4294967295;
  }

  function fade(t) {
    return t * t * (3 - 2 * t);
  }

  function valueNoise(x, y, seed) {
    var x0 = Math.floor(x);
    var y0 = Math.floor(y);
    var tx = fade(x - x0);
    var ty = fade(y - y0);
    var v00 = hash(x0, y0, seed);
    var v10 = hash(x0 + 1, y0, seed);
    var v01 = hash(x0, y0 + 1, seed);
    var v11 = hash(x0 + 1, y0 + 1, seed);
    var a = v00 + (v10 - v00) * tx;
    var b = v01 + (v11 - v01) * tx;
    return a + (b - a) * ty;
  }
  /**
   * Raw curl of a noise potential. Baked into the grids, not sampled per particle.
   * Left un-normalized on purpose: dividing each cell by its own length creates
   * sinks. A single scale for the whole field (applied later) keeps the curl.
   */


  function curlVector(x, y, seed) {
    var e = 0.12;
    var freq = 3;
    var nL = valueNoise((x - e) * freq, y * freq, seed);
    var nR = valueNoise((x + e) * freq, y * freq, seed);
    var nD = valueNoise(x * freq, (y - e) * freq, seed);
    var nU = valueNoise(x * freq, (y + e) * freq, seed);
    return {
      x: nU - nD,
      y: nL - nR
    };
  }
  /**
   * Where a particle sits in the precomputed set.
   * `slotOffset` jumps by one when the particle is recycled, so it joins the next
   * field. `time` moves everyone forward together, crossfading the field they're on
   * into the following one. Six fields × `evolveSeconds` is one full cycle.
   */

  function fieldPhase(time, slotOffset, fieldCount, evolveSeconds) {
    var evolve = evolveSeconds > 0 ? evolveSeconds : 1;
    var count = fieldCount > 0 ? fieldCount : 1;
    var pos = (time / evolve + slotOffset) % count;

    if (pos < 0) {
      pos += count;
    }

    var slot = Math.floor(pos) % count;
    return {
      slot: slot,
      next: (slot + 1) % count,
      u: pos - Math.floor(pos)
    };
  }

  function writeField(grid, seed) {
    var i = 0;
    var total = 0;
    var cells = COLS * ROWS;

    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        var dir = curlVector(x / (COLS - 1), y / (ROWS - 1), seed);
        grid[i++] = dir.x;
        grid[i++] = dir.y;
        total += length(dir.x, dir.y);
      }
    } // One scale for the grid, so speed stays near the user's setting
    // without renormalizing each cell.


    grid.mean = total / cells || 1;
  }

  function sampleGrid(grid, x, y, width, height) {
    var w = width || 1;
    var h = height || 1;
    var maxX = COLS - 1;
    var maxY = ROWS - 1;
    var gx = clamp(x / w * maxX, 0, maxX);
    var gy = clamp(y / h * maxY, 0, maxY);
    var x0 = clamp(Math.floor(gx), 0, COLS - 2);
    var y0 = clamp(Math.floor(gy), 0, ROWS - 2);
    var tx = clamp(gx - x0, 0, 1);
    var ty = clamp(gy - y0, 0, 1);
    var row = COLS * 2;
    var i00 = (y0 * COLS + x0) * 2;
    var i10 = i00 + 2;
    var i01 = i00 + row;
    var i11 = i01 + 2;
    return {
      x: lerp(lerp(grid[i00], grid[i10], tx), lerp(grid[i01], grid[i11], tx), ty),
      y: lerp(lerp(grid[i00 + 1], grid[i10 + 1], tx), lerp(grid[i01 + 1], grid[i11 + 1], tx), ty)
    };
  }

  function travelAxes(direction) {
    var rad = ((direction || 0) - 90) * Math.PI / 180;
    var x = Math.cos(rad);
    var y = Math.sin(rad);
    return {
      x: x,
      y: y,
      px: -y,
      py: x
    };
  }
  /**
   * Curl, restated around `direction`.
   * The travel axis stays positive, so the field can bend and speed the
   * particle up or down, but it cannot turn the stream around.
   * `amount` is 0..1 (adherence / 100).
   */


  function orientField(field, direction, amount) {
    var axes = travelAxes(direction);
    var mean = field.mean || 1;
    var fx = field.x / mean;
    var fy = field.y / mean;
    var along = fx * axes.x + fy * axes.y;
    var cross = fx * axes.px + fy * axes.py;
    var bend = amount > 0 ? amount : 0;
    var alongScale = clamp(1 + along * bend * 0.35, 0.55, 1.45);
    var crossScale = cross * bend * 0.55;
    return {
      x: axes.x * alongScale + axes.px * crossScale,
      y: axes.y * alongScale + axes.py * crossScale
    };
  }

  function sampleParticle(particle) {
    var parent = particle.parent;
    var w = particle.canvas.width || 1;
    var h = particle.canvas.height || 1; // A small shared slide, so a particle that never resets still sees the field move.

    var slide = Math.sin(parent.flowTime * 0.07) * 0.04;
    var slideY = Math.cos(parent.flowTime * 0.05) * 0.04;
    var x = particle.px + (particle.flowJitterX || 0) + slide * w;
    var y = particle.py + (particle.flowJitterY || 0) + slideY * h;
    var phase = fieldPhase(parent.flowTime || 0, particle.flowSlot || 0, FIELD_COUNT, EVOLVE_SECONDS);
    var gridA = parent.flowGrids[phase.slot];
    var gridB = parent.flowGrids[phase.next];
    var a = sampleGrid(gridA, x, y, w, h);
    var b = sampleGrid(gridB, x, y, w, h);
    var meanA = gridA.mean || 1;
    var meanB = gridB.mean || 1;
    return {
      x: a.x + (b.x - a.x) * phase.u,
      y: a.y + (b.y - a.y) * phase.u,
      mean: meanA + (meanB - meanA) * phase.u
    };
  }

  function outsidePad(particle) {
    var margin = particle.parent.flowPad || particle.size * 2;
    var x = particle.px;
    var y = particle.py;
    var canvas = particle.canvas;
    return x < -margin || y < -margin || x > canvas.width + margin || y > canvas.height + margin;
  }

  function setPad(instance) {
    var span = instance.width < instance.height ? instance.width : instance.height;
    instance.flowPad = Math.max(64, span * 0.5);
  }
  /**
   * Place the particle where its current field enters the canvas.
   * Wrapping to the opposite edge is what used to cascade: the field there
   * was still aimed off-screen, so the particle reset again immediately.
   * If nothing points inward, drop it inside instead of on that edge.
   * The probes are a coarse grid. Leaving the particle on the probe made every
   * reset share a handful of lanes, so a fast stream turned into solid columns.
   * Slide along the edge between probes.
   */


  function placeOnInflow(particle) {
    var canvas = particle.canvas;
    var w = canvas.width;
    var h = canvas.height;
    var steps = 8;
    var pool = [];
    var total = 0;

    for (var i = 0; i <= steps; i++) {
      var edges = [{
        x: w * i / steps,
        y: 0,
        nx: 0,
        ny: 1
      }, {
        x: w * i / steps,
        y: h,
        nx: 0,
        ny: -1
      }, {
        x: 0,
        y: h * i / steps,
        nx: 1,
        ny: 0
      }, {
        x: w,
        y: h * i / steps,
        nx: -1,
        ny: 0
      }];

      for (var e = 0; e < edges.length; e++) {
        var edge = edges[e];
        var savedX = particle.px;
        var savedY = particle.py;
        particle.px = edge.x;
        particle.py = edge.y;
        var raw = sampleParticle(particle);
        particle.px = savedX;
        particle.py = savedY;
        var amount = Math.min(particle.settings.flowAdherence || 0, 100) / 100;
        var dir = orientField(raw, particle.settings.direction, amount);
        var inward = dir.x * edge.nx + dir.y * edge.ny;

        if (inward > 0.15) {
          pool.push({
            x: edge.x,
            y: edge.y,
            nx: edge.nx,
            ny: edge.ny,
            vx: dir.x,
            vy: dir.y,
            score: inward
          });
          total += inward;
        }
      }
    }

    var speed = particle.getDelta() || 0.5;

    if (!pool.length || total <= 0) {
      particle.px = w * (0.2 + Math.random() * 0.6) - particle.size / 2;
      particle.py = h * (0.2 + Math.random() * 0.6) - particle.size / 2;
      return;
    }

    var pick = Math.random() * total;
    var chosen = pool[pool.length - 1];

    for (var _i = 0; _i < pool.length; _i++) {
      pick -= pool[_i].score;

      if (pick <= 0) {
        chosen = pool[_i];
        break;
      }
    }

    var nudge = particle.size + 6;
    var mag = length(chosen.vx, chosen.vy) || 1; // Half the gap to the next probe, so the resets cover the edge instead of
    // sitting on the probe itself. Top and bottom slide in x; the sides slide in y.

    var along = (Math.random() - 0.5) * ((chosen.nx === 0 ? w : h) / steps);
    var slideX = chosen.nx === 0 ? along : 0;
    var slideY = chosen.ny === 0 ? along : 0;
    particle.px = chosen.x + slideX - particle.size / 2 - chosen.vx / mag * nudge;
    particle.py = chosen.y + slideY - particle.size / 2 - chosen.vy / mag * nudge;
    particle.dx = chosen.vx * speed;
    particle.dy = chosen.vy * speed;
  }

  var flowField = {
    name: "flowField",
    order: 10,
    defaults: {
      flowAdherence: 40
    },
    enabled: function enabled(settings) {
      // A flow field bends particles already crossing the canvas. From a point,
      // or inside a pulse, there is no shared direction for it to follow.
      return settings.flowField === true && !settings.spawnFromPoint && settings.pulse !== true;
    },
    create: function create(instance) {
      instance.flowing = true;
      instance.flowTime = 0;
      instance.flowGrids = [];
      var Grid = typeof Float32Array === "function" ? Float32Array : Array; // One bake per instance. The seed is new each time Sparticles is created,
      // so the bends differ, while direction and adherence stay in charge.
      // The six grids are a fixed step apart so the crossfade is still one
      // current. Nothing here runs again on later frames.

      var seed = Math.floor(Math.random() * 0x7fffffff) + 1;
      instance.flowSeed = seed;

      for (var i = 0; i < FIELD_COUNT; i++) {
        var grid = new Grid(COLS * ROWS * 2);
        writeField(grid, seed + i * 917);
        instance.flowGrids.push(grid);
      }

      setPad(instance);
    },
    resize: function resize(instance) {
      setPad(instance);
    },
    tick: function tick(instance) {
      instance.flowTime += instance.dt || 0;
    },
    setup: function setup(particle) {
      if (particle.flowSlot == null) {
        particle.flowSlot = particle.index % FIELD_COUNT;
      } else {
        particle.flowSlot = (particle.flowSlot + 1) % FIELD_COUNT;
      }

      var span = particle.canvas ? Math.min(particle.canvas.width, particle.canvas.height) : 200;
      var jitter = span * 0.04;
      particle.flowJitterX = (Math.random() - 0.5) * jitter;
      particle.flowJitterY = (Math.random() - 0.5) * jitter;
      particle.flowAway = 0;
    },
    influence: function influence(particle) {
      if (!outsidePad(particle)) {
        particle.flowAway = 0;
      }

      var adherence = particle.settings.flowAdherence;

      if (!adherence || !particle.parent.flowGrids) {
        return;
      }

      var field = sampleParticle(particle);
      var speed = particle.getDelta() || 0.4;
      var amount = Math.min(adherence, 100) / 100;
      var dir = orientField(field, particle.settings.direction, amount);
      var targetX = dir.x * speed;
      var targetY = dir.y * speed;
      var dt = particle.parent.dt || 0.016; // A small step. The previous blend matched the curl within a few frames
      // and wiped out `direction`.

      var blend = Math.min(0.12, amount * dt * 3);
      particle.dx += (targetX - particle.dx) * blend;
      particle.dy += (targetY - particle.dy) * blend;
    },
    paint: function paint(instance) {
      if (!instance.settings.flowDebug || !instance.flowGrids) {
        return;
      }

      var ctx = instance.ctx;

      if (!ctx) {
        return;
      }

      var colors = ["#ff5a5a", "#ffb020", "#ffe14a", "#3dff9a", "#4dc3ff", "#d46bff"];
      var w = instance.width || 1;
      var h = instance.height || 1;
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.25;
      var step = 2;

      for (var f = 0; f < instance.flowGrids.length; f++) {
        var grid = instance.flowGrids[f];
        ctx.beginPath();
        ctx.strokeStyle = colors[f % colors.length];

        for (var y = 0; y < ROWS; y += step) {
          for (var x = 0; x < COLS; x += step) {
            var i = (y * COLS + x) * 2;
            var dir = orientField({
              x: grid[i],
              y: grid[i + 1],
              mean: grid.mean || 1
            }, instance.settings.direction, 1);
            var mag = length(dir.x, dir.y) || 1;
            var ux = dir.x / mag;
            var uy = dir.y / mag;
            var len = 16;
            var cx = (x + 0.5) / COLS * w;
            var cy = (y + 0.5) / ROWS * h;
            var x2 = cx + ux * len;
            var y2 = cy + uy * len;
            var head = 5;
            var wing = 3;
            ctx.moveTo(cx, cy);
            ctx.lineTo(x2, y2);
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - ux * head - uy * wing, y2 - uy * head + ux * wing);
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - ux * head + uy * wing, y2 - uy * head - ux * wing);
          }
        }

        ctx.stroke();
      }

      ctx.restore();
    },
    recycle: function recycle(particle) {
      var parent = particle.parent;
      var dt = parent.dt || 0.016;
      particle.flowAway = (particle.flowAway || 0) + dt;
      var pad = parent.flowPad || 64;
      var w = particle.canvas.width;
      var h = particle.canvas.height;
      var veryFar = particle.px < -pad * 2.2 || particle.py < -pad * 2.2 || particle.px > w + pad * 2.2 || particle.py > h + pad * 2.2; // Stay off-canvas long enough for the field to bend back. Resetting on the
      // first frame outside is the cascade this margin exists to avoid.

      if (!veryFar && particle.flowAway < 2.5) {
        return "hold";
      }

      particle.setup();
      placeOnInflow(particle);
      particle.flowAway = 0;
      return false;
    }
  };

  if (!Sparticles || !Sparticles.use) {
    throw new Error("Load sparticles before the flow-field plugin.");
  }

  Sparticles.use(flowField);

  exports.curlVector = curlVector;
  exports.default = flowField;
  exports.fieldPhase = fieldPhase;

  return exports;

}({}, Sparticles));
